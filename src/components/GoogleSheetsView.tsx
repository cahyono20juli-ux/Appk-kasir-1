import React, { useState, useEffect } from 'react';
import { 
  FileSpreadsheet, DownloadCloud, UploadCloud, RefreshCw, ExternalLink, 
  CheckCircle2, AlertCircle, ShieldAlert, LogIn, LogOut, ArrowRight, 
  Layers, Search, Check, AlertTriangle, Eye, ArrowUpDown, Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  googleSignIn, logout, initAuth, listSpreadsheets, 
  exportAllStoreData, parseMaterialsFromSheet, DriveSpreadsheetFile, 
  ImportedMaterialRow, ExportToSheetsPayload, formatFirebaseAuthError
} from '../services/googleSheetsService';
import { Material, Customer, Transaction, Expense, StoreConfig, Deposit, PurchaseOrder } from '../types';
import { toRupiah } from './ReceiptModal';

interface GoogleSheetsViewProps {
  materials: Material[];
  setMaterials: React.Dispatch<React.SetStateAction<Material[]>>;
  customers: Customer[];
  transactions: Transaction[];
  expenses: Expense[];
  deposits: Deposit[];
  purchases: PurchaseOrder[];
  config: StoreConfig;
  setConfig: React.Dispatch<React.SetStateAction<StoreConfig>>;
}

export default function GoogleSheetsView({
  materials,
  setMaterials,
  customers,
  transactions,
  expenses,
  deposits,
  purchases,
  config,
  setConfig
}: GoogleSheetsViewProps) {
  // Auth state
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [hasToken, setHasToken] = useState<boolean>(false);
  const [isAuthenticating, setIsAuthenticating] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNoticeIsCancel, setAuthNoticeIsCancel] = useState<boolean>(false);

  // Spreadsheets Drive list
  const [spreadsheets, setSpreadsheets] = useState<DriveSpreadsheetFile[]>([]);
  const [isLoadingSheets, setIsLoadingSheets] = useState<boolean>(false);
  const [selectedSpreadsheetId, setSelectedSpreadsheetId] = useState<string>(() => {
    return localStorage.getItem('tberina_last_sheet_id') || '';
  });
  const [customSheetIdInput, setCustomSheetIdInput] = useState<string>('');

  // Export State
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportSuccessUrl, setExportSuccessUrl] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportMode, setExportMode] = useState<'new' | 'existing'>('new');
  const [customTitle, setCustomTitle] = useState<string>(() => {
    const today = new Date().toLocaleDateString('id-ID', { month: 'short', year: 'numeric' });
    return `${config.name || 'TB. ERINA'} - Database & Laporan (${today})`;
  });

  // Import State
  const [isImporting, setIsImporting] = useState<boolean>(false);
  const [importPreview, setImportPreview] = useState<ImportedMaterialRow[] | null>(null);
  const [importTabName, setImportTabName] = useState<string>('Inventaris Material');
  const [isConfirmingImport, setIsConfirmingImport] = useState<boolean>(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccessMsg, setImportSuccessMsg] = useState<string | null>(null);

  // Listen to Auth State
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, _token) => {
        setCurrentUser(user);
        setHasToken(true);
        setAuthError(null);
      },
      () => {
        setCurrentUser(null);
        setHasToken(false);
      }
    );
    return () => unsubscribe();
  }, []);

  // Fetch Spreadsheets when user has token
  useEffect(() => {
    if (hasToken) {
      loadUserSpreadsheets();
    }
  }, [hasToken]);

  const loadUserSpreadsheets = async () => {
    setIsLoadingSheets(true);
    try {
      const files = await listSpreadsheets();
      setSpreadsheets(files);
    } catch (err: any) {
      console.error('Error fetching spreadsheets:', err);
    } finally {
      setIsLoadingSheets(false);
    }
  };

  const handleSignIn = async () => {
    if (isAuthenticating) return;
    setIsAuthenticating(true);
    setAuthError(null);
    setAuthNoticeIsCancel(false);
    try {
      const res = await googleSignIn();
      if (res) {
        setCurrentUser(res.user);
        setHasToken(true);
      }
    } catch (err: unknown) {
      const friendly = formatFirebaseAuthError(err);
      setAuthNoticeIsCancel(friendly.isCancelled);
      setAuthError(friendly.message);
      if (!friendly.isCancelled) {
        console.error('Sign in failed:', err);
      }
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setCurrentUser(null);
    setHasToken(false);
    setSpreadsheets([]);
  };

  // Trigger Full Export
  const handleRunExport = async () => {
    setIsExporting(true);
    setExportError(null);
    setExportSuccessUrl(null);

    try {
      const payload: ExportToSheetsPayload = {
        materials,
        transactions,
        expenses,
        customers,
        deposits,
        purchases,
        config
      };

      const targetId = exportMode === 'existing' 
        ? (customSheetIdInput.trim() || selectedSpreadsheetId)
        : undefined;

      const result = await exportAllStoreData(
        payload, 
        targetId || undefined, 
        customTitle.trim() || undefined
      );

      setExportSuccessUrl(result.spreadsheetUrl);
      setSelectedSpreadsheetId(result.spreadsheetId);
      localStorage.setItem('tberina_last_sheet_id', result.spreadsheetId);

      // Refresh drive list
      await loadUserSpreadsheets();
    } catch (err: any) {
      console.error('Export failed:', err);
      setExportError(err?.message || 'Gagal mengekspor data ke Google Sheets.');
    } finally {
      setIsExporting(false);
    }
  };

  // Preview Import from Sheet
  const handlePreviewImport = async () => {
    setIsImporting(true);
    setImportError(null);
    setImportSuccessMsg(null);
    setImportPreview(null);

    const sheetId = customSheetIdInput.trim() || selectedSpreadsheetId;
    if (!sheetId) {
      setImportError('Pilih spreadsheet dari daftar atau masukkan ID spreadsheet terlebih dahulu.');
      setIsImporting(false);
      return;
    }

    try {
      // Extract ID if full URL pasted
      let parsedId = sheetId;
      if (sheetId.includes('/d/')) {
        const matches = sheetId.match(/\/d\/([a-zA-Z0-9-_]+)/);
        if (matches && matches[1]) parsedId = matches[1];
      }

      const rows = await parseMaterialsFromSheet(parsedId, importTabName.trim() || 'Inventaris Material');
      setImportPreview(rows);
    } catch (err: any) {
      console.error('Preview error:', err);
      setImportError(err?.message || 'Gagal membaca sheet. Pastikan nama tab sheet sesuai (contoh: Inventaris Material).');
    } finally {
      setIsImporting(false);
    }
  };

  // Confirm and Apply Import
  const handleApplyImport = () => {
    if (!importPreview || importPreview.length === 0) return;

    const validRows = importPreview.filter(r => r.isValid);
    if (validRows.length === 0) {
      alert('Tidak ada data material yang valid untuk diimpor.');
      return;
    }

    // Merge or update materials
    let updatedCount = 0;
    let addedCount = 0;

    setMaterials(prevMaterials => {
      const currentList = [...prevMaterials];
      
      validRows.forEach(row => {
        const existingIdx = currentList.findIndex(m => m.code === row.code || m.name.toLowerCase() === row.name.toLowerCase());
        if (existingIdx >= 0) {
          // Update existing
          currentList[existingIdx] = {
            ...currentList[existingIdx],
            code: row.code,
            name: row.name,
            category: row.category,
            stock: row.stock,
            minStock: row.minStock,
            unit: row.unit,
            purchasePrice: row.purchasePrice,
            sellingPrice: row.sellingPrice
          };
          updatedCount++;
        } else {
          // Add new
          currentList.push({
            id: `mat-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            code: row.code,
            name: row.name,
            category: row.category,
            stock: row.stock,
            minStock: row.minStock,
            unit: row.unit,
            purchasePrice: row.purchasePrice,
            sellingPrice: row.sellingPrice
          });
          addedCount++;
        }
      });

      return currentList;
    });

    setIsConfirmingImport(false);
    setImportPreview(null);
    setImportSuccessMsg(`Berhasil mengimpor! ${updatedCount} item diperbarui, ${addedCount} item baru ditambahkan ke katalog.`);
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 border border-emerald-700/40 rounded-2xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold tracking-wide">
              <FileSpreadsheet className="w-3.5 h-3.5" />
              INTEGRASI RESMI GOOGLE SHEETS & GOOGLE DRIVE
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">
              Sinkronisasi Cloud Google Sheets
            </h1>
            <p className="text-slate-300 text-sm md:text-base max-w-2xl leading-relaxed">
              Ekspor seluruh data toko (stok material, riwayat transaksi, buku piutang, dan kulakan) ke Google Sheets. Anda juga dapat mengimpor pembaruan stok dan harga langsung dari spreadsheet.
            </p>
          </div>

          {/* Google Auth Status Card */}
          <div className="bg-slate-800/80 backdrop-blur-sm border border-slate-700 rounded-xl p-4 min-w-[280px]">
            {hasToken && currentUser ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  {currentUser.photoURL ? (
                    <img 
                      src={currentUser.photoURL} 
                      alt={currentUser.displayName || 'Google User'} 
                      className="w-10 h-10 rounded-full border border-emerald-500/50 shadow"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold">
                      {currentUser.displayName?.[0] || 'G'}
                    </div>
                  )}
                  <div className="overflow-hidden">
                    <div className="text-sm font-bold text-white truncate">
                      {currentUser.displayName || 'Akun Google'}
                    </div>
                    <div className="text-xs text-slate-400 truncate">
                      {currentUser.email}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-700 text-xs">
                  <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    Terhubung
                  </span>
                  <button
                    id="btn-google-signout"
                    onClick={handleSignOut}
                    className="text-slate-400 hover:text-rose-400 transition-colors flex items-center gap-1"
                  >
                    <LogOut className="w-3 h-3" />
                    Keluar
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-slate-300 leading-tight">
                  Masuk dengan akun Google untuk mengaktifkan sinkronisasi otomatis ke Google Drive & Sheets Anda:
                </p>
                {/* Official Google Sign-In Styled Button */}
                <button
                  id="btn-google-signin"
                  onClick={handleSignIn}
                  disabled={isAuthenticating}
                  className="w-full bg-white hover:bg-slate-100 text-slate-800 font-medium px-4 py-2.5 rounded-lg border border-slate-300 shadow-sm flex items-center justify-center gap-3 transition-all hover:shadow text-sm active:scale-[0.99] disabled:opacity-50"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>{isAuthenticating ? 'Menghubungkan...' : 'Masuk dengan Google'}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {authError && (
          <div
            role="alert"
            id="google-auth-error-banner"
            className={`mt-4 p-3 rounded-lg text-xs flex items-center justify-between gap-2 border ${
              authNoticeIsCancel
                ? 'bg-amber-500/20 border-amber-400/40 text-amber-100'
                : 'bg-rose-500/20 border-rose-500/40 text-rose-200'
            }`}
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
            <button
              type="button"
              onClick={() => setAuthError(null)}
              className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[11px] font-bold shrink-0 cursor-pointer"
            >
              Tutup
            </button>
          </div>
        )}
      </div>

      {/* Main Grid: 2 Columns for Export and Import */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: EXPORT TO SHEETS (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <DownloadCloud className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Ekspor Toko ke Google Sheets</h2>
                <p className="text-xs text-slate-500">Kirim seluruh inventaris, transaksi, dan laporan ke Drive</p>
              </div>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 font-semibold">
              7 Tab Lembar Kerja
            </span>
          </div>

          {/* Export Mode Toggle */}
          <div className="space-y-4">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
              Pilihan Spreadsheet Tujuan:
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                id="btn-mode-new-sheet"
                type="button"
                onClick={() => setExportMode('new')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  exportMode === 'new'
                    ? 'border-emerald-500 bg-emerald-50/50 ring-2 ring-emerald-500/20 text-emerald-950 font-semibold'
                    : 'border-slate-200 hover:border-slate-300 text-slate-600'
                }`}
              >
                <div className="text-sm">Buat Spreadsheet Baru</div>
                <div className="text-xs text-slate-500 mt-0.5 font-normal">Buat file baru di Google Drive Anda</div>
              </button>

              <button
                id="btn-mode-existing-sheet"
                type="button"
                onClick={() => setExportMode('existing')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  exportMode === 'existing'
                    ? 'border-emerald-500 bg-emerald-50/50 ring-2 ring-emerald-500/20 text-emerald-950 font-semibold'
                    : 'border-slate-200 hover:border-slate-300 text-slate-600'
                }`}
              >
                <div className="text-sm">Perbarui Sheet Yang Ada</div>
                <div className="text-xs text-slate-500 mt-0.5 font-normal">Timpa tab pada file yang sudah ada</div>
              </button>
            </div>

            {/* If New Sheet: Title input */}
            {exportMode === 'new' ? (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Judul Spreadsheet:</label>
                <input
                  id="input-new-sheet-title"
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Contoh: TB. ERINA - Database Toko"
                />
              </div>
            ) : (
              /* If Existing Sheet: Select or input ID */
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700">Pilih dari Google Drive Anda:</label>
                    <button
                      type="button"
                      onClick={loadUserSpreadsheets}
                      disabled={!hasToken || isLoadingSheets}
                      className="text-xs text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                    >
                      <RefreshCw className={`w-3 h-3 ${isLoadingSheets ? 'animate-spin' : ''}`} />
                      Segarkan Daftar
                    </button>
                  </div>
                  
                  <select
                    id="select-existing-sheet"
                    value={selectedSpreadsheetId}
                    onChange={(e) => {
                      setSelectedSpreadsheetId(e.target.value);
                      setCustomSheetIdInput(e.target.value);
                    }}
                    disabled={!hasToken || spreadsheets.length === 0}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  >
                    <option value="">
                      {!hasToken 
                        ? '--- Hubungkan akun Google terlebih dahulu ---' 
                        : spreadsheets.length === 0 
                          ? '--- Tidak ada spreadsheet ditemukan ---' 
                          : '--- Pilih Spreadsheet ---'}
                    </option>
                    {spreadsheets.map(sheet => (
                      <option key={sheet.id} value={sheet.id}>
                        {sheet.name} ({new Date(sheet.modifiedTime || '').toLocaleDateString('id-ID')})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Atau Tempel Tautan / ID Spreadsheet:</label>
                  <input
                    id="input-custom-sheet-id"
                    type="text"
                    value={customSheetIdInput}
                    onChange={(e) => setCustomSheetIdInput(e.target.value)}
                    placeholder="https://docs.google.com/spreadsheets/d/... atau Spreadsheet ID"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Included Tabs Summary Pill */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
            <div className="text-xs font-bold text-slate-700 flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-600" />
              Struktur Data yang Akan Diformat Rapi:
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-slate-600 pt-1">
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Ringkasan Keuangan</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Inventaris ({materials.length})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Penjualan ({transactions.length})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Pelanggan ({customers.length})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Pengeluaran ({expenses.length})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Beli Titip ({deposits.length})</span>
              </div>
            </div>
          </div>

          {/* Action Button */}
          <button
            id="btn-execute-sheets-export"
            onClick={handleRunExport}
            disabled={!hasToken || isExporting}
            className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
          >
            {isExporting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Sedang Memformat & Mengunggah ke Google Sheets...</span>
              </>
            ) : (
              <>
                <FileSpreadsheet className="w-5 h-5" />
                <span>Ekspor Seluruh Database Sekarang</span>
              </>
            )}
          </button>

          {/* Success Banner */}
          {exportSuccessUrl && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-3"
            >
              <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>Sinkronisasi Google Sheets Berhasil!</span>
              </div>
              <p className="text-xs text-emerald-700">
                Data toko telah selesai ditulis ke spreadsheet Google Drive Anda dengan rapi beserta rumus dan format header.
              </p>
              <a
                id="link-open-exported-sheet"
                href={exportSuccessUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow transition-colors"
              >
                <span>Buka di Google Sheets</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </motion.div>
          )}

          {/* Error Banner */}
          {exportError && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Gagal Ekspor: </span>
                {exportError}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: IMPORT FROM SHEETS (5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Impor Stok dari Sheet</h2>
                  <p className="text-xs text-slate-500">Tarik pembaruan harga & kuantitas</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                Anda dapat mengubah harga atau menambah stok di Google Sheets pada tab <strong>Inventaris Material</strong>, kemudian menarik pembaruannya kembali ke aplikasi kasir ini.
              </p>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Nama Tab Sheet yang Dibaca:</label>
                <input
                  id="input-import-sheet-name"
                  type="text"
                  value={importTabName}
                  onChange={(e) => setImportTabName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  placeholder="Inventaris Material"
                />
              </div>

              <button
                id="btn-preview-import-sheet"
                onClick={handlePreviewImport}
                disabled={!hasToken || isImporting}
                className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2 transition-all"
              >
                {isImporting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Membaca Data Sheet...</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4" />
                    <span>Pratinjau Data Impor</span>
                  </>
                )}
              </button>
            </div>

            {/* Import Status Messages */}
            {importError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>{importError}</div>
              </div>
            )}

            {importSuccessMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <div>{importSuccessMsg}</div>
              </div>
            )}

            {/* Import Preview Drawer / Box */}
            {importPreview && (
              <div className="border border-blue-200 bg-blue-50/50 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-blue-900">
                    Ditemukan {importPreview.length} Baris Material
                  </span>
                  <span className="text-blue-700">
                    {importPreview.filter(r => r.isValid).length} Valid
                  </span>
                </div>

                <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 text-xs">
                  {importPreview.slice(0, 8).map((row, idx) => (
                    <div key={idx} className="p-2 bg-white rounded-lg border border-slate-200 flex items-center justify-between">
                      <div className="truncate mr-2">
                        <div className="font-semibold text-slate-800 truncate">{row.name}</div>
                        <div className="text-[11px] text-slate-500">{row.code} • {row.category}</div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-bold text-slate-900">{row.stock} {row.unit}</div>
                        <div className="text-[11px] text-emerald-600">{toRupiah(row.sellingPrice)}</div>
                      </div>
                    </div>
                  ))}
                  {importPreview.length > 8 && (
                    <div className="text-center text-[11px] text-slate-500 py-1">
                      + {importPreview.length - 8} material lainnya...
                    </div>
                  )}
                </div>

                <button
                  id="btn-confirm-import-trigger"
                  onClick={() => setIsConfirmingImport(true)}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-2 shadow"
                >
                  <ArrowUpDown className="w-3.5 h-3.5" />
                  <span>Terapkan Pembaruan ke Kasir</span>
                </button>
              </div>
            )}
          </div>

          {/* Drive Spreadsheets Quick Links */}
          <div className="pt-4 border-t border-slate-100">
            <div className="text-xs font-semibold text-slate-500 mb-2 flex items-center justify-between">
              <span>Spreadsheet Anda di Drive:</span>
              <span className="text-[11px] text-slate-400">{spreadsheets.length} Ditemukan</span>
            </div>
            <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
              {spreadsheets.slice(0, 4).map(sheet => (
                <div key={sheet.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 text-xs">
                  <span className="truncate text-slate-700 mr-2 font-medium">{sheet.name}</span>
                  <a
                    href={`https://docs.google.com/spreadsheets/d/${sheet.id}/edit`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-600 hover:text-emerald-700 p-1"
                    title="Buka Spreadsheet"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* CONFIRMATION MODAL FOR IMPORT (CRITICAL WORKSPACE SAFETY REQUIREMENT) */}
      <AnimatePresence>
        {isConfirmingImport && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-slate-200"
            >
              <div className="flex items-center gap-3 text-amber-600">
                <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                  <ShieldAlert className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-lg">Konfirmasi Impor Data</h3>
                  <p className="text-xs text-slate-500">Pembaruan stok & harga material lokal</p>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Anda akan memperbarui katalog material kasir TB. ERINA dengan data dari Google Sheet <strong>"{importTabName}"</strong>.
                Barang dengan kode atau nama yang cocok akan diperbarui stok, harga beli (HPP), dan harga jualnya.
              </p>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  Peringatan Perubahan Data
                </div>
                <div>Jumlah item yang akan diproses: <strong>{importPreview?.filter(r => r.isValid).length} item</strong>.</div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  id="btn-cancel-import-modal"
                  onClick={() => setIsConfirmingImport(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-700"
                >
                  Batal
                </button>
                <button
                  id="btn-confirm-apply-import-modal"
                  onClick={handleApplyImport}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow"
                >
                  Ya, Terapkan ke Kasir
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
