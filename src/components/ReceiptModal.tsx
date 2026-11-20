import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  X, Printer, FileText, CheckCircle, Settings, Truck, 
  Eye, EyeOff, ChevronDown, ChevronUp, Share2, Copy, Check, Bluetooth, Plus, Star
} from 'lucide-react';
import { Transaction, StoreConfig, SavedFleetVehicle } from '../types';
import { 
  toRupiah, 
  printReceiptThermal, 
  printSuratJalanThermal, 
  printSuratJalanA4,
  formatReceiptPlainText,
  formatSuratJalanPlainText,
  printViaRawBT,
  shareDocumentText
} from '../utils/printHelpers';
import {
  loadSavedVehicles,
  getDefaultVehicle,
  upsertSavedVehicle,
  setDefaultSavedVehicle,
  removeSavedVehicle
} from '../utils/fleetStorage';

export { toRupiah };

interface ReceiptModalProps {
  transaction: Transaction;
  config: StoreConfig;
  onClose: () => void;
  onOpenReceiptSettings?: () => void;
  onSaveVehicles?: (vehicles: SavedFleetVehicle[]) => void;
  onUpdateDeliveryInfo?: (
    txId: string,
    vehicleNumber: string,
    driverName: string,
    customerAddress: string,
    notes: string
  ) => void;
}

export default function ReceiptModal({ 
  transaction, 
  config, 
  onClose, 
  onOpenReceiptSettings,
  onSaveVehicles,
  onUpdateDeliveryInfo
}: ReceiptModalProps) {
  const [savedVehicles, setSavedVehicles] = useState<SavedFleetVehicle[]>(() =>
    loadSavedVehicles(config)
  );
  const initialDefaultVehicle = getDefaultVehicle(loadSavedVehicles(config));

  const [vehicleNumber, setVehicleNumber] = useState<string>(
    transaction.vehicleNumber || initialDefaultVehicle?.vehicleNumber || ''
  );
  const [driverName, setDriverName] = useState<string>(
    transaction.driverName || initialDefaultVehicle?.driverName || ''
  );
  const [customerAddress, setCustomerAddress] = useState<string>(transaction.customerAddress || '');
  const [deliveryNotes, setDeliveryNotes] = useState<string>(transaction.notes || '');
  const [hidePrice, setHidePrice] = useState<boolean>(config.hidePriceOnSuratJalan ?? false);
  const [selectedPaperSize, setSelectedPaperSize] = useState<'58mm' | '80mm' | 'A4'>(
    config.suratJalanPaperSize || config.receiptPaperSize || '80mm'
  );

  // Default preview follows user app settings or 'surat-jalan'
  const [previewTab, setPreviewTab] = useState<'struk' | 'surat-jalan'>(
    config.defaultPrintView || 'surat-jalan'
  );

  // Collapsible delivery editor on mobile/Android for compact effective UX
  const [showMobileEditor, setShowMobileEditor] = useState<boolean>(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const showFeedback = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 2200);
  };

  const getCurrentSuratJalanOptions = (sizeOverride?: '58mm' | '80mm') => ({
    paperSize: sizeOverride || (selectedPaperSize === '58mm' ? '58mm' : '80mm'),
    hidePrice,
    vehicleNumber: vehicleNumber.trim() || undefined,
    driverName: driverName.trim() || undefined,
    customerAddress: customerAddress.trim() || undefined,
    deliveryNotes: deliveryNotes.trim() || undefined,
    recipientName: transaction.customerName,
  });

  const persistCurrentFleetIfPresent = (makeDefault = false) => {
    const cleanPlate = vehicleNumber.trim().toUpperCase();
    const cleanDriver = driverName.trim();
    if (cleanPlate) {
      const next = upsertSavedVehicle(savedVehicles, {
        vehicleNumber: cleanPlate,
        driverName: cleanDriver,
        makeDefault,
      });
      setSavedVehicles(next);
      onSaveVehicles?.(next);
    }
    onUpdateDeliveryInfo?.(
      transaction.id,
      cleanPlate,
      cleanDriver,
      customerAddress.trim(),
      deliveryNotes.trim()
    );
  };

  const handleSaveCurrentVehiclePreset = () => {
    if (!vehicleNumber.trim()) {
      showFeedback('Isi No. Polisi Plat terlebih dahulu untuk disimpan');
      return;
    }
    persistCurrentFleetIfPresent(true);
    showFeedback(`Plat ${vehicleNumber.trim().toUpperCase()} disimpan & dijadikan default`);
  };

  const handlePrintStruk = () => {
    if (config.androidPrintMode === 'rawbt') {
      const text = formatReceiptPlainText(
        transaction,
        config,
        selectedPaperSize === '58mm' ? '58mm' : '80mm'
      );
      printViaRawBT(text);
      showFeedback('Struk dikirim ke RawBT Bluetooth');
      return;
    }
    const ok = printReceiptThermal(transaction, {
      ...config,
      receiptPaperSize: selectedPaperSize === '58mm' ? '58mm' : selectedPaperSize === 'A4' ? 'A4' : '80mm',
    });
    showFeedback(ok ? 'Menyiapkan cetak Struk Kasir...' : 'Gunakan Salin Teks / Bagikan untuk printer Android');
  };

  const handlePrintSuratJalanThermal = (size?: '58mm' | '80mm') => {
    persistCurrentFleetIfPresent(false);
    const opts = getCurrentSuratJalanOptions(size);
    if (config.androidPrintMode === 'rawbt') {
      const text = formatSuratJalanPlainText(transaction, config, opts);
      printViaRawBT(text);
      showFeedback('Surat Jalan dikirim ke RawBT Bluetooth');
      return;
    }
    const ok = printSuratJalanThermal(transaction, config, opts);
    showFeedback(ok ? 'Menyiapkan cetak Surat Jalan Thermal...' : 'Gunakan Salin Teks / Bagikan untuk printer Android');
  };

  const handlePrintSuratJalanA4 = () => {
    persistCurrentFleetIfPresent(false);
    const ok = printSuratJalanA4(transaction, config, {
      hidePrice,
      vehicleNumber: vehicleNumber.trim() || undefined,
      driverName: driverName.trim() || undefined,
      customerAddress: customerAddress.trim() || undefined,
      deliveryNotes: deliveryNotes.trim() || undefined,
      recipientName: transaction.customerName,
    });
    showFeedback(ok ? 'Menyiapkan cetak Surat Jalan A4...' : 'Popup cetak diblokir browser');
  };

  const getActivePlainText = () => {
    if (previewTab === 'struk') {
      return formatReceiptPlainText(
        transaction,
        config,
        selectedPaperSize === '58mm' ? '58mm' : '80mm'
      );
    }
    return formatSuratJalanPlainText(transaction, config, getCurrentSuratJalanOptions());
  };

  const handleCopyPlainText = async () => {
    try {
      await navigator.clipboard.writeText(getActivePlainText());
      showFeedback(
        previewTab === 'struk'
          ? 'Teks Struk disalin (siap cetak Bluetooth)'
          : 'Teks Surat Jalan disalin (siap cetak Bluetooth)'
      );
    } catch {
      showFeedback('Gagal menyalin teks ke clipboard');
    }
  };

  const handleRawBTPrint = () => {
    if (previewTab === 'surat-jalan') persistCurrentFleetIfPresent(false);
    printViaRawBT(getActivePlainText());
    showFeedback('Membuka aplikasi RawBT Bluetooth...');
  };

  const handleShareAndroid = async () => {
    if (previewTab === 'surat-jalan') persistCurrentFleetIfPresent(false);
    const title =
      previewTab === 'struk'
        ? `Struk ${transaction.invoiceNumber} - ${config.name}`
        : `Surat Jalan ${sjNumber} - ${config.name}`;
    const res = await shareDocumentText(title, getActivePlainText());
    if (res === 'shared') showFeedback('Dokumen dibagikan');
    else if (res === 'copied') showFeedback('Teks disalin untuk dikirim via WhatsApp/Bluetooth');
    else showFeedback('Perangkat tidak mendukung fitur bagikan langsung');
  };

  const totalVolume = transaction.items.reduce((sum, item) => sum + item.quantity, 0);
  const itemsSubtotal = transaction.items.reduce((sum, item) => sum + item.total, 0);
  const shippingFee = transaction.shippingFee || 0;
  const unloadingFee = transaction.unloadingFee || 0;
  const extraFee = transaction.extraDeliveryFee || 0;
  const hasDeliveryFees = shippingFee > 0 || unloadingFee > 0 || extraFee > 0;
  const sjNumber = transaction.invoiceNumber.startsWith('INV-')
    ? transaction.invoiceNumber.replace('INV-', 'SJ-')
    : `SJ-${transaction.invoiceNumber}`;

  const previewWidthClass = selectedPaperSize === '58mm' ? 'max-w-[245px]' : 'max-w-[330px]';

  return (
    <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.98 }}
        className="bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-w-5xl w-full overflow-hidden flex flex-col max-h-[96vh] sm:max-h-[92vh] border border-slate-200"
      >
        {/* TOP COMPACT HEADER BAR */}
        <div className="px-4 py-3 sm:px-6 sm:py-3.5 bg-slate-900 text-white flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-sans font-black text-sm sm:text-base truncate">
                  {transaction.invoiceNumber}
                </h3>
                <span className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${
                  transaction.paymentMethod === 'Piutang'
                    ? 'bg-amber-500/25 text-amber-300'
                    : 'bg-emerald-500/25 text-emerald-300'
                }`}>
                  {transaction.paymentMethod}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 truncate">
                {transaction.customerName} • <span className="font-mono font-bold text-white">{toRupiah(transaction.totalRevenue)}</span>
                {transaction.deliveryZoneName ? ` • ${transaction.deliveryZoneName}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onOpenReceiptSettings && (
              <button
                type="button"
                id="btn-open-settings-from-receipt"
                onClick={onOpenReceiptSettings}
                className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-orange-400 font-bold rounded-xl text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                title="Pengaturan Cetak & Aplikasi"
              >
                <Settings className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Pengaturan</span>
              </button>
            )}
            <button
              id="btn-close-modal"
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
              title="Tutup"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* MAIN BODY: MOBILE = COMPACT SINGLE SCROLL (PREVIEW FIRST + PRINT BAR RIGHT BELOW), DESKTOP = 2 COLUMNS */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-12 min-h-0">
          {/* LEFT / TOP MOBILE ACCORDION: Delivery Info & Quick Paper Preferences */}
          <div className="md:col-span-5 bg-slate-50 border-b md:border-b-0 md:border-r border-slate-200 flex flex-col justify-between p-3.5 sm:p-5 space-y-3">
            <div className="space-y-3">
              {/* Mobile Compact Summary + Accordion Trigger */}
              <div className="flex items-center justify-between gap-2 md:hidden">
                <button
                  type="button"
                  onClick={() => setShowMobileEditor(!showMobileEditor)}
                  className="flex-1 flex items-center justify-between px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 shadow-2xs"
                >
                  <span className="flex items-center gap-2 truncate">
                    <Truck className="w-4 h-4 text-blue-600 shrink-0" />
                    <span className="truncate">
                      {driverName || vehicleNumber
                        ? `${vehicleNumber || 'Armada'} • ${driverName || 'Sopir'}`
                        : 'Edit Sopir, Plat & Alamat Surat Jalan'}
                    </span>
                  </span>
                  {showMobileEditor ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                </button>
              </div>

              {/* Delivery Form (Always visible on desktop md+, collapsible on Android mobile) */}
              <div className={`${showMobileEditor ? 'block' : 'hidden'} md:block space-y-3`}>
                <div className="bg-white border border-slate-200/90 p-3.5 rounded-2xl shadow-2xs space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Truck className="w-4 h-4 text-blue-600" />
                      <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wide">
                        Info Pengiriman & Surat Jalan
                      </h4>
                    </div>
                    <span className="text-[10px] font-mono font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md">
                      {sjNumber}
                    </span>
                  </div>

                  {/* Saved Fleet Vehicles Quick Selector (No need to retype!) */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-500 uppercase">Armada Tersimpan (Ketuk Pilih):</span>
                      <button
                        type="button"
                        id="btn-save-fleet-from-sj"
                        onClick={handleSaveCurrentVehiclePreset}
                        className="text-[10px] font-bold text-blue-600 hover:text-blue-700 inline-flex items-center gap-0.5 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" /> Simpan Plat Ini
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {savedVehicles.map((v) => {
                        const isActive =
                          vehicleNumber.trim().toUpperCase() === v.vehicleNumber.trim().toUpperCase();
                        return (
                          <div
                            key={v.id}
                            className={`inline-flex items-center rounded-lg border text-[10px] font-bold transition-colors ${
                              isActive
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setVehicleNumber(v.vehicleNumber);
                                setDriverName(v.driverName);
                              }}
                              className="px-2 py-1 inline-flex items-center gap-1 cursor-pointer"
                              title={`Pilih ${v.vehicleNumber} - ${v.driverName}`}
                            >
                              <span className="font-mono">{v.vehicleNumber}</span>
                              <span className="opacity-80">· {v.driverName}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const next = setDefaultSavedVehicle(savedVehicles, v.id);
                                setSavedVehicles(next);
                                onSaveVehicles?.(next);
                                showFeedback(`${v.vehicleNumber} dijadikan armada utama`);
                              }}
                              className="px-1 opacity-80 hover:opacity-100 cursor-pointer"
                              title={v.isDefault ? 'Armada Utama' : 'Jadikan Armada Utama'}
                            >
                              <Star className={`w-2.5 h-2.5 ${v.isDefault ? 'fill-amber-400 text-amber-400' : ''}`} />
                            </button>
                            {savedVehicles.length > 1 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const next = removeSavedVehicle(savedVehicles, v.id);
                                  setSavedVehicles(next);
                                  onSaveVehicles?.(next);
                                }}
                                className="pr-1.5 pl-0.5 opacity-60 hover:opacity-100 cursor-pointer"
                                title="Hapus armada tersimpan"
                              >
                                ×
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 block mb-0.5">No. Polisi Plat</label>
                      <input
                        id="sj-input-vehicle"
                        type="text"
                        placeholder="AB 8921 CD"
                        value={vehicleNumber}
                        onChange={(e) => setVehicleNumber(e.target.value)}
                        className="w-full px-2.5 py-1.5 border border-slate-200 bg-slate-50 rounded-xl text-xs font-mono font-bold uppercase focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 block mb-0.5">Sopir / Kurir</label>
                      <input
                        id="sj-input-driver"
                        type="text"
                        placeholder="Pak Slamet"
                        value={driverName}
                        onChange={(e) => setDriverName(e.target.value)}
                        className="w-full px-2.5 py-1.5 border border-slate-200 bg-slate-50 rounded-xl text-xs font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-0.5">Alamat Tujuan / Proyek</label>
                    <input
                      id="sj-input-address"
                      type="text"
                      placeholder="Lokasi pengiriman..."
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-slate-200 bg-slate-50 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-0.5">Catatan Muatan</label>
                    <input
                      id="sj-input-notes"
                      type="text"
                      placeholder="Misal: Tutup terpal, taruh depan"
                      value={deliveryNotes}
                      onChange={(e) => setDeliveryNotes(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-slate-200 bg-slate-50 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Compact Paper Size & Hide-Price Strip */}
              <div className="bg-white border border-slate-200/80 p-2.5 sm:p-3 rounded-2xl flex flex-wrap items-center justify-between gap-2 text-xs">
                <label className="flex items-center gap-1.5 cursor-pointer select-none">
                  <input
                    id="chk-hide-price-sj"
                    type="checkbox"
                    checked={hidePrice}
                    onChange={(e) => setHidePrice(e.target.checked)}
                    className="rounded text-blue-600 focus:ring-blue-500 w-3.5 h-3.5 cursor-pointer"
                  />
                  <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                    {hidePrice ? <EyeOff className="w-3.5 h-3.5 text-slate-400" /> : <Eye className="w-3.5 h-3.5 text-blue-500" />}
                    Sembunyikan Harga di SJ
                  </span>
                </label>

                <div className="flex items-center gap-1 text-[11px]">
                  <span className="text-slate-400 font-bold">Kertas:</span>
                  {(['58mm', '80mm'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedPaperSize(sz)}
                      className={`px-2 py-0.5 rounded-lg font-mono font-bold text-[10px] border transition-colors cursor-pointer ${
                        selectedPaperSize === sz
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* Transaction Summary Card (Desktop) */}
              <div className="hidden md:grid grid-cols-2 gap-2.5 bg-white border border-slate-200/80 p-3 rounded-2xl text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Pelanggan</span>
                  <span className="font-bold text-slate-800 block truncate">{transaction.customerName}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Muatan</span>
                  <span className="font-bold text-slate-800">{transaction.items.length} Macam ({totalVolume} Unit)</span>
                </div>
                {transaction.deliveryZoneName && (
                  <div className="col-span-2 pt-1.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 font-semibold">Zona & Jarak:</span>
                    <span className="font-bold text-blue-700">
                      {transaction.deliveryZoneName}
                      {typeof transaction.deliveryDistanceKm === 'number' ? ` (${transaction.deliveryDistanceKm} km)` : ''}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <button
              id="btn-finish-modal"
              type="button"
              onClick={onClose}
              className="hidden md:block w-full py-2.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 font-black rounded-xl text-xs transition-colors text-center cursor-pointer"
            >
              Selesai & Tutup Jendela
            </button>
          </div>

          {/* RIGHT / PRIMARY LEMBAR CETAK: PREVIEW + PILIHAN CETAK DI BAWAH TAMPILAN STRUK / SURAT JALAN */}
          <div className="md:col-span-7 bg-slate-900 p-3 sm:p-5 flex flex-col justify-between min-h-0">
            {/* Switcher Tab Above Paper Preview */}
            <div className="flex items-center justify-between gap-2 mb-2.5 shrink-0">
              <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl border border-slate-700 w-full sm:w-auto">
                <button
                  id="preview-tab-surat-jalan"
                  type="button"
                  onClick={() => setPreviewTab('surat-jalan')}
                  className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-[11px] font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    previewTab === 'surat-jalan'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Truck className="w-3.5 h-3.5" /> Tampilan Surat Jalan
                </button>
                <button
                  id="preview-tab-struk"
                  type="button"
                  onClick={() => setPreviewTab('struk')}
                  className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-[11px] font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    previewTab === 'struk'
                      ? 'bg-orange-500 text-white shadow-xs'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Printer className="w-3.5 h-3.5" /> Tampilan Struk Kasir
                </button>
              </div>

              <span className="hidden sm:inline-block text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                {selectedPaperSize}
              </span>
            </div>

            {/* THERMAL PAPER SHEET CONTAINER */}
            <div className="flex-1 overflow-y-auto py-1 flex justify-center">
              <div className={`w-full ${previewWidthClass} bg-white text-slate-900 font-mono text-[9.5px] p-3.5 rounded-2xl shadow-xl leading-tight border border-slate-200 select-none h-fit`}>
                {previewTab === 'surat-jalan' ? (
                  <div className="space-y-1">
                    <div className="text-center pb-1 space-y-0.5">
                      {config.showLogoOnReceipt && config.logoUrl && (
                        <img
                          src={config.logoUrl}
                          alt="Logo Toko"
                          className="max-h-9 mx-auto object-contain mb-1"
                          referrerPolicy="no-referrer"
                        />
                      )}
                      <div className="font-black text-[12px] uppercase tracking-tight">{config.name}</div>
                      <div className="text-[8px] text-slate-500">{config.receiptSlogan || 'Pusat Bahan Bangunan & Material'}</div>
                      <div className="text-[8px] text-slate-500">{config.address}</div>
                      <div className="text-[8px] text-slate-500">Telp/WA: {config.phone}</div>
                    </div>

                    <div className="border-t-2 border-slate-900 my-1"></div>

                    <div className="text-center py-0.5">
                      <div className="font-black text-[10.5px] uppercase tracking-wide">SURAT JALAN PENGIRIMAN</div>
                      <div className="text-[8px] font-bold text-slate-500">(BUKTI SERAH TERIMA MUATAN)</div>
                    </div>

                    <div className="border-t border-dashed border-slate-300 my-1"></div>

                    <div className="space-y-0.5 text-[8.5px]">
                      <div className="flex justify-between">
                        <span className="font-bold">No. SJ:</span>
                        <span className="font-bold">{sjNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Ref. Faktur:</span>
                        <span>{transaction.invoiceNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Waktu Kirim:</span>
                        <span>{new Date(transaction.date).toLocaleDateString('id-ID')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Status Bayar:</span>
                        <span className="font-bold">{transaction.paymentMethod}</span>
                      </div>
                    </div>

                    <div className="border-t border-dashed border-slate-300 my-1"></div>

                    <div className="space-y-0.5 text-[8.5px]">
                      <div className="font-bold uppercase text-[9px]">TUJUAN:</div>
                      <div className="flex justify-between">
                        <span>Penerima:</span>
                        <span className="font-bold">{transaction.customerName}</span>
                      </div>
                      {transaction.customerPhone && (
                        <div className="flex justify-between">
                          <span>No. Telp:</span>
                          <span>{transaction.customerPhone}</span>
                        </div>
                      )}
                      <div>
                        <span>Alamat: </span>
                        {transaction.deliveryLocationName && (
                          <span className="font-bold">[{transaction.deliveryLocationName}] </span>
                        )}
                        <span className="text-slate-600">{customerAddress || 'Ambil Toko / Lokasi Proyek'}</span>
                      </div>
                      {(transaction.deliveryZoneName || typeof transaction.deliveryDistanceKm === 'number') && (
                        <div className="flex justify-between">
                          <span>Zona / Jarak:</span>
                          <span className="font-bold">
                            {transaction.deliveryZoneName || '-'}
                            {typeof transaction.deliveryDistanceKm === 'number' ? ` (${transaction.deliveryDistanceKm} km)` : ''}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="border-t border-dashed border-slate-300 my-1"></div>

                    <div className="space-y-0.5 text-[8.5px]">
                      <div className="flex justify-between">
                        <span className="font-bold">Plat Truk:</span>
                        <span className="font-bold">{vehicleNumber || '..................'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-bold">Sopir / Kurir:</span>
                        <span className="font-bold">{driverName || '..................'}</span>
                      </div>
                      {deliveryNotes && (
                        <div className="text-[8px] text-slate-500 italic mt-0.5">
                          Catatan: {deliveryNotes}
                        </div>
                      )}
                    </div>

                    <div className="border-t-2 border-slate-900 my-1.5"></div>

                    <div className="font-bold text-[9px] uppercase tracking-tight mb-1">DAFTAR MUATAN MATERIAL:</div>
                    <div className="space-y-1">
                      {transaction.items.map((item, idx) => (
                        <div key={idx} className="border-b border-dotted border-slate-200 pb-0.5">
                          <div className="font-bold text-[9px] text-slate-900">{idx + 1}. {item.name}</div>
                          <div className="flex justify-between items-center text-[8.5px] pl-2 text-slate-700">
                            <span className="font-bold">{item.quantity} {item.unit}</span>
                            <span className="text-[7.5px] font-sans text-slate-500">
                              [ ] Muat &nbsp; [ ] Terima
                            </span>
                          </div>
                          {!hidePrice && (
                            <div className="flex justify-between text-[7.5px] text-slate-400 pl-2">
                              <span>@ {toRupiah(item.sellingPrice).replace('Rp', '')}</span>
                              <span>{toRupiah(item.total).replace('Rp', '')}</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-dashed border-slate-300 my-1"></div>

                    <div className="flex justify-between font-bold text-[8.5px]">
                      <span>TOTAL MACAM:</span>
                      <span>{transaction.items.length} Macam</span>
                    </div>
                    <div className="flex justify-between font-bold text-[8.5px]">
                      <span>TOTAL VOLUME:</span>
                      <span>{totalVolume} Unit</span>
                    </div>
                    {!hidePrice && (
                      <>
                        {hasDeliveryFees && (
                          <div className="flex justify-between text-[8px] pt-0.5 text-slate-600">
                            <span>Subtotal Barang:</span>
                            <span>{toRupiah(itemsSubtotal)}</span>
                          </div>
                        )}
                        {shippingFee > 0 && (
                          <div className="flex justify-between text-[8px] text-slate-600">
                            <span>Ongkos Kirim:</span>
                            <span>{toRupiah(shippingFee)}</span>
                          </div>
                        )}
                        {unloadingFee > 0 && (
                          <div className="flex justify-between text-[8px] text-slate-600">
                            <span>Biaya Bongkar:</span>
                            <span>{toRupiah(unloadingFee)}</span>
                          </div>
                        )}
                        {extraFee > 0 && (
                          <div className="flex justify-between text-[8px] text-slate-600">
                            <span>Biaya Tambahan Kirim:</span>
                            <span>{toRupiah(extraFee)}</span>
                          </div>
                        )}
                        <div className="flex justify-between font-black text-[9px] pt-0.5">
                          <span>TOTAL NILAI:</span>
                          <span>{toRupiah(transaction.totalRevenue)}</span>
                        </div>
                      </>
                    )}

                    <div className="border-t border-dashed border-slate-300 my-1.5"></div>

                    <div className="grid grid-cols-2 text-center text-[8px] gap-2 pt-1">
                      <div>
                        <div>Penerima Proyek,</div>
                        <div className="h-5"></div>
                        <div className="border-t border-slate-300 pt-0.5 font-bold">(....................)</div>
                      </div>
                      <div>
                        <div>Sopir / Pengantar,</div>
                        <div className="h-5"></div>
                        <div className="border-t border-slate-300 pt-0.5 font-bold">
                          {driverName || '(....................)'}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <div className="text-center mb-1.5 space-y-0.5">
                      {config.showLogoOnReceipt && config.logoUrl && (
                        <img
                          src={config.logoUrl}
                          alt="Logo Toko"
                          className="max-h-9 mx-auto object-contain mb-1"
                          referrerPolicy="no-referrer"
                        />
                      )}
                      <div className="font-bold text-[11px] uppercase tracking-tight">{config.name}</div>
                      {config.receiptSlogan && (
                        <div className="text-[8px] text-slate-500 italic">{config.receiptSlogan}</div>
                      )}
                      <div className="text-[8px] text-slate-500">{config.address}</div>
                      <div className="text-[8px] text-slate-500">Telp: {config.phone}</div>
                    </div>

                    <div className="border-t border-dashed border-slate-300 my-1"></div>
                    <div className="text-[8.5px] space-y-0.5">
                      <div>No: {transaction.invoiceNumber}</div>
                      <div>Tgl: {new Date(transaction.date).toLocaleDateString('id-ID')}</div>
                      <div>Plg: {transaction.customerName}</div>
                      {transaction.deliveryZoneName && (
                        <div>
                          Zona: {transaction.deliveryZoneName}
                          {typeof transaction.deliveryDistanceKm === 'number' ? ` (${transaction.deliveryDistanceKm} km)` : ''}
                        </div>
                      )}
                      <div>Bayar: {transaction.paymentMethod}</div>
                    </div>
                    <div className="border-t border-dashed border-slate-300 my-1"></div>

                    <div className="font-bold text-[9px] mb-1">DAFTAR MATERIAL:</div>
                    <div className="space-y-1 text-[8.5px]">
                      {transaction.items.map((item, idx) => (
                        <div key={idx} className="space-y-0.5">
                          <div className="font-semibold text-slate-900">{item.name}</div>
                          <div className="flex justify-between text-slate-600 pl-2">
                            <span>{item.quantity} {item.unit} x {toRupiah(item.sellingPrice).replace('Rp', '')}</span>
                            <span className="font-bold text-slate-900">{toRupiah(item.total).replace('Rp', '')}</span>
                          </div>
                          {item.normalPrice && item.normalPrice !== item.sellingPrice && (
                            <div className="flex justify-between text-[7.5px] text-slate-400 pl-2">
                              <span>Normal: {toRupiah(item.normalPrice).replace('Rp', '')}</span>
                              <span>{item.adjustmentValueLabel || ''}</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-dashed border-slate-300 my-1.5"></div>

                    {hasDeliveryFees && (
                      <div className="space-y-0.5 text-[8.5px] text-slate-600 mb-1">
                        <div className="flex justify-between">
                          <span>Subtotal Barang:</span>
                          <span>{toRupiah(itemsSubtotal)}</span>
                        </div>
                        {shippingFee > 0 && (
                          <div className="flex justify-between">
                            <span>Ongkos Kirim:</span>
                            <span>{toRupiah(shippingFee)}</span>
                          </div>
                        )}
                        {unloadingFee > 0 && (
                          <div className="flex justify-between">
                            <span>Biaya Bongkar:</span>
                            <span>{toRupiah(unloadingFee)}</span>
                          </div>
                        )}
                        {extraFee > 0 && (
                          <div className="flex justify-between">
                            <span>Biaya Tambahan:</span>
                            <span>{toRupiah(extraFee)}</span>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex justify-between font-bold text-[9.5px]">
                      <span>TOTAL:</span>
                      <span>{toRupiah(transaction.totalRevenue)}</span>
                    </div>
                    <div className="flex justify-between text-[8.5px]">
                      <span>Bayar:</span>
                      <span>{toRupiah(transaction.amountPaid)}</span>
                    </div>
                    <div className="flex justify-between text-[8.5px]">
                      <span>{transaction.amountPaid >= transaction.totalRevenue ? 'Kembali:' : 'Sisa Piutang:'}</span>
                      <span className="font-semibold">
                        {transaction.amountPaid >= transaction.totalRevenue
                          ? toRupiah(transaction.change)
                          : toRupiah(transaction.totalRevenue - transaction.amountPaid)}
                      </span>
                    </div>

                    {config.bankAccountInfo && (
                      <>
                        <div className="border-t border-dashed border-slate-300 my-1"></div>
                        <div className="text-[7.5px] text-center text-slate-500">
                          <div className="font-bold">Info Rekening:</div>
                          <div>{config.bankAccountInfo}</div>
                        </div>
                      </>
                    )}

                    <div className="border-t border-dashed border-slate-300 my-1.5"></div>
                    <div className="text-center text-[7.5px] text-slate-500 leading-tight">
                      <strong>TERIMA KASIH</strong><br />
                      {config.receiptFooterMsg || 'Barang yang sudah dibeli tidak dapat ditukar/dikembalikan.'}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ==================================================================== */}
            {/* PILIHAN CETAK SURAT JALAN & CETAK STRUK DI BAWAH TAMPILAN LEMBAR */}
            {/* ==================================================================== */}
            <div className="mt-3 pt-3 border-t border-slate-800 space-y-2 shrink-0">
              {feedbackMsg && (
                <div className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-[11px] font-bold flex items-center justify-center gap-1.5">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>{feedbackMsg}</span>
                </div>
              )}

              {/* Primary Dual Print Bar: Cetak Surat Jalan & Cetak Struk */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  id="btn-print-surat-jalan-thermal"
                  type="button"
                  onClick={() => handlePrintSuratJalanThermal()}
                  className="py-2.5 px-3 bg-blue-600 hover:bg-blue-500 active:scale-98 text-white font-black rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md cursor-pointer transition-all"
                >
                  <Truck className="w-4 h-4 shrink-0" />
                  <span className="truncate">Cetak Surat Jalan</span>
                </button>

                <button
                  id="btn-print-nota-struk"
                  type="button"
                  onClick={handlePrintStruk}
                  className="py-2.5 px-3 bg-orange-500 hover:bg-orange-400 active:scale-98 text-white font-black rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md cursor-pointer transition-all"
                >
                  <Printer className="w-4 h-4 shrink-0" />
                  <span className="truncate">Cetak Struk</span>
                </button>
              </div>

              {/* Compact Secondary Bar: A4 & Android Bluetooth / Share Tools */}
              <div className="grid grid-cols-4 gap-1.5">
                <button
                  id="btn-print-surat-jalan-a4"
                  type="button"
                  onClick={handlePrintSuratJalanA4}
                  className="py-2 px-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-[10px] flex items-center justify-center gap-1 border border-slate-700 cursor-pointer"
                  title="Cetak Surat Jalan Kertas A4"
                >
                  <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">SJ A4</span>
                </button>

                <button
                  id="btn-print-rawbt-android"
                  type="button"
                  onClick={handleRawBTPrint}
                  className="py-2 px-2 bg-slate-800 hover:bg-slate-700 text-sky-300 font-bold rounded-xl text-[10px] flex items-center justify-center gap-1 border border-slate-700 cursor-pointer"
                  title="Cetak langsung ke Printer Bluetooth Android (RawBT)"
                >
                  <Bluetooth className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Bluetooth</span>
                </button>

                <button
                  id="btn-copy-thermal-text"
                  type="button"
                  onClick={handleCopyPlainText}
                  className="py-2 px-2 bg-slate-800 hover:bg-slate-700 text-emerald-300 font-bold rounded-xl text-[10px] flex items-center justify-center gap-1 border border-slate-700 cursor-pointer"
                  title="Salin teks struk/surat jalan"
                >
                  <Copy className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Salin Teks</span>
                </button>

                <button
                  id="btn-share-android"
                  type="button"
                  onClick={handleShareAndroid}
                  className="py-2 px-2 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold rounded-xl text-[10px] flex items-center justify-center gap-1 border border-slate-700 cursor-pointer"
                  title="Bagikan via WhatsApp / Android Share"
                >
                  <Share2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Bagikan</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="md:hidden w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs text-center border border-slate-700"
              >
                Tutup Lembar Cetak
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
