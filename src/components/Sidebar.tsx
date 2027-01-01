import {
  ShoppingCart, Package, Users, BarChart3, Receipt, Database, Menu, X,
  AlertTriangle, Settings, ClipboardList, UserCheck, Truck, Sliders, BookOpenCheck,
  FileSpreadsheet, Download, FileUp, MapPin, LayoutGrid, FileText, LogOut
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  lowStockCount: number;
  allowedTabs?: string[];
  userRole?: 'owner' | 'admin' | 'kasir';
  storeName?: string;
  storeLogoUrl?: string;
  onOpenReceiptSettings?: () => void;
  onLogout?: () => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  isOpen,
  setIsOpen,
  lowStockCount,
  allowedTabs,
  userRole,
  storeName = 'Bangunan POS',
  storeLogoUrl,
  onOpenReceiptSettings,
  onLogout,
}: SidebarProps) {
  const allMenuItems = [
    { id: 'home', label: 'Menu Utama (Grid 4×2)', shortLabel: 'Menu', icon: LayoutGrid },
    { id: 'cashier', label: 'Kasir POS', shortLabel: 'Kasir', icon: ShoppingCart },
    { id: 'quotations', label: 'Penawaran Client', shortLabel: 'Tawar', icon: FileText },
    {
      id: 'inventory',
      label: 'Inventaris Toko',
      shortLabel: 'Stok',
      icon: Package,
      badge: lowStockCount > 0 ? lowStockCount : undefined,
    },
    { id: 'purchases', label: 'Pembelian Stok', shortLabel: 'Kulakan', icon: Truck },
    { id: 'customers', label: 'Data Konsumen', shortLabel: 'Pelanggan', icon: Users },
    { id: 'deposit', label: 'Beli Titip', shortLabel: 'Titipan', icon: ClipboardList },
    { id: 'attendance', label: 'Absensi & Gaji', shortLabel: 'Absensi', icon: UserCheck },
    { id: 'sop', label: 'SOP Karyawan', shortLabel: 'SOP', icon: BookOpenCheck },
    { id: 'reports', label: 'Laporan & Laba Rugi', shortLabel: 'Laporan', icon: BarChart3 },
    { id: 'expenses', label: 'Pengeluaran Toko', shortLabel: 'Biaya', icon: Receipt },
    {
      id: 'pricing_settings',
      label: 'Pengaturan Harga & Jarak',
      shortLabel: 'Harga',
      icon: MapPin,
      ownerOnly: true,
    },
    { id: 'sheets', label: 'Google Sheets', shortLabel: 'Sheets', icon: FileSpreadsheet },
    { id: 'excel_upload', label: 'Upload Masal Excel', shortLabel: 'Excel', icon: FileUp },
    { id: 'settings', label: 'Pengaturan Aplikasi', shortLabel: 'Atur', icon: Settings },
    { id: 'backup', label: 'Backup Cloud', shortLabel: 'Backup', icon: Database },
  ];

  const menuItems = allMenuItems.filter((item) => {
    if ((item as { ownerOnly?: boolean }).ownerOnly && userRole !== 'owner') {
      return false;
    }
    if (item.id === 'home' || item.id === 'settings' || item.id === 'sop') return true;
    if (!allowedTabs) return true;
    if (item.id === 'excel_upload') {
      return allowedTabs.includes('excel_upload') || allowedTabs.includes('bulk_upload');
    }
    return allowedTabs.includes(item.id);
  });

  // Top 4 quick tabs for Mobile Bottom Nav
  const primaryMobileIds = ['home', 'cashier', 'inventory', 'reports'];
  const bottomNavItems = menuItems
    .filter((item) => primaryMobileIds.includes(item.id))
    .slice(0, 4);

  return (
    <>
      {/* Mobile Header Bar */}
      <div className="md:hidden flex items-center justify-between bg-[#17351B] text-white px-3.5 h-14 fixed top-0 left-0 right-0 z-40 border-b border-white/10 shadow-lg">
        <button
          type="button"
          onClick={() => {
            setActiveTab('home');
            setIsOpen(false);
          }}
          className="text-left cursor-pointer"
        >
          <BrandLogo
            variant="full"
            theme="dark"
            size="sm"
            storeName={storeName || 'Bangunan POS'}
            tagline="Material Siap Kirim Kilat"
            customLogoUrl={storeLogoUrl}
          />
        </button>

        <button
          id="btn-toggle-sidebar-mobile"
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors active:scale-95 cursor-pointer"
          aria-label="Toggle Menu"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Overlay for Mobile Drawer */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/60 z-30"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Main Sidebar Container */}
      <aside
        className={`fixed md:sticky top-0 bottom-0 left-0 z-40 w-[min(86vw,20rem)] md:w-64 bg-[#49B900] text-[#101810] flex flex-col justify-between border-r border-white/10 shadow-xl transition-transform duration-300 ease-in-out h-screen
          ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        <div className="flex flex-col flex-1 overflow-y-auto">
          {/* Logo Brand Header */}
          <div className="p-5 border-b border-black/15 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab('home');
                setIsOpen(false);
              }}
              className="text-left cursor-pointer min-w-0"
            >
              <BrandLogo
                variant="full"
                theme="dark"
                size="md"
                storeName={storeName || 'Bangunan POS'}
                tagline="Material Siap Kirim Kilat"
                customLogoUrl={storeLogoUrl}
              />
            </button>

            <button
              id="btn-close-sidebar-mobile"
              type="button"
              className="md:hidden p-1 text-[#142014] hover:text-black cursor-pointer"
              onClick={() => setIsOpen(false)}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Stock Warning inside sidebar */}
          {lowStockCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setActiveTab('inventory');
                setIsOpen(false);
              }}
              className="m-4 p-3 bg-red-950/45 border border-red-900/50 rounded-xl flex items-start gap-3 text-left cursor-pointer"
            >
              <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-semibold text-red-200">Stok Kritis</div>
                <div className="text-[10px] text-red-400 mt-0.5">
                  {lowStockCount} material hampir habis.
                </div>
              </div>
            </button>
          )}

          {/* Navigation Items */}
          <nav className="p-3.5 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`btn-tab-${item.id}`}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 group cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#102010] font-bold shadow-sm ring-1 ring-inset ring-black/10'
                      : 'text-[#102010] hover:text-black hover:bg-white/35'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#2F8500]' : 'text-[#17351B] group-hover:text-black'
                      }`}
                    />
                    <span className="min-w-0 flex-1 whitespace-normal break-words text-left leading-snug">{item.label}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        isActive
                          ? 'bg-white text-[#184070]'
                          : 'bg-red-500/20 text-red-300 border border-red-500/30'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Brand Info & Quick Settings */}
        <div className="p-4 border-t border-[#17351B] bg-[#142719] space-y-2">
          {onOpenReceiptSettings && (
            <button
              id="btn-sidebar-receipt-settings"
              type="button"
              onClick={() => {
                setActiveTab('settings');
                setIsOpen(false);
              }}
              className="w-full flex items-center justify-between px-3.5 py-2.5 bg-white hover:bg-[#EAF8E4] text-[#142719] rounded-xl text-xs font-bold border border-slate-700/60 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Sliders className="w-4 h-4 text-[#78C038]" />
                <span className="text-left leading-snug">Pengaturan Cetak & Toko</span>
              </div>
              <span className="text-[10px] text-slate-400">Atur</span>
            </button>
          )}

          {/* Direct Download APK Android Button */}
          <a
            id="btn-sidebar-download-apk"
            href="/TB_ERINA_Kasir.apk"
            download="TB_ERINA_Kasir.apk"
            className="w-full flex items-center justify-between px-3.5 py-2.5 bg-[#49B900] hover:bg-[#62CF16] text-[#102010] rounded-xl text-xs font-bold border border-[#8CE65C] transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <Download className="w-4 h-4 text-[#78C038]" />
              <span>Unduh APK Android</span>
            </div>
            <span className="text-[10px] font-mono text-[#78C038]">APK</span>
          </a>

          {/* Direct Download ZIP Button */}
          <a
            id="btn-sidebar-download-zip"
            href="/TB_ERINA_Aplikasi_Kasir.zip"
            download="TB_ERINA_Aplikasi_Kasir.zip"
            className="w-full flex items-center justify-between px-3.5 py-2.5 bg-white hover:bg-[#EAF8E4] text-[#142719] rounded-xl text-xs font-bold border border-emerald-800/60 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <Download className="w-4 h-4 text-emerald-400" />
              <span>Unduh Paket ZIP</span>
            </div>
            <span className="text-[10px] font-mono text-emerald-300">ZIP</span>
          </a>

          {onLogout && (
            <button
              id="btn-logout-sidebar"
              type="button"
              onClick={() => {
                setIsOpen(false);
                onLogout();
              }}
              className="w-full flex items-center justify-between px-3.5 py-2.5 bg-rose-950/60 hover:bg-rose-900/80 text-rose-200 rounded-xl text-xs font-bold border border-rose-800/60 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <LogOut className="w-4 h-4 text-rose-400" />
                <span>Keluar / Kunci Aplikasi</span>
              </div>
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Native Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi Cepat Mobile"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-xl border-t border-slate-200/80 pb-safe flex items-center justify-around px-1 pt-1.5 pb-1.5 shadow-[0_-4px_20px_rgba(15,23,42,0.08)]"
      >
        {bottomNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setIsOpen(false);
              }}
              className={`relative flex flex-col items-center justify-center flex-1 py-1 rounded-xl transition-colors active:scale-95 ${
                isActive ? 'text-[#2F8500]' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <div className={`p-1 rounded-lg ${isActive ? 'bg-[#184070]/10' : ''}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span
                className={`text-[10px] leading-tight mt-0.5 ${
                  isActive ? 'font-black' : 'font-semibold'
                }`}
              >
                {item.shortLabel}
              </span>
              {item.badge !== undefined && (
                <span className="absolute top-0.5 right-3 min-w-[16px] h-4 px-1 bg-red-500 text-white text-[9px] font-black rounded-full flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="flex flex-col items-center justify-center flex-1 py-1 rounded-xl text-slate-500 hover:text-slate-800 active:scale-95"
        >
          <div className="p-1 rounded-lg">
            <Menu className="w-5 h-5" />
          </div>
          <span className="text-[10px] font-semibold leading-tight mt-0.5">Lainnya</span>
        </button>
      </nav>
    </>
  );
}
