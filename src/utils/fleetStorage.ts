import { SavedFleetVehicle, StoreConfig } from '../types';

export const FLEET_STORAGE_KEY = 'tberina_saved_vehicles';

export const DEFAULT_FLEET_VEHICLES: SavedFleetVehicle[] = [
  {
    id: 'fleet_1',
    vehicleNumber: 'AB 8452 XY',
    driverName: 'Pak Joko',
    label: 'Truk Colt Diesel',
    isDefault: true,
  },
  {
    id: 'fleet_2',
    vehicleNumber: 'AB 1234 EX',
    driverName: 'Slamet',
    label: 'Pick Up L300',
    isDefault: false,
  },
];

export function loadSavedVehicles(config?: StoreConfig): SavedFleetVehicle[] {
  if (config?.savedVehicles && config.savedVehicles.length > 0) {
    return config.savedVehicles;
  }
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(FLEET_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    }
  } catch {
    // ignore storage read error
  }
  return DEFAULT_FLEET_VEHICLES;
}

export function persistSavedVehicles(vehicles: SavedFleetVehicle[]): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(FLEET_STORAGE_KEY, JSON.stringify(vehicles));
    }
  } catch {
    // ignore storage write error
  }
}

export function getDefaultVehicle(list: SavedFleetVehicle[]): SavedFleetVehicle | undefined {
  return list.find((v) => v.isDefault) || list[0];
}

export function upsertSavedVehicle(
  list: SavedFleetVehicle[],
  input: { vehicleNumber: string; driverName: string; label?: string; makeDefault?: boolean }
): SavedFleetVehicle[] {
  const cleanPlate = input.vehicleNumber.trim().toUpperCase();
  const cleanDriver = input.driverName.trim();
  if (!cleanPlate) return list;

  const existingIdx = list.findIndex(
    (v) => v.vehicleNumber.trim().toUpperCase() === cleanPlate
  );

  let next: SavedFleetVehicle[];
  if (existingIdx >= 0) {
    next = list.map((v, idx) => {
      if (idx === existingIdx) {
        return {
          ...v,
          vehicleNumber: cleanPlate,
          driverName: cleanDriver || v.driverName,
          label: input.label !== undefined ? input.label.trim() || undefined : v.label,
          isDefault: input.makeDefault !== undefined ? input.makeDefault : v.isDefault,
        };
      }
      return input.makeDefault ? { ...v, isDefault: false } : v;
    });
  } else {
    const newEntry: SavedFleetVehicle = {
      id: `fleet_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      vehicleNumber: cleanPlate,
      driverName: cleanDriver || 'Sopir Toko',
      label: input.label?.trim() || undefined,
      isDefault: Boolean(input.makeDefault || list.length === 0),
    };
    const cleared = newEntry.isDefault
      ? list.map((v) => ({ ...v, isDefault: false }))
      : list;
    next = [newEntry, ...cleared];
  }

  persistSavedVehicles(next);
  return next;
}

export function setDefaultSavedVehicle(
  list: SavedFleetVehicle[],
  id: string
): SavedFleetVehicle[] {
  const next = list.map((v) => ({
    ...v,
    isDefault: v.id === id,
  }));
  persistSavedVehicles(next);
  return next;
}

export function removeSavedVehicle(
  list: SavedFleetVehicle[],
  id: string
): SavedFleetVehicle[] {
  const filtered = list.filter((v) => v.id !== id);
  if (filtered.length > 0 && !filtered.some((v) => v.isDefault)) {
    filtered[0] = { ...filtered[0], isDefault: true };
  }
  persistSavedVehicles(filtered);
  return filtered;
}
