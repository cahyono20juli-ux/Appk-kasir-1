import { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, ShieldAlert, Lock, LayoutGrid, LogOut } from 'lucide-react';

import { 
  Material, Customer, Transaction, Expense, StoreConfig, Deposit, UserAccount, 
  Employee, EmployeeRoleDef, AttendanceRecord, KasbonRecord, PayrollRecord, PurchaseOrder,
  ItemCategory, DeliveryZone, AreaPricingRule, DistancePricingConfig, Quotation, SavedFleetVehicle
} from './types';
import { 
  INITIAL_MATERIALS, 
  INITIAL_CUSTOMERS, 
  INITIAL_TRANSACTIONS, 
  INITIAL_EXPENSES, 
  INITIAL_CONFIG,
  INITIAL_USERS,
  INITIAL_DEPOSITS,
  INITIAL_EMPLOYEES,
  INITIAL_EMPLOYEE_ROLES,
  INITIAL_ATTENDANCE,
  INITIAL_KASBON,
  INITIAL_PAYROLLS,
  INITIAL_PURCHASES,
  INITIAL_CATEGORIES,
  INITIAL_DELIVERY_ZONES,
  INITIAL_AREA_RULES,
  INITIAL_DISTANCE_PRICING_CONFIG,
  INITIAL_QUOTATIONS
} from './data/initialData';
import { applyEditedTransactionEffects } from './utils/profitAndTransactionHelpers';
import { persistSavedVehicles } from './utils/fleetStorage';
import {
  restoreAuthenticatedUser,
  persistAuthenticatedUser,
  restoreGmailSessionOwner,
  persistGmailSessionOwner,
  PersistentGmailSession,
  isUserAccessConfigured,
  resolveEffectiveUserAccount,
  isTabAllowedForUser,
  resolveGmailUserAccount,
  DEFAULT_OWNER_GMAIL,
} from './utils/authSession';
import { auth, testConnection } from './firebase';
import { signOutFirebaseAuth } from './services/firebaseAuthService';
import { exportAllStoreData, getAccessToken } from './services/googleSheetsService';
import {
  ALL_DATASET_KEYS,
  DatasetKey,
  StoreDatasetSnapshot,
  flushPendingCloudSync,
  getPendingDirtyKeys,
  loadAccountVaultSnapshot,
  markDatasetsDirty,
  prepareAllDataForSyncAccount,
  pullAndReconcileCloudData,
  saveAccountVaultSnapshot,
} from './services/cloudSyncService';

// Eager Load Core Navigation, Welcome Lock Gate & Menu Utama 4x2 Grid for Instant Startup
import Sidebar from './components/Sidebar';
import MenuGridView from './components/MenuGridView';
import WelcomeDashboard from './components/WelcomeDashboard';
import CashierView from './components/CashierView';
import { BrandLogo, BANGUNAN_POS_LOGO_URL, isLegacyLogoUrl } from './components/BrandLogo';
import { OfflineIndicator } from './components/OfflineIndicator';

// Lazy Load Secondary Modules to keep initial mobile load super fast
const InventoryView = lazy(() => import('./components/InventoryView'));
const CustomerView = lazy(() => import('./components/CustomerView'));
const ExpensesView = lazy(() => import('./components/ExpensesView'));
const ReportsView = lazy(() => import('./components/ReportsView'));
const BackupView = lazy(() => import('./components/BackupView'));
const DepositView = lazy(() => import('./components/DepositView'));
const EmployeeAttendanceView = lazy(() => import('./components/EmployeeAttendanceView'));
const SOPView = lazy(() => import('./components/SOPView'));
const PurchaseView = lazy(() => import('./components/PurchaseView'));
const GoogleSheetsView = lazy(() => import('./components/GoogleSheetsView'));
const ExcelUploadView = lazy(() => import('./components/ExcelUploadView'));
const DistancePricingView = lazy(() => import('./components/DistancePricingView'));
const SettingsView = lazy(() => import('./components/SettingsView'));
const QuotationView = lazy(() => import('./components/QuotationView'));
const ReceiptSettingsModal = lazy(() => import('./components/ReceiptSettingsModal'));
const ReceiptModal = lazy(() => import('./components/ReceiptModal'));

export default function App() {
  // Global Shared States (Durable Local Storage Sync)
  const [materials, setMaterials] = useState<Material[]>(() => {
    const saved = localStorage.getItem('tberina_materials');
    return saved ? JSON.parse(saved) : INITIAL_MATERIALS;
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem('tberina_customers');
    return saved ? JSON.parse(saved) : INITIAL_CUSTOMERS;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('tberina_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('tberina_expenses');
    return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
  });

  const [config, setConfig] = useState<StoreConfig>(() => {
    const saved = localStorage.getItem('tberina_config');
    if (!saved) return INITIAL_CONFIG;
    try {
      const parsed = JSON.parse(saved) as StoreConfig;
      const isLegacyName =
        !parsed.name || parsed.name === 'TB. ERINA' || parsed.name === 'TB.ERINA';
      return {
        ...INITIAL_CONFIG,
        ...parsed,
        name: isLegacyName ? 'Bangunan POS' : parsed.name,
        logoUrl: isLegacyLogoUrl(parsed.logoUrl) ? BANGUNAN_POS_LOGO_URL : parsed.logoUrl,
      };
    } catch {
      return INITIAL_CONFIG;
    }
  });

  const [deposits, setDeposits] = useState<Deposit[]>(() => {
    const saved = localStorage.getItem('tberina_deposits');
    return saved ? JSON.parse(saved) : INITIAL_DEPOSITS;
  });

  const [users, setUsers] = useState<UserAccount[]>(() => {
    const saved = localStorage.getItem('tberina_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    return restoreAuthenticatedUser(users);
  });

  // Employee, Attendance, Kasbon & Payroll States
  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem('tberina_employees');
    return saved ? JSON.parse(saved) : INITIAL_EMPLOYEES;
  });

  const [employeeRoles, setEmployeeRoles] = useState<EmployeeRoleDef[]>(() => {
    const saved = localStorage.getItem('tberina_employee_roles');
    return saved ? JSON.parse(saved) : INITIAL_EMPLOYEE_ROLES;
  });

  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(() => {
    const saved = localStorage.getItem('tberina_attendance');
    return saved ? JSON.parse(saved) : INITIAL_ATTENDANCE;
  });

  const [kasbonRecords, setKasbonRecords] = useState<KasbonRecord[]>(() => {
    const saved = localStorage.getItem('tberina_kasbon');
    return saved ? JSON.parse(saved) : INITIAL_KASBON;
  });

  const [payrollRecords, setPayrollRecords] = useState<PayrollRecord[]>(() => {
    const saved = localStorage.getItem('tberina_payrolls');
    return saved ? JSON.parse(saved) : INITIAL_PAYROLLS;
  });

  // Inventory Purchases State (Restock Kulakan)
  const [purchases, setPurchases] = useState<PurchaseOrder[]>(() => {
    const saved = localStorage.getItem('tberina_purchases');
    return saved ? JSON.parse(saved) : INITIAL_PURCHASES;
  });

  // Item Categories State (Pengelompokkan Jenis Barang)
  const [categories, setCategories] = useState<ItemCategory[]>(() => {
    const saved = localStorage.getItem('tberina_categories');
    return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
  });

  // Delivery Zones, Area Rules & Distance Pricing Config States
  const [zones, setZones] = useState<DeliveryZone[]>(() => {
    const saved = localStorage.getItem('tberina_delivery_zones');
    return saved ? JSON.parse(saved) : INITIAL_DELIVERY_ZONES;
  });

  const [areaRules, setAreaRules] = useState<AreaPricingRule[]>(() => {
    const saved = localStorage.getItem('tberina_area_rules');
    return saved ? JSON.parse(saved) : INITIAL_AREA_RULES;
  });

  const [pricingConfig, setPricingConfig] = useState<DistancePricingConfig>(() => {
    const saved = localStorage.getItem('tberina_distance_pricing_config');
    return saved ? JSON.parse(saved) : INITIAL_DISTANCE_PRICING_CONFIG;
  });

  // Client Quotations State (Menu Penawaran Client)
  const [quotations, setQuotations] = useState<Quotation[]>(() => {
    const saved = localStorage.getItem('tberina_quotations');
    return saved ? JSON.parse(saved) : INITIAL_QUOTATIONS;
  });
  const [prefillQuotation, setPrefillQuotation] = useState<Quotation | null>(null);

  // UI Navigation / Layout States (Default to 2x4 Menu Grid after user login)
  const [activeTab, setActiveTab] = useState<string>('home');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [activeReceipt, setActiveReceipt] = useState<Transaction | null>(null);
  const [isReceiptSettingsOpen, setIsReceiptSettingsOpen] = useState<boolean>(false);

  // PIN Verification and User Switch States
  const [isSwitchUserOpen, setIsSwitchUserOpen] = useState(false);
  const [selectedSwitchUser, setSelectedSwitchUser] = useState<UserAccount | null>(null);
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState(false);

  // Persistent Google Mail Sync & Offline Queue States
  const [persistentGoogleSession, setPersistentGoogleSession] = useState<PersistentGmailSession | null>(() =>
    restoreGmailSessionOwner()
  );
  const [syncState, setSyncState] = useState<'idle' | 'syncing' | 'synced' | 'pending' | 'error'>('idle');
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(() => {
    const restored = restoreGmailSessionOwner();
    return restored ? getPendingDirtyKeys(restored.uid).length : 0;
  });

  const isHydratingFromCloudRef = useRef(false);
  const hasInitializedSnapshotRef = useRef(false);
  const prevSerializedRef = useRef<Partial<Record<DatasetKey, string>>>({});
  const isSyncingRef = useRef(false);
  const syncDebounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isSheetsExportingRef = useRef(false);
  const sheetsExportQueuedRef = useRef(false);

  const currentSnapshot: StoreDatasetSnapshot = {
    materials,
    customers,
    transactions,
    expenses,
    config,
    deposits,
    users,
    employees,
    employeeRoles,
    attendanceRecords,
    kasbonRecords,
    payrollRecords,
    purchases,
    categories,
    zones,
    areaRules,
    pricingConfig,
    quotations,
  };
  const snapshotRef = useRef<StoreDatasetSnapshot>(currentSnapshot);
  snapshotRef.current = currentSnapshot;

  const googleSessionRef = useRef<PersistentGmailSession | null>(persistentGoogleSession);
  googleSessionRef.current = persistentGoogleSession;

  const runAutomaticSheetsExport = async () => {
    const spreadsheetId = localStorage.getItem('tberina_last_sheet_id');
    if (!spreadsheetId || typeof navigator !== 'undefined' && !navigator.onLine) return;

    const accessToken = await getAccessToken();
    if (!accessToken) return; // Google OAuth token is supplied by the primary Gmail login.

    if (isSheetsExportingRef.current) {
      sheetsExportQueuedRef.current = true;
      return;
    }

    isSheetsExportingRef.current = true;
    try {
      const snapshot = snapshotRef.current;
      await exportAllStoreData({
        materials: snapshot.materials,
        transactions: snapshot.transactions,
        expenses: snapshot.expenses,
        customers: snapshot.customers,
        deposits: snapshot.deposits,
        purchases: snapshot.purchases,
        config: snapshot.config,
        employees: snapshot.employees,
        attendanceRecords: snapshot.attendanceRecords,
        kasbonRecords: snapshot.kasbonRecords,
        payrollRecords: snapshot.payrollRecords,
      }, spreadsheetId);
      localStorage.setItem('tberina_sheets_last_sync_at', new Date().toISOString());
      localStorage.removeItem('tberina_sheets_sync_error');
      window.dispatchEvent(new CustomEvent('tberina:sheets-sync', {
        detail: { status: 'synced', at: new Date().toISOString() },
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal menyinkronkan Google Sheets.';
      localStorage.setItem('tberina_sheets_sync_error', message);
      window.dispatchEvent(new CustomEvent('tberina:sheets-sync', {
        detail: { status: 'error', message },
      }));
      console.warn('Automatic Google Sheets sync failed:', error);
    } finally {
      isSheetsExportingRef.current = false;
      if (sheetsExportQueuedRef.current) {
        sheetsExportQueuedRef.current = false;
        window.setTimeout(() => { void runAutomaticSheetsExport(); }, 700);
      }
    }
  };

  const applyHydratedUpdates = (updates: Partial<StoreDatasetSnapshot>) => {
    const keys = Object.keys(updates) as DatasetKey[];
    if (keys.length === 0) return;

    isHydratingFromCloudRef.current = true;
    for (const key of keys) {
      prevSerializedRef.current[key] = JSON.stringify(updates[key]);
    }

    if (updates.materials) setMaterials(updates.materials);
    if (updates.customers) setCustomers(updates.customers);
    if (updates.transactions) setTransactions(updates.transactions);
    if (updates.expenses) setExpenses(updates.expenses);
    if (updates.config) setConfig(updates.config);
    if (updates.deposits) setDeposits(updates.deposits);
    if (updates.users) setUsers(updates.users);
    if (updates.employees) setEmployees(updates.employees);
    if (updates.employeeRoles) setEmployeeRoles(updates.employeeRoles);
    if (updates.attendanceRecords) setAttendanceRecords(updates.attendanceRecords);
    if (updates.kasbonRecords) setKasbonRecords(updates.kasbonRecords);
    if (updates.payrollRecords) setPayrollRecords(updates.payrollRecords);
    if (updates.purchases) setPurchases(updates.purchases);
    if (updates.categories) setCategories(updates.categories);
    if (updates.zones) setZones(updates.zones);
    if (updates.areaRules) setAreaRules(updates.areaRules);
    if (updates.pricingConfig) setPricingConfig(updates.pricingConfig);
    if (updates.quotations) setQuotations(updates.quotations);

    setTimeout(() => {
      isHydratingFromCloudRef.current = false;
    }, 80);
  };

  const runCloudSyncCycle = async (
    session: PersistentGmailSession | null,
    reconcileRemoteFirst: boolean
  ) => {
    if (!session || isSyncingRef.current) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      const count = getPendingDirtyKeys(session.uid).length;
      setPendingSyncCount(count);
      setSyncState(count > 0 ? 'pending' : 'idle');
      return;
    }
    if (session.uid.startsWith('local_')) {
      saveAccountVaultSnapshot({
        ownerUid: session.uid,
        ownerEmail: session.email,
        displayName: session.displayName,
        snapshot: snapshotRef.current,
      });
      setPendingSyncCount(0);
      setSyncState('synced');
      return;
    }
    if (!auth.currentUser || auth.currentUser.uid !== session.uid) {
      return;
    }

    isSyncingRef.current = true;
    setSyncState('syncing');

    try {
      let keysToPush: DatasetKey[] | undefined;

      if (reconcileRemoteFirst) {
        const { hydratedUpdates, missingOrNewerLocalKeys } =
          await pullAndReconcileCloudData({
            ownerUid: session.uid,
            ownerEmail: session.email,
            displayName: session.displayName,
            localSnapshot: snapshotRef.current,
          });

        if (Object.keys(hydratedUpdates).length > 0) {
          applyHydratedUpdates(hydratedUpdates);
        }

        if (missingOrNewerLocalKeys.length > 0) {
          markDatasetsDirty(session.uid, missingOrNewerLocalKeys);
          keysToPush = missingOrNewerLocalKeys;
        }
      }

      // Allow any hydrated React state commit a brief tick before pushing remaining dirty keys
      const flushResult = await flushPendingCloudSync({
        ownerUid: session.uid,
        ownerEmail: session.email,
        displayName: session.displayName,
        snapshot: snapshotRef.current,
        keysOverride: keysToPush,
      });

      setPendingSyncCount(flushResult.pendingCount);
      setSyncState(flushResult.pendingCount > 0 ? 'pending' : 'synced');
    } catch (err) {
      console.error('Auto cloud sync error:', err);
      setSyncState('error');
    } finally {
      isSyncingRef.current = false;
    }
  };

  useEffect(() => {
    void testConnection();
  }, []);

  // Permanently preserve Google Mail login session across offline/reloads unless explicitly logged out
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      const savedSession = googleSessionRef.current;
      if (fbUser && fbUser.email) {
        const cleanEmail = fbUser.email.trim().toLowerCase();
        const sessionObj: PersistentGmailSession =
          savedSession && savedSession.uid === fbUser.uid
            ? savedSession
            : {
                uid: fbUser.uid,
                email: cleanEmail,
                displayName: fbUser.displayName || cleanEmail.split('@')[0] || 'Pengguna Google',
                photoUrl: fbUser.photoURL || undefined,
                loggedInAt: new Date().toISOString(),
              };

        if (!savedSession) {
          persistGmailSessionOwner(sessionObj);
          setPersistentGoogleSession(sessionObj);
        }

        setCurrentUser((prev) => {
          if (prev) return prev;
          const resolved = resolveGmailUserAccount({
            users: snapshotRef.current.users,
            firebaseUid: fbUser.uid,
            email: cleanEmail,
            displayName: sessionObj.displayName,
            userAccessConfigured: isUserAccessConfigured(snapshotRef.current.config),
          });
          return resolved.user;
        });

        void runCloudSyncCycle(sessionObj, true);
      }
    });

    const handleBackOnline = () => {
      const activeSession = googleSessionRef.current;
      if (activeSession) {
        void runCloudSyncCycle(activeSession, false);
      }
    };

    window.addEventListener('online', handleBackOnline);
    return () => {
      unsubscribe();
      window.removeEventListener('online', handleBackOnline);
    };
  }, []);

  // Offline-first dirty change tracker & automatic debounced cloud sync
  useEffect(() => {
    if (!hasInitializedSnapshotRef.current) {
      for (const key of ALL_DATASET_KEYS) {
        prevSerializedRef.current[key] = JSON.stringify(currentSnapshot[key]);
      }
      hasInitializedSnapshotRef.current = true;
      return;
    }

    if (isHydratingFromCloudRef.current) return;

    const changedKeys: DatasetKey[] = [];
    for (const key of ALL_DATASET_KEYS) {
      const serialized = JSON.stringify(currentSnapshot[key]);
      if (serialized !== prevSerializedRef.current[key]) {
        prevSerializedRef.current[key] = serialized;
        changedKeys.push(key);
      }
    }

    if (changedKeys.length === 0) return;

    const activeSession = persistentGoogleSession;
    if (!activeSession) return;

    saveAccountVaultSnapshot({
      ownerUid: activeSession.uid,
      ownerEmail: activeSession.email,
      displayName: activeSession.displayName,
      snapshot: currentSnapshot,
    });
    markDatasetsDirty(activeSession.uid, changedKeys);
    setPendingSyncCount(getPendingDirtyKeys(activeSession.uid).length);

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setSyncState('pending');
      return;
    }

    if (syncDebounceTimerRef.current) {
      clearTimeout(syncDebounceTimerRef.current);
    }

    syncDebounceTimerRef.current = setTimeout(() => {
      void (async () => {
        await runCloudSyncCycle(activeSession, false);
        // Google Sheets is a reporting/backup mirror. Firestore remains the live transactional source.
        await runAutomaticSheetsExport();
      })();
    }, 1200);

    return () => {
      if (syncDebounceTimerRef.current) {
        clearTimeout(syncDebounceTimerRef.current);
      }
    };
  }, [
    materials,
    customers,
    transactions,
    expenses,
    config,
    deposits,
    users,
    employees,
    employeeRoles,
    attendanceRecords,
    kasbonRecords,
    payrollRecords,
    purchases,
    categories,
    zones,
    areaRules,
    pricingConfig,
    quotations,
    persistentGoogleSession,
  ]);

  // Synchronize States to Local Storage on Change
  useEffect(() => {
    localStorage.setItem('tberina_materials', JSON.stringify(materials));
  }, [materials]);

  useEffect(() => {
    localStorage.setItem('tberina_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('tberina_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('tberina_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('tberina_config', JSON.stringify(config));
  }, [config]);

  useEffect(() => {
    localStorage.setItem('tberina_deposits', JSON.stringify(deposits));
  }, [deposits]);

  useEffect(() => {
    localStorage.setItem('tberina_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    persistAuthenticatedUser(currentUser);
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('tberina_employees', JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem('tberina_employee_roles', JSON.stringify(employeeRoles));
  }, [employeeRoles]);

  useEffect(() => {
    localStorage.setItem('tberina_attendance', JSON.stringify(attendanceRecords));
  }, [attendanceRecords]);

  useEffect(() => {
    localStorage.setItem('tberina_kasbon', JSON.stringify(kasbonRecords));
  }, [kasbonRecords]);

  useEffect(() => {
    localStorage.setItem('tberina_payrolls', JSON.stringify(payrollRecords));
  }, [payrollRecords]);

  useEffect(() => {
    localStorage.setItem('tberina_purchases', JSON.stringify(purchases));
  }, [purchases]);

  useEffect(() => {
    localStorage.setItem('tberina_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('tberina_delivery_zones', JSON.stringify(zones));
  }, [zones]);

  useEffect(() => {
    localStorage.setItem('tberina_area_rules', JSON.stringify(areaRules));
  }, [areaRules]);

  useEffect(() => {
    localStorage.setItem('tberina_distance_pricing_config', JSON.stringify(pricingConfig));
  }, [pricingConfig]);

  useEffect(() => {
    localStorage.setItem('tberina_quotations', JSON.stringify(quotations));
  }, [quotations]);

  // Calculate low stock notification statistics
  const lowStockMaterials = materials.filter(item => item.stock <= item.minStock);
  const lowStockCount = lowStockMaterials.length;

  // Restore/Import database backup callback (invoked by BackupView)
  const handleRestoreDatabase = (data: {
    materials: Material[];
    customers: Customer[];
    transactions: Transaction[];
    expenses: Expense[];
    config: StoreConfig;
    purchases?: PurchaseOrder[];
    quotations?: Quotation[];
    zones?: DeliveryZone[];
    areaRules?: AreaPricingRule[];
    pricingConfig?: DistancePricingConfig;
  }) => {
    setMaterials(data.materials);
    setCustomers(data.customers);
    setTransactions(data.transactions);
    setExpenses(data.expenses);
    setConfig(data.config);
    if (data.purchases) {
      setPurchases(data.purchases);
    }
    if (data.quotations) {
      setQuotations(data.quotations);
    }
    if (data.zones) {
      setZones(data.zones);
    }
    if (data.areaRules) {
      setAreaRules(data.areaRules);
    }
    if (data.pricingConfig) {
      setPricingConfig(data.pricingConfig);
    }
  };

  // Edit & Reconcile Transaction History (Stock, Beli Titip Deposit, and Customer Debt)
  const handleUpdateTransaction = (originalTx: Transaction, updatedTx: Transaction) => {
    const { nextMaterials, nextCustomers, nextDeposits } = applyEditedTransactionEffects({
      originalTx,
      updatedTx,
      materials,
      customers,
      deposits,
    });
    setTransactions((prev) => prev.map((t) => (t.id === updatedTx.id ? updatedTx : t)));
    setMaterials(nextMaterials);
    setCustomers(nextCustomers);
    setDeposits(nextDeposits);
  };

  // Save fleet vehicle plates / drivers so Surat Jalan never needs retyping
  const handleSaveVehicles = (vehicles: SavedFleetVehicle[]) => {
    persistSavedVehicles(vehicles);
    setConfig((prev) => ({ ...prev, savedVehicles: vehicles }));
  };

  // Update delivery info snapshot when user edits driver/plate inside Surat Jalan modal
  const handleUpdateReceiptDeliveryInfo = (
    txId: string,
    vehicleNumber: string,
    driverName: string,
    customerAddress: string,
    notes: string
  ) => {
    setTransactions((prev) =>
      prev.map((t) =>
        t.id === txId
          ? {
              ...t,
              vehicleNumber: vehicleNumber || undefined,
              driverName: driverName || undefined,
              customerAddress: customerAddress || t.customerAddress,
              notes: notes || t.notes,
            }
          : t
      )
    );
    setActiveReceipt((prev) =>
      prev && prev.id === txId
        ? {
            ...prev,
            vehicleNumber: vehicleNumber || undefined,
            driverName: driverName || undefined,
            customerAddress: customerAddress || prev.customerAddress,
            notes: notes || prev.notes,
          }
        : prev
    );
  };

  // Helper to reprint from history list
  const handleReprint = (tx: Transaction) => {
    setActiveReceipt(tx);
  };

  const handleSelectUserToSwitch = (user: UserAccount) => {
    if (currentUser && user.id === currentUser.id) {
      setIsSwitchUserOpen(false);
      return;
    }
    setSelectedSwitchUser(user);
    setEnteredPin('');
    setPinError(false);
  };

  const handleLogout = () => {
    if (syncDebounceTimerRef.current) {
      clearTimeout(syncDebounceTimerRef.current);
    }
    setCurrentUser(null);
    persistAuthenticatedUser(null);
    setPersistentGoogleSession(null);
    persistGmailSessionOwner(null);
    setPendingSyncCount(0);
    setSyncState('idle');
    void signOutFirebaseAuth();
    setActiveReceipt(null);
    setIsReceiptSettingsOpen(false);
    setIsSwitchUserOpen(false);
    setSelectedSwitchUser(null);
    setSidebarOpen(false);
    setActiveTab('home');
  };

  const handleRegisterOrUpdateUser = (registeredUser: UserAccount) => {
    setUsers((prev) => {
      const existsIdx = prev.findIndex(
        (u) =>
          u.id === registeredUser.id ||
          (registeredUser.email &&
            u.email &&
            u.email.trim().toLowerCase() === registeredUser.email.trim().toLowerCase())
      );
      if (existsIdx >= 0) {
        return prev.map((u, idx) => (idx === existsIdx ? registeredUser : u));
      }
      return [...prev, registeredUser];
    });
  };

  const handleKeyPress = (num: string) => {
    if (enteredPin.length < 4) {
      const newPin = enteredPin + num;
      setEnteredPin(newPin);
      
      if (newPin.length === 4) {
        if (selectedSwitchUser && newPin === selectedSwitchUser.pin) {
          setCurrentUser(selectedSwitchUser);
          setSelectedSwitchUser(null);
          setIsSwitchUserOpen(false);
          setEnteredPin('');
          setActiveTab('home');
        } else {
          setPinError(true);
          setTimeout(() => {
            setEnteredPin('');
            setPinError(false);
          }, 1000);
        }
      }
    }
  };

  const handleBackspace = () => {
    setEnteredPin(prev => prev.slice(0, -1));
  };

  const userAccessActive = isUserAccessConfigured(config);
  const effectiveUser = resolveEffectiveUserAccount(currentUser, config);

  useEffect(() => {
    if (effectiveUser && !isTabAllowedForUser(effectiveUser, activeTab, config)) {
      setActiveTab('home');
    }
  }, [effectiveUser, activeTab, config]);

  const handleBindAndSyncAccount = async (params: {
    firebaseUser: User | null;
    uid: string;
    email: string;
    displayName: string;
    photoUrl?: string;
    resolvedUser?: UserAccount;
    isAccountChangeInApp?: boolean;
  }) => {
    const resolvedUid = params.firebaseUser?.uid || params.uid;
    const cleanEmail = params.email.trim().toLowerCase();
    const nextSession: PersistentGmailSession = {
      uid: resolvedUid,
      email: cleanEmail,
      displayName: params.displayName,
      photoUrl: params.photoUrl,
      loggedInAt: new Date().toISOString(),
    };

    const nextConfig: StoreConfig = {
      ...snapshotRef.current.config,
      ownerGmail:
        params.isAccountChangeInApp ||
        !snapshotRef.current.config.ownerGmail ||
        snapshotRef.current.config.ownerGmail === DEFAULT_OWNER_GMAIL ||
        !snapshotRef.current.config.initialSyncEmail
          ? cleanEmail
          : snapshotRef.current.config.ownerGmail,
      initialSyncEmail:
        params.isAccountChangeInApp || !snapshotRef.current.config.initialSyncEmail
          ? cleanEmail
          : snapshotRef.current.config.initialSyncEmail,
      initialSyncUid:
        params.isAccountChangeInApp || !snapshotRef.current.config.initialSyncUid
          ? resolvedUid
          : snapshotRef.current.config.initialSyncUid,
    };

    const updatedSnapshot: StoreDatasetSnapshot = {
      ...snapshotRef.current,
      config: nextConfig,
    };
    snapshotRef.current = updatedSnapshot;

    const hadExistingVault = Boolean(loadAccountVaultSnapshot(resolvedUid));
    persistGmailSessionOwner(nextSession);
    setPersistentGoogleSession(nextSession);
    setConfig(nextConfig);

    if (params.resolvedUser) {
      handleRegisterOrUpdateUser(params.resolvedUser);
      setCurrentUser(params.resolvedUser);
    } else if (currentUser) {
      const updatedCurrentUser: UserAccount = {
        ...currentUser,
        email: cleanEmail,
        firebaseUid: resolvedUid,
        authProvider: 'gmail',
      };
      handleRegisterOrUpdateUser(updatedCurrentUser);
      setCurrentUser(updatedCurrentUser);
    }

    // Otomatis simpan & tandai semua dataset + berkas di dalam aplikasi agar tersinkron ke akun tersebut
    if (params.isAccountChangeInApp || !hadExistingVault) {
      prepareAllDataForSyncAccount({
        ownerUid: resolvedUid,
        ownerEmail: cleanEmail,
        displayName: params.displayName,
        snapshot: updatedSnapshot,
      });
    } else {
      saveAccountVaultSnapshot({
        ownerUid: resolvedUid,
        ownerEmail: cleanEmail,
        displayName: params.displayName,
        snapshot: updatedSnapshot,
      });
    }

    const pendingCount = getPendingDirtyKeys(resolvedUid).length;
    setPendingSyncCount(pendingCount);

    if (params.firebaseUser) {
      await runCloudSyncCycle(nextSession, !params.isAccountChangeInApp);
    } else {
      setPendingSyncCount(0);
      setSyncState('synced');
    }
  };

  // STRICT AUTH GATE: When user is NOT logged in, ONLY render the Welcome Dashboard
  // (simple chart, greeting, and initial account creation / login).
  if (!currentUser || !effectiveUser) {
    return (
      <WelcomeDashboard
        config={config}
        users={users}
        transactions={transactions}
        materialsCount={materials.length}
        onGmailLoginSuccess={({ firebaseUser, uid, email, displayName, photoUrl, resolvedUser }) => {
          setActiveTab('home');
          void handleBindAndSyncAccount({
            firebaseUser,
            uid,
            email,
            displayName,
            photoUrl,
            resolvedUser,
            isAccountChangeInApp: false,
          });
        }}
        onPinLoginSuccess={(loggedInUser) => {
          setCurrentUser(loggedInUser);
          setActiveTab('home');
        }}
      />
    );
  }

  return (
    <div className="flex bg-slate-100 min-h-screen text-slate-900">
      
      {/* 1. Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        lowStockCount={lowStockCount}
        allowedTabs={effectiveUser.role === 'owner' ? undefined : effectiveUser.allowedTabs}
        userRole={effectiveUser.role}
        storeName={config.name}
        storeLogoUrl={config.logoUrl}
        onOpenReceiptSettings={() => setIsReceiptSettingsOpen(true)}
        onLogout={handleLogout}
      />

      {/* 2. Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Sticky Header */}
        <header className="sticky top-0 bg-white border-b border-slate-200/80 px-4 md:px-8 flex items-center justify-between z-20 h-14 md:h-16 shadow-xs">
          <div className="flex items-center gap-3 min-w-0">
            {activeTab !== 'home' ? (
              <button
                type="button"
                id="btn-header-back-home"
                onClick={() => setActiveTab('home')}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
              >
                <LayoutGrid className="w-3.5 h-3.5 text-[#0B4A8B]" />
                <span>Menu Utama</span>
              </button>
            ) : (
              <div className="hidden md:block">
                <BrandLogo
                  variant="full"
                  size="sm"
                  storeName={config.name || 'Bangunan POS'}
                  tagline="Material Siap Kirim Kilat"
                  customLogoUrl={config.logoUrl}
                />
              </div>
            )}
            <span className="text-slate-300 font-light hidden sm:inline">|</span>
            <div className="text-xs md:text-sm text-slate-500 font-semibold hidden sm:block truncate">
              {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' })}
            </div>
          </div>

          <div className="flex items-center gap-2.5 md:gap-4 shrink-0">
            {/* Low stock alert */}
            {lowStockCount > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('inventory')}
                className="flex items-center gap-1.5 bg-orange-500 text-white px-2.5 md:px-3 py-1.5 rounded-xl text-[10px] md:text-xs font-bold cursor-pointer hover:bg-orange-600 transition-colors active:scale-95 whitespace-nowrap"
              >
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>{lowStockCount} Stok Kritis</span>
              </button>
            )}

            {/* User Profile Info & Logout on Right */}
            <div className="flex items-center gap-2 border-l border-slate-200 pl-3 md:pl-4">
              {userAccessActive ? (
                <button
                  type="button"
                  onClick={() => setIsSwitchUserOpen(true)}
                  className="flex items-center gap-2.5 cursor-pointer hover:opacity-80 transition-opacity active:scale-95 text-left"
                  title="Ganti Akun Pengguna"
                >
                  <div className="text-right hidden xs:block">
                    <div className="text-xs md:text-sm font-bold text-slate-800">{effectiveUser.username}</div>
                    <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wide">{effectiveUser.role}</div>
                  </div>
                  <div className="w-9 h-9 rounded-full bg-[#0B4A8B] text-white flex items-center justify-center font-bold text-xs font-sans">
                    {effectiveUser.username.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                </button>
              ) : (
                <div className="flex items-center gap-2.5 text-left">
                  <div className="text-right hidden xs:block">
                    <div className="text-xs md:text-sm font-bold text-slate-800">{effectiveUser.username}</div>
                    <div className="text-[10px] text-slate-500 font-medium truncate max-w-[160px]">
                      {persistentGoogleSession?.email || effectiveUser.email || effectiveUser.role}
                    </div>
                  </div>
                  <div className="w-9 h-9 rounded-full bg-[#0B4A8B] text-white flex items-center justify-center font-bold text-xs font-sans">
                    {effectiveUser.username.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                </div>
              )}

              <button
                id="btn-logout-header"
                type="button"
                onClick={handleLogout}
                className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/80 transition-colors cursor-pointer"
                title="Keluar & Kunci Aplikasi"
                aria-label="Keluar Aplikasi"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Dynamic Tab Workspace Container */}
        <main className="p-3 sm:p-4 md:p-6 lg:p-8 flex-1 overflow-y-auto mt-14 md:mt-0 pb-24 md:pb-8">
          <Suspense
            fallback={
              <div className="flex items-center justify-center py-20">
                <div className="flex items-center gap-3 bg-white px-5 py-3 rounded-2xl shadow-sm border border-slate-200 text-xs font-bold text-slate-600">
                  <div className="w-4 h-4 border-2 border-[#0B4A8B] border-t-transparent rounded-full animate-spin" />
                  <span>Memuat modul...</span>
                </div>
              </div>
            }
          >
            <div className="h-full">
              {activeTab === 'home' && (
                <MenuGridView
                  currentUser={effectiveUser}
                  config={config}
                  onSelectFeature={(tabId) => setActiveTab(tabId)}
                  onOpenSwitchUser={() => {
                    if (userAccessActive) {
                      setIsSwitchUserOpen(true);
                    } else {
                      setActiveTab('backup');
                    }
                  }}
                  onLogout={handleLogout}
                  stats={{
                    materialsCount: materials.length,
                    lowStockCount,
                    customersCount: customers.length,
                    transactionsCount: transactions.length,
                    purchasesCount: purchases.length,
                    activeDepositsCount: deposits.filter((d) => d.status === 'Aktif').length,
                    employeesCount: employees.length,
                    expensesCount: expenses.length,
                    activeZonesCount: zones.filter((z) => z.isActive).length,
                    quotationsCount: quotations.length,
                  }}
                />
              )}
              {activeTab === 'cashier' && (
                <CashierView
                  materials={materials}
                  setMaterials={setMaterials}
                  customers={customers}
                  setCustomers={setCustomers}
                  transactions={transactions}
                  setTransactions={setTransactions}
                  onCheckoutSuccess={(tx) => {
                    if (prefillQuotation) {
                      setQuotations((prev) =>
                        prev.map((q) =>
                          q.id === prefillQuotation.id
                            ? {
                                ...q,
                                status: 'Disetujui',
                                convertedInvoiceNumber: tx.invoiceNumber,
                                updatedAt: new Date().toISOString(),
                              }
                            : q
                        )
                      );
                    }
                    setActiveReceipt(tx);
                  }}
                  setDeposits={setDeposits}
                  deposits={deposits}
                  categories={categories}
                  zones={zones}
                  areaRules={areaRules}
                  pricingConfig={pricingConfig}
                  currentUser={effectiveUser}
                  users={users}
                  prefillQuotation={prefillQuotation}
                  onClearPrefillQuotation={() => setPrefillQuotation(null)}
                  config={config}
                  onSaveVehicles={handleSaveVehicles}
                />
              )}

              {activeTab === 'quotations' && (
                <QuotationView
                  quotations={quotations}
                  setQuotations={setQuotations}
                  materials={materials}
                  customers={customers}
                  zones={zones}
                  areaRules={areaRules}
                  pricingConfig={pricingConfig}
                  config={config}
                  onConvertToCashier={(q) => {
                    setPrefillQuotation(q);
                    setActiveTab('cashier');
                  }}
                />
              )}

              {activeTab === 'inventory' && (
                <InventoryView
                  materials={materials}
                  setMaterials={setMaterials}
                  categories={categories}
                  setCategories={setCategories}
                  deposits={deposits}
                  onNavigateToSheets={() => setActiveTab('sheets')}
                  onSelectForPos={() => setActiveTab('cashier')}
                />
              )}

              {activeTab === 'purchases' && (
                <PurchaseView
                  materials={materials}
                  setMaterials={setMaterials}
                  purchases={purchases}
                  setPurchases={setPurchases}
                  config={config}
                />
              )}

              {activeTab === 'customers' && (
                <CustomerView
                  customers={customers}
                  setCustomers={setCustomers}
                  setTransactions={setTransactions as any}
                  zones={zones}
                  areaRules={areaRules}
                />
              )}

              {activeTab === 'deposit' && (
                <DepositView
                  deposits={deposits}
                  setDeposits={setDeposits}
                  customers={customers}
                  materials={materials}
                  setMaterials={setMaterials}
                  config={config}
                  onSaveVehicles={handleSaveVehicles}
                />
              )}

              {activeTab === 'expenses' && (
                <ExpensesView
                  expenses={expenses}
                  setExpenses={setExpenses}
                />
              )}

              {activeTab === 'attendance' && (
                <EmployeeAttendanceView
                  employees={employees}
                  setEmployees={setEmployees}
                  employeeRoles={employeeRoles}
                  setEmployeeRoles={setEmployeeRoles}
                  attendanceRecords={attendanceRecords}
                  setAttendanceRecords={setAttendanceRecords}
                  kasbonRecords={kasbonRecords}
                  setKasbonRecords={setKasbonRecords}
                  payrollRecords={payrollRecords}
                  setPayrollRecords={setPayrollRecords}
                  expenses={expenses}
                  setExpenses={setExpenses}
                  config={config}
                />
              )}

              {activeTab === 'sop' && (
                <SOPView employees={employees} />
              )}

              {activeTab === 'reports' && (
                <ReportsView
                  transactions={transactions}
                  expenses={expenses}
                  config={config}
                  payrolls={payrollRecords}
                  purchases={purchases}
                  zones={zones}
                  materials={materials}
                  customers={customers}
                  onUpdateTransaction={handleUpdateTransaction}
                  onReprintTransaction={handleReprint}
                  onNavigateToSheets={() => setActiveTab('sheets')}
                  onNavigateToExcelUpload={() => setActiveTab('excel_upload')}
                  canAccessExcelUpload={effectiveUser.role === 'owner' || effectiveUser.allowedTabs?.includes('excel_upload') || effectiveUser.allowedTabs?.includes('bulk_upload')}
                />
              )}

              {activeTab === 'pricing_settings' && (
                <DistancePricingView
                  currentUser={effectiveUser}
                  zones={zones}
                  setZones={setZones}
                  areaRules={areaRules}
                  setAreaRules={setAreaRules}
                  pricingConfig={pricingConfig}
                  setPricingConfig={setPricingConfig}
                  materials={materials}
                  setMaterials={setMaterials}
                  customers={customers}
                  setCustomers={setCustomers}
                />
              )}

              {activeTab === 'sheets' && (
                <GoogleSheetsView
                  materials={materials}
                  setMaterials={setMaterials}
                  customers={customers}
                  transactions={transactions}
                  expenses={expenses}
                  deposits={deposits}
                  purchases={purchases}
                  employees={employees}
                  attendanceRecords={attendanceRecords}
                  kasbonRecords={kasbonRecords}
                  payrollRecords={payrollRecords}
                  config={config}
                  setConfig={setConfig}
                />
              )}

              {activeTab === 'excel_upload' && (
                <ExcelUploadView
                  materials={materials}
                  setMaterials={setMaterials}
                  customers={customers}
                  setCustomers={setCustomers}
                  transactions={transactions}
                  setTransactions={setTransactions}
                  currentUser={effectiveUser}
                  onNavigateToReports={() => setActiveTab('reports')}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsView
                  config={config}
                  setConfig={setConfig}
                  currentUser={effectiveUser}
                  onNavigateTab={setActiveTab}
                />
              )}

              {activeTab === 'backup' && (
                <BackupView
                  materials={materials}
                  customers={customers}
                  transactions={transactions}
                  expenses={expenses}
                  config={config}
                  setConfig={setConfig}
                  purchases={purchases}
                  quotations={quotations}
                  zones={zones}
                  areaRules={areaRules}
                  pricingConfig={pricingConfig}
                  onRestoreDatabase={handleRestoreDatabase}
                  users={users}
                  setUsers={setUsers}
                  onOpenReceiptSettings={() => setIsReceiptSettingsOpen(true)}
                  onNavigateToSheets={() => setActiveTab('sheets')}
                  syncSession={persistentGoogleSession}
                  syncState={syncState}
                  pendingSyncCount={pendingSyncCount}
                  onSyncNow={async () => {
                    if (!persistentGoogleSession) return;
                    prepareAllDataForSyncAccount({
                      ownerUid: persistentGoogleSession.uid,
                      ownerEmail: persistentGoogleSession.email,
                      displayName: persistentGoogleSession.displayName,
                      snapshot: snapshotRef.current,
                    });
                    setPendingSyncCount(getPendingDirtyKeys(persistentGoogleSession.uid).length);
                    if (auth.currentUser && auth.currentUser.uid === persistentGoogleSession.uid) {
                      await runCloudSyncCycle(persistentGoogleSession, false);
                    } else {
                      setSyncState('synced');
                    }
                  }}
                  onChangeSyncAccount={async (params) => {
                    await handleBindAndSyncAccount({
                      ...params,
                      isAccountChangeInApp: true,
                    });
                  }}
                />
              )}
            </div>
          </Suspense>
        </main>
      </div>

      {/* Offline Connectivity & Google Mail Auto-Sync Indicator */}
      <OfflineIndicator
        syncState={syncState}
        pendingCount={pendingSyncCount}
        connectedEmail={persistentGoogleSession?.email}
      />

      {/* 3. Global Print Modal (Thermal Struk & Surat Jalan) */}
      <Suspense fallback={null}>
        {activeReceipt && (
          <ReceiptModal
            transaction={activeReceipt}
            config={config}
            onClose={() => setActiveReceipt(null)}
            onSaveVehicles={handleSaveVehicles}
            onUpdateDeliveryInfo={handleUpdateReceiptDeliveryInfo}
            onOpenReceiptSettings={() => {
              setActiveReceipt(null);
              setActiveTab('settings');
            }}
          />
        )}
      </Suspense>

      {/* 4. Thermal Receipt & Store Logo Settings Modal */}
      <Suspense fallback={null}>
        {isReceiptSettingsOpen && (
          <ReceiptSettingsModal
            config={config}
            setConfig={setConfig}
            onClose={() => setIsReceiptSettingsOpen(false)}
          />
        )}
      </Suspense>

      {/* 4. Multi-User Selector Overlay */}
      <AnimatePresence>
        {isSwitchUserOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 max-w-sm w-full border border-slate-100 shadow-2xl space-y-6 font-sans text-center"
            >
              <div className="flex flex-col items-center gap-2.5">
                <BrandLogo
                  variant="full"
                  size="md"
                  storeName={config.name || 'Bangunan POS'}
                  tagline="Material Siap Kirim Kilat"
                  customLogoUrl={config.logoUrl}
                />
                <h3 className="font-sans font-black text-base text-slate-900 pt-1">Masuk / Ganti Akun Pengguna</h3>
                <p className="text-xs text-slate-500">Pilih pengguna untuk masuk ke Menu Grid 4×2</p>
              </div>

              {/* Users account lists */}
              <div className="space-y-2 text-left">
                {users.map(u => {
                  const isActive = u.id === currentUser.id;
                  return (
                    <button
                      key={u.id}
                      onClick={() => handleSelectUserToSwitch(u)}
                      className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between transition-all
                        ${isActive 
                          ? 'bg-amber-500/5 border-amber-400' 
                          : 'bg-slate-50 border-slate-100 hover:bg-slate-100'
                        }
                      `}
                    >
                      <div>
                        <div className="text-sm font-bold text-slate-950 flex items-center gap-2">
                          {u.username}
                          {isActive && (
                            <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">{u.role}</span>
                      </div>

                      <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest">
                        {isActive ? 'Aktif' : 'Pilih ➜'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setIsSwitchUserOpen(false)}
                  className="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-2xl text-xs transition-colors cursor-pointer"
                >
                  Batal / Tutup
                </button>
                <button
                  id="btn-logout-modal"
                  type="button"
                  onClick={handleLogout}
                  className="py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-2xl text-xs border border-rose-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Keluar</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. Tactile PIN Entry Keyboard Overlay */}
      <AnimatePresence>
        {selectedSwitchUser && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-55">
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              className="bg-white rounded-3xl p-6 max-w-xs w-full shadow-2xl text-center space-y-6"
            >
              <div className="flex flex-col items-center gap-1">
                <Lock className="w-8 h-8 text-amber-500 mb-1" />
                <h4 className="font-sans font-black text-md text-slate-900">Verifikasi PIN Otoritas</h4>
                <p className="text-xs text-slate-400">Masuk sebagai <strong className="text-slate-800">{selectedSwitchUser.username}</strong></p>
              </div>

              {/* PIN Code Circles */}
              <div className="flex justify-center gap-4 py-2">
                {[0, 1, 2, 3].map((idx) => (
                  <div 
                    key={idx} 
                    className={`w-4 h-4 rounded-full border-2 transition-all duration-150
                      ${enteredPin.length > idx 
                        ? 'bg-amber-500 border-amber-500 scale-110 shadow-sm shadow-amber-500/20' 
                        : 'border-slate-300'
                      }
                      ${pinError ? 'bg-red-500 border-red-500 animate-pulse' : ''}
                    `}
                  />
                ))}
              </div>

              {pinError && (
                <div className="text-xs text-red-600 font-bold flex items-center justify-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5" /> PIN Salah! Silakan coba lagi.
                </div>
              )}

              {/* Tactile Keypad */}
              <div className="grid grid-cols-3 gap-3 max-w-[200px] mx-auto pt-2">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
                  <button
                    key={num}
                    onClick={() => handleKeyPress(num)}
                    className="w-12 h-12 bg-slate-50 hover:bg-slate-100 active:bg-slate-200 border border-slate-200/50 rounded-full font-mono text-base font-black text-slate-800 transition-colors flex items-center justify-center shadow-xs"
                  >
                    {num}
                  </button>
                ))}
                <button
                  onClick={() => setSelectedSwitchUser(null)}
                  className="w-12 h-12 bg-red-50 hover:bg-red-100 text-red-600 font-black rounded-full text-[10px] transition-colors flex items-center justify-center"
                >
                  BATAL
                </button>
                <button
                  onClick={() => handleKeyPress('0')}
                  className="w-12 h-12 bg-slate-50 hover:bg-slate-100 active:bg-slate-200 border border-slate-200/50 rounded-full font-mono text-base font-black text-slate-800 transition-colors flex items-center justify-center shadow-xs"
                >
                  0
                </button>
                <button
                  onClick={handleBackspace}
                  className="w-12 h-12 bg-amber-50 hover:bg-amber-100 text-amber-700 font-black rounded-full text-[10px] transition-colors flex items-center justify-center"
                >
                  HAPUS
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
