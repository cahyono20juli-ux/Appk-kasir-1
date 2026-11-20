import React, { useState, useMemo } from 'react';
import {
  FileText, Plus, Edit2, Trash2, Printer, Share2, ShoppingCart,
  Copy, Search, Calendar, Truck, MapPin, CheckCircle2, X, Package,
  AlertCircle, Check
} from 'lucide-react';
import {
  Quotation, QuotationItem, QuotationStatus, Material, Customer,
  DeliveryZone, AreaPricingRule, DistancePricingConfig, StoreConfig
} from '../types';
import {
  findZoneByDistance, findAreaRule, resolveItemDistancePrice, calculateOrderDeliveryFees
} from '../utils/pricingEngine';
import {
  toRupiah, printQuotationA4, formatQuotationPlainText, shareDocumentText
} from '../utils/printHelpers';

interface QuotationViewProps {
  quotations: Quotation[];
  setQuotations: React.Dispatch<React.SetStateAction<Quotation[]>>;
  materials: Material[];
  customers: Customer[];
  zones: DeliveryZone[];
  areaRules: AreaPricingRule[];
  pricingConfig: DistancePricingConfig;
  config: StoreConfig;
  onConvertToCashier?: (quotation: Quotation) => void;
}

const STATUS_STYLES: Record<QuotationStatus, string> = {
  Draft: 'bg-slate-100 text-slate-700 border-slate-200',
  Terkirim: 'bg-blue-50 text-blue-700 border-blue-200',
  Disetujui: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Ditolak: 'bg-rose-50 text-rose-700 border-rose-200',
  Kadaluarsa: 'bg-amber-50 text-amber-800 border-amber-200',
};

const ALL_STATUSES: QuotationStatus[] = ['Draft', 'Terkirim', 'Disetujui', 'Ditolak', 'Kadaluarsa'];

export default function QuotationView({
  quotations,
  setQuotations,
  materials,
  customers,
  zones,
  areaRules,
  pricingConfig,
  config,
  onConvertToCashier,
}: QuotationViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | QuotationStatus>('Semua');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Editor modal state
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Form fields
  const [quotationNumber, setQuotationNumber] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [status, setStatus] = useState<QuotationStatus>('Draft');
  const [customerId, setCustomerId] = useState<string>('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [isDelivered, setIsDelivered] = useState(true);
  const [deliveryLocationId, setDeliveryLocationId] = useState('');
  const [deliveryLocationName, setDeliveryLocationName] = useState('');
  const [deliveryArea, setDeliveryArea] = useState('');
  const [deliveryDistanceKm, setDeliveryDistanceKm] = useState<string>('0');
  const [deliveryZoneId, setDeliveryZoneId] = useState<string>('');
  const [shippingFee, setShippingFee] = useState<string>('0');
  const [unloadingFee, setUnloadingFee] = useState<string>('0');
  const [extraDiscount, setExtraDiscount] = useState<string>('0');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<QuotationItem[]>([]);

  // Quick add material picker inside editor
  const [materialSearch, setMaterialSearch] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === customerId) || null,
    [customers, customerId]
  );

  const selectedLocation = useMemo(
    () => selectedCustomer?.locations?.find((l) => l.id === deliveryLocationId) || null,
    [selectedCustomer, deliveryLocationId]
  );

  const filteredQuotations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return quotations.filter((qtn) => {
      const matchSearch =
        !q ||
        qtn.quotationNumber.toLowerCase().includes(q) ||
        qtn.customerName.toLowerCase().includes(q) ||
        (qtn.projectTitle && qtn.projectTitle.toLowerCase().includes(q)) ||
        qtn.items.some((it) => it.name.toLowerCase().includes(q));
      const matchStatus = statusFilter === 'Semua' || qtn.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [quotations, searchQuery, statusFilter]);

  const stats = useMemo(() => {
    const total = quotations.length;
    const activeVal = quotations
      .filter((q) => q.status === 'Draft' || q.status === 'Terkirim')
      .reduce((s, q) => s + q.totalAmount, 0);
    const approvedVal = quotations
      .filter((q) => q.status === 'Disetujui')
      .reduce((s, q) => s + q.totalAmount, 0);
    const approvedCount = quotations.filter((q) => q.status === 'Disetujui').length;
    return { total, activeVal, approvedVal, approvedCount };
  }, [quotations]);

  const editorCalculations = useMemo(() => {
    const subtotal = items.reduce((sum, it) => sum + it.total, 0);
    const totalCost = items.reduce((sum, it) => sum + it.purchasePrice * it.quantity, 0);
    const ship = isDelivered ? Math.max(0, parseFloat(shippingFee) || 0) : 0;
    const unload = isDelivered ? Math.max(0, parseFloat(unloadingFee) || 0) : 0;
    const disc = Math.max(0, parseFloat(extraDiscount) || 0);
    const totalAmount = Math.max(0, subtotal + ship + unload - disc);
    const estGrossProfit = totalAmount - totalCost;
    const marginPct = totalAmount > 0 ? (estGrossProfit / totalAmount) * 100 : 0;
    return { subtotal, totalCost, ship, unload, disc, totalAmount, estGrossProfit, marginPct };
  }, [items, isDelivered, shippingFee, unloadingFee, extraDiscount]);

  const openCreateModal = () => {
    const todayStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const seq = String(quotations.length + 1).padStart(3, '0');
    const validDate = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);

    setEditingId(null);
    setQuotationNumber(`QTN-${todayStr}-${seq}`);
    setValidUntil(validDate);
    setStatus('Draft');
    setCustomerId('');
    setCustomerName('');
    setCustomerPhone('');
    setCustomerAddress('');
    setProjectTitle('');
    setIsDelivered(true);
    setDeliveryLocationId('');
    setDeliveryLocationName('');
    setDeliveryArea('');
    setDeliveryDistanceKm('0');
    setDeliveryZoneId('');
    setShippingFee('0');
    setUnloadingFee('0');
    setExtraDiscount('0');
    setNotes('Harga penawaran dapat berubah sewaktu-sewaktu setelah masa berlaku habis.');
    setItems([]);
    setMaterialSearch('');
    setFormError(null);
    setIsEditorOpen(true);
  };

  const openEditModal = (qtn: Quotation) => {
    setEditingId(qtn.id);
    setQuotationNumber(qtn.quotationNumber);
    setValidUntil(qtn.validUntil);
    setStatus(qtn.status);
    setCustomerId(qtn.customerId || '');
    setCustomerName(qtn.customerName);
    setCustomerPhone(qtn.customerPhone || '');
    setCustomerAddress(qtn.customerAddress || '');
    setProjectTitle(qtn.projectTitle || '');
    setIsDelivered(qtn.isDelivered);
    setDeliveryLocationId(qtn.deliveryLocationId || '');
    setDeliveryLocationName(qtn.deliveryLocationName || '');
    setDeliveryArea(qtn.deliveryArea || '');
    setDeliveryDistanceKm(String(qtn.deliveryDistanceKm ?? 0));
    setDeliveryZoneId(qtn.deliveryZoneId || '');
    setShippingFee(String(qtn.shippingFee || 0));
    setUnloadingFee(String(qtn.unloadingFee || 0));
    setExtraDiscount(String(qtn.extraDiscount || 0));
    setNotes(qtn.notes || '');
    setItems(qtn.items.map((it) => ({ ...it })));
    setMaterialSearch('');
    setFormError(null);
    setIsEditorOpen(true);
  };

  const handleSelectCustomer = (cId: string) => {
    setCustomerId(cId);
    const cust = customers.find((c) => c.id === cId);
    if (!cust) return;
    setCustomerName(cust.name);
    setCustomerPhone(cust.phone || '');
    const firstLoc = cust.locations?.[0];
    if (firstLoc) {
      setDeliveryLocationId(firstLoc.id);
      setDeliveryLocationName(firstLoc.label);
      setCustomerAddress(firstLoc.address || cust.address);
      setDeliveryArea(firstLoc.area || '');
      setDeliveryDistanceKm(String(firstLoc.distanceKm || 0));
      setDeliveryZoneId(firstLoc.zoneId || findZoneByDistance(firstLoc.distanceKm || 0, zones).zone?.id || '');
      setIsDelivered(firstLoc.distanceKm > 0);
    } else {
      setDeliveryLocationId('');
      setDeliveryLocationName('');
      setCustomerAddress(cust.address || '');
    }
  };

  const handleSelectLocation = (locId: string) => {
    setDeliveryLocationId(locId);
    const loc = selectedCustomer?.locations?.find((l) => l.id === locId);
    if (!loc) return;
    setDeliveryLocationName(loc.label);
    setCustomerAddress(loc.address);
    setDeliveryArea(loc.area || '');
    setDeliveryDistanceKm(String(loc.distanceKm));
    const zId = loc.zoneId || findZoneByDistance(loc.distanceKm, zones).zone?.id || '';
    setDeliveryZoneId(zId);
    setIsDelivered(loc.distanceKm > 0);
  };

  const applyDistancePricingToItems = (nextDistKm?: number, nextZoneId?: string) => {
    const dist = nextDistKm ?? (parseFloat(deliveryDistanceKm) || 0);
    const zoneObj = nextZoneId
      ? zones.find((z) => z.id === nextZoneId) || null
      : findZoneByDistance(dist, zones).zone;
    const areaObj = findAreaRule(deliveryArea, areaRules);

    const updatedItems = items.map((it) => {
      const mat = materials.find((m) => m.id === it.materialId);
      if (!mat) return it;
      const res = resolveItemDistancePrice({
        material: mat,
        selectedUnit: it.unit,
        conversionFactor: it.conversionFactor,
        baseUnitNormalPriceOverride: it.normalPrice,
        quantity: it.quantity,
        discount: it.discount,
        customer: selectedCustomer,
        location: selectedLocation,
        distanceKm: dist,
        zone: zoneObj,
        areaRule: areaObj,
        pricingConfig,
        isDelivered,
      });
      return {
        ...it,
        sellingPrice: res.finalUnitPrice,
        total: Math.max(0, res.finalUnitPrice * it.quantity - it.discount),
      };
    });
    setItems(updatedItems);

    if (isDelivered && zoneObj) {
      const itemRes = updatedItems
        .map((it) => {
          const mat = materials.find((m) => m.id === it.materialId);
          if (!mat) return null;
          return resolveItemDistancePrice({
            material: mat,
            selectedUnit: it.unit,
            conversionFactor: it.conversionFactor,
            quantity: it.quantity,
            discount: it.discount,
            customer: selectedCustomer,
            location: selectedLocation,
            distanceKm: dist,
            zone: zoneObj,
            areaRule: areaObj,
            pricingConfig,
            isDelivered,
          });
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);
      const fees = calculateOrderDeliveryFees({
        isDelivered,
        distanceKm: dist,
        zone: zoneObj,
        areaRule: areaObj,
        pricingConfig,
        itemResults: itemRes,
        itemsSubtotalAdjusted: updatedItems.reduce((s, x) => s + x.total, 0),
      });
      setShippingFee(String(fees.autoShippingFee));
      setUnloadingFee(String(fees.autoUnloadingFee));
    }
    showToast('Harga & ongkir penawaran disesuaikan dengan zona/jarak.');
  };

  const handleAddMaterialToQuotation = (mat: Material, unitName?: string, factor?: number, unitPriceOverride?: number) => {
    const selectedUnit = unitName || mat.unit;
    const convFactor = factor || 1;
    const normalUnitPrice =
      unitPriceOverride ??
      (convFactor === 1
        ? mat.sellingPrice
        : mat.conversions?.find((c) => c.unitName === selectedUnit)?.sellingPrice || mat.sellingPrice * convFactor);

    const dist = parseFloat(deliveryDistanceKm) || 0;
    const zoneObj = deliveryZoneId
      ? zones.find((z) => z.id === deliveryZoneId) || null
      : findZoneByDistance(dist, zones).zone;
    const areaObj = findAreaRule(deliveryArea, areaRules);

    const resolved = resolveItemDistancePrice({
      material: mat,
      selectedUnit,
      conversionFactor: convFactor,
      baseUnitNormalPriceOverride: normalUnitPrice,
      quantity: 1,
      discount: 0,
      customer: selectedCustomer,
      location: selectedLocation,
      distanceKm: dist,
      zone: zoneObj,
      areaRule: areaObj,
      pricingConfig,
      isDelivered,
    });

    const newItem: QuotationItem = {
      id: `qi_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      materialId: mat.id,
      code: mat.code,
      name: mat.name,
      unit: selectedUnit,
      baseUnit: mat.unit,
      conversionFactor: convFactor,
      quantity: 1,
      purchasePrice: resolved.unitCost,
      normalPrice: normalUnitPrice,
      sellingPrice: resolved.finalUnitPrice,
      discount: 0,
      total: resolved.finalUnitPrice,
    };

    setItems((prev) => [...prev, newItem]);
  };

  const handleUpdateItem = (itemId: string, patch: Partial<QuotationItem>) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== itemId) return it;
        const merged = { ...it, ...patch };
        const qty = Math.max(1, Number(merged.quantity) || 1);
        const price = Math.max(0, Number(merged.sellingPrice) || 0);
        const disc = Math.max(0, Number(merged.discount) || 0);
        return {
          ...merged,
          quantity: qty,
          sellingPrice: price,
          discount: disc,
          total: Math.max(0, qty * price - disc),
        };
      })
    );
  };

  const handleSaveQuotation = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!customerName.trim()) {
      setFormError('Nama Client / Pelanggan wajib diisi.');
      return;
    }
    if (items.length === 0) {
      setFormError('Tambahkan minimal 1 barang ke dalam daftar penawaran.');
      return;
    }

    const dist = Math.max(0, parseFloat(deliveryDistanceKm) || 0);
    const activeZone = deliveryZoneId
      ? zones.find((z) => z.id === deliveryZoneId) || null
      : findZoneByDistance(dist, zones).zone;

    const payload: Quotation = {
      id: editingId || `qtn_${Date.now()}`,
      quotationNumber: quotationNumber.trim() || `QTN-${Date.now()}`,
      date: editingId
        ? quotations.find((q) => q.id === editingId)?.date || new Date().toISOString()
        : new Date().toISOString(),
      validUntil,
      customerId: customerId || null,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim() || undefined,
      customerAddress: customerAddress.trim() || undefined,
      projectTitle: projectTitle.trim() || undefined,
      deliveryLocationId: deliveryLocationId || undefined,
      deliveryLocationName: deliveryLocationName.trim() || undefined,
      deliveryArea: deliveryArea.trim() || undefined,
      deliveryDistanceKm: isDelivered ? dist : 0,
      deliveryZoneId: isDelivered ? activeZone?.id : undefined,
      deliveryZoneName: isDelivered ? activeZone?.name : 'Ambil di Toko',
      isDelivered,
      shippingFee: editorCalculations.ship,
      unloadingFee: editorCalculations.unload,
      extraDiscount: editorCalculations.disc,
      items,
      subtotal: editorCalculations.subtotal,
      totalAmount: editorCalculations.totalAmount,
      totalCost: editorCalculations.totalCost,
      status,
      notes: notes.trim() || undefined,
      convertedInvoiceNumber: editingId
        ? quotations.find((q) => q.id === editingId)?.convertedInvoiceNumber
        : undefined,
      updatedAt: new Date().toISOString(),
    };

    if (editingId) {
      setQuotations((prev) => prev.map((q) => (q.id === editingId ? payload : q)));
      showToast(`Penawaran ${payload.quotationNumber} berhasil diperbarui.`);
    } else {
      setQuotations((prev) => [payload, ...prev]);
      showToast(`Penawaran baru ${payload.quotationNumber} berhasil dibuat.`);
    }
    setIsEditorOpen(false);
  };

  const handleDuplicate = (qtn: Quotation) => {
    const todayStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const copy: Quotation = {
      ...qtn,
      id: `qtn_${Date.now()}`,
      quotationNumber: `QTN-${todayStr}-${Math.floor(100 + Math.random() * 900)}`,
      date: new Date().toISOString(),
      status: 'Draft',
      convertedInvoiceNumber: undefined,
      items: qtn.items.map((it, idx) => ({ ...it, id: `qi_${Date.now()}_${idx}` })),
      updatedAt: new Date().toISOString(),
    };
    setQuotations((prev) => [copy, ...prev]);
    showToast(`Salinan penawaran ${copy.quotationNumber} siap diubah.`);
  };

  const handleDelete = (id: string, num: string) => {
    if (window.confirm(`Hapus penawaran ${num}?`)) {
      setQuotations((prev) => prev.filter((q) => q.id !== id));
      showToast(`Penawaran ${num} dihapus.`);
    }
  };

  const handleQuickStatus = (id: string, nextStatus: QuotationStatus) => {
    setQuotations((prev) =>
      prev.map((q) => (q.id === id ? { ...q, status: nextStatus, updatedAt: new Date().toISOString() } : q))
    );
  };

  const handleShareQuotation = async (qtn: Quotation) => {
    const txt = formatQuotationPlainText(qtn, config);
    const res = await shareDocumentText(`Penawaran ${qtn.quotationNumber}`, txt);
    if (res === 'shared') showToast('Penawaran dibagikan via menu Share.');
    else if (res === 'copied') showToast('Teks penawaran disalin ke Clipboard — siap paste ke WhatsApp.');
    else showToast('Gagal membagikan teks penawaran.');
  };

  const pickerMaterials = useMemo(() => {
    const q = materialSearch.trim().toLowerCase();
    return materials.filter(
      (m) =>
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.code.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
    );
  }, [materials, materialSearch]);

  return (
    <div className="space-y-5 max-w-6xl mx-auto pb-12 font-sans">
      {/* Inline toast */}
      {toastMsg && (
        <div className="fixed bottom-20 md:bottom-6 right-4 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl text-xs font-bold flex items-center gap-2 border border-slate-700">
          <Check className="w-4 h-4 text-[#56C20A]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-[#0B4A8B]/10 text-[#0B4A8B] rounded-xl">
              <FileText className="w-5 h-5" />
            </span>
            <h2 className="font-sans font-black text-xl sm:text-2xl text-slate-900 tracking-tight">
              Penawaran Harga Client
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Buat, ubah harga/qty/ongkir kapan saja, cetak A4 atau kirim via WhatsApp ke client, lalu proses langsung ke Kasir POS.
          </p>
        </div>

        <button
          id="btn-new-quotation"
          type="button"
          onClick={openCreateModal}
          className="px-4 py-2.5 bg-[#0B4A8B] hover:bg-[#093B6E] text-white font-black rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Penawaran Baru</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">Total Penawaran</span>
          <span className="font-mono font-black text-xl text-slate-900 mt-1 block tabular-nums">{stats.total} Dokumen</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">Nilai Penawaran Aktif</span>
          <span className="font-mono font-black text-lg text-[#0B4A8B] mt-1 block tabular-nums">{toRupiah(stats.activeVal)}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">Penawaran Disetujui</span>
          <span className="font-mono font-black text-lg text-emerald-700 mt-1 block tabular-nums">{toRupiah(stats.approvedVal)}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">Deal Disetujui</span>
          <span className="font-mono font-black text-xl text-emerald-700 mt-1 block tabular-nums">{stats.approvedCount} Client</span>
        </div>
      </div>

      {/* Search & Status Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nomor penawaran, nama client, proyek, atau barang..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#0B4A8B]"
          />
        </div>
        <div className="flex items-center gap-1 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {(['Semua', ...ALL_STATUSES] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer border transition-colors ${
                statusFilter === st
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Quotations List */}
      <div className="space-y-3.5">
        {filteredQuotations.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-2">
            <FileText className="w-10 h-10 text-slate-300 mx-auto" />
            <div className="font-bold text-sm text-slate-700">Belum ada penawaran client</div>
            <p className="text-xs text-slate-400">Klik "Buat Penawaran Baru" untuk menyusun penawaran harga material.</p>
          </div>
        ) : (
          filteredQuotations.map((qtn) => {
            const estProfit = qtn.totalAmount - qtn.totalCost;
            const estMargin = qtn.totalAmount > 0 ? (estProfit / qtn.totalAmount) * 100 : 0;
            return (
              <div
                key={qtn.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-4 hover:border-slate-300 transition-colors"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-black text-sm text-[#0B4A8B]">{qtn.quotationNumber}</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${STATUS_STYLES[qtn.status]}`}>
                        {qtn.status}
                      </span>
                      {qtn.convertedInvoiceNumber && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          Diproses: {qtn.convertedInvoiceNumber}
                        </span>
                      )}
                    </div>

                    <div className="font-sans font-extrabold text-base text-slate-900">
                      {qtn.customerName}
                      {qtn.projectTitle && (
                        <span className="text-xs font-semibold text-slate-500 ml-2">· {qtn.projectTitle}</span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        Terbit: {new Date(qtn.date).toLocaleDateString('id-ID')} · Berlaku s/d {qtn.validUntil || '-'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Truck className="w-3.5 h-3.5 text-slate-400" />
                        {qtn.isDelivered
                          ? `${qtn.deliveryZoneName || 'Kirim'} (${qtn.deliveryDistanceKm ?? 0} km)`
                          : 'Ambil Toko'}
                      </span>
                      <span>{qtn.items.length} jenis barang</span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:items-end justify-between gap-1 shrink-0">
                    <span className="text-[10px] font-bold uppercase text-slate-400">Total Penawaran</span>
                    <span className="font-mono font-black text-xl text-slate-900 tabular-nums">
                      {toRupiah(qtn.totalAmount)}
                    </span>
                    <span className={`text-[11px] font-mono font-bold ${estProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                      Est. Laba: {toRupiah(estProfit)} ({estMargin.toFixed(1)}%)
                    </span>
                  </div>
                </div>

                {/* Items quick preview */}
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70 space-y-1.5 text-xs">
                  {qtn.items.map((it) => (
                    <div key={it.id} className="flex items-center justify-between gap-2">
                      <div className="truncate font-semibold text-slate-800">
                        {it.name} <span className="font-mono text-slate-500 font-normal">({it.quantity} {it.unit} × {toRupiah(it.sellingPrice)})</span>
                      </div>
                      <span className="font-mono font-bold text-slate-900 shrink-0 tabular-nums">{toRupiah(it.total)}</span>
                    </div>
                  ))}
                  {(qtn.shippingFee > 0 || qtn.unloadingFee > 0 || qtn.extraDiscount > 0) && (
                    <div className="pt-1.5 border-t border-slate-200 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500 font-mono">
                      {qtn.shippingFee > 0 && <span>Ongkir: +{toRupiah(qtn.shippingFee)}</span>}
                      {qtn.unloadingFee > 0 && <span>Bongkar: +{toRupiah(qtn.unloadingFee)}</span>}
                      {qtn.extraDiscount > 0 && <span className="text-rose-600">Diskon: -{toRupiah(qtn.extraDiscount)}</span>}
                    </div>
                  )}
                </div>

                {/* Action bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-bold text-slate-400 uppercase mr-1">Ubah Status:</span>
                    {ALL_STATUSES.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleQuickStatus(qtn.id, st)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                          qtn.status === st
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(qtn)}
                      className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" /> Edit / Ubah
                    </button>
                    <button
                      type="button"
                      onClick={() => printQuotationA4(qtn, config)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" /> Cetak
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShareQuotation(qtn)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" /> Kirim WA / Salin
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicate(qtn)}
                      className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                      title="Duplikat Penawaran"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    {onConvertToCashier && (
                      <button
                        type="button"
                        onClick={() => onConvertToCashier(qtn)}
                        className="px-3 py-1.5 rounded-xl bg-[#56C20A] hover:bg-[#49a708] text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" /> Proses ke Kasir
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(qtn.id, qtn.quotationNumber)}
                      className="p-1.5 rounded-xl text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Hapus Penawaran"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create / Edit Quotation Modal */}
      {isEditorOpen && (
        <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden my-auto">
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-sans font-black text-base">
                  {editingId ? `Ubah Penawaran (${quotationNumber})` : 'Buat Penawaran Harga Client'}
                </h3>
                <p className="text-[11px] text-slate-400">
                  Harga satuan, diskon, ongkos kirim, maupun item dapat diubah bebas sesuai kesepakatan client.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveQuotation} className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Header info */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Nomor Penawaran</label>
                  <input
                    type="text"
                    value={quotationNumber}
                    onChange={(e) => setQuotationNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Berlaku Sampai</label>
                  <input
                    type="date"
                    value={validUntil}
                    onChange={(e) => setValidUntil(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Status Penawaran</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as QuotationStatus)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-bold"
                  >
                    {ALL_STATUSES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Client & Location */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Pilih dari Konsumen Terdaftar</label>
                    <select
                      value={customerId}
                      onChange={(e) => handleSelectCustomer(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold"
                    >
                      <option value="">-- Client Baru / Input Manual --</option>
                      {customers.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Nama Client / Proyek *</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Bpk. Ahmad / CV Karya Mandiri"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Judul Proyek</label>
                    <input
                      type="text"
                      placeholder="Misal: Renovasi Rumah / Ruko"
                      value={projectTitle}
                      onChange={(e) => setProjectTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">No. HP / WhatsApp</label>
                    <input
                      type="text"
                      placeholder="0812xxxx"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Alamat Tujuan</label>
                    <input
                      type="text"
                      placeholder="Alamat pengiriman / proyek"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                    />
                  </div>
                </div>

                {/* Delivery / Distance Zone Row */}
                <div className="pt-2 border-t border-slate-200 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isDelivered}
                        onChange={(e) => setIsDelivered(e.target.checked)}
                        className="w-4 h-4 rounded-sm"
                      />
                      <MapPin className="w-3.5 h-3.5 text-[#0B4A8B]" />
                      <span>Sertakan Pengiriman & Penyesuaian Harga Jarak</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => applyDistancePricingToItems()}
                      className="px-3 py-1 rounded-lg bg-[#0B4A8B]/10 hover:bg-[#0B4A8B]/20 text-[#0B4A8B] font-bold text-[11px] cursor-pointer"
                    >
                      Hitung Ulang Harga Sesuai Jarak
                    </button>
                  </div>

                  {isDelivered && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {selectedCustomer && (selectedCustomer.locations?.length || 0) > 0 && (
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 block mb-0.5">Lokasi Tersimpan</label>
                          <select
                            value={deliveryLocationId}
                            onChange={(e) => handleSelectLocation(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-semibold"
                          >
                            <option value="">-- Manual --</option>
                            {selectedCustomer.locations?.map((loc) => (
                              <option key={loc.id} value={loc.id}>{loc.label} ({loc.distanceKm} km)</option>
                            ))}
                          </select>
                        </div>
                      )}
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block mb-0.5">Wilayah</label>
                        <input
                          type="text"
                          value={deliveryArea}
                          onChange={(e) => setDeliveryArea(e.target.value)}
                          placeholder="Ngaglik / Pakem"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block mb-0.5">Jarak (km)</label>
                        <input
                          type="number"
                          min="0"
                          step="0.1"
                          value={deliveryDistanceKm}
                          onChange={(e) => {
                            setDeliveryDistanceKm(e.target.value);
                            const km = parseFloat(e.target.value) || 0;
                            const z = findZoneByDistance(km, zones).zone;
                            setDeliveryZoneId(z?.id || '');
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block mb-0.5">Zona</label>
                        <select
                          value={deliveryZoneId}
                          onChange={(e) => setDeliveryZoneId(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-bold"
                        >
                          <option value="">Otomatis</option>
                          {zones.filter((z) => z.isActive).map((z) => (
                            <option key={z.id} value={z.id}>{z.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Add Item Material Picker */}
              <div className="p-4 rounded-2xl border border-slate-200 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="font-bold text-slate-800 flex items-center gap-1.5">
                    <Package className="w-4 h-4 text-[#0B4A8B]" /> Tambah Material ke Penawaran
                  </label>
                  <input
                    type="text"
                    value={materialSearch}
                    onChange={(e) => setMaterialSearch(e.target.value)}
                    placeholder="Cari produk untuk ditambahkan..."
                    className="sm:w-64 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs"
                  />
                </div>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {pickerMaterials.slice(0, 12).map((mat) => (
                    <button
                      key={mat.id}
                      type="button"
                      onClick={() => handleAddMaterialToQuotation(mat)}
                      className="shrink-0 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-left cursor-pointer transition-colors"
                    >
                      <div className="font-bold text-slate-900 text-[11px]">{mat.name}</div>
                      <div className="font-mono text-[10px] text-slate-500">
                        {toRupiah(mat.sellingPrice)} / {mat.unit} · Stok: {mat.stock}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Editable Quotation Items Table */}
              <div className="space-y-2">
                <div className="font-bold text-slate-800">Daftar Barang Penawaran ({items.length}) — Harga & Qty Dapat Diubah</div>
                {items.length === 0 ? (
                  <div className="p-6 rounded-2xl border border-dashed border-slate-300 text-center text-slate-400">
                    Klik salah satu material di atas untuk memasukkan item ke surat penawaran.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {items.map((it) => {
                      const mat = materials.find((m) => m.id === it.materialId);
                      return (
                        <div key={it.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="font-bold text-slate-900">{it.name}</div>
                              <div className="text-[10px] font-mono text-slate-500">
                                HPP: {toRupiah(it.purchasePrice)} · Harga Normal: {toRupiah(it.normalPrice)}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setItems((prev) => prev.filter((x) => x.id !== it.id))}
                              className="p-1 text-rose-600 hover:bg-rose-100 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-end">
                            <div>
                              <label className="text-[10px] text-slate-500 font-bold block mb-0.5">Qty</label>
                              <input
                                type="number"
                                min="1"
                                value={it.quantity}
                                onChange={(e) => handleUpdateItem(it.id, { quantity: parseFloat(e.target.value) || 1 })}
                                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-mono font-bold"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] text-slate-500 font-bold block mb-0.5">Satuan</label>
                              {mat && mat.conversions && mat.conversions.length > 0 ? (
                                <select
                                  value={it.unit}
                                  onChange={(e) => {
                                    const uName = e.target.value;
                                    if (uName === mat.unit) {
                                      handleUpdateItem(it.id, {
                                        unit: mat.unit,
                                        conversionFactor: 1,
                                        normalPrice: mat.sellingPrice,
                                        sellingPrice: mat.sellingPrice,
                                        purchasePrice: mat.purchasePrice,
                                      });
                                    } else {
                                      const conv = mat.conversions?.find((c) => c.unitName === uName);
                                      if (conv) {
                                        const newPrice = conv.sellingPrice || mat.sellingPrice * conv.conversionFactor;
                                        handleUpdateItem(it.id, {
                                          unit: conv.unitName,
                                          conversionFactor: conv.conversionFactor,
                                          normalPrice: newPrice,
                                          sellingPrice: newPrice,
                                          purchasePrice: mat.purchasePrice * conv.conversionFactor,
                                        });
                                      }
                                    }
                                  }}
                                  className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white font-bold"
                                >
                                  <option value={mat.unit}>{mat.unit}</option>
                                  {mat.conversions.map((c) => (
                                    <option key={c.id} value={c.unitName}>{c.unitName}</option>
                                  ))}
                                </select>
                              ) : (
                                <input
                                  type="text"
                                  value={it.unit}
                                  onChange={(e) => handleUpdateItem(it.id, { unit: e.target.value })}
                                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-bold"
                                />
                              )}
                            </div>
                            <div>
                              <label className="text-[10px] text-slate-500 font-bold block mb-0.5">Harga Penawaran</label>
                              <input
                                type="number"
                                min="0"
                                value={it.sellingPrice}
                                onChange={(e) => handleUpdateItem(it.id, { sellingPrice: parseFloat(e.target.value) || 0 })}
                                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-mono font-bold text-[#0B4A8B]"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] text-slate-500 font-bold block mb-0.5">Potongan (Rp)</label>
                              <input
                                type="number"
                                min="0"
                                value={it.discount}
                                onChange={(e) => handleUpdateItem(it.id, { discount: parseFloat(e.target.value) || 0 })}
                                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-mono text-rose-600"
                              />
                            </div>
                            <div className="text-right">
                              <span className="text-[10px] text-slate-400 block">Subtotal</span>
                              <span className="font-mono font-black text-sm text-slate-900 tabular-nums">{toRupiah(it.total)}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Delivery Fees, Extra Discount & Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Ongkos Kirim (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    disabled={!isDelivered}
                    value={shippingFee}
                    onChange={(e) => setShippingFee(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-mono font-bold disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Biaya Bongkar (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    disabled={!isDelivered}
                    value={unloadingFee}
                    onChange={(e) => setUnloadingFee(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-mono font-bold disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Diskon Tambahan Penawaran</label>
                  <input
                    type="number"
                    min="0"
                    value={extraDiscount}
                    onChange={(e) => setExtraDiscount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-mono font-bold text-rose-600"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Catatan & Syarat Penawaran</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                />
              </div>

              {/* Totals Preview */}
              <div className="p-4 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5 text-xs">
                  <div className="text-slate-400">
                    Subtotal Barang: <strong className="font-mono text-white">{toRupiah(editorCalculations.subtotal)}</strong>
                    {editorCalculations.ship > 0 && ` · Ongkir ${toRupiah(editorCalculations.ship)}`}
                    {editorCalculations.unload > 0 && ` · Bongkar ${toRupiah(editorCalculations.unload)}`}
                  </div>
                  <div className="text-emerald-400 font-mono font-bold">
                    Est. Laba Kotor: {toRupiah(editorCalculations.estGrossProfit)} ({editorCalculations.marginPct.toFixed(1)}%)
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase text-slate-400 block">Total Penawaran Client</span>
                  <span className="font-mono font-black text-2xl tabular-nums">{toRupiah(editorCalculations.totalAmount)}</span>
                </div>
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setIsEditorOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#0B4A8B] hover:bg-[#093B6E] text-white font-black flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{editingId ? 'Simpan Perubahan Penawaran' : 'Simpan Penawaran Client'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
