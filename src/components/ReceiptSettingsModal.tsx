import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  X, Printer, Image, Upload, Check, RefreshCw, Eye, Sparkles, 
  Building2, Smartphone, FileText, DollarSign, Truck, EyeOff, ShieldCheck 
} from 'lucide-react';
import { StoreConfig, Transaction } from '../types';
import { 
  toRupiah, 
  printReceiptThermal, 
  printSuratJalanThermal, 
  printSuratJalanA4 
} from '../utils/printHelpers';

import { TB_ERINA_LOGO_SVG, UPLOADED_BRAND_LOGO_URL } from './BrandLogo';

interface ReceiptSettingsModalProps {
  config: StoreConfig;
  setConfig: React.Dispatch<React.SetStateAction<StoreConfig>>;
  onClose: () => void;
}

// Preset logos matching Bangunan POS brand identity
const LOGO_PRESETS = [
  {
    id: 'preset_bangunan_pos_official',
    name: 'Logo Resmi Bangunan POS (Palu & Nota Oranye)',
    svg: UPLOADED_BRAND_LOGO_URL
  },
  {
    id: 'preset_bangunan_pos_svg',
    name: 'Logo Vektor Bangunan POS',
    svg: TB_ERINA_LOGO_SVG
  },
  {
    id: 'preset_monochrome',
    name: 'Monokrom Thermal Print Ready',
    svg: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 60" width="220" height="60"><rect width="220" height="60" rx="4" fill="none" stroke="%23000" stroke-width="3"/><rect x="12" y="12" width="36" height="36" fill="%23000"/><text x="30" y="38" font-family="Arial, sans-serif" font-size="24" font-weight="900" fill="%23fff" text-anchor="middle">B</text><text x="58" y="32" font-family="Arial, sans-serif" font-size="16" font-weight="900" fill="%23000">BANGUNAN POS</text><text x="58" y="46" font-family="Arial, sans-serif" font-size="8.5" font-weight="bold" fill="%23555" letter-spacing="1">MATERIAL SIAP KIRIM KILAT</text></svg>'
  }
];

// Sample Transaction for Test Printing
const SAMPLE_TX: Transaction = {
  id: 'tx_test_sample',
  invoiceNumber: 'INV-20260915-088',
  date: new Date().toISOString(),
  customerId: 'cust_sample_1',
  customerName: 'Bpk. H. Sukirno (Kontraktor)',
  customerPhone: '0812-9876-5432',
  customerAddress: 'Proyek Perumahan Griya Asri Kav. B-12, Sleman',
  items: [
    { materialId: 'MAT-001', name: 'Semen Gresik 40kg (PPC)', unit: 'Sak', quantity: 50, purchasePrice: 50000, sellingPrice: 56000, discount: 0, total: 2800000 },
    { materialId: 'MAT-002', name: 'Besi Beton 10mm Polos SNI (12m)', unit: 'Batang', quantity: 30, purchasePrice: 65000, sellingPrice: 74000, discount: 0, total: 2220000 },
    { materialId: 'MAT-003', name: 'Pasir Merapi Cor Extra Halus', unit: 'Rit / M3', quantity: 2, purchasePrice: 220000, sellingPrice: 260000, discount: 0, total: 520000 }
  ],
  totalRevenue: 5540000,
  totalCost: 4890000,
  paymentMethod: 'Transfer',
  amountPaid: 5540000,
  change: 0,
  isDelivered: true,
  vehicleNumber: 'AB 8452 XY (Truk Colt)',
  driverName: 'Pak Joko / Slamet',
  notes: 'Muatan berat - Harap letakkan di sisi barat kavling proyek.'
};

export default function ReceiptSettingsModal({ config, setConfig, onClose }: ReceiptSettingsModalProps) {
  // Temporary form state
  const [formConfig, setFormConfig] = useState<StoreConfig>({
    ...config,
    showLogoOnReceipt: config.showLogoOnReceipt ?? true,
    receiptPaperSize: config.receiptPaperSize ?? '80mm',
    receiptSlogan: config.receiptSlogan ?? 'Pusat Bahan Bangunan Terlengkap & Terpercaya',
    receiptFooterMsg: config.receiptFooterMsg ?? 'Terima kasih atas kunjungan Anda di Bangunan POS. Barang yang sudah dibeli tidak dapat ditukar/dikembalikan.',
    showCashierName: config.showCashierName ?? true,
    showCustomerPhone: config.showCustomerPhone ?? true,
    showDeliveryInfo: config.showDeliveryInfo ?? true,
    bankAccountInfo: config.bankAccountInfo ?? 'BCA: 8020-888-999 a/n CAHYONO | Mandiri: 137-00-998877 a/n BANGUNAN POS',
    logoSize: config.logoSize ?? 'md',
    // Surat Jalan Defaults
    suratJalanPaperSize: config.suratJalanPaperSize ?? '80mm',
    hidePriceOnSuratJalan: config.hidePriceOnSuratJalan ?? false,
    suratJalanNotes: config.suratJalanNotes ?? 'Periksa kuantitas & kondisi fisik material sebelum armada pergi. Komplain tidak dilayani setelah armada meninggalkan lokasi.',
    showChecklistBox: config.showChecklistBox ?? true
  });

  const [activeSettingsTab, setActiveSettingsTab] = useState<'logo' | 'format' | 'teks' | 'surat_jalan'>('surat_jalan');
  const [previewMode, setPreviewMode] = useState<'struk' | 'surat_jalan'>('surat_jalan');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // File Upload Handler for Logo Image
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1.5 * 1024 * 1024) {
      alert('Ukuran file logo maksimal 1.5 MB agar tidak membebani memori lokal.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setFormConfig(prev => ({
        ...prev,
        logoUrl: base64,
        showLogoOnReceipt: true
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    setFormConfig(prev => ({
      ...prev,
      logoUrl: '',
      showLogoOnReceipt: false
    }));
  };

  // Save Settings
  const handleSave = () => {
    setConfig(formConfig);
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 800);
  };

  // Print Test Handlers using Print Helpers
  const handlePrintTestReceipt = () => {
    printReceiptThermal(SAMPLE_TX, formConfig);
  };

  const handlePrintTestSuratJalanThermal = () => {
    printSuratJalanThermal(SAMPLE_TX, formConfig, {
      paperSize: formConfig.suratJalanPaperSize || '80mm',
      hidePrice: formConfig.hidePriceOnSuratJalan
    });
  };

  const handlePrintTestSuratJalanA4 = () => {
    printSuratJalanA4(SAMPLE_TX, formConfig, {
      hidePrice: formConfig.hidePriceOnSuratJalan
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="bg-white rounded-3xl shadow-2xl max-w-5xl w-full overflow-hidden flex flex-col max-h-[92vh] border border-slate-200"
      >
        {/* Header Modal */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-sans font-black text-base tracking-tight">Pengaturan Format Struk & Surat Jalan</h3>
              <p className="text-xs text-slate-400">Atur logo, ukuran kertas thermal 58mm/80mm, dan format cetak dokumen TB. ERINA</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body: Left 7 cols / Right 5 cols layout */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
          
          {/* Left Column: Settings Configuration Tabs (7 cols) */}
          <div className="lg:col-span-7 p-6 border-r border-slate-100 space-y-6">
            
            {/* Nav Tabs */}
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 gap-1 overflow-x-auto">
              <button
                type="button"
                id="btn-tab-receipt-surat-jalan"
                onClick={() => {
                  setActiveSettingsTab('surat_jalan');
                  setPreviewMode('surat_jalan');
                }}
                className={`flex-1 py-2 text-xs font-black rounded-lg transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer
                  ${activeSettingsTab === 'surat_jalan' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'}
                `}
              >
                <Truck className="w-4 h-4 text-blue-600" />
                Surat Jalan
              </button>
              <button
                type="button"
                id="btn-tab-receipt-logo"
                onClick={() => setActiveSettingsTab('logo')}
                className={`flex-1 py-2 text-xs font-black rounded-lg transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer
                  ${activeSettingsTab === 'logo' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'}
                `}
              >
                <Image className="w-4 h-4 text-orange-500" />
                Logo Toko
              </button>
              <button
                type="button"
                id="btn-tab-receipt-format"
                onClick={() => {
                  setActiveSettingsTab('format');
                  setPreviewMode('struk');
                }}
                className={`flex-1 py-2 text-xs font-black rounded-lg transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer
                  ${activeSettingsTab === 'format' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'}
                `}
              >
                <Printer className="w-4 h-4 text-orange-500" />
                Format Kertas
              </button>
              <button
                type="button"
                id="btn-tab-receipt-teks"
                onClick={() => setActiveSettingsTab('teks')}
                className={`flex-1 py-2 text-xs font-black rounded-lg transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer
                  ${activeSettingsTab === 'teks' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'}
                `}
              >
                <FileText className="w-4 h-4 text-orange-500" />
                Teks & Rekening
              </button>
            </div>

            {/* ============================================================== */}
            {/* TAB 1: SURAT JALAN SETTINGS (NEW / HIGHLIGHTED) */}
            {/* ============================================================== */}
            {activeSettingsTab === 'surat_jalan' && (
              <div className="space-y-5 animate-fadeIn">
                <div className="p-3.5 bg-blue-50/70 border border-blue-200/80 rounded-2xl flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Truck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-blue-950">Pengaturan Surat Jalan (Kertas Struk Thermal)</h4>
                    <p className="text-[11px] text-blue-800 leading-relaxed mt-0.5">
                      Surat Jalan dapat langsung dicetak menggunakan printer struk thermal kasir (58mm / 80mm), lengkap dengan checklist muatan fisik dan kotak tanda terima untuk sopir & penerima.
                    </p>
                  </div>
                </div>

                {/* Default Paper Size for Surat Jalan */}
                <div>
                  <label className="text-xs font-black text-slate-900 block mb-1">
                    Pilihan Ukuran Kertas Default Surat Jalan:
                  </label>
                  <p className="text-[11px] text-slate-500 mb-2.5">
                    Pilih ukuran cetak default saat kasir mengklik tombol Surat Jalan.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[
                      { id: '58mm', name: 'Thermal 58mm', badge: 'Struk Mini', desc: 'Cocok untuk printer struk saku / Bluetooth' },
                      { id: '80mm', name: 'Thermal 80mm', badge: 'Rekomendasi', desc: 'Lebar pas, tulisan jelas & ringkas' },
                      { id: 'A4', name: 'Kertas A4 Formal', badge: 'Dokumen Besar', desc: 'Format tabel formal untuk arsip kantor' }
                    ].map(opt => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setFormConfig(prev => ({ ...prev, suratJalanPaperSize: opt.id as any }))}
                        className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer
                          ${formConfig.suratJalanPaperSize === opt.id
                            ? 'bg-blue-50/60 border-blue-500 ring-2 ring-blue-500/20 shadow-xs'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                          }
                        `}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-black text-slate-950">{opt.name}</span>
                            <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-md
                              ${formConfig.suratJalanPaperSize === opt.id ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}
                            `}>
                              {opt.badge}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-500 leading-snug">{opt.desc}</p>
                        </div>
                        <div className="mt-2 text-[10px] font-bold text-blue-700">
                          {formConfig.suratJalanPaperSize === opt.id ? '● Aktif' : 'Pilih'}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Hide Price Toggle */}
                <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-between">
                  <div>
                    <span className="text-xs font-black text-slate-900 block flex items-center gap-1.5">
                      {formConfig.hidePriceOnSuratJalan ? <EyeOff className="w-4 h-4 text-slate-400" /> : <Eye className="w-4 h-4 text-blue-600" />}
                      Sembunyikan Nilai Harga pada Surat Jalan
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Hanya menampilkan kuantitas & checklist fisik barang agar sopir/mandor fokus pada pemeriksaan fisik muatan.
                    </span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      id="checkbox-hide-price-sj-setting"
                      checked={formConfig.hidePriceOnSuratJalan}
                      onChange={(e) => setFormConfig(prev => ({ ...prev, hidePriceOnSuratJalan: e.target.checked }))}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                {/* Default Terms for Surat Jalan */}
                <div>
                  <label className="text-[11px] text-slate-500 font-bold uppercase tracking-wider block mb-1">
                    Syarat & Ketentuan Bawaan Surat Jalan (Klausul Serah Terima):
                  </label>
                  <textarea
                    rows={2}
                    value={formConfig.suratJalanNotes || ''}
                    onChange={(e) => setFormConfig(prev => ({ ...prev, suratJalanNotes: e.target.value }))}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Periksa jenis & jumlah muatan saat tiba. Komplain tidak dilayani setelah armada meninggalkan lokasi proyek."
                  />
                </div>

                {/* Test Print Buttons for Surat Jalan */}
                <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handlePrintTestSuratJalanThermal}
                    className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                  >
                    <Truck className="w-4 h-4" /> Uji Cetak Surat Jalan (Struk Thermal)
                  </button>
                  <button
                    type="button"
                    onClick={handlePrintTestSuratJalanA4}
                    className="py-2.5 px-4 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                  >
                    <FileText className="w-4 h-4" /> Uji Cetak (A4)
                  </button>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB 2: LOGO SETTINGS */}
            {/* ============================================================== */}
            {activeSettingsTab === 'logo' && (
              <div className="space-y-5 animate-fadeIn">
                <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200/70 rounded-2xl">
                  <div>
                    <span className="text-xs font-black text-slate-900 block">Tampilkan Logo di Struk Pembayaran</span>
                    <span className="text-[11px] text-slate-500">Logo akan tercetak di bagian atas struk thermal & surat jalan.</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      id="checkbox-show-logo-receipt"
                      checked={formConfig.showLogoOnReceipt}
                      onChange={(e) => setFormConfig(prev => ({ ...prev, showLogoOnReceipt: e.target.checked }))}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                  </label>
                </div>

                {/* Upload Custom Logo Section */}
                <div className="p-4 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50 hover:bg-slate-50 transition-colors text-center space-y-3">
                  {formConfig.logoUrl ? (
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="p-2 bg-white rounded-xl border border-slate-200 shadow-xs max-w-[220px]">
                        <img 
                          src={formConfig.logoUrl} 
                          alt="Logo Toko Aktif" 
                          className="max-h-14 mx-auto object-contain" 
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Logo Toko Terpasang
                      </span>
                      <div className="flex gap-2 mt-1">
                        <label className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold rounded-xl text-xs cursor-pointer transition-colors">
                          <Upload className="w-3.5 h-3.5 inline mr-1" /> Ganti Gambar
                          <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                        </label>
                        <button
                          type="button"
                          onClick={handleRemoveLogo}
                          className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-xl text-xs transition-colors cursor-pointer"
                        >
                          Hapus Logo
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="py-3">
                      <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-2">
                        <Upload className="w-6 h-6" />
                      </div>
                      <h4 className="font-bold text-xs text-slate-800">Unggah Gambar Logo Toko Anda</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5 mb-3">Format: PNG transparan, JPG, atau WebP (Maks 1.5MB)</p>
                      <label className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs cursor-pointer transition-colors inline-flex items-center gap-1.5 shadow-xs">
                        <Upload className="w-4 h-4" /> Pilih File Logo dari Komputer/HP
                        <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                      </label>
                    </div>
                  )}
                </div>

                {/* Logo Size Selection */}
                {formConfig.logoUrl && (
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">Ukuran Logo pada Struk:</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'sm', label: 'Kecil' },
                        { id: 'md', label: 'Sedang (Ideal)' },
                        { id: 'lg', label: 'Besar' }
                      ].map(sz => (
                        <button
                          key={sz.id}
                          type="button"
                          onClick={() => setFormConfig(prev => ({ ...prev, logoSize: sz.id as any }))}
                          className={`py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer
                            ${formConfig.logoSize === sz.id 
                              ? 'bg-orange-500 text-white border-orange-500' 
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                            }
                          `}
                        >
                          {sz.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quick Presets for TB. ERINA */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">
                      Atau Pilih Desain Logo Bawaan TB. ERINA:
                    </span>
                    <span className="text-[10px] text-orange-600 font-bold flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Siap Pakai
                    </span>
                  </div>

                  <div className="space-y-2">
                    {LOGO_PRESETS.map(preset => (
                      <div
                        key={preset.id}
                        onClick={() => setFormConfig(prev => ({ ...prev, logoUrl: preset.svg, showLogoOnReceipt: true }))}
                        className={`p-2.5 rounded-2xl border flex items-center justify-between cursor-pointer transition-all
                          ${formConfig.logoUrl === preset.svg 
                            ? 'bg-orange-50/60 border-orange-400 shadow-xs' 
                            : 'bg-white border-slate-200 hover:border-slate-300'
                          }
                        `}
                      >
                        <div className="flex items-center gap-3">
                          <div className="bg-slate-100 p-1.5 rounded-xl border border-slate-200">
                            <img src={preset.svg} alt={preset.name} className="h-7 w-24 object-contain" referrerPolicy="no-referrer" />
                          </div>
                          <div>
                            <span className="text-xs font-bold text-slate-900 block">{preset.name}</span>
                            <span className="text-[10px] text-slate-400">Rapi untuk printer thermal kertas struk</span>
                          </div>
                        </div>

                        {formConfig.logoUrl === preset.svg ? (
                          <span className="w-5 h-5 bg-orange-500 text-white rounded-full flex items-center justify-center text-[10px] font-black">
                            ✓
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-500 hover:text-orange-600 font-bold">
                            Terapkan
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB 3: FORMAT KERTAS STRUK KASIR */}
            {/* ============================================================== */}
            {activeSettingsTab === 'format' && (
              <div className="space-y-5 animate-fadeIn">
                <div>
                  <label className="text-xs font-black text-slate-900 block mb-1">Pilih Ukuran Kertas Struk Kasir:</label>
                  <p className="text-[11px] text-slate-500 mb-3">Sesuaikan dengan mesin printer kasir toko Anda.</p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { 
                        id: '58mm', 
                        name: 'Thermal 58mm', 
                        desc: 'Printer Bluetooth Mini / Mobile POS (Lebar 58mm)', 
                        badge: 'Portabel' 
                      },
                      { 
                        id: '80mm', 
                        name: 'Thermal 80mm', 
                        desc: 'Printer Kasir Standar USB / LAN Toko (Lebar 80mm)', 
                        badge: 'Rekomendasi' 
                      },
                      { 
                        id: 'A4', 
                        name: 'Kertas A4 / Folio', 
                        desc: 'Printer Tinta / Laserjet untuk Faktur Lebar', 
                        badge: 'Formal' 
                      }
                    ].map(paper => (
                      <button
                        key={paper.id}
                        type="button"
                        id={`btn-paper-size-${paper.id}`}
                        onClick={() => setFormConfig(prev => ({ ...prev, receiptPaperSize: paper.id as any }))}
                        className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer
                          ${formConfig.receiptPaperSize === paper.id
                            ? 'bg-orange-500/5 border-orange-500 ring-2 ring-orange-500/20 shadow-xs'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                          }
                        `}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-black text-slate-950">{paper.name}</span>
                            <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-md
                              ${formConfig.receiptPaperSize === paper.id ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-600'}
                            `}>
                              {paper.badge}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-500 leading-snug">{paper.desc}</p>
                        </div>

                        <div className="mt-3 pt-2 border-t border-slate-100 text-[10px] font-bold text-orange-600 flex items-center justify-between">
                          <span>{formConfig.receiptPaperSize === paper.id ? '● Terpilih' : 'Pilih'}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5 pt-2">
                  <label className="text-[11px] text-slate-500 font-bold uppercase tracking-wider block">
                    Elemen Tambahan yang Dicetak di Struk:
                  </label>

                  <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200/60 cursor-pointer hover:bg-slate-100/60 transition-colors">
                    <input
                      type="checkbox"
                      checked={formConfig.showCashierName}
                      onChange={(e) => setFormConfig(prev => ({ ...prev, showCashierName: e.target.checked }))}
                      className="w-4 h-4 rounded-sm text-orange-500 focus:ring-orange-500"
                    />
                    <div>
                      <span className="text-xs font-black text-slate-800 block">Cetak Nama Kasir / Petugas</span>
                      <span className="text-[10px] text-slate-500">Mencantumkan nama staf kasir yang melayani pesanan.</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200/60 cursor-pointer hover:bg-slate-100/60 transition-colors">
                    <input
                      type="checkbox"
                      checked={formConfig.showCustomerPhone}
                      onChange={(e) => setFormConfig(prev => ({ ...prev, showCustomerPhone: e.target.checked }))}
                      className="w-4 h-4 rounded-sm text-orange-500 focus:ring-orange-500"
                    />
                    <div>
                      <span className="text-xs font-black text-slate-800 block">Cetak No. HP & Alamat Pelanggan</span>
                      <span className="text-[10px] text-slate-500">Mempermudah bukti pengiriman dan pencocokan kontraktor.</span>
                    </div>
                  </label>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB 4: TEKS & REKENING STRUK */}
            {/* ============================================================== */}
            {activeSettingsTab === 'teks' && (
              <div className="space-y-4 animate-fadeIn">
                <div>
                  <label className="text-[11px] text-slate-500 font-bold uppercase tracking-wider block mb-1">
                    Nama Toko di Header Struk:
                  </label>
                  <input
                    type="text"
                    id="input-receipt-store-name"
                    value={formConfig.name}
                    onChange={(e) => setFormConfig(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-slate-500 font-bold uppercase tracking-wider block mb-1">
                    Slogan / Sub-judul Toko:
                  </label>
                  <input
                    type="text"
                    id="input-receipt-slogan"
                    value={formConfig.receiptSlogan || ''}
                    onChange={(e) => setFormConfig(prev => ({ ...prev, receiptSlogan: e.target.value }))}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Pusat Bahan Bangunan & Material Terpercaya"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-500 font-bold uppercase tracking-wider block mb-1">
                      Alamat Lengkap Toko:
                    </label>
                    <input
                      type="text"
                      id="input-receipt-address"
                      value={formConfig.address}
                      onChange={(e) => setFormConfig(prev => ({ ...prev, address: e.target.value }))}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-500 font-bold uppercase tracking-wider block mb-1">
                      No. Telepon / WhatsApp:
                    </label>
                    <input
                      type="text"
                      id="input-receipt-phone"
                      value={formConfig.phone}
                      onChange={(e) => setFormConfig(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] text-slate-500 font-bold uppercase tracking-wider block mb-1">
                    Informasi Rekening Bank Pembayaran:
                  </label>
                  <input
                    type="text"
                    id="input-receipt-bank"
                    value={formConfig.bankAccountInfo || ''}
                    onChange={(e) => setFormConfig(prev => ({ ...prev, bankAccountInfo: e.target.value }))}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="BCA: 8020-888-999 a/n CAHYONO ERINA"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-slate-500 font-bold uppercase tracking-wider block mb-1">
                    Catatan Penutup / Syarat Ketentuan (Footer Struk):
                  </label>
                  <textarea
                    rows={2}
                    id="input-receipt-footer"
                    placeholder="Barang yang sudah dibeli tidak dapat ditukar/dikembalikan..."
                    value={formConfig.receiptFooterMsg || ''}
                    onChange={(e) => setFormConfig(prev => ({ ...prev, receiptFooterMsg: e.target.value }))}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>
            )}
          </div>

          {/* ============================================================== */}
          {/* RIGHT COLUMN: Interactive Realtime Simulation (5 cols) */}
          {/* ============================================================== */}
          <div className="lg:col-span-5 p-5 bg-slate-100/70 flex flex-col justify-between space-y-4">
            <div>
              {/* Preview Mode Switcher */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-1 bg-white p-0.5 rounded-xl border border-slate-200 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setPreviewMode('surat_jalan')}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                      previewMode === 'surat_jalan' 
                        ? 'bg-blue-600 text-white shadow-xs' 
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Surat Jalan
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('struk')}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                      previewMode === 'struk' 
                        ? 'bg-orange-500 text-white shadow-xs' 
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Struk Kasir
                  </button>
                </div>

                <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-slate-200 text-slate-700 rounded-md uppercase">
                  {previewMode === 'surat_jalan' ? (formConfig.suratJalanPaperSize || '80mm') : formConfig.receiptPaperSize}
                </span>
              </div>

              {/* Thermal Paper Simulation Container */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-lg font-mono text-[9.5px] text-slate-800 space-y-2 max-w-[280px] mx-auto select-none leading-tight">
                
                {previewMode === 'surat_jalan' ? (
                  /* SIMULASI SURAT JALAN STRUK THERMAL */
                  <div className="space-y-1">
                    <div className="text-center space-y-0.5">
                      {formConfig.showLogoOnReceipt && formConfig.logoUrl && (
                        <img 
                          src={formConfig.logoUrl} 
                          alt="Preview Logo" 
                          className="max-h-9 mx-auto object-contain mb-1" 
                          referrerPolicy="no-referrer"
                        />
                      )}
                      <div className="font-bold text-[11px] uppercase tracking-tight text-slate-950">{formConfig.name || 'TB. ERINA'}</div>
                      <div className="text-[8px] text-slate-500">{formConfig.receiptSlogan}</div>
                      <div className="text-[8px] text-slate-500">{formConfig.address}</div>
                      <div className="text-[8px] text-slate-500">Telp: {formConfig.phone}</div>
                    </div>

                    <div className="border-t-2 border-slate-900 my-1"></div>

                    <div className="text-center py-0.5">
                      <div className="font-black text-[10px] uppercase">SURAT JALAN PENGIRIMAN</div>
                      <div className="text-[7.5px] font-bold text-slate-500">(BUKTI SERAH TERIMA MUATAN)</div>
                    </div>

                    <div className="border-t border-dashed border-slate-300 my-1"></div>

                    <div className="text-[8px] space-y-0.5 text-slate-600">
                      <div>No: SJ-20260915-088</div>
                      <div>Tgl: 15 Sep 2026 14:30</div>
                      <div>Penerima: Bpk. H. Sukirno</div>
                      <div>Armada: AB 8452 XY (Truk Colt)</div>
                      <div>Sopir: Pak Joko</div>
                    </div>

                    <div className="border-t-2 border-slate-900 my-1"></div>
                    <div className="font-bold text-[8.5px] uppercase">DAFTAR MUATAN MATERIAL:</div>

                    <div className="space-y-1">
                      <div>
                        <div className="font-bold text-[8.5px]">1. Semen Gresik 40kg</div>
                        <div className="flex justify-between text-[8px] text-slate-600 pl-2">
                          <span>Qty: 50 Sak</span>
                          <span>[ ] Muat [ ] Terima</span>
                        </div>
                      </div>
                      <div>
                        <div className="font-bold text-[8.5px]">2. Besi Beton 10mm SNI</div>
                        <div className="flex justify-between text-[8px] text-slate-600 pl-2">
                          <span>Qty: 30 Batang</span>
                          <span>[ ] Muat [ ] Terima</span>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-dashed border-slate-300 my-1"></div>

                    <div className="flex justify-between font-bold text-[8px]">
                      <span>TOTAL VOLUME:</span>
                      <span>80 Unit Muatan</span>
                    </div>

                    {!formConfig.hidePriceOnSuratJalan && (
                      <div className="flex justify-between font-bold text-[8.5px]">
                        <span>TOTAL NILAI:</span>
                        <span>Rp 5.020.000</span>
                      </div>
                    )}

                    <div className="border-t border-dashed border-slate-300 my-1"></div>

                    <div className="grid grid-cols-2 text-center text-[7.5px] gap-1 pt-0.5">
                      <div>
                        <div>Penerima,</div>
                        <div className="h-4"></div>
                        <div className="border-t border-slate-300 pt-0.5 font-bold">(............)</div>
                      </div>
                      <div>
                        <div>Sopir,</div>
                        <div className="h-4"></div>
                        <div className="border-t border-slate-300 pt-0.5 font-bold">(............)</div>
                      </div>
                    </div>

                    <div className="border-t border-dashed border-slate-300 my-1"></div>
                    <div className="text-center text-[7px] text-slate-500">
                      * Cek barang saat serah terima. Tanda tangan sah sebagai bukti terima barang.
                    </div>
                  </div>
                ) : (
                  /* SIMULASI STRUK KASIR */
                  <div className="space-y-1">
                    <div className="text-center space-y-0.5">
                      {formConfig.showLogoOnReceipt && formConfig.logoUrl && (
                        <img 
                          src={formConfig.logoUrl} 
                          alt="Preview Logo" 
                          className="max-h-9 mx-auto object-contain mb-1" 
                          referrerPolicy="no-referrer"
                        />
                      )}
                      <div className="font-bold text-[11px] uppercase tracking-tight text-slate-950">{formConfig.name || 'Bangunan POS'}</div>
                      {formConfig.receiptSlogan && (
                        <div className="text-[8px] text-slate-500 italic">{formConfig.receiptSlogan}</div>
                      )}
                      <div className="text-[8px] text-slate-500">{formConfig.address}</div>
                      <div className="text-[8px] text-slate-500">Telp: {formConfig.phone}</div>
                    </div>

                    <div className="border-t border-dashed border-slate-300 my-1"></div>

                    <div className="text-[8px] space-y-0.5 text-slate-600">
                      <div>No: INV-20260915-088</div>
                      <div>Tgl: 15 Sep 2026 14:30</div>
                      {formConfig.showCashierName && <div>Kasir: Admin {formConfig.name || 'Bangunan POS'}</div>}
                      {formConfig.showCustomerPhone && <div>Pelanggan: Bpk. Joko (0812345678)</div>}
                      <div>Metode: Tunai (Cash)</div>
                    </div>

                    <div className="border-t-2 border-double border-slate-400 my-1"></div>

                    <div className="space-y-1 text-[8.5px]">
                      <div>
                        <div className="font-bold">Semen Tiga Roda 50kg</div>
                        <div className="flex justify-between text-slate-600 pl-2 text-[8px]">
                          <span>2 sak x 68.000</span>
                          <span className="font-bold text-slate-900">136.000</span>
                        </div>
                      </div>

                      <div>
                        <div className="font-bold">Pasir Merapi Hitam</div>
                        <div className="flex justify-between text-slate-600 pl-2 text-[8px]">
                          <span>1 m3 x 260.000</span>
                          <span className="font-bold text-slate-900">260.000</span>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-dashed border-slate-300 my-1"></div>

                    <div className="space-y-0.5 text-[8.5px]">
                      <div className="flex justify-between font-bold text-slate-950">
                        <span>TOTAL:</span>
                        <span>Rp 396.000</span>
                      </div>
                      <div className="flex justify-between text-slate-600 text-[8px]">
                        <span>Bayar:</span>
                        <span>Rp 400.000</span>
                      </div>
                      <div className="flex justify-between text-slate-600 text-[8px]">
                        <span>Kembali:</span>
                        <span>Rp 4.000</span>
                      </div>
                    </div>

                    {formConfig.bankAccountInfo && (
                      <>
                        <div className="border-t border-dashed border-slate-300 my-1"></div>
                        <div className="text-[7.5px] text-center text-slate-500">
                          <div className="font-bold">Info Rekening:</div>
                          <div>{formConfig.bankAccountInfo}</div>
                        </div>
                      </>
                    )}

                    <div className="border-t border-dashed border-slate-300 my-1"></div>

                    <div className="text-center text-[7.5px] text-slate-500 pt-0.5 space-y-0.5">
                      <div className="font-bold text-slate-800">TERIMA KASIH</div>
                      <div className="leading-tight">{formConfig.receiptFooterMsg}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Test Print Button */}
            <div className="pt-2">
              <button
                type="button"
                id="btn-print-test-receipt"
                onClick={previewMode === 'surat_jalan' ? handlePrintTestSuratJalanThermal : handlePrintTestReceipt}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer"
              >
                <Printer className="w-4 h-4 text-orange-400" />
                {previewMode === 'surat_jalan' ? 'Uji Cetak Surat Jalan Thermal' : 'Uji Cetak Struk Kasir'}
              </button>
            </div>
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="text-xs text-slate-500">
            {saveSuccess && (
              <span className="font-bold text-emerald-600 flex items-center gap-1">
                <Check className="w-4 h-4" /> Pengaturan struk & surat jalan berhasil disimpan!
              </span>
            )}
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              id="btn-cancel-receipt-settings"
              onClick={onClose}
              className="px-5 py-2.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold rounded-xl text-xs transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              id="btn-save-receipt-settings"
              onClick={handleSave}
              className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-black rounded-xl text-xs transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" /> Simpan Pengaturan
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
