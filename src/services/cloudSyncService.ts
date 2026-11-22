import {
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  OperationType,
  handleFirestoreError,
} from '../firebase';
import { saveGmailUserProfileToFirestore } from './firebaseAuthService';
import { persistSavedVehicles } from '../utils/fleetStorage';
import { resolveBrandLogoUrl } from '../components/BrandLogo';
import {
  AreaPricingRule,
  AttendanceRecord,
  Customer,
  DeliveryZone,
  Deposit,
  DistancePricingConfig,
  Employee,
  EmployeeRoleDef,
  Expense,
  ItemCategory,
  KasbonRecord,
  Material,
  PayrollRecord,
  PurchaseOrder,
  Quotation,
  StoreConfig,
  Transaction,
  UserAccount,
} from '../types';

export const ALL_DATASET_KEYS = [
  'materials',
  'customers',
  'transactions',
  'expenses',
  'config',
  'deposits',
  'users',
  'employees',
  'employeeRoles',
  'attendanceRecords',
  'kasbonRecords',
  'payrollRecords',
  'purchases',
  'categories',
  'zones',
  'areaRules',
  'pricingConfig',
  'quotations',
] as const;

export type DatasetKey = (typeof ALL_DATASET_KEYS)[number];

export interface StoreDatasetSnapshot {
  materials: Material[];
  customers: Customer[];
  transactions: Transaction[];
  expenses: Expense[];
  config: StoreConfig;
  deposits: Deposit[];
  users: UserAccount[];
  employees: Employee[];
  employeeRoles: EmployeeRoleDef[];
  attendanceRecords: AttendanceRecord[];
  kasbonRecords: KasbonRecord[];
  payrollRecords: PayrollRecord[];
  purchases: PurchaseOrder[];
  categories: ItemCategory[];
  zones: DeliveryZone[];
  areaRules: AreaPricingRule[];
  pricingConfig: DistancePricingConfig;
  quotations: Quotation[];
}

interface DatasetSyncState {
  localUpdatedAtMs: number;
  syncedAtMs: number;
}

type SyncMetaMap = Partial<Record<DatasetKey, DatasetSyncState>>;

const SYNC_META_STORAGE_PREFIX = 'tberina_cloud_sync_meta_';
const ACCOUNT_VAULT_STORAGE_PREFIX = 'bangunan_pos_account_vault_';
const OBJECT_DATASET_KEYS = new Set<DatasetKey>(['config', 'pricingConfig']);
const ensuredProfileUids = new Set<string>();

export interface AccountVaultRecord {
  ownerUid: string;
  ownerEmail: string;
  displayName: string;
  updatedAt: string;
  snapshot: StoreDatasetSnapshot;
}

export function saveAccountVaultSnapshot(params: {
  ownerUid: string;
  ownerEmail: string;
  displayName: string;
  snapshot: StoreDatasetSnapshot;
}): boolean {
  try {
    if (typeof localStorage === 'undefined') return false;
    const record: AccountVaultRecord = {
      ownerUid: params.ownerUid,
      ownerEmail: params.ownerEmail.trim().toLowerCase(),
      displayName: params.displayName,
      updatedAt: new Date().toISOString(),
      snapshot: params.snapshot,
    };
    localStorage.setItem(
      `${ACCOUNT_VAULT_STORAGE_PREFIX}${params.ownerUid}`,
      JSON.stringify(record)
    );
    return true;
  } catch {
    return false;
  }
}

export function loadAccountVaultSnapshot(ownerUid: string): AccountVaultRecord | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(`${ACCOUNT_VAULT_STORAGE_PREFIX}${ownerUid}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AccountVaultRecord | null;
    if (!parsed || !parsed.snapshot) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function prepareAllDataForSyncAccount(params: {
  ownerUid: string;
  ownerEmail: string;
  displayName: string;
  snapshot: StoreDatasetSnapshot;
}): SyncMetaMap {
  saveAccountVaultSnapshot(params);
  return markDatasetsDirty(params.ownerUid, [...ALL_DATASET_KEYS]);
}

function getSyncMetaKey(ownerUid: string): string {
  return `${SYNC_META_STORAGE_PREFIX}${ownerUid}`;
}

export function loadSyncMeta(ownerUid: string): SyncMetaMap {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(getSyncMetaKey(ownerUid));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as SyncMetaMap | null;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveSyncMeta(ownerUid: string, meta: SyncMetaMap): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(getSyncMetaKey(ownerUid), JSON.stringify(meta));
  } catch {
    // ignore storage quota errors
  }
}

export function markDatasetsDirty(
  ownerUid: string,
  keys: DatasetKey[],
  timestampMs = Date.now()
): SyncMetaMap {
  const meta = loadSyncMeta(ownerUid);
  let changed = false;
  for (const key of keys) {
    const prev = meta[key] || { localUpdatedAtMs: 0, syncedAtMs: 0 };
    if (prev.localUpdatedAtMs < timestampMs) {
      meta[key] = {
        localUpdatedAtMs: timestampMs,
        syncedAtMs: prev.syncedAtMs,
      };
      changed = true;
    }
  }
  if (changed) {
    saveSyncMeta(ownerUid, meta);
  }
  return meta;
}

export function getPendingDirtyKeys(ownerUid: string): DatasetKey[] {
  const meta = loadSyncMeta(ownerUid);
  return ALL_DATASET_KEYS.filter((key) => {
    const entry = meta[key];
    if (!entry) return false;
    return entry.localUpdatedAtMs > entry.syncedAtMs;
  });
}

export function isOfflineOrTransientError(error: unknown): boolean {
  const code = (error as { code?: string } | null)?.code || '';
  const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return (
    code === 'unavailable' ||
    code === 'failed-precondition' ||
    msg.includes('client is offline') ||
    msg.includes('network') ||
    msg.includes('failed to fetch') ||
    msg.includes('unavailable')
  );
}

export function sanitizeForFirestore<T>(value: T): T {
  if (value === null || value === undefined) {
    return null as T;
  }
  if (typeof value === 'number') {
    return (Number.isFinite(value) ? value : 0) as T;
  }
  if (typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeForFirestore(item)) as T;
  }
  const result: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (v !== undefined) {
      result[k] = sanitizeForFirestore(v);
    }
  }
  return result as T;
}

export function buildFirestorePayload(
  datasetKey: DatasetKey,
  rawValue: StoreDatasetSnapshot[DatasetKey]
): Record<string, unknown> {
  if (datasetKey === 'config') {
    const cfg = { ...(rawValue as StoreConfig) };
    // Preserve uploaded logos/files up to 700KB (safely below Firestore's 1MB document limit)
    if (typeof cfg.logoUrl === 'string' && cfg.logoUrl.startsWith('data:') && cfg.logoUrl.length > 700000) {
      delete cfg.logoUrl;
    }
    return { value: sanitizeForFirestore(cfg) };
  }

  if (OBJECT_DATASET_KEYS.has(datasetKey)) {
    return { value: sanitizeForFirestore(rawValue) };
  }

  return {
    items: sanitizeForFirestore(Array.isArray(rawValue) ? rawValue : []),
  };
}

export function unpackFirestorePayload<K extends DatasetKey>(
  datasetKey: K,
  payload: Record<string, unknown> | undefined
): StoreDatasetSnapshot[K] | null {
  if (!payload || typeof payload !== 'object') return null;
  if (OBJECT_DATASET_KEYS.has(datasetKey)) {
    const val = payload.value;
    if (val && typeof val === 'object') {
      return val as StoreDatasetSnapshot[K];
    }
    return null;
  }
  const items = payload.items;
  if (Array.isArray(items)) {
    return items as StoreDatasetSnapshot[K];
  }
  return null;
}

async function ensureParentUserDoc(params: {
  ownerUid: string;
  displayName: string;
}): Promise<void> {
  if (ensuredProfileUids.has(params.ownerUid)) return;
  const fbUser = auth.currentUser;
  if (!fbUser || fbUser.uid !== params.ownerUid) return;

  await saveGmailUserProfileToFirestore({
    firebaseUser: fbUser,
    displayName: params.displayName,
  });
  ensuredProfileUids.add(params.ownerUid);
}

export async function pushSingleDatasetToCloud(params: {
  ownerUid: string;
  ownerEmail: string;
  displayName: string;
  datasetKey: DatasetKey;
  value: StoreDatasetSnapshot[DatasetKey];
  clientUpdatedAtMs: number;
}): Promise<boolean> {
  const { ownerUid, ownerEmail, displayName, datasetKey, value, clientUpdatedAtMs } = params;
  const docPath = `users/${ownerUid}/storeDatasets/${datasetKey}`;

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return false;
  }
  if (!auth.currentUser || auth.currentUser.uid !== ownerUid) {
    return false;
  }

  try {
    await ensureParentUserDoc({ ownerUid, displayName });
    const ref = doc(db, 'users', ownerUid, 'storeDatasets', datasetKey);
    const snap = await getDoc(ref);
    const payload = buildFirestorePayload(datasetKey, value);

    if (!snap.exists()) {
      await setDoc(ref, {
        datasetKey,
        ownerUid,
        ownerEmail,
        payload,
        clientUpdatedAtMs,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        payload,
        clientUpdatedAtMs,
        updatedAt: serverTimestamp(),
      });
    }

    const meta = loadSyncMeta(ownerUid);
    const prev = meta[datasetKey] || { localUpdatedAtMs: clientUpdatedAtMs, syncedAtMs: 0 };
    meta[datasetKey] = {
      localUpdatedAtMs: Math.max(prev.localUpdatedAtMs, clientUpdatedAtMs),
      syncedAtMs: Math.max(prev.syncedAtMs, clientUpdatedAtMs),
    };
    saveSyncMeta(ownerUid, meta);
    return true;
  } catch (err) {
    if (isOfflineOrTransientError(err)) {
      return false;
    }
    handleFirestoreError(err, OperationType.WRITE, docPath);
  }
}

export async function flushPendingCloudSync(params: {
  ownerUid: string;
  ownerEmail: string;
  displayName: string;
  snapshot: StoreDatasetSnapshot;
  keysOverride?: DatasetKey[];
}): Promise<{ syncedCount: number; pendingCount: number }> {
  const { ownerUid, ownerEmail, displayName, snapshot, keysOverride } = params;

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { syncedCount: 0, pendingCount: getPendingDirtyKeys(ownerUid).length };
  }
  if (!auth.currentUser || auth.currentUser.uid !== ownerUid) {
    return { syncedCount: 0, pendingCount: getPendingDirtyKeys(ownerUid).length };
  }

  const meta = loadSyncMeta(ownerUid);
  const targetKeys =
    keysOverride && keysOverride.length > 0
      ? keysOverride
      : ALL_DATASET_KEYS.filter((k) => {
          const entry = meta[k];
          return !entry || entry.localUpdatedAtMs > entry.syncedAtMs;
        });

  if (targetKeys.length === 0) {
    return { syncedCount: 0, pendingCount: 0 };
  }

  let syncedCount = 0;
  for (const key of targetKeys) {
    const clientUpdatedAtMs = meta[key]?.localUpdatedAtMs || Date.now();
    const ok = await pushSingleDatasetToCloud({
      ownerUid,
      ownerEmail,
      displayName,
      datasetKey: key,
      value: snapshot[key],
      clientUpdatedAtMs,
    });
    if (ok) syncedCount += 1;
  }

  return {
    syncedCount,
    pendingCount: getPendingDirtyKeys(ownerUid).length,
  };
}

export async function pullAndReconcileCloudData(params: {
  ownerUid: string;
  ownerEmail: string;
  displayName: string;
  localSnapshot: StoreDatasetSnapshot;
}): Promise<{
  hydratedUpdates: Partial<StoreDatasetSnapshot>;
  missingOrNewerLocalKeys: DatasetKey[];
}> {
  const { ownerUid } = params;
  const colPath = `users/${ownerUid}/storeDatasets`;

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { hydratedUpdates: {}, missingOrNewerLocalKeys: [] };
  }
  if (!auth.currentUser || auth.currentUser.uid !== ownerUid) {
    return { hydratedUpdates: {}, missingOrNewerLocalKeys: [] };
  }

  const hydratedUpdates: Partial<StoreDatasetSnapshot> = {};
  const cloudTimestamps = new Map<DatasetKey, number>();

  try {
    const snap = await getDocs(collection(db, 'users', ownerUid, 'storeDatasets'));
    const meta = loadSyncMeta(ownerUid);

    snap.forEach((docSnap) => {
      const key = docSnap.id as DatasetKey;
      if (!ALL_DATASET_KEYS.includes(key)) return;
      const data = docSnap.data() as {
        payload?: Record<string, unknown>;
        clientUpdatedAtMs?: number;
      };
      const cloudTs = typeof data.clientUpdatedAtMs === 'number' ? data.clientUpdatedAtMs : 0;
      cloudTimestamps.set(key, cloudTs);

      const localEntry = meta[key];
      const hasUnsyncedLocal =
        Boolean(localEntry && localEntry.localUpdatedAtMs > localEntry.syncedAtMs);
      const localTs = localEntry?.localUpdatedAtMs || 0;

      // Apply cloud dataset when no unsynced local edit overrides it AND cloud is newer or device is clean
      if (!hasUnsyncedLocal && cloudTs > localTs) {
        const unpacked = unpackFirestorePayload(key, data.payload);
        if (unpacked !== null) {
          // Preserve locally uploaded high-res logoUrl if cloud omitted oversized base64
          if (key === 'config') {
            const cloudCfg = unpacked as StoreConfig;
            const localLogo = params.localSnapshot.config.logoUrl;
            const mergedCfg: StoreConfig = {
              ...params.localSnapshot.config,
              ...cloudCfg,
              logoUrl: resolveBrandLogoUrl(cloudCfg.logoUrl || localLogo),
            };
            hydratedUpdates.config = mergedCfg;
            if (Array.isArray(mergedCfg.savedVehicles) && mergedCfg.savedVehicles.length > 0) {
              persistSavedVehicles(mergedCfg.savedVehicles);
            }
          } else {
            (hydratedUpdates as Record<string, unknown>)[key] = unpacked;
          }
          meta[key] = {
            localUpdatedAtMs: cloudTs,
            syncedAtMs: cloudTs,
          };
        }
      }
    });

    saveSyncMeta(ownerUid, meta);
  } catch (err) {
    if (isOfflineOrTransientError(err)) {
      return { hydratedUpdates: {}, missingOrNewerLocalKeys: [] };
    }
    handleFirestoreError(err, OperationType.GET, colPath);
  }

  const nextMeta = loadSyncMeta(ownerUid);
  const missingOrNewerLocalKeys = ALL_DATASET_KEYS.filter((key) => {
    const cloudTs = cloudTimestamps.get(key);
    const localEntry = nextMeta[key];
    if (cloudTs === undefined) return true;
    if (localEntry && localEntry.localUpdatedAtMs > localEntry.syncedAtMs) return true;
    return false;
  });

  return { hydratedUpdates, missingOrNewerLocalKeys };
}
