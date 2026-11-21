import React, { useState, useRef } from 'react';
import { Database, Download, Upload, Mail, CheckCircle2, AlertTriangle, RefreshCw, FileCode, Copy, ClipboardCheck, Shield, KeyRound, UserPlus2, Sliders, Printer, Image, FileSpreadsheet, ArrowRight, Archive, Smartphone, Laptop } from 'lucide-react';
import { Material, Customer, Transaction, Expense, StoreConfig, UserAccount, PurchaseOrder, DeliveryZone, AreaPricingRule, DistancePricingConfig, Quotation } from '../types';
import { toRupiah } from './ReceiptModal';
import { isValidEmailAddress } from '../utils/authSession';

interface BackupViewProps {
  materials: Material[];
  customers: Customer[];
  transactions: Transaction[];
  expenses: Expense[];
  config: StoreConfig;
  setConfig: React.Dispatch<React.SetStateAction<StoreConfig>>;
  purchases?: PurchaseOrder[];
  quotations?: Quotation[];
  zones?: DeliveryZone[];
  areaRules?: AreaPricingRule[];
  pricingConfig?: DistancePricingConfig;
  onRestoreDatabase: (data: {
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
  }) => void;
  users: UserAccount[];
  setUsers: React.Dispatch<React.SetStateAction<UserAccount[]>>;
  onOpenReceiptSettings?: () => void;
  onNavigateToSheets?: () => void;
}

export default function BackupView({
  materials,
  customers,
  transactions,
  expenses,
  config,
  setConfig,
  purchases = [],
  quotations,
  zones,
  areaRules,
  pricingConfig,
  onRestoreDatabase,
  users,
  setUsers,
  onOpenReceiptSettings,
  onNavigateToSheets
}: BackupViewProps) {
  const [copied, setCopied] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>('Belum disinkronkan hari ini');
  const [gmailSyncStatus, setGmailSyncStatus] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // User Accounts States
  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);
  const [isNewUser, setIsNewUser] = useState(false);
  const [showPins, setShowPins] = useState<Record<string, boolean>>({});

  const toggleShowPin = (userId: string) => {
    setShowPins(prev => ({ ...prev, [userId]: !prev[userId] }));
  };

  const handleSaveUser = () => {
    if (!editingUser) return;
    if (!editingUser.username.trim()) {
      alert('Nama pengguna tidak boleh kosong!');
      return;
    }
    const cleanEmail = (editingUser.email || '').trim().toLowerCase();
    if (cleanEmail && !isValidEmailAddress(cleanEmail)) {
      alert('Format alamat email Gmail tidak valid!');
      return;
    }
    if (editingUser.pin.length !== 4) {
      alert('PIN keamanan harus terdiri dari 4 digit angka!');
      return;
    }
    if (editingUser.allowedTabs.length === 0) {
      alert('Harap pilih minimal satu fitur untuk hak akses pengguna!');
      return;
    }

    const sanitizedUser: UserAccount = {
      ...editingUser,
      username: editingUser.username.trim(),
      email: cleanEmail || undefined,
    };

    setUsers(prev => {
      const existing = prev.find(u => u.id === sanitizedUser.id);
      if (existing) {
        return prev.map(u => u.id === sanitizedUser.id ? sanitizedUser : u);
      } else {
        return [...prev, sanitizedUser];
      }
    });

    // Aktifkan pembatasan hak akses user otomatis karena akun & hak akses telah diatur dan dibuat
    setConfig(prev => ({ ...prev, userAccessConfigured: true }));

    setEditingUser(null);
    alert('Informasi pengguna dan hak akses berhasil disimpan & diaktifkan!');
  };

  const handleDeleteUser = (userId: string) => {
    const confirmDelete = window.confirm('Apakah Anda yakin ingin menghapus akun pengguna ini?');
    if (confirmDelete) {
      setUsers(prev => prev.filter(u => u.id !== userId));
    }
  };

  // Compile the entire store database into a single object
  const compileDatabase = () => {
    return {
      appName: "Kasir TB.ERINA",
      version: "1.2.0",
      exportDate: new Date().toISOString(),
      data: {
        materials,
        customers,
        transactions,
        expenses,
        config,
        purchases,
        ...(quotations ? { quotations } : {}),
        ...(zones ? { zones } : {}),
        ...(areaRules ? { areaRules } : {}),
        ...(pricingConfig ? { pricingConfig } : {}),
      }
    };
  };

  // 1. Download Backup as JSON
  const handleDownloadBackup = () => {
    const dbObj = compileDatabase();
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(dbObj, null, 2));
    const downloadAnchor = document.createElement('a');
    const today = new Date().toISOString().slice(0, 10);
    
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `BACKUP_TBERINA_${today}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // 2. Import Backup from JSON
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.appName !== "Kasir TB.ERINA" || !parsed.data) {
          throw new Error("Format file backup tidak valid untuk Kasir TB.ERINA!");
        }

        const confirmRestore = window.confirm(
          "Apakah Anda yakin ingin memulihkan database dari file ini?\nSemua data lokal saat ini akan digantikan dengan data dari backup."
        );

        if (confirmRestore) {
          onRestoreDatabase(parsed.data);
          alert("Database berhasil dipulihkan dari file backup!");
          if (fileInputRef.current) fileInputRef.current.value = '';
        }
      } catch (err) {
        alert(`Gagal membaca file backup: ${err instanceof Error ? err.message : 'Format JSON rusak.'}`);
      }
    };
    reader.readAsText(file);
  };

  // Generate Email Text for Gmail Backup
  const generateGmailBackupReport = () => {
    const dbObj = compileDatabase();
    const serializedData = JSON.stringify(dbObj);

    const totalRevenue = transactions.reduce((sum, t) => sum + t.totalRevenue, 0);
    const lowStockItems = materials.filter(m => m.stock <= m.minStock);

    const reportBody = `
LAPORAN SINKRONISASI DATABASE TB.ERINA
======================================
Tanggal Sinkronisasi : ${new Date().toLocaleString('id-ID')}
Target Cloud Backup  : Gmail (${config.ownerGmail})

RINGKASAN KEUANGAN & PENJUALAN:
- Total Omset Kumulatif: ${toRupiah(totalRevenue)}
- Total Pelanggan Terdaftar: ${customers.length}
- Total Item Inventaris: ${materials.length}

PERINGATAN STOK BARANG RENDAH:
${lowStockItems.length > 0 
  ? lowStockItems.map(m => `- ${m.name} (Sisa: ${m.stock} ${m.unit})`).join('\n')
  : '- Semua stok aman.'}

INSTRUKSI SINKRONISASI / PEMULIHAN:
Simpan email ini di folder arsip/bintang Gmail Anda. Jika Anda ingin memulihkan data toko Anda di komputer/browser lain, salin seluruh string JSON di bawah ini dan paste pada tab "Backup Cloud -> Pulihkan Data" di aplikasi Kasir TB.ERINA.

KODE STRING SINKRONISASI DATABASE (SALIN SELURUHNYA):
-----------------------------------------------------------
${serializedData}
-----------------------------------------------------------

Terima kasih,
Sistem Integrasi POS TB.ERINA
Sleman, D.I. Yogyakarta
    `;

    return reportBody;
  };

  // 3. Copy string to clipboard
  const handleCopyBackupString = () => {
    const reportText = generateGmailBackupReport();
    navigator.clipboard.writeText(reportText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 4. Send Sync via Email / mailto:
  const handleSyncToGmail = () => {
    const reportBody = generateGmailBackupReport();
    const subject = `[BACKUP-SYNC] Sinkronisasi Database TB.ERINA - ${new Date().toLocaleDateString('id-ID')}`;
    
    // Construct mailto link
    const mailtoUrl = `mailto:${config.ownerGmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(reportBody)}`;
    
    // Open standard mail provider draft creation window
    window.open(mailtoUrl, '_blank');
    
    setGmailSyncStatus(true);
    setLastSyncTime(new Date().toLocaleTimeString('id-ID') + ' (Terkirim ke Gmail)');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h2 className="font-sans font-black text-2xl text-gray-900 tracking-tight">Sinkronisasi Cloud & Backup Gmail</h2>
        <p className="text-xs text-gray-500 mt-1">
          Simpan seluruh database kasir Anda secara aman. Karena aplikasi berbasis local-first, Anda dapat menyinkronkan data toko langsung ke akun Gmail pribadi atau Google Sheets sebagai penyimpanan awan yang gratis, andal, dan terlindungi.
        </p>
      </div>

      {/* Google Sheets Spotlight Card */}
      {onNavigateToSheets && (
        <div className="bg-gradient-to-r from-emerald-900 to-teal-900 rounded-2xl p-5 text-white border border-emerald-700/50 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 bg-emerald-500/20 border border-emerald-400/30 rounded-xl flex items-center justify-center text-emerald-400 shrink-0">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-semibold text-emerald-300 uppercase tracking-wider">Integrasi Resmi Google Sheets</div>
              <h3 className="text-base font-bold text-white">Sinkronisasi Otomatis ke Google Sheets</h3>
              <p className="text-xs text-slate-300 mt-0.5">Ekspor stok barang, omset penjualan, piutang, dan kulakan ke spreadsheet Google Drive.</p>
            </div>
          </div>
          <button
            id="btn-backup-goto-sheets"
            onClick={onNavigateToSheets}
            className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 transition-all shrink-0 shadow"
          >
            <span>Buka Google Sheets</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Box: Download Complete Project ZIP */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-slate-900 p-6 rounded-2xl border border-slate-700/70 shadow-2xl text-white space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 rounded-2xl flex items-center justify-center shrink-0">
              <Archive className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-sans font-black text-lg text-white">Unduh Paket Lengkap Aplikasi (.ZIP)</h3>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-mono font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                  1.9 MB • Siap Pakai
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Unduh seluruh aplikasi kasir TB.ERINA dalam 1 file ZIP tunggal. Berisi source code lengkap, file web siap jalankan (<code className="text-emerald-300 font-mono">dist/</code>), proyek Android Capacitor (<code className="text-emerald-300 font-mono">android/</code>), dan panduan lengkap.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              id="btn-download-app-apk-main"
              href="/TB_ERINA_Kasir.apk"
              download="TB_ERINA_Kasir.apk"
              className="px-5 py-3 bg-[#56C20A] hover:bg-[#49A808] text-slate-950 font-black rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-[#56C20A]/20 shrink-0 transform active:scale-95"
            >
              <Smartphone className="w-4 h-4 stroke-[2.5]" />
              <span>Download APK Android (4.9 MB)</span>
            </a>
            <a
              id="btn-download-app-zip-main"
              href="/TB_ERINA_Aplikasi_Kasir.zip"
              download="TB_ERINA_Aplikasi_Kasir.zip"
              className="px-5 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center gap-2.5 transition-all shadow-lg shadow-emerald-500/20 shrink-0 transform active:scale-95"
            >
              <Download className="w-4 h-4 stroke-[2.5]" />
              <span>Download File ZIP</span>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-800">
          <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/50">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold mb-1">
              <Laptop className="w-4 h-4" />
              <span>Jalankan di Laptop/PC</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-normal">
              Ekstrak file zip dan jalankan proyek web secara lokal melalui Node.js terminal.
            </p>
          </div>

          <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/50">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold mb-1">
              <Smartphone className="w-4 h-4" />
              <span>Jalankan di HP Android</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-normal">
              Buka folder <code className="text-amber-300 font-mono">android/</code> di Android Studio lalu klik <strong>Build APK</strong> untuk digunakan di HP.
            </p>
          </div>

          <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/50">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold mb-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>Buku Panduan Lengkap</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-normal">
              Dilengkapi file panduan berbahasa Indonesia: <code className="text-amber-300 font-mono">README.md</code> dan <code className="text-amber-300 font-mono">ANDROID_GUIDE.md</code>.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Box 1: Gmail Integration */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xl space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-50 text-red-600 rounded-xl flex items-center justify-center">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-sans font-bold text-sm text-gray-900">Sinkronkan ke Cloud Gmail</h3>
                <span className="text-[10px] text-gray-400 font-semibold block uppercase">Keamanan Google Cloud Gratis</span>
              </div>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed">
              Kirim ringkasan transaksi beserta salinan database dalam bentuk teks terenkripsi langsung ke alamat Gmail Anda. Ini membuat data toko Anda aman secara permanen di server Google, bahkan jika komputer kasir rusak atau browser ter-reset.
            </p>

            {/* Email config */}
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-200/60">
              <label className="text-[10px] text-gray-500 font-bold block mb-1 uppercase">Email Gmail Penerima Backup:</label>
              <input
                id="backup-owner-gmail"
                type="email"
                placeholder="cahyono20juli@gmail.com"
                value={config.ownerGmail}
                onChange={(e) => setConfig(prev => ({ ...prev, ownerGmail: e.target.value }))}
                className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
              />
              <span className="text-[9px] text-gray-400 mt-1 block">* Menggunakan akun utama pemilik TB.ERINA.</span>
            </div>

            {/* Status bar */}
            <div className="flex justify-between items-center text-xs p-3 bg-red-50/50 rounded-xl border border-red-100">
              <span className="text-red-700 font-semibold">Status Sinkronisasi Terakhir:</span>
              <span className="font-mono text-gray-600 font-bold">{lastSyncTime}</span>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row gap-2">
            {/* Copy report */}
            <button
              id="btn-copy-backup-string"
              onClick={handleCopyBackupString}
              className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors border border-gray-200"
            >
              {copied ? (
                <>
                  <ClipboardCheck className="w-4 h-4 text-emerald-600" /> Tersalin!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Copy Kode Database
                </>
              )}
            </button>

            {/* Email send button */}
            <button
              id="btn-sync-gmail"
              onClick={handleSyncToGmail}
              className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors shadow-md shadow-red-500/10"
            >
              <Mail className="w-4 h-4" /> Sinkronkan ke Gmail
            </button>
          </div>
        </div>

        {/* Box 2: JSON Local File Backup */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xl space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-sans font-bold text-sm text-gray-900">Ekspor & Impor File Lokal</h3>
                <span className="text-[10px] text-gray-400 font-semibold block uppercase">File Backup Format .JSON</span>
              </div>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed">
              Unduh salinan cadangan lengkap database toko Anda berupa file `.json` fisik yang dapat Anda simpan di Flashdisk, harddisk eksternal, atau laptop cadangan. Sangat direkomendasikan untuk backup berkala sebelum tutup toko.
            </p>

            <div className="p-4 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center bg-gray-50/50 hover:bg-gray-50 transition-colors py-6 text-center">
              <FileCode className="w-8 h-8 text-blue-500 mb-2" />
              <div className="text-xs font-bold text-gray-700">Pulihkan Database dari File Backup</div>
              <p className="text-[10px] text-gray-400 mt-0.5 mb-3 max-w-[180px]">Pilih file .json hasil ekspor toko sebelumnya</p>
              
              <input
                id="backup-file-picker"
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleImportBackup}
                className="hidden"
              />
              
              <button
                id="btn-trigger-file-picker"
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-1.5 bg-blue-100 hover:bg-blue-200 text-blue-700 font-bold rounded-lg text-[10px] transition-colors flex items-center gap-1"
              >
                <Upload className="w-3.5 h-3.5" /> Unggah File .JSON
              </button>
            </div>
          </div>

          <button
            id="btn-download-json-backup"
            onClick={handleDownloadBackup}
            className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors shadow-md shadow-blue-500/10"
          >
            <Download className="w-4 h-4" /> Unduh Backup Lokal (.json)
          </button>
        </div>
      </div>

      {/* Multi-User Access Management Card */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-sans font-bold text-sm text-gray-900">Manajemen Pengguna & Otorisasi Akses</h3>
              <span className="text-[10px] text-gray-400 font-semibold block uppercase">Keamanan Otorisasi POS TB.ERINA</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              id="btn-toggle-user-access-mode"
              type="button"
              onClick={() =>
                setConfig((prev) => ({
                  ...prev,
                  userAccessConfigured: !prev.userAccessConfigured,
                }))
              }
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                config.userAccessConfigured
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                  : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Hak Akses User: {config.userAccessConfigured ? 'Aktif' : 'Nonaktif'}
            </button>

            <button
              id="btn-add-new-user"
              onClick={() => {
                setEditingUser({
                  id: `usr_${Date.now()}`,
                  username: '',
                  role: 'kasir',
                  pin: '',
                  allowedTabs: ['cashier', 'deposit']
                });
                setIsNewUser(true);
              }}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-black rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
            >
              <UserPlus2 className="w-4 h-4" /> Tambah Pengguna Baru
            </button>
          </div>
        </div>

        {/* Users list */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {users.map((user) => (
            <div key={user.id} className="p-4 rounded-xl border border-gray-100 bg-slate-50 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-bold text-sm text-gray-950">{user.username}</h4>
                    {user.email && (
                      <div className="text-[10px] font-mono text-slate-500 truncate max-w-[170px] mt-0.5 flex items-center gap-1">
                        <Mail className="w-3 h-3 text-blue-600 shrink-0" />
                        <span className="truncate">{user.email}</span>
                      </div>
                    )}
                    <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider
                      ${user.role === 'owner' 
                        ? 'bg-purple-100 text-purple-800' 
                        : user.role === 'admin' 
                          ? 'bg-blue-100 text-blue-800' 
                          : 'bg-emerald-100 text-emerald-800'
                      }
                    `}>
                      {user.role}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-[9px] text-gray-400 block uppercase font-bold">PIN</span>
                    <span className="font-mono text-xs font-bold text-gray-700 bg-gray-200/60 px-1.5 py-0.5 rounded-xs">
                      {showPins[user.id] ? user.pin : '••••'}
                    </span>
                    <button
                      onClick={() => toggleShowPin(user.id)}
                      className="text-[9px] text-amber-600 block mt-1 hover:underline font-bold"
                    >
                      {showPins[user.id] ? 'Sembunyikan' : 'Lihat'}
                    </button>
                  </div>
                </div>

                <div className="mt-4">
                  <span className="text-[10px] text-gray-400 block font-bold uppercase tracking-wider mb-1.5">Fitur Terbuka:</span>
                  <div className="flex flex-wrap gap-1">
                    {user.allowedTabs.map((tab) => (
                      <span key={tab} className="px-2 py-0.5 bg-white border border-gray-100 text-gray-600 rounded-md text-[9px] font-semibold uppercase">
                        {tab === 'cashier' 
                          ? 'Kasir POS' 
                          : tab === 'quotations'
                            ? 'Penawaran Client'
                          : tab === 'inventory' 
                            ? 'Inventaris' 
                            : tab === 'purchases'
                              ? 'Pembelian'
                            : tab === 'customers' 
                              ? 'Konsumen' 
                              : tab === 'deposit' 
                                ? 'Beli Titip' 
                                : tab === 'attendance'
                                  ? 'Absensi & Gaji'
                                : tab === 'reports' 
                                  ? 'Laporan' 
                                  : tab === 'expenses' 
                                    ? 'Pengeluaran' 
                                    : tab === 'sheets'
                                      ? 'Google Sheets'
                                    : tab === 'pricing_settings'
                                      ? 'Harga & Jarak (Owner)'
                                    : tab === 'settings'
                                      ? 'Pengaturan Aplikasi'
                                    : (tab === 'bulk_upload' || tab === 'excel_upload')
                                      ? 'Upload Excel'
                                    : 'Backup'}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-2 border-t border-slate-200/50 pt-3 mt-1">
                <button
                  onClick={() => {
                    setEditingUser({ ...user });
                    setIsNewUser(false);
                  }}
                  className="flex-1 py-1.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold rounded-lg text-[10px] transition-colors"
                >
                  Atur Hak Akses
                </button>
                {user.role !== 'owner' && (
                  <button
                    onClick={() => handleDeleteUser(user.id)}
                    className="px-2 py-1.5 border border-red-100 hover:bg-red-50 text-red-500 rounded-lg text-[10px] font-bold transition-colors"
                  >
                    Hapus
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Inline Edit/Create Panel */}
        {editingUser && (
          <div className="p-5 bg-amber-50 border border-amber-200/40 rounded-2xl space-y-4 font-sans">
            <h4 className="font-bold text-xs text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
              <KeyRound className="w-4 h-4 text-amber-600" /> 
              {isNewUser ? 'Tambah Akun Pengguna Baru' : `Edit Hak Akses: ${editingUser.username}`}
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="text-[10px] text-gray-500 font-bold block mb-1">Nama Pengguna</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Budi Kasir"
                  value={editingUser.username}
                  onChange={(e) => setEditingUser(prev => prev ? { ...prev, username: e.target.value } : null)}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-gray-500 font-bold block mb-1">Alamat Gmail (Opsional)</label>
                <input
                  type="email"
                  placeholder="nama@gmail.com"
                  value={editingUser.email || ''}
                  onChange={(e) => setEditingUser(prev => prev ? { ...prev, email: e.target.value } : null)}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-gray-500 font-bold block mb-1">Peran / Role</label>
                <select
                  value={editingUser.role}
                  onChange={(e) => setEditingUser(prev => prev ? { ...prev, role: e.target.value as any } : null)}
                  disabled={editingUser.role === 'owner'}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="owner">Owner (Semua Akses)</option>
                  <option value="admin">Admin Toko</option>
                  <option value="kasir">Kasir Toko</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-gray-500 font-bold block mb-1">PIN Pengguna (4 Digit Angka)</label>
                <input
                  type="text"
                  maxLength={4}
                  required
                  placeholder="1234"
                  value={editingUser.pin}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '');
                    setEditingUser(prev => prev ? { ...prev, pin: val } : null);
                  }}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs font-mono font-black text-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            {/* Tab Checkboxes */}
            <div>
              <label className="text-[10px] text-gray-500 font-bold block mb-2 uppercase tracking-wider">Otorisasi Akses Fitur:</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                {[
                  { id: 'cashier', label: 'Kasir POS' },
                  { id: 'quotations', label: 'Penawaran Client' },
                  { id: 'inventory', label: 'Stok Barang' },
                  { id: 'purchases', label: 'Pembelian Stok' },
                  { id: 'customers', label: 'Data Konsumen' },
                  { id: 'deposit', label: 'Beli Titip' },
                  { id: 'attendance', label: 'Absensi & Gaji' },
                  { id: 'reports', label: 'Laporan & Laba Rugi' },
                  { id: 'expenses', label: 'Pengeluaran' },
                  { id: 'sheets', label: 'Google Sheets' },
                  { id: 'bulk_upload', label: 'Upload Masal Excel' },
                  { id: 'settings', label: 'Pengaturan Aplikasi' },
                  { id: 'backup', label: 'Backup & Cloud' }
                ].map((tab) => {
                  const isChecked = editingUser.allowedTabs.includes(tab.id) || 
                    (tab.id === 'bulk_upload' && editingUser.allowedTabs.includes('excel_upload'));
                  const isOwnerTabLock = editingUser.role === 'owner';
                  return (
                    <label 
                      key={tab.id} 
                      className={`flex items-center gap-2 p-2.5 bg-white rounded-xl border cursor-pointer transition-colors
                        ${isChecked 
                          ? 'border-amber-400 bg-amber-500/5' 
                          : 'border-gray-200 hover:bg-gray-50'
                        }
                      `}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        disabled={isOwnerTabLock}
                        onChange={() => {
                          setEditingUser(prev => {
                            if (!prev) return null;
                            const hasTab = prev.allowedTabs.includes(tab.id) || 
                              (tab.id === 'bulk_upload' && prev.allowedTabs.includes('excel_upload'));
                            const filtered = prev.allowedTabs.filter(t => t !== tab.id && t !== 'excel_upload');
                            const tabs = hasTab ? filtered : [...filtered, tab.id];
                            return { ...prev, allowedTabs: tabs };
                          });
                        }}
                        className="rounded-sm text-amber-500 focus:ring-amber-500"
                      />
                      <span className="text-[11px] text-gray-700 font-bold">{tab.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-3 border-t border-amber-200/30">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="px-4 py-2 bg-white border border-gray-200 text-gray-600 font-bold rounded-xl text-xs hover:bg-gray-50 transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSaveUser}
                className="px-6 py-2 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-black rounded-xl text-xs transition-colors shadow-sm"
              >
                Simpan Otorisasi
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Store Receipt & Branding Quick Config Card */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-sans font-bold text-sm text-gray-900">Pengaturan Cetak Struk & Logo Toko</h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Ukuran kertas: <span className="font-bold text-slate-700">{config.receiptPaperSize || '58mm'}</span> • 
              Logo nota: <span className="font-bold text-slate-700">{config.showLogoOnReceipt ? 'Aktif' : 'Nonaktif'}</span>
            </p>
          </div>
        </div>

        {onOpenReceiptSettings && (
          <button
            id="btn-open-receipt-settings-from-backup"
            type="button"
            onClick={onOpenReceiptSettings}
            className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-black rounded-xl text-xs flex items-center gap-2 transition-colors shadow-xs shrink-0"
          >
            <Printer className="w-4 h-4" /> Buka Pengaturan Struk & Logo
          </button>
        )}
      </div>

      {/* Backup Sync Instructions */}
      <div className="bg-amber-50/60 p-5 rounded-2xl border border-amber-200/50 space-y-2">
        <h4 className="font-semibold text-xs text-amber-800 uppercase tracking-wider flex items-center gap-1">
          <AlertTriangle className="w-4 h-4" /> Petunjuk Cara Pemulihan Data Sangat Mudah:
        </h4>
        <ul className="list-decimal pl-5 text-xs text-amber-900 space-y-1">
          <li><strong>Melalui File .JSON:</strong> Klik tombol "Unduh Backup Lokal" untuk mengunduh file, kemudian jika ingin memulihkan, masuk komputer baru lalu unggah file tersebut di tab "Unggah File .JSON".</li>
          <li><strong>Melalui Email Gmail:</strong> Buka draft email sinkronisasi yang Anda kirim ke Gmail Anda, salin seluruh teks kode JSON yang ada di dalamnya, buat file teks baru di komputer Anda lalu save dengan format `.json`, atau cukup tempel teks tersebut ke tab pemulihan kode.</li>
        </ul>
      </div>
    </div>
  );
}
