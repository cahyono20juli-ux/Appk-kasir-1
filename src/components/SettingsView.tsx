import React, { useState } from 'react';
import {
  Settings, Building2, Printer, Image as ImageIcon, Smartphone, Save, CheckCircle2,
  Upload, Sparkles, Check, Truck, Eye, EyeOff, Bluetooth, Share2, Database, MapPin,
  Download, FileText, Shield, Plus, Trash2, Star
} from 'lucide-react';
import { StoreConfig, Transaction, UserAccount } from '../types';
import {
  printReceiptThermal,
  printSuratJalanThermal,
  printSuratJalanA4,
  formatReceiptPlainText,
  shareDocumentText,
  printViaRawBT
} from '../utils/printHelpers';
import { TB_ERINA_LOGO_SVG, UPLOADED_BRAND_LOGO_URL } from './BrandLogo';
import {
  loadSavedVehicles,
  persistSavedVehicles,
  upsertSavedVehicle,
  setDefaultSavedVehicle,
  removeSavedVehicle
} from '../utils/fleetStorage';

interface SettingsViewProps {
  config: StoreConfig;
  setConfig: React.Dispatch<React.SetStateAction<StoreConfig>>;
  currentUser: UserAccount;
  onNavigateTab: (tab: string) => void;
}

const LOGO_PRESETS = [
  {
    id: 'preset_bangunan_pos_official',
    name: 'Logo Resmi Bangunan POS (Palu & Nota Oranye)',
    svg: UPLOADED_BRAND_LOGO_URL
  },
  {
    id: 'preset_bangunan_pos_svg',
    name: 'Logo Vektor Bangunan POS (Material Siap Kirim Kilat)',
    svg: TB_ERINA_LOGO_SVG
  },
  {
    id: 'preset_monochrome',
    name: 'Monokrom Thermal Print Ready',
    svg: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 60" width="220" height="60"><rect width="220" height="60" rx="4" fill="none" stroke="%23000" stroke-width="3"/><rect x="12" y="12" width="36" height="36" fill="%23000"/><text x="30" y="38" font-family="Arial, sans-serif" font-size="24" font-weight="900" fill="%23fff" text-anchor="middle">B</text><text x="58" y="32" font-family="Arial, sans-serif" font-size="16" font-weight="900" fill="%23000">BANGUNAN POS</text><text x="58" y="46" font-family="Arial, sans-serif" font-size="8.5" font-weight="bold" fill="%23555" letter-spacing="1">MATERIAL SIAP KIRIM KILAT</text></svg>'
  }
];

const SAMPLE_TEST_TX: Transaction = {
  id: 'tx_sample_settings',
  invoiceNumber: 'INV-TEST-001',
  date: new Date().toISOString(),
  customerId: 'cust_test',
  customerName: 'Bpk. Ahmad (Kontraktor)',
  customerPhone: '0812-3456-7890',
  customerAddress: 'Proyek Jl. Kaliurang KM 9, Sleman',
  deliveryLocationName: 'Proyek A',
  deliveryZoneName: 'Zona 3 (>7–12 km)',
  deliveryDistanceKm: 9,
  items: [
    {
      materialId: 'mat_1',
      name: 'Semen Gresik 40kg (PPC)',
      unit: 'Sak',
      quantity: 10,
      purchasePrice: 52000,
      normalPrice: 60000,
      sellingPrice: 62400,
      priceAdjustment: 2400,
      adjustmentMethod: 'percentage',
      adjustmentValueLabel: '+4%',
      discount: 0,
      total: 624000,
    },
  ],
  totalRevenue: 674000,
  totalCost: 520000,
  shippingFee: 35000,
  unloadingFee: 15000,
  paymentMethod: 'Transfer',
  amountPaid: 674000,
  change: 0,
  isDelivered: true,
  vehicleNumber: 'AB 8452 XY',
  driverName: 'Pak Joko',
  notes: 'Turunkan di dekat gerbang proyek.',
};

export default function SettingsView({
  config,
  setConfig,
  currentUser,
  onNavigateTab,
}: SettingsViewProps) {
  const [section, setSection] = useState<'toko' | 'cetak' | 'logo' | 'sistem'>('cetak');
  const [form, setForm] = useState<StoreConfig>(() => ({
    ...config,
    showLogoOnReceipt: config.showLogoOnReceipt ?? true,
    receiptPaperSize: config.receiptPaperSize ?? '80mm',
    suratJalanPaperSize: config.suratJalanPaperSize ?? '80mm',
    hidePriceOnSuratJalan: config.hidePriceOnSuratJalan ?? false,
    showCashierName: config.showCashierName ?? true,
    showCustomerPhone: config.showCustomerPhone ?? true,
    showDeliveryInfo: config.showDeliveryInfo ?? true,
    defaultPrintView: config.defaultPrintView ?? 'surat-jalan',
    androidPrintMode: config.androidPrintMode ?? 'system',
    compactAndroidReceipt: config.compactAndroidReceipt ?? true,
    logoSize: config.logoSize ?? 'md',
    receiptSlogan: config.receiptSlogan ?? 'Pusat Bahan Bangunan & Material Konstruksi',
    receiptFooterMsg:
      config.receiptFooterMsg ??
      'Terima kasih atas kunjungan Anda. Barang yang sudah dibeli tidak dapat ditukar/dikembalikan kecuali perjanjian.',
    suratJalanNotes:
      config.suratJalanNotes ??
      'Periksa kuantitas & kondisi fisik barang sebelum armada berangkat.',
    bankAccountInfo: config.bankAccountInfo ?? 'BCA: 8020-888-999 a/n BANGUNAN POS',
    savedVehicles: loadSavedVehicles(config),
  }));

  const [newVehiclePlate, setNewVehiclePlate] = useState('');
  const [newVehicleDriver, setNewVehicleDriver] = useState('');
  const [newVehicleLabel, setNewVehicleLabel] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const notify = (msg: string) => {
    setErrorMsg(null);
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 2600);
  };

  const handleAddVehicle = () => {
    const cleanPlate = newVehiclePlate.trim().toUpperCase();
    if (!cleanPlate) {
      setErrorMsg('Nomor plat kendaraan tidak boleh kosong.');
      return;
    }
    const current = form.savedVehicles || loadSavedVehicles(config);
    const next = upsertSavedVehicle(current, {
      vehicleNumber: cleanPlate,
      driverName: newVehicleDriver.trim() || 'Sopir Toko',
      label: newVehicleLabel.trim() || undefined,
    });
    setForm((p) => ({ ...p, savedVehicles: next }));
    setNewVehiclePlate('');
    setNewVehicleDriver('');
    setNewVehicleLabel('');
    notify(`Plat ${cleanPlate} ditambahkan ke daftar armada. Klik Simpan Pengaturan untuk menyimpan permanen.`);
  };

  const handleSaveSettings = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!form.name.trim()) {
      setErrorMsg('Nama toko tidak boleh kosong.');
      return;
    }
    persistSavedVehicles(form.savedVehicles || []);
    setConfig(form);
    notify('Semua pengaturan aplikasi berhasil disimpan!');
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      setErrorMsg('Ukuran logo maksimal 1.5 MB agar aplikasi tetap ringan di Android.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const base64 = ev.target?.result as string;
      setForm((prev) => ({ ...prev, logoUrl: base64, showLogoOnReceipt: true }));
      notify('Logo berhasil diunggah. Klik Simpan Pengaturan untuk menerapkan.');
    };
    reader.readAsDataURL(file);
  };

  const handleTestAndroidText = async () => {
    const text = formatReceiptPlainText(
      SAMPLE_TEST_TX,
      form,
      form.receiptPaperSize === '58mm' ? '58mm' : '80mm'
    );
    if (form.androidPrintMode === 'rawbt') {
      printViaRawBT(text);
      notify('Mengirim contoh struk ke aplikasi RawBT Bluetooth...');
      return;
    }
    const res = await shareDocumentText('Uji Struk Bangunan POS', text);
    if (res === 'shared') notify('Contoh teks struk dibuka lewat menu Bagikan Android.');
    else if (res === 'copied') notify('Contoh teks thermal disalin ke clipboard!');
    else setErrorMsg('Tidak dapat menyalin teks pada browser ini.');
  };

  const tabs = [
    { id: 'cetak' as const, label: 'Printer & Android', icon: Printer },
    { id: 'toko' as const, label: 'Profil Toko', icon: Building2 },
    { id: 'logo' as const, label: 'Logo & Header', icon: ImageIcon },
    { id: 'sistem' as const, label: 'Aplikasi & Akses', icon: Smartphone },
  ];

  return (
    <form onSubmit={handleSaveSettings} className="space-y-5 max-w-5xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-slate-900 text-orange-400 flex items-center justify-center shrink-0 shadow-sm">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-sans font-black text-lg sm:text-xl text-slate-900 tracking-tight">
              Pengaturan Aplikasi & Perangkat
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Atur profil toko, printer thermal 58mm/80mm, format Surat Jalan, logo, dan mode cetak Android.
            </p>
          </div>
        </div>

        <button
          id="btn-save-app-settings"
          type="submit"
          className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-black rounded-xl text-xs flex items-center justify-center gap-2 shadow-md shadow-orange-500/20 transition-all cursor-pointer shrink-0"
        >
          <Save className="w-4 h-4" />
          Simpan Pengaturan
        </button>
      </div>

      {/* Status / Validation Feedback */}
      {statusMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-xs font-bold">
          {errorMsg}
        </div>
      )}

      {/* Compact Section Switcher (Scroll-safe on 360px Android) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-xs">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = section === t.id;
          return (
            <button
              key={t.id}
              type="button"
              id={`settings-tab-${t.id}`}
              onClick={() => setSection(t.id)}
              className={`py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                active
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-orange-400' : 'text-slate-400'}`} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* SECTION 1: PRINTER, KERTAS & KOMPATIBILITAS ANDROID */}
      {section === 'cetak' && (
        <div className="space-y-5">
          {/* Paper Sizes for Receipt & Surat Jalan */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="flex items-center gap-2">
                <Printer className="w-4 h-4 text-orange-500" />
                <h3 className="font-black text-sm text-slate-900">Ukuran Kertas Struk Kasir</h3>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['58mm', '80mm', 'A4'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, receiptPaperSize: sz }))}
                    className={`py-2.5 px-2 rounded-xl border text-xs font-black transition-all cursor-pointer ${
                      form.receiptPaperSize === sz
                        ? 'bg-orange-50 border-orange-500 text-orange-700 ring-2 ring-orange-500/20'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {sz}
                    <span className="block text-[9px] font-normal text-slate-500 mt-0.5">
                      {sz === '58mm' ? 'Bluetooth Mini' : sz === '80mm' ? 'Standar Kasir' : 'Faktur Lebar'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-blue-600" />
                <h3 className="font-black text-sm text-slate-900">Ukuran Kertas Surat Jalan</h3>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['58mm', '80mm', 'A4'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, suratJalanPaperSize: sz }))}
                    className={`py-2.5 px-2 rounded-xl border text-xs font-black transition-all cursor-pointer ${
                      form.suratJalanPaperSize === sz
                        ? 'bg-blue-50 border-blue-600 text-blue-800 ring-2 ring-blue-500/20'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {sz}
                    <span className="block text-[9px] font-normal text-slate-500 mt-0.5">
                      {sz === '58mm' ? 'Thermal Mini' : sz === '80mm' ? 'Struk Muat' : 'Arsip A4'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Android Printing Mode & Default Preview Sheet */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-emerald-600" />
              <h3 className="font-black text-sm text-slate-900">Mode Cetak & Tampilan Lembar di Android</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold text-slate-600 uppercase block mb-1.5">
                  Tampilan Awal Saat Buka Lembar Cetak:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, defaultPrintView: 'surat-jalan' }))}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                      form.defaultPrintView === 'surat-jalan'
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    <Truck className="w-3.5 h-3.5" /> Surat Jalan
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, defaultPrintView: 'struk' }))}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                      form.defaultPrintView === 'struk'
                        ? 'bg-orange-500 text-white border-orange-500'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    <Printer className="w-3.5 h-3.5" /> Struk Kasir
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 uppercase block mb-1.5">
                  Jalur Cetak Utama di HP Android:
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'system', label: 'Sistem / PDF', icon: Printer },
                    { id: 'rawbt', label: 'Bluetooth RawBT', icon: Bluetooth },
                    { id: 'share_text', label: 'Share / WA', icon: Share2 },
                  ].map((m) => {
                    const MIcon = m.icon;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, androidPrintMode: m.id as StoreConfig['androidPrintMode'] }))}
                        className={`py-2 px-2 rounded-xl border text-[11px] font-bold flex flex-col items-center justify-center gap-1 cursor-pointer ${
                          form.androidPrintMode === m.id
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        <MIcon className="w-3.5 h-3.5" />
                        <span className="truncate max-w-full">{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Checkboxes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200/70 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!form.hidePriceOnSuratJalan}
                  onChange={(e) => setForm((p) => ({ ...p, hidePriceOnSuratJalan: e.target.checked }))}
                  className="w-4 h-4 rounded text-blue-600"
                />
                <div className="text-xs">
                  <span className="font-bold text-slate-800 flex items-center gap-1">
                    {form.hidePriceOnSuratJalan ? <EyeOff className="w-3.5 h-3.5 text-slate-400" /> : <Eye className="w-3.5 h-3.5 text-blue-600" />}
                    Sembunyikan Harga di Surat Jalan
                  </span>
                  <span className="text-[10px] text-slate-500">Sopir hanya melihat jenis & jumlah muatan</span>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200/70 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.showCashierName !== false}
                  onChange={(e) => setForm((p) => ({ ...p, showCashierName: e.target.checked }))}
                  className="w-4 h-4 rounded text-orange-500"
                />
                <div className="text-xs">
                  <span className="font-bold text-slate-800 block">Tampilkan Nama Kasir di Struk</span>
                  <span className="text-[10px] text-slate-500">Mencantumkan petugas pada header nota</span>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200/70 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.showCustomerPhone !== false}
                  onChange={(e) => setForm((p) => ({ ...p, showCustomerPhone: e.target.checked }))}
                  className="w-4 h-4 rounded text-orange-500"
                />
                <div className="text-xs">
                  <span className="font-bold text-slate-800 block">Tampilkan No. HP & Lokasi Pelanggan</span>
                  <span className="text-[10px] text-slate-500">Memudahkan kurir menghubungi penerima</span>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200/70 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.showLogoOnReceipt !== false}
                  onChange={(e) => setForm((p) => ({ ...p, showLogoOnReceipt: e.target.checked }))}
                  className="w-4 h-4 rounded text-orange-500"
                />
                <div className="text-xs">
                  <span className="font-bold text-slate-800 block">Cetak Logo Toko di Header</span>
                  <span className="text-[10px] text-slate-500">Tampilkan logo di struk & surat jalan</span>
                </div>
              </label>
            </div>

            {/* Footer Notes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                  Catatan Footer Struk Kasir
                </label>
                <textarea
                  rows={2}
                  value={form.receiptFooterMsg || ''}
                  onChange={(e) => setForm((p) => ({ ...p, receiptFooterMsg: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                  Catatan Klausul Surat Jalan
                </label>
                <textarea
                  rows={2}
                  value={form.suratJalanNotes || ''}
                  onChange={(e) => setForm((p) => ({ ...p, suratJalanNotes: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>
            </div>

            {/* Test Print Buttons */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => printReceiptThermal(SAMPLE_TEST_TX, form)}
                className="px-3.5 py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Uji Cetak Struk
              </button>
              <button
                type="button"
                onClick={() => printSuratJalanThermal(SAMPLE_TEST_TX, form)}
                className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Truck className="w-3.5 h-3.5" /> Uji Surat Jalan Thermal
              </button>
              <button
                type="button"
                onClick={() => printSuratJalanA4(SAMPLE_TEST_TX, form)}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" /> Uji Surat Jalan A4
              </button>
              <button
                type="button"
                onClick={handleTestAndroidText}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Bluetooth className="w-3.5 h-3.5" /> Uji Teks Android
              </button>
            </div>
          </div>

          {/* Saved Fleet Vehicles Management Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-blue-600" />
                <div>
                  <h3 className="font-black text-sm text-slate-900">
                    Armada & Plat Mobil Tersimpan (Surat Jalan Otomatis)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Plat & sopir utama otomatis terisi di Kasir, Pengambilan Titip, dan Surat Jalan tanpa ketik ulang.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                id="settings-fleet-plate"
                type="text"
                placeholder="No. Plat (mis. AB 8452 XY)"
                value={newVehiclePlate}
                onChange={(e) => setNewVehiclePlate(e.target.value)}
                className="sm:col-span-4 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold uppercase"
              />
              <input
                id="settings-fleet-driver"
                type="text"
                placeholder="Nama Sopir (mis. Pak Joko)"
                value={newVehicleDriver}
                onChange={(e) => setNewVehicleDriver(e.target.value)}
                className="sm:col-span-4 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              />
              <input
                id="settings-fleet-label"
                type="text"
                placeholder="Jenis Armada (Truk / Pickup)"
                value={newVehicleLabel}
                onChange={(e) => setNewVehicleLabel(e.target.value)}
                className="sm:col-span-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
              <button
                id="settings-fleet-add"
                type="button"
                onClick={handleAddVehicle}
                className="sm:col-span-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(form.savedVehicles || []).map((v) => (
                <div
                  key={v.id}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                    v.isDefault
                      ? 'bg-blue-50/70 border-blue-200'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-black text-xs text-slate-900">{v.vehicleNumber}</span>
                      {v.isDefault && (
                        <span className="px-1.5 py-0.5 rounded bg-blue-600 text-white text-[9px] font-bold">
                          Utama
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600 truncate">
                      {v.driverName} {v.label ? `• ${v.label}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          savedVehicles: setDefaultSavedVehicle(p.savedVehicles || [], v.id),
                        }))
                      }
                      className={`p-1.5 rounded-lg border text-xs cursor-pointer ${
                        v.isDefault
                          ? 'bg-amber-50 border-amber-200 text-amber-600'
                          : 'bg-white border-slate-200 text-slate-400 hover:text-amber-500'
                      }`}
                      title="Jadikan Armada Utama"
                    >
                      <Star className={`w-3.5 h-3.5 ${v.isDefault ? 'fill-current' : ''}`} />
                    </button>
                    {(form.savedVehicles || []).length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            savedVehicles: removeSavedVehicle(p.savedVehicles || [], v.id),
                          }))
                        }
                        className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-400 hover:text-red-600 cursor-pointer"
                        title="Hapus Armada"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: PROFIL & IDENTITAS TOKO */}
      {section === 'toko' && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Building2 className="w-4 h-4 text-orange-500" />
            <h3 className="font-black text-sm text-slate-900">Identitas Toko Bahan Bangunan</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] font-bold text-slate-600 uppercase block mb-1">Nama Toko</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 uppercase block mb-1">Nomor Telepon / WhatsApp</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-[11px] font-bold text-slate-600 uppercase block mb-1">Alamat Lengkap Toko</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 uppercase block mb-1">Slogan pada Struk</label>
              <input
                type="text"
                value={form.receiptSlogan || ''}
                onChange={(e) => setForm((p) => ({ ...p, receiptSlogan: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 uppercase block mb-1">Email Backup Gmail Pemilik</label>
              <input
                type="email"
                value={form.ownerGmail}
                onChange={(e) => setForm((p) => ({ ...p, ownerGmail: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-[11px] font-bold text-slate-600 uppercase block mb-1">Info Rekening Transfer Pembayaran</label>
              <input
                type="text"
                value={form.bankAccountInfo || ''}
                onChange={(e) => setForm((p) => ({ ...p, bankAccountInfo: e.target.value }))}
                placeholder="BCA: 8020-xxx | Mandiri: 137-00-xxx"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900"
              />
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: LOGO & BRANDING */}
      {section === 'logo' && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-orange-500" />
              <h3 className="font-black text-sm text-slate-900">Logo Struk & Surat Jalan</h3>
            </div>
            <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={!!form.showLogoOnReceipt}
                onChange={(e) => setForm((p) => ({ ...p, showLogoOnReceipt: e.target.checked }))}
                className="w-4 h-4 rounded text-orange-500"
              />
              Aktifkan Logo di Dokumen
            </label>
          </div>

          <div className="p-4 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50 text-center space-y-3">
            {form.logoUrl ? (
              <div className="flex flex-col items-center gap-2">
                <img
                  src={form.logoUrl}
                  alt="Logo Toko"
                  className="max-h-14 object-contain bg-white p-2 rounded-xl border border-slate-200"
                  referrerPolicy="no-referrer"
                />
                <div className="flex gap-2">
                  <label className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl text-xs font-bold cursor-pointer">
                    <Upload className="w-3.5 h-3.5 inline mr-1" /> Ganti Gambar
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                  </label>
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, logoUrl: '', showLogoOnReceipt: false }))}
                    className="px-3 py-1.5 bg-red-50 text-red-600 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Hapus Logo
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-xs text-slate-500 mb-2">Belum ada logo custom terpasang (Maks 1.5MB).</p>
                <label className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                  <Upload className="w-4 h-4" /> Unggah Logo dari HP / Komputer
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                </label>
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'sm', label: 'Logo Kecil' },
              { id: 'md', label: 'Logo Sedang' },
              { id: 'lg', label: 'Logo Besar' },
            ].map((sz) => (
              <button
                key={sz.id}
                type="button"
                onClick={() => setForm((p) => ({ ...p, logoSize: sz.id as StoreConfig['logoSize'] }))}
                className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                  form.logoSize === sz.id
                    ? 'bg-orange-500 text-white border-orange-500'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                {sz.label}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-bold text-slate-500 uppercase flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-orange-500" /> Pilihan Logo Bawaan TB. ERINA
            </div>
            {LOGO_PRESETS.map((preset) => (
              <div
                key={preset.id}
                onClick={() => setForm((p) => ({ ...p, logoUrl: preset.svg, showLogoOnReceipt: true }))}
                className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer ${
                  form.logoUrl === preset.svg
                    ? 'bg-orange-50/70 border-orange-400'
                    : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <img src={preset.svg} alt={preset.name} className="h-8 w-24 object-contain rounded bg-slate-100 p-1" />
                  <span className="text-xs font-bold text-slate-800">{preset.name}</span>
                </div>
                {form.logoUrl === preset.svg ? (
                  <span className="w-6 h-6 rounded-full bg-orange-500 text-white flex items-center justify-center">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                ) : (
                  <span className="text-xs font-bold text-orange-600">Pilih</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 4: APLIKASI, ANDROID INSTALL & PINTASAN */}
      {section === 'sistem' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center gap-2.5">
              <Smartphone className="w-5 h-5 text-emerald-400" />
              <div>
                <h3 className="font-black text-sm">Dukungan Perangkat Android & Offline</h3>
                <p className="text-[11px] text-slate-300">Siap digunakan pada browser HP Android, cetak Bluetooth, & unduhan paket ZIP.</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                id="btn-settings-download-apk"
                href="/TB_ERINA_Kasir.apk"
                download="TB_ERINA_Kasir.apk"
                className="px-4 py-2 bg-[#56C20A] hover:bg-[#49A808] text-slate-950 font-black rounded-xl text-xs inline-flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" /> Unduh File APK (Android)
              </a>
              <a
                href="/TB_ERINA_Aplikasi_Kasir.zip"
                download="TB_ERINA_Aplikasi_Kasir.zip"
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-emerald-300 font-black rounded-xl text-xs inline-flex items-center gap-1.5 border border-slate-700"
              >
                <Download className="w-4 h-4" /> Unduh Paket ZIP
              </a>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Mendukung printer Bluetooth 58mm/80mm melalui sistem cetak Android (PDF/Print Service), aplikasi RawBT, maupun bagikan nota langsung ke WhatsApp pelanggan.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
            <h3 className="font-black text-sm text-slate-900 flex items-center gap-2">
              <Shield className="w-4 h-4 text-orange-500" /> Pintasan Pengaturan Lanjutan
            </h3>
            <p className="text-xs text-slate-500">
              Akses cepat modul keamanan, hak akses pengguna, dan aturan harga jarak.
            </p>
            <div className="space-y-2 pt-1">
              {currentUser.role === 'owner' && (
                <button
                  type="button"
                  onClick={() => onNavigateTab('pricing_settings')}
                  className="w-full p-3 rounded-xl border border-orange-200 bg-orange-50 hover:bg-orange-100 text-left flex items-center justify-between text-xs font-black text-orange-900 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-orange-600" /> Pengaturan Harga & Jarak Pengiriman (Owner)
                  </span>
                  <span>Buka →</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onNavigateTab('backup')}
                className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-left flex items-center justify-between text-xs font-bold text-slate-800 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-blue-600" /> Manajemen Akun Pengguna, PIN & Backup Cloud
                </span>
                <span>Buka →</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
