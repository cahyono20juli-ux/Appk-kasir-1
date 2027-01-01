import React, { useEffect, useMemo, useState } from 'react';
import {
  ShoppingCart, Package, Truck, Users, ClipboardList, UserCheck, BarChart3,
  Receipt, MapPin, FileSpreadsheet, FileUp, Settings, Database, SlidersHorizontal,
  ArrowLeft, ArrowRight, Eye, EyeOff, RotateCcw, Check, ChevronLeft, ChevronRight,
  ArrowLeftRight, LayoutGrid, KeyRound, Edit3, X, FileText, LogOut
} from 'lucide-react';
import { StoreConfig, UserAccount } from '../types';
import { resolveBrandLogoUrl } from './BrandLogo';

export interface MenuFeatureDefinition {
  id: string;
  defaultLabel: string;
  defaultSubtitle: string;
  defaultColor: TileColorKey;
  ownerOnly?: boolean;
  iconKey: string;
}

export type TileColorKey =
  | 'blue'
  | 'green'
  | 'orange'
  | 'slate'
  | 'teal'
  | 'amber'
  | 'indigo'
  | 'rose';

export interface UserMenuTilePref {
  id: string;
  order: number;
  visible: boolean;
  customLabel?: string;
  customSubtitle?: string;
  customColor?: TileColorKey;
}

export type GridLayoutMode = 'grid-4x2' | 'grid-all' | 'grid-2x4' | 'grid-2x2';

export interface UserMenuPreferences {
  layoutMode: GridLayoutMode;
  tiles: UserMenuTilePref[];
}

const COLOR_STYLES: Record<
  TileColorKey,
  { name: string; iconBg: string; iconText: string; hoverBorder: string; accentBar: string }
> = {
  blue: {
    name: 'Biru',
    iconBg: 'bg-[#184070]/10',
    iconText: 'text-[#184070]',
    hoverBorder: 'hover:border-[#184070]/50',
    accentBar: 'bg-[#184070]',
  },
  green: {
    name: 'Hijau',
    iconBg: 'bg-[#78C038]/15',
    iconText: 'text-[#4F8E20]',
    hoverBorder: 'hover:border-[#78C038]/60',
    accentBar: 'bg-[#78C038]',
  },
  orange: {
    name: 'Oranye',
    iconBg: 'bg-orange-50',
    iconText: 'text-orange-600',
    hoverBorder: 'hover:border-orange-300',
    accentBar: 'bg-orange-500',
  },
  slate: {
    name: 'Abu',
    iconBg: 'bg-slate-100',
    iconText: 'text-slate-700',
    hoverBorder: 'hover:border-slate-400',
    accentBar: 'bg-slate-800',
  },
  teal: {
    name: 'Teal',
    iconBg: 'bg-teal-50',
    iconText: 'text-teal-700',
    hoverBorder: 'hover:border-teal-300',
    accentBar: 'bg-teal-600',
  },
  amber: {
    name: 'Amber',
    iconBg: 'bg-amber-50',
    iconText: 'text-amber-700',
    hoverBorder: 'hover:border-amber-300',
    accentBar: 'bg-amber-500',
  },
  indigo: {
    name: 'Indigo',
    iconBg: 'bg-indigo-50',
    iconText: 'text-indigo-700',
    hoverBorder: 'hover:border-indigo-300',
    accentBar: 'bg-indigo-600',
  },
  rose: {
    name: 'Merah',
    iconBg: 'bg-rose-50',
    iconText: 'text-rose-700',
    hoverBorder: 'hover:border-rose-300',
    accentBar: 'bg-rose-600',
  },
};

export const ALL_FEATURE_DEFINITIONS: MenuFeatureDefinition[] = [
  {
    id: 'cashier',
    defaultLabel: 'Kasir POS',
    defaultSubtitle: 'Transaksi penjualan',
    defaultColor: 'blue',
    iconKey: 'cashier',
  },
  {
    id: 'quotations',
    defaultLabel: 'Penawaran',
    defaultSubtitle: 'Penawaran client',
    defaultColor: 'indigo',
    iconKey: 'quotations',
  },
  {
    id: 'inventory',
    defaultLabel: 'Stok Barang',
    defaultSubtitle: 'Inventaris toko',
    defaultColor: 'green',
    iconKey: 'inventory',
  },
  {
    id: 'customers',
    defaultLabel: 'Pelanggan',
    defaultSubtitle: 'Konsumen & alamat',
    defaultColor: 'teal',
    iconKey: 'customers',
  },
  {
    id: 'reports',
    defaultLabel: 'Laporan',
    defaultSubtitle: 'Laba & riwayat nota',
    defaultColor: 'orange',
    iconKey: 'reports',
  },
  {
    id: 'purchases',
    defaultLabel: 'Kulakan',
    defaultSubtitle: 'Pembelian stok',
    defaultColor: 'indigo',
    iconKey: 'purchases',
  },
  {
    id: 'deposit',
    defaultLabel: 'Beli Titip',
    defaultSubtitle: 'Titipan & cicil ambil',
    defaultColor: 'amber',
    iconKey: 'deposit',
  },
  {
    id: 'attendance',
    defaultLabel: 'Absensi',
    defaultSubtitle: 'Karyawan & gaji',
    defaultColor: 'slate',
    iconKey: 'attendance',
  },
  {
    id: 'expenses',
    defaultLabel: 'Pengeluaran',
    defaultSubtitle: 'Biaya operasional',
    defaultColor: 'rose',
    iconKey: 'expenses',
  },
  {
    id: 'pricing_settings',
    defaultLabel: 'Harga Jarak',
    defaultSubtitle: 'Zona & simulator',
    defaultColor: 'blue',
    ownerOnly: true,
    iconKey: 'pricing_settings',
  },
  {
    id: 'sheets',
    defaultLabel: 'Sheets',
    defaultSubtitle: 'Ekspor Google Sheets',
    defaultColor: 'green',
    iconKey: 'sheets',
  },
  {
    id: 'excel_upload',
    defaultLabel: 'Upload Excel',
    defaultSubtitle: 'Impor masal .xlsx',
    defaultColor: 'teal',
    iconKey: 'excel_upload',
  },
  {
    id: 'settings',
    defaultLabel: 'Pengaturan',
    defaultSubtitle: 'Struk, logo & armada',
    defaultColor: 'slate',
    iconKey: 'settings',
  },
  {
    id: 'backup',
    defaultLabel: 'Backup',
    defaultSubtitle: 'JSON & akun PIN',
    defaultColor: 'orange',
    iconKey: 'backup',
  },
];

function renderFeatureIcon(iconKey: string, className: string) {
  switch (iconKey) {
    case 'cashier':
      return <ShoppingCart className={className} />;
    case 'quotations':
      return <FileText className={className} />;
    case 'inventory':
      return <Package className={className} />;
    case 'purchases':
      return <Truck className={className} />;
    case 'customers':
      return <Users className={className} />;
    case 'deposit':
      return <ClipboardList className={className} />;
    case 'attendance':
      return <UserCheck className={className} />;
    case 'reports':
      return <BarChart3 className={className} />;
    case 'expenses':
      return <Receipt className={className} />;
    case 'pricing_settings':
      return <MapPin className={className} />;
    case 'sheets':
      return <FileSpreadsheet className={className} />;
    case 'excel_upload':
      return <FileUp className={className} />;
    case 'settings':
      return <Settings className={className} />;
    case 'backup':
      return <Database className={className} />;
    default:
      return <LayoutGrid className={className} />;
  }
}

interface MenuGridViewProps {
  currentUser: UserAccount;
  config: StoreConfig;
  onSelectFeature: (tabId: string) => void;
  onOpenSwitchUser: () => void;
  onLogout?: () => void;
  stats: {
    materialsCount: number;
    lowStockCount: number;
    customersCount: number;
    transactionsCount: number;
    quotationsCount?: number;
    purchasesCount: number;
    activeDepositsCount: number;
    employeesCount: number;
    expensesCount: number;
    activeZonesCount: number;
  };
}

function getStorageKey(userId: string) {
  return `tberina_menu_grid_prefs_${userId}`;
}

function normalizeLayoutMode(mode?: string): GridLayoutMode {
  if (mode === 'grid-all') return 'grid-all';
  return 'grid-4x2';
}

export default function MenuGridView({
  currentUser,
  config,
  onSelectFeature,
  onOpenSwitchUser,
  onLogout,
  stats,
}: MenuGridViewProps) {
  const allowedDefs = useMemo(() => {
    return ALL_FEATURE_DEFINITIONS.filter((def) => {
      if (def.ownerOnly && currentUser.role !== 'owner') return false;
      if (def.id === 'settings') return true;
      if (currentUser.role === 'owner') return true;
      if (!currentUser.allowedTabs) return true;
      if (def.id === 'excel_upload') {
        return (
          currentUser.allowedTabs.includes('excel_upload') ||
          currentUser.allowedTabs.includes('bulk_upload')
        );
      }
      return currentUser.allowedTabs.includes(def.id);
    });
  }, [currentUser]);

  const buildDefaultPrefs = (defs: MenuFeatureDefinition[]): UserMenuPreferences => ({
    layoutMode: 'grid-4x2',
    tiles: defs.map((d, idx) => ({
      id: d.id,
      order: idx,
      visible: true,
    })),
  });

  const [prefs, setPrefs] = useState<UserMenuPreferences>(() => {
    try {
      const raw = localStorage.getItem(getStorageKey(currentUser.id));
      if (raw) {
        const parsed = JSON.parse(raw) as UserMenuPreferences;
        if (parsed && Array.isArray(parsed.tiles)) {
          return {
            ...parsed,
            layoutMode: normalizeLayoutMode(parsed.layoutMode),
          };
        }
      }
    } catch {
      // ignore
    }
    return buildDefaultPrefs(allowedDefs);
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(getStorageKey(currentUser.id));
      if (raw) {
        const parsed = JSON.parse(raw) as UserMenuPreferences;
        if (parsed && Array.isArray(parsed.tiles)) {
          setPrefs({
            ...parsed,
            layoutMode: normalizeLayoutMode(parsed.layoutMode),
          });
          setPageIndex(0);
          setIsEditMode(false);
          setSwapSourceId(null);
          return;
        }
      }
    } catch {
      // ignore
    }
    setPrefs(buildDefaultPrefs(allowedDefs));
    setPageIndex(0);
    setIsEditMode(false);
    setSwapSourceId(null);
  }, [currentUser.id, allowedDefs]);

  useEffect(() => {
    try {
      localStorage.setItem(getStorageKey(currentUser.id), JSON.stringify(prefs));
    } catch {
      // ignore
    }
  }, [prefs, currentUser.id]);

  const [isEditMode, setIsEditMode] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const [swapSourceId, setSwapSourceId] = useState<string | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [editingTileId, setEditingTileId] = useState<string | null>(null);
  const [editLabelVal, setEditLabelVal] = useState('');
  const [editColorVal, setEditColorVal] = useState<TileColorKey>('blue');

  const orderedTiles = useMemo(() => {
    const prefMap = new Map<string, UserMenuTilePref>(prefs.tiles.map((t) => [t.id, t]));
    const merged = allowedDefs.map((def, defIdx) => {
      const saved = prefMap.get(def.id);
      return {
        def,
        order: saved?.order ?? 100 + defIdx,
        visible: saved?.visible ?? true,
        customLabel: saved?.customLabel,
        customSubtitle: saved?.customSubtitle,
        customColor: saved?.customColor,
      };
    });
    merged.sort((a, b) => a.order - b.order);
    return merged.map((item, idx) => ({ ...item, order: idx }));
  }, [allowedDefs, prefs.tiles]);

  const displayedTiles = isEditMode
    ? orderedTiles
    : orderedTiles.filter((t) => t.visible);

  const isPaged4x2 = prefs.layoutMode !== 'grid-all';
  const pageSize = isPaged4x2 ? 8 : Math.max(1, displayedTiles.length);
  const totalPages = Math.max(1, Math.ceil(displayedTiles.length / pageSize));
  const safePageIndex = Math.min(pageIndex, totalPages - 1);

  const visibleSlice = isPaged4x2
    ? displayedTiles.slice(safePageIndex * pageSize, safePageIndex * pageSize + pageSize)
    : displayedTiles;

  const commitOrderList = (nextList: typeof orderedTiles) => {
    setPrefs((prev) => ({
      ...prev,
      tiles: nextList.map((item, idx) => ({
        id: item.def.id,
        order: idx,
        visible: item.visible,
        customLabel: item.customLabel,
        customSubtitle: item.customSubtitle,
        customColor: item.customColor,
      })),
    }));
  };

  const handleMoveStep = (id: string, delta: -1 | 1) => {
    const idx = orderedTiles.findIndex((t) => t.def.id === id);
    const targetIdx = idx + delta;
    if (idx < 0 || targetIdx < 0 || targetIdx >= orderedTiles.length) return;
    const copy = [...orderedTiles];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    commitOrderList(copy);
  };

  const handleSwapTiles = (idA: string, idB: string) => {
    if (idA === idB) return;
    const idxA = orderedTiles.findIndex((t) => t.def.id === idA);
    const idxB = orderedTiles.findIndex((t) => t.def.id === idB);
    if (idxA < 0 || idxB < 0) return;
    const copy = [...orderedTiles];
    const temp = copy[idxA];
    copy[idxA] = copy[idxB];
    copy[idxB] = temp;
    commitOrderList(copy);
  };

  const handleToggleVisible = (id: string) => {
    const visibleCount = orderedTiles.filter((t) => t.visible).length;
    const target = orderedTiles.find((t) => t.def.id === id);
    if (target?.visible && visibleCount <= 1) return;
    const copy = orderedTiles.map((t) =>
      t.def.id === id ? { ...t, visible: !t.visible } : t
    );
    commitOrderList(copy);
  };

  const openTileCustomizer = (item: (typeof orderedTiles)[number]) => {
    setEditingTileId(item.def.id);
    setEditLabelVal(item.customLabel || item.def.defaultLabel);
    setEditColorVal(item.customColor || item.def.defaultColor);
  };

  const saveTileCustomizer = () => {
    if (!editingTileId) return;
    const copy = orderedTiles.map((t) =>
      t.def.id === editingTileId
        ? {
            ...t,
            customLabel: editLabelVal.trim() || t.def.defaultLabel,
            customColor: editColorVal,
          }
        : t
    );
    commitOrderList(copy);
    setEditingTileId(null);
  };

  const handleResetDefaults = () => {
    setPrefs(buildDefaultPrefs(allowedDefs));
    setPageIndex(0);
    setSwapSourceId(null);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-3 sm:space-y-4 pb-6">
      {/* Slim Minimalist Top Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src={resolveBrandLogoUrl(config.logoUrl)}
            alt={config.name || 'Bangunan POS'}
            className="h-8 w-8 object-contain rounded-lg shrink-0 bg-[#fcfcfb] border border-slate-200/70"
            referrerPolicy="no-referrer"
          />
          <div className="min-w-0 border-l border-slate-200 pl-2.5">
            <div className="text-xs font-black text-slate-900 truncate">{config.name || 'Bangunan POS'}</div>
            <div className="text-[10px] text-slate-500 truncate">
              {currentUser.username} · <span className="uppercase font-bold text-[#184070]">{currentUser.role}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            id="btn-menu-switch-user"
            onClick={onOpenSwitchUser}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-[11px] flex items-center gap-1 cursor-pointer"
            title="Kelola & Ubah Akun Sinkronisasi"
          >
            <KeyRound className="w-3.5 h-3.5 text-[#184070]" />
            <span className="hidden xs:inline">Akun</span>
          </button>

          <button
            type="button"
            id="btn-toggle-customize-grid"
            onClick={() => {
              setIsEditMode((v) => !v);
              setSwapSourceId(null);
            }}
            className={`px-2.5 py-1.5 rounded-xl font-bold text-[11px] flex items-center gap-1 cursor-pointer transition-colors ${
              isEditMode
                ? 'bg-[#78C038] text-white'
                : 'bg-[#184070] hover:bg-[#093B6E] text-white'
            }`}
          >
            {isEditMode ? <Check className="w-3.5 h-3.5" /> : <SlidersHorizontal className="w-3.5 h-3.5" />}
            <span>{isEditMode ? 'Selesai' : 'Atur'}</span>
          </button>

          {onLogout && (
            <button
              type="button"
              id="btn-logout-grid"
              onClick={onLogout}
              className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[11px] flex items-center gap-1 cursor-pointer"
              title="Keluar & Kunci Aplikasi"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          )}
        </div>
      </div>

      {/* Minimalist View Toggle Strip */}
      <div className="flex items-center justify-between px-1">
        <div className="inline-flex items-center gap-1 bg-white p-0.5 rounded-xl border border-slate-200">
          <button
            type="button"
            id="btn-layout-4x2"
            onClick={() => {
              setPrefs((p) => ({ ...p, layoutMode: 'grid-4x2' }));
              setPageIndex(0);
            }}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
              isPaged4x2
                ? 'bg-[#184070] text-white'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Grid 4×2
          </button>
          <button
            type="button"
            id="btn-layout-all"
            onClick={() => {
              setPrefs((p) => ({ ...p, layoutMode: 'grid-all' }));
              setPageIndex(0);
            }}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
              !isPaged4x2
                ? 'bg-[#184070] text-white'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Semua
          </button>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono">
          {isPaged4x2 && totalPages > 1 && (
            <span>
              {safePageIndex + 1}/{totalPages}
            </span>
          )}
          {isEditMode && (
            <button
              type="button"
              id="btn-reset-menu-grid"
              onClick={handleResetDefaults}
              className="px-2 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-sans font-bold text-[10px] flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {isEditMode && (
        <div className="bg-slate-900 text-slate-100 px-3.5 py-2 rounded-xl text-[11px] flex items-center justify-between gap-2">
          <span>
            {swapSourceId
              ? 'Ketuk kartu tujuan untuk menukar posisi.'
              : 'Geser panah, tekan Tukar, edit label/warna, atau sembunyikan menu.'}
          </span>
          {swapSourceId && (
            <button
              type="button"
              onClick={() => setSwapSourceId(null)}
              className="px-2 py-0.5 bg-slate-700 rounded text-[10px] font-bold cursor-pointer shrink-0"
            >
              Batal
            </button>
          )}
        </div>
      )}

      {/* ULTRA-MINIMALIST GRID VIEW 4×2 (4 Columns × 2 Rows = 8 Tiles/Page) */}
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {visibleSlice.map((item) => {
          const colorKey = item.customColor || item.def.defaultColor;
          const palette = COLOR_STYLES[colorKey] || COLOR_STYLES.blue;
          const title = item.customLabel || item.def.defaultLabel;
          const isSwapSelected = swapSourceId === item.def.id;
          const globalIdx = orderedTiles.findIndex((t) => t.def.id === item.def.id);
          const showLowStockDot = item.def.id === 'inventory' && stats.lowStockCount > 0;

          return (
            <div
              key={item.def.id}
              draggable={isEditMode}
              onDragStart={() => setDraggedId(item.def.id)}
              onDragOver={(e) => {
                if (isEditMode) e.preventDefault();
              }}
              onDrop={() => {
                if (isEditMode && draggedId && draggedId !== item.def.id) {
                  handleSwapTiles(draggedId, item.def.id);
                }
                setDraggedId(null);
              }}
              onClick={() => {
                if (!isEditMode) {
                  onSelectFeature(item.def.id);
                  return;
                }
                if (swapSourceId) {
                  handleSwapTiles(swapSourceId, item.def.id);
                  setSwapSourceId(null);
                }
              }}
              role={isEditMode ? undefined : 'button'}
              tabIndex={isEditMode ? undefined : 0}
              onKeyDown={(e) => {
                if (!isEditMode && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  onSelectFeature(item.def.id);
                }
              }}
              id={`menu-tile-${item.def.id}`}
              className={`relative bg-white rounded-2xl border p-2.5 sm:p-4 flex flex-col items-center justify-center min-h-[84px] sm:min-h-[108px] transition-all select-none ${
                !item.visible ? 'opacity-45 border-dashed border-slate-300' : 'border-slate-200/90'
              } ${
                isEditMode
                  ? isSwapSelected
                    ? 'ring-2 ring-[#78C038] border-[#78C038]'
                    : 'cursor-default'
                  : `cursor-pointer ${palette.hoverBorder} hover:shadow-sm active:scale-[0.97]`
              }`}
            >
              {showLowStockDot && !isEditMode && (
                <span
                  className="absolute top-2 right-2 w-2 h-2 rounded-full bg-orange-500"
                  title={`${stats.lowStockCount} stok tipis`}
                />
              )}

              {isEditMode && (
                <div
                  className="w-full flex items-center justify-between gap-0.5 mb-1.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => openTileCustomizer(item)}
                    className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                    title="Edit Nama & Warna"
                  >
                    <Edit3 className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleVisible(item.def.id)}
                    className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                    title={item.visible ? 'Sembunyikan' : 'Tampilkan'}
                  >
                    {item.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3 text-rose-600" />}
                  </button>
                </div>
              )}

              <div
                className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0 ${palette.iconBg} ${palette.iconText}`}
              >
                {renderFeatureIcon(item.def.iconKey, 'w-4 h-4 sm:w-5 sm:h-5')}
              </div>

              <span className="mt-1.5 sm:mt-2 font-sans font-bold text-[10.5px] sm:text-xs text-slate-900 leading-tight text-center line-clamp-2 max-w-full">
                {title}
              </span>

              {isEditMode && (
                <div
                  className="w-full mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between gap-0.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    disabled={globalIdx === 0}
                    onClick={() => handleMoveStep(item.def.id, -1)}
                    className="p-1 rounded bg-slate-100 disabled:opacity-30 text-slate-700 cursor-pointer"
                    title="Geser Kiri"
                  >
                    <ArrowLeft className="w-2.5 h-2.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSwapSourceId((prev) => (prev === item.def.id ? null : item.def.id))
                    }
                    className={`px-1.5 py-0.5 rounded text-[9px] font-bold cursor-pointer ${
                      isSwapSelected
                        ? 'bg-[#78C038] text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    <ArrowLeftRight className="w-2.5 h-2.5 inline" />
                  </button>
                  <button
                    type="button"
                    disabled={globalIdx === orderedTiles.length - 1}
                    onClick={() => handleMoveStep(item.def.id, 1)}
                    className="p-1 rounded bg-slate-100 disabled:opacity-30 text-slate-700 cursor-pointer"
                    title="Geser Kanan"
                  >
                    <ArrowRight className="w-2.5 h-2.5" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Slim Pagination Strip */}
      {isPaged4x2 && totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-1">
          <button
            type="button"
            id="btn-grid-prev-page"
            disabled={safePageIndex === 0}
            onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
            className="w-8 h-8 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-35 text-slate-700 flex items-center justify-center cursor-pointer"
            aria-label="Halaman Sebelumnya"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {Array.from({ length: totalPages }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setPageIndex(i)}
              className={`w-8 h-8 rounded-xl font-mono text-xs font-bold transition-colors cursor-pointer ${
                safePageIndex === i
                  ? 'bg-[#184070] text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {i + 1}
            </button>
          ))}

          <button
            type="button"
            id="btn-grid-next-page"
            disabled={safePageIndex >= totalPages - 1}
            onClick={() => setPageIndex((p) => Math.min(totalPages - 1, p + 1))}
            className="w-8 h-8 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-35 text-slate-700 flex items-center justify-center cursor-pointer"
            aria-label="Halaman Berikutnya"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Modal: Customize Tile */}
      {editingTileId && (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50"
          onClick={() => setEditingTileId(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 max-w-xs w-full p-4 space-y-3.5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h4 className="font-sans font-extrabold text-sm text-slate-900">Ubah Menu</h4>
              <button
                type="button"
                onClick={() => setEditingTileId(null)}
                className="p-1 rounded-lg bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Nama Menu</label>
                <input
                  type="text"
                  value={editLabelVal}
                  onChange={(e) => setEditLabelVal(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1.5">Warna Ikon</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(Object.keys(COLOR_STYLES) as TileColorKey[]).map((key) => {
                    const style = COLOR_STYLES[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setEditColorVal(key)}
                        className={`p-1.5 rounded-xl border text-[10px] font-bold flex flex-col items-center gap-1 cursor-pointer ${
                          editColorVal === key
                            ? 'border-slate-900 bg-slate-100'
                            : 'border-slate-200 bg-white'
                        }`}
                      >
                        <span className={`w-4 h-4 rounded-md ${style.accentBar}`} />
                        <span className="truncate max-w-full">{style.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditingTileId(null)}
                className="flex-1 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={saveTileCustomizer}
                className="flex-1 py-2 rounded-xl bg-[#184070] text-white text-xs font-bold cursor-pointer"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
