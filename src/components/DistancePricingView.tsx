import React, { useState, useMemo } from 'react';
import {
  MapPin, Settings, Layers, Package, Users, Calculator, ShieldCheck,
  Plus, Edit2, Trash2, ArrowUp, ArrowDown, Check, X, AlertTriangle,
  Power, Lock, Route, DollarSign, Truck, Percent, Info
} from 'lucide-react';
import {
  AreaPricingRule,
  Customer,
  DeliveryZone,
  DistancePricingConfig,
  DistancePricingMethod,
  Material,
  PricingPriorityKey,
  UserAccount,
} from '../types';
import { toRupiah } from './ReceiptModal';
import {
  METHOD_LABELS,
  PRIORITY_LABELS,
  findZoneByDistance,
  simulateDistancePricing,
} from '../utils/pricingEngine';

interface DistancePricingViewProps {
  currentUser: UserAccount;
  zones: DeliveryZone[];
  setZones: React.Dispatch<React.SetStateAction<DeliveryZone[]>>;
  areaRules: AreaPricingRule[];
  setAreaRules: React.Dispatch<React.SetStateAction<AreaPricingRule[]>>;
  pricingConfig: DistancePricingConfig;
  setPricingConfig: React.Dispatch<React.SetStateAction<DistancePricingConfig>>;
  materials: Material[];
  setMaterials: React.Dispatch<React.SetStateAction<Material[]>>;
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
}

export default function DistancePricingView({
  currentUser,
  zones,
  setZones,
  areaRules,
  setAreaRules,
  pricingConfig,
  setPricingConfig,
  materials,
  setMaterials,
  customers,
  setCustomers,
}: DistancePricingViewProps) {
  const [subTab, setSubTab] = useState<'umum' | 'zona' | 'produk' | 'pelanggan' | 'simulator'>('zona');

  // Zone Add/Edit Modal State
  const [isZoneModalOpen, setIsZoneModalOpen] = useState(false);
  const [editingZone, setEditingZone] = useState<DeliveryZone | null>(null);
  const [zName, setZName] = useState('');
  const [zMinKm, setZMinKm] = useState('0');
  const [zMaxKm, setZMaxKm] = useState('3');
  const [zUnlimitedMax, setZUnlimitedMax] = useState(false);
  const [zAreas, setZAreas] = useState('');
  const [zPercentage, setZPercentage] = useState('0');
  const [zExtraPerItem, setZExtraPerItem] = useState('0');
  const [zFixedShipping, setZFixedShipping] = useState('0');
  const [zRatePerKm, setZRatePerKm] = useState('0');
  const [zUnloadingFee, setZUnloadingFee] = useState('0');
  const [zMinOrder, setZMinOrder] = useState('0');
  const [zIsNegotiation, setZIsNegotiation] = useState(false);
  const [zNotes, setZNotes] = useState('');
  const [zIsActive, setZIsActive] = useState(true);

  // Area Rule Add/Edit Modal State
  const [isAreaModalOpen, setIsAreaModalOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<AreaPricingRule | null>(null);
  const [aName, setAName] = useState('');
  const [aDistKm, setADistKm] = useState('5');
  const [aZoneId, setAZoneId] = useState('');
  const [aExtraPct, setAExtraPct] = useState('0');
  const [aExtraShipping, setAExtraShipping] = useState('0');
  const [aExtraUnloading, setAExtraUnloading] = useState('0');
  const [aRoadNote, setARoadNote] = useState('');
  const [aIsActive, setAIsActive] = useState(true);

  // Per-Product Pricing Filter & Modal State
  const [prodSearch, setProdSearch] = useState('');
  const [prodCatFilter, setProdCatFilter] = useState('Semua');
  const [editingProduct, setEditingProduct] = useState<Material | null>(null);
  const [pMethod, setPMethod] = useState<DistancePricingMethod>('percentage');
  const [pCustomPct, setPCustomPct] = useState('');
  const [pNominal, setPNominal] = useState('');
  const [pRateKm, setPRateKm] = useState('');
  const [pShippingOverride, setPShippingOverride] = useState('');
  const [pZoneOverrides, setPZoneOverrides] = useState<Record<string, { percentage?: string; nominal?: string; ratePerKm?: string }>>({});

  // Special Customer / Project Contract Price State
  const [spCustomerId, setSpCustomerId] = useState(customers[0]?.id || '');
  const [spLocationId, setSpLocationId] = useState('');
  const [spMaterialId, setSpMaterialId] = useState(materials[0]?.id || '');
  const [spType, setSpType] = useState<'contract_project' | 'customer_special'>('contract_project');
  const [spPrice, setSpPrice] = useState('');
  const [spNotes, setSpNotes] = useState('');

  // Simulator State
  const [simMaterialId, setSimMaterialId] = useState<string>('');
  const [simItemName, setSimItemName] = useState('Semen Tiga Roda 50kg');
  const [simNormalPrice, setSimNormalPrice] = useState('68000');
  const [simCostPrice, setSimCostPrice] = useState('62000');
  const [simZoneId, setSimZoneId] = useState<string>(zones[2]?.id || zones[0]?.id || '');
  const [simDistanceKm, setSimDistanceKm] = useState('10');
  const [simQuantity, setSimQuantity] = useState('20');
  const [simMethod, setSimMethod] = useState<DistancePricingMethod>('percentage');
  const [simPct, setSimPct] = useState('4');
  const [simNominal, setSimNominal] = useState('25000');
  const [simRateKm, setSimRateKm] = useState('1000');
  const [simShippingFee, setSimShippingFee] = useState('50000');
  const [simUnloadingFee, setSimUnloadingFee] = useState('25000');

  // Strict Owner-only guard
  if (currentUser.role !== 'owner') {
    return (
      <div className="max-w-xl mx-auto mt-16 bg-white p-8 rounded-3xl border border-red-200 shadow-lg text-center space-y-4">
        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mx-auto">
          <Lock className="w-8 h-8" />
        </div>
        <h2 className="font-sans font-black text-xl text-slate-900">Akses Khusus Owner</h2>
        <p className="text-xs text-slate-600 leading-relaxed">
          Menu <strong>Pengaturan Harga & Jarak Pengiriman</strong> hanya dapat diakses oleh akun dengan peran <strong>Owner</strong> untuk menjaga keamanan margin keuntungan dan aturan zona toko.
        </p>
      </div>
    );
  }

  // --- ZONE CRUD ---
  const openAddZone = () => {
    setEditingZone(null);
    setZName(`Zona ${zones.length + 1}`);
    setZMinKm('0');
    setZMaxKm('10');
    setZUnlimitedMax(false);
    setZAreas('');
    setZPercentage('0');
    setZExtraPerItem('0');
    setZFixedShipping('0');
    setZRatePerKm('0');
    setZUnloadingFee('0');
    setZMinOrder('0');
    setZIsNegotiation(false);
    setZNotes('');
    setZIsActive(true);
    setIsZoneModalOpen(true);
  };

  const openEditZone = (z: DeliveryZone) => {
    setEditingZone(z);
    setZName(z.name);
    setZMinKm(String(z.minKm));
    setZMaxKm(z.maxKm !== null ? String(z.maxKm) : '');
    setZUnlimitedMax(z.maxKm === null);
    setZAreas(z.areas.join(', '));
    setZPercentage(String(z.percentageIncrease));
    setZExtraPerItem(String(z.extraPerItemNominal));
    setZFixedShipping(String(z.fixedShippingFee));
    setZRatePerKm(String(z.ratePerKm));
    setZUnloadingFee(String(z.unloadingFee));
    setZMinOrder(String(z.minOrder));
    setZIsNegotiation(Boolean(z.isNegotiation));
    setZNotes(z.notes || '');
    setZIsActive(z.isActive);
    setIsZoneModalOpen(true);
  };

  const handleSaveZone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!zName.trim()) return;

    const zoneObj: DeliveryZone = {
      id: editingZone ? editingZone.id : `zone_${Date.now()}`,
      name: zName.trim(),
      minKm: Math.max(0, parseFloat(zMinKm) || 0),
      maxKm: zUnlimitedMax ? null : Math.max(0, parseFloat(zMaxKm) || 0),
      areas: zAreas
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean),
      percentageIncrease: parseFloat(zPercentage) || 0,
      extraPerItemNominal: Math.max(0, parseFloat(zExtraPerItem) || 0),
      fixedShippingFee: Math.max(0, parseFloat(zFixedShipping) || 0),
      ratePerKm: Math.max(0, parseFloat(zRatePerKm) || 0),
      unloadingFee: Math.max(0, parseFloat(zUnloadingFee) || 0),
      minOrder: Math.max(0, parseFloat(zMinOrder) || 0),
      isNegotiation: zIsNegotiation,
      notes: zNotes.trim() || undefined,
      isActive: zIsActive,
    };

    setZones((prev) => {
      const updated = editingZone
        ? prev.map((z) => (z.id === editingZone.id ? zoneObj : z))
        : [...prev, zoneObj];
      return [...updated].sort((a, b) => a.minKm - b.minKm);
    });
    setIsZoneModalOpen(false);
  };

  const toggleZoneActive = (id: string) => {
    setZones((prev) => prev.map((z) => (z.id === id ? { ...z, isActive: !z.isActive } : z)));
  };

  const deleteZone = (id: string, name: string) => {
    if (window.confirm(`Hapus zona "${name}"? Transaksi lama tidak akan berubah.`)) {
      setZones((prev) => prev.filter((z) => z.id !== id));
    }
  };

  // --- AREA RULE CRUD ---
  const openAddArea = () => {
    setEditingArea(null);
    setAName('');
    setADistKm('5');
    setAZoneId(zones[0]?.id || '');
    setAExtraPct('0');
    setAExtraShipping('0');
    setAExtraUnloading('0');
    setARoadNote('');
    setAIsActive(true);
    setIsAreaModalOpen(true);
  };

  const openEditArea = (a: AreaPricingRule) => {
    setEditingArea(a);
    setAName(a.areaName);
    setADistKm(String(a.defaultDistanceKm));
    setAZoneId(a.zoneId || '');
    setAExtraPct(String(a.extraPercentage));
    setAExtraShipping(String(a.extraShippingFee));
    setAExtraUnloading(String(a.extraUnloadingFee));
    setARoadNote(a.roadConditionNote || '');
    setAIsActive(a.isActive);
    setIsAreaModalOpen(true);
  };

  const handleSaveArea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aName.trim()) return;

    const areaObj: AreaPricingRule = {
      id: editingArea ? editingArea.id : `area_${Date.now()}`,
      areaName: aName.trim(),
      defaultDistanceKm: Math.max(0, parseFloat(aDistKm) || 0),
      zoneId: aZoneId || undefined,
      extraPercentage: parseFloat(aExtraPct) || 0,
      extraShippingFee: Math.max(0, parseFloat(aExtraShipping) || 0),
      extraUnloadingFee: Math.max(0, parseFloat(aExtraUnloading) || 0),
      roadConditionNote: aRoadNote.trim() || undefined,
      isActive: aIsActive,
    };

    setAreaRules((prev) =>
      editingArea ? prev.map((r) => (r.id === editingArea.id ? areaObj : r)) : [...prev, areaObj]
    );
    setIsAreaModalOpen(false);
  };

  const toggleAreaActive = (id: string) => {
    setAreaRules((prev) => prev.map((r) => (r.id === id ? { ...r, isActive: !r.isActive } : r)));
  };

  const deleteArea = (id: string, name: string) => {
    if (window.confirm(`Hapus aturan wilayah "${name}"?`)) {
      setAreaRules((prev) => prev.filter((r) => r.id !== id));
    }
  };

  // --- PRIORITY ORDER HANDLERS ---
  const movePriority = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= pricingConfig.priorityOrder.length) return;
    const nextOrder = [...pricingConfig.priorityOrder];
    const [moved] = nextOrder.splice(index, 1);
    nextOrder.splice(targetIdx, 0, moved);
    setPricingConfig((prev) => ({ ...prev, priorityOrder: nextOrder }));
  };

  // --- PRODUCT DISTANCE METHOD EDITOR ---
  const openEditProductPricing = (m: Material) => {
    setEditingProduct(m);
    setPMethod(m.distancePricingMethod || 'percentage');
    setPCustomPct(m.distanceCustomPercentage !== undefined ? String(m.distanceCustomPercentage) : '');
    setPNominal(m.distanceNominalPerUnit !== undefined ? String(m.distanceNominalPerUnit) : '');
    setPRateKm(m.distanceRatePerKm !== undefined ? String(m.distanceRatePerKm) : '');
    setPShippingOverride(m.distanceShippingFeeOverride !== undefined ? String(m.distanceShippingFeeOverride) : '');

    const ov: Record<string, { percentage?: string; nominal?: string; ratePerKm?: string }> = {};
    zones.forEach((z) => {
      const existing = m.distanceZoneOverrides?.[z.id];
      ov[z.id] = {
        percentage: existing?.percentage !== undefined ? String(existing.percentage) : '',
        nominal: existing?.nominal !== undefined ? String(existing.nominal) : '',
        ratePerKm: existing?.ratePerKm !== undefined ? String(existing.ratePerKm) : '',
      };
    });
    setPZoneOverrides(ov);
  };

  const handleSaveProductPricing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    const cleanedOverrides: NonNullable<Material['distanceZoneOverrides']> = {};
    (
      Object.entries(pZoneOverrides) as Array<
        [string, { percentage?: string; nominal?: string; ratePerKm?: string }]
      >
    ).forEach(([zId, vals]) => {
      const pct = vals.percentage !== undefined && vals.percentage !== '' ? parseFloat(vals.percentage) : undefined;
      const nom = vals.nominal !== undefined && vals.nominal !== '' ? parseFloat(vals.nominal) : undefined;
      const km = vals.ratePerKm !== undefined && vals.ratePerKm !== '' ? parseFloat(vals.ratePerKm) : undefined;
      if (pct !== undefined || nom !== undefined || km !== undefined) {
        cleanedOverrides[zId] = { percentage: pct, nominal: nom, ratePerKm: km };
      }
    });

    setMaterials((prev) =>
      prev.map((m) =>
        m.id === editingProduct.id
          ? {
              ...m,
              distancePricingMethod: pMethod,
              distanceCustomPercentage: pCustomPct !== '' ? parseFloat(pCustomPct) : undefined,
              distanceNominalPerUnit: pNominal !== '' ? parseFloat(pNominal) : undefined,
              distanceRatePerKm: pRateKm !== '' ? parseFloat(pRateKm) : undefined,
              distanceShippingFeeOverride: pShippingOverride !== '' ? parseFloat(pShippingOverride) : undefined,
              distanceZoneOverrides: Object.keys(cleanedOverrides).length > 0 ? cleanedOverrides : undefined,
            }
          : m
      )
    );
    setEditingProduct(null);
  };

  // --- CUSTOMER / PROJECT SPECIAL PRICE HANDLERS ---
  const handleAddSpecialPrice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!spCustomerId || !spMaterialId || !spPrice) return;
    const priceVal = Math.max(0, parseFloat(spPrice) || 0);

    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== spCustomerId) return c;
        const newRule = {
          id: `sp_${Date.now()}`,
          materialId: spMaterialId,
          price: priceVal,
          type: spType,
          locationId: spLocationId || undefined,
          notes: spNotes.trim() || undefined,
          isActive: true,
        };
        return {
          ...c,
          specialPrices: [...(c.specialPrices || []), newRule],
        };
      })
    );
    setSpPrice('');
    setSpNotes('');
  };

  const toggleSpecialPriceActive = (customerId: string, spId: string) => {
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== customerId) return c;
        return {
          ...c,
          specialPrices: (c.specialPrices || []).map((sp) =>
            sp.id === spId ? { ...sp, isActive: !sp.isActive } : sp
          ),
        };
      })
    );
  };

  const deleteSpecialPrice = (customerId: string, spId: string) => {
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== customerId) return c;
        return {
          ...c,
          specialPrices: (c.specialPrices || []).filter((sp) => sp.id !== spId),
        };
      })
    );
  };

  // Filtered materials for Product Pricing Tab
  const filteredMaterials = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    return materials.filter((m) => {
      const matchSearch =
        !q || m.name.toLowerCase().includes(q) || m.code.toLowerCase().includes(q);
      const matchCat = prodCatFilter === 'Semua' || m.category === prodCatFilter;
      return matchSearch && matchCat;
    });
  }, [materials, prodSearch, prodCatFilter]);

  const categories = useMemo(
    () => Array.from(new Set(materials.map((m) => m.category))),
    [materials]
  );

  // Simulator Output
  const simZoneObj = zones.find((z) => z.id === simZoneId) || null;
  const simResult = useMemo(
    () =>
      simulateDistancePricing({
        itemName: simItemName,
        normalPrice: parseFloat(simNormalPrice) || 0,
        costPrice: parseFloat(simCostPrice) || 0,
        zone: simZoneObj,
        distanceKm: parseFloat(simDistanceKm) || 0,
        quantity: parseFloat(simQuantity) || 1,
        method: simMethod,
        percentageValue: parseFloat(simPct) || 0,
        nominalValue: parseFloat(simNominal) || 0,
        ratePerKmValue: parseFloat(simRateKm) || 0,
        shippingFee: parseFloat(simShippingFee) || 0,
        unloadingFee: parseFloat(simUnloadingFee) || 0,
      }),
    [
      simItemName,
      simNormalPrice,
      simCostPrice,
      simZoneObj,
      simDistanceKm,
      simQuantity,
      simMethod,
      simPct,
      simNominal,
      simRateKm,
      simShippingFee,
      simUnloadingFee,
    ]
  );

  const selectedSpCustomer = customers.find((c) => c.id === spCustomerId);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2.5 bg-orange-100 text-orange-600 rounded-xl">
              <Route className="w-5 h-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-sans font-black text-xl md:text-2xl text-slate-900 tracking-tight">
                  Pengaturan Harga & Jarak Pengiriman
                </h2>
                <span className="px-2 py-0.5 bg-slate-900 text-amber-400 text-[10px] font-black rounded-full uppercase tracking-wider">
                  Owner Only
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Atur zona radius km, wilayah, metode harga per produk, kontrak proyek, pengaman margin HPP, & simulator harga otomatis.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            setPricingConfig((prev) => ({
              ...prev,
              enableDistancePricing: !prev.enableDistancePricing,
            }))
          }
          className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 border transition-all shadow-xs shrink-0 ${
            pricingConfig.enableDistancePricing
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700'
              : 'bg-slate-200 hover:bg-slate-300 text-slate-700 border-slate-300'
          }`}
        >
          <Power className="w-4 h-4" />
          <span>
            {pricingConfig.enableDistancePricing
              ? 'Sistem Harga Jarak: AKTIF'
              : 'Sistem Harga Jarak: NONAKTIF'}
          </span>
        </button>
      </div>

      {/* Sub-Navigation Pills */}
      <div className="flex flex-wrap gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs">
        {[
          { id: 'zona', label: 'Zona Jarak & Wilayah', icon: MapPin },
          { id: 'produk', label: 'Harga per Produk (A–F)', icon: Package },
          { id: 'pelanggan', label: 'Harga Khusus & Proyek', icon: Users },
          { id: 'umum', label: 'Saklar, Prioritas & Margin', icon: Settings },
          { id: 'simulator', label: 'Simulator Harga', icon: Calculator },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id as any)}
              className={`flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                active
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-orange-400' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: ZONA JARAK & WILAYAH */}
      {/* ===================================================================== */}
      {subTab === 'zona' && (
        <div className="space-y-6">
          {/* Delivery Zones Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-orange-500" /> Daftar Zona Jarak Pengiriman
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Owner bebas menambah, mengedit batas km, persentase kenaikan, ongkir tetap, biaya bongkar, atau menonaktifkan zona.
                </p>
              </div>
              <button
                id="btn-add-zone"
                type="button"
                onClick={openAddZone}
                className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-black rounded-xl text-xs flex items-center gap-1.5 shadow-sm shrink-0"
              >
                <Plus className="w-4 h-4" /> Tambah Zona Baru
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900 text-white font-bold text-[11px]">
                  <tr>
                    <th className="p-3.5">Nama Zona & Wilayah</th>
                    <th className="p-3.5">Radius Jarak</th>
                    <th className="p-3.5 text-right">+% Harga</th>
                    <th className="p-3.5 text-right">+Nominal/Brg</th>
                    <th className="p-3.5 text-right">Ongkir Tetap</th>
                    <th className="p-3.5 text-right">Tarif/Km</th>
                    <th className="p-3.5 text-right">Bongkar</th>
                    <th className="p-3.5 text-right">Min Order</th>
                    <th className="p-3.5 text-center">Status</th>
                    <th className="p-3.5 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {zones.map((z) => (
                    <tr key={z.id} className={`hover:bg-slate-50 ${!z.isActive ? 'opacity-50 bg-slate-50' : ''}`}>
                      <td className="p-3.5">
                        <div className="font-bold text-slate-900 flex items-center gap-1.5">
                          <span>{z.name}</span>
                          {z.isNegotiation && (
                            <span className="px-1.5 py-0.5 bg-amber-100 text-amber-800 text-[9px] font-black rounded">
                              Negosiasi
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5">
                          {z.areas.length > 0 ? z.areas.join(', ') : 'Semua wilayah dalam radius'}
                        </div>
                        {z.notes && <div className="text-[10px] text-slate-400 italic mt-0.5">{z.notes}</div>}
                      </td>
                      <td className="p-3.5 font-mono font-bold text-slate-700 whitespace-nowrap">
                        {z.maxKm === null ? `> ${z.minKm} km` : `${z.minKm === 0 ? '0' : `>${z.minKm}`}–${z.maxKm} km`}
                      </td>
                      <td className="p-3.5 text-right font-mono font-black text-orange-600">
                        +{z.percentageIncrease}%
                      </td>
                      <td className="p-3.5 text-right font-mono text-slate-700">
                        {toRupiah(z.extraPerItemNominal)}
                      </td>
                      <td className="p-3.5 text-right font-mono font-bold text-blue-700">
                        {toRupiah(z.fixedShippingFee)}
                      </td>
                      <td className="p-3.5 text-right font-mono text-slate-600">
                        {toRupiah(z.ratePerKm)}/km
                      </td>
                      <td className="p-3.5 text-right font-mono text-slate-700">
                        {toRupiah(z.unloadingFee)}
                      </td>
                      <td className="p-3.5 text-right font-mono text-slate-500">
                        {z.minOrder > 0 ? toRupiah(z.minOrder) : '-'}
                      </td>
                      <td className="p-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => toggleZoneActive(z.id)}
                          className={`px-2 py-1 rounded-full text-[10px] font-black border ${
                            z.isActive
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-100 text-slate-500 border-slate-200'
                          }`}
                        >
                          {z.isActive ? 'Aktif' : 'Nonaktif'}
                        </button>
                      </td>
                      <td className="p-3.5 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditZone(z)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                            title="Edit zona"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteZone(z.id, z.name)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                            title="Hapus zona"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Area / Kecamatan Rules Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                  <Truck className="w-4 h-4 text-blue-600" /> Pengaturan Harga Berdasarkan Wilayah / Kondisi Jalan
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Atur jarak default & tambahan biaya untuk kecamatan tertentu (misal jalan menanjak, gang sempit, atau area perbukitan).
                </p>
              </div>
              <button
                type="button"
                onClick={openAddArea}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shrink-0"
              >
                <Plus className="w-4 h-4 text-amber-400" /> Tambah Wilayah
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 text-[11px]">
                  <tr>
                    <th className="p-3.5">Wilayah / Kecamatan</th>
                    <th className="p-3.5 text-center">Jarak Default</th>
                    <th className="p-3.5">Zona Default</th>
                    <th className="p-3.5 text-right">Tambahan +%</th>
                    <th className="p-3.5 text-right">+Ongkir Wilayah</th>
                    <th className="p-3.5 text-right">+Bongkar Wilayah</th>
                    <th className="p-3.5">Catatan Kondisi Jalan</th>
                    <th className="p-3.5 text-center">Status</th>
                    <th className="p-3.5 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {areaRules.map((ar) => {
                    const matchedZone =
                      zones.find((z) => z.id === ar.zoneId) ||
                      findZoneByDistance(ar.defaultDistanceKm, zones).zone;
                    return (
                      <tr key={ar.id} className={`hover:bg-slate-50 ${!ar.isActive ? 'opacity-50' : ''}`}>
                        <td className="p-3.5 font-bold text-slate-900">{ar.areaName}</td>
                        <td className="p-3.5 text-center font-mono font-bold">{ar.defaultDistanceKm} km</td>
                        <td className="p-3.5 text-slate-700">{matchedZone?.name || '-'}</td>
                        <td className="p-3.5 text-right font-mono text-orange-600 font-bold">+{ar.extraPercentage}%</td>
                        <td className="p-3.5 text-right font-mono">{toRupiah(ar.extraShippingFee)}</td>
                        <td className="p-3.5 text-right font-mono">{toRupiah(ar.extraUnloadingFee)}</td>
                        <td className="p-3.5 text-slate-500">{ar.roadConditionNote || '-'}</td>
                        <td className="p-3.5 text-center">
                          <button
                            type="button"
                            onClick={() => toggleAreaActive(ar.id)}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              ar.isActive
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-slate-100 text-slate-500 border-slate-200'
                            }`}
                          >
                            {ar.isActive ? 'Aktif' : 'Nonaktif'}
                          </button>
                        </td>
                        <td className="p-3.5 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditArea(ar)}
                              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteArea(ar.id, ar.areaName)}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: PENGATURAN HARGA PER PRODUK (A - F) */}
      {/* ===================================================================== */}
      {subTab === 'produk' && (
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Pengaturan Metode Harga Jarak per Barang</h3>
                <p className="text-xs text-slate-500">
                  Setiap barang bisa memakai metode berbeda (A: Persentase, B: Nominal Rp/unit, C: Tarif/km, D: Ongkir Terpisah, E: Kombinasi, F: Harga Tetap). Harga Pokok/HPP tidak pernah berubah.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  placeholder="Cari nama/kode barang..."
                  value={prodSearch}
                  onChange={(e) => setProdSearch(e.target.value)}
                  className="px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
                <select
                  value={prodCatFilter}
                  onChange={(e) => setProdCatFilter(e.target.value)}
                  className="px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold bg-white"
                >
                  <option value="Semua">Semua Kategori</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900 text-white font-bold text-[11px]">
                  <tr>
                    <th className="p-3">Material</th>
                    <th className="p-3 text-right">Modal (HPP)</th>
                    <th className="p-3 text-right">Harga Normal</th>
                    <th className="p-3">Metode Harga Jarak</th>
                    <th className="p-3">Parameter & Override Zona</th>
                    <th className="p-3 text-right">Simulasi Zona 3</th>
                    <th className="p-3 text-center">Atur</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMaterials.map((m) => {
                    const method: DistancePricingMethod = m.distancePricingMethod || 'percentage';
                    const meta = METHOD_LABELS[method];
                    const z3 = zones[2] || zones[zones.length - 1];
                    let z3Price = m.sellingPrice;
                    if (z3) {
                      const ov = m.distanceZoneOverrides?.[z3.id];
                      if (method === 'percentage' || method === 'combined') {
                        const pct = ov?.percentage ?? m.distanceCustomPercentage ?? z3.percentageIncrease;
                        const nom = ov?.nominal ?? m.distanceNominalPerUnit ?? 0;
                        z3Price = Math.round(m.sellingPrice + (m.sellingPrice * pct) / 100 + (method === 'combined' ? nom : 0));
                      } else if (method === 'nominal') {
                        const nom = ov?.nominal ?? m.distanceNominalPerUnit ?? z3.extraPerItemNominal;
                        z3Price = m.sellingPrice + nom;
                      } else if (method === 'per_km') {
                        const rate = ov?.ratePerKm ?? m.distanceRatePerKm ?? pricingConfig.defaultRatePerKmPerUnit;
                        z3Price = m.sellingPrice + 10 * rate;
                      }
                    }

                    return (
                      <tr key={m.id} className="hover:bg-slate-50">
                        <td className="p-3">
                          <div className="font-bold text-slate-900">{m.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            {m.code} • {m.category} • /{m.unit}
                          </div>
                        </td>
                        <td className="p-3 text-right font-mono text-slate-500">
                          {toRupiah(m.purchasePrice)}
                        </td>
                        <td className="p-3 text-right font-mono font-bold text-slate-900">
                          {toRupiah(m.sellingPrice)}
                        </td>
                        <td className="p-3">
                          <span className="px-2 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-200 font-bold text-[10px] inline-block">
                            {meta.code}. {meta.short}
                          </span>
                        </td>
                        <td className="p-3 text-[11px] text-slate-600">
                          {m.distanceCustomPercentage !== undefined && (
                            <span className="mr-2 font-mono font-bold text-orange-600">
                              Custom: +{m.distanceCustomPercentage}%
                            </span>
                          )}
                          {m.distanceNominalPerUnit !== undefined && (
                            <span className="mr-2 font-mono font-bold text-blue-700">
                              +{toRupiah(m.distanceNominalPerUnit)}/{m.unit}
                            </span>
                          )}
                          {m.distanceRatePerKm !== undefined && (
                            <span className="mr-2 font-mono font-bold text-purple-700">
                              +{toRupiah(m.distanceRatePerKm)}/km
                            </span>
                          )}
                          {m.distanceZoneOverrides && Object.keys(m.distanceZoneOverrides).length > 0 && (
                            <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded font-semibold">
                              {Object.keys(m.distanceZoneOverrides).length} override zona
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-right font-mono font-black text-emerald-700">
                          {toRupiah(z3Price)}
                          {method === 'per_km' && <span className="block text-[9px] font-normal text-slate-400">(cth 10 km)</span>}
                        </td>
                        <td className="p-3 text-center">
                          <button
                            type="button"
                            onClick={() => openEditProductPricing(m)}
                            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-[11px]"
                          >
                            Atur Metode
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: HARGA KHUSUS PELANGGAN & KONTRAK PROYEK */}
      {/* ===================================================================== */}
      {subTab === 'pelanggan' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddSpecialPrice}
            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4"
          >
            <div>
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-orange-500" /> Tambah Harga Kontrak Proyek / Harga Khusus Pelanggan
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Sesuai urutan prioritas, harga kontrak proyek dan harga khusus pelanggan akan diprioritaskan di kasir sebelum aturan zona.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">
                  Pelanggan
                </label>
                <select
                  value={spCustomerId}
                  onChange={(e) => {
                    setSpCustomerId(e.target.value);
                    setSpLocationId('');
                  }}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-bold bg-white"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">
                  Lokasi / Proyek Spesifik (Opsional)
                </label>
                <select
                  value={spLocationId}
                  onChange={(e) => setSpLocationId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                >
                  <option value="">Semua Alamat Pelanggan Ini</option>
                  {(selectedSpCustomer?.locations || []).map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.label} ({loc.distanceKm} km)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">
                  Jenis Harga Prioritas
                </label>
                <select
                  value={spType}
                  onChange={(e) => setSpType(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-bold bg-white"
                >
                  <option value="contract_project">1. Harga Kontrak Proyek</option>
                  <option value="customer_special">2. Harga Khusus Pelanggan / Lokasi</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">
                  Pilih Barang / Material
                </label>
                <select
                  value={spMaterialId}
                  onChange={(e) => setSpMaterialId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-bold bg-white"
                >
                  {materials.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} (Normal: {toRupiah(m.sellingPrice)} / {m.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">
                  Harga Khusus (Rp per satuan dasar)
                </label>
                <input
                  type="number"
                  required
                  placeholder="Contoh: 55000"
                  value={spPrice}
                  onChange={(e) => setSpPrice(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">
                  Catatan Kontrak
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="No. SPK / Catatan"
                    value={spNotes}
                    onChange={(e) => setSpNotes(e.target.value)}
                    className="flex-1 px-3 py-2 border border-slate-200 rounded-xl"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-black rounded-xl shrink-0"
                  >
                    + Simpan
                  </button>
                </div>
              </div>
            </div>
          </form>

          {/* List all active & inactive special rules */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-xs text-slate-800 uppercase tracking-wider">
              Daftar Harga Kontrak Proyek & Khusus Pelanggan
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900 text-white text-[11px]">
                  <tr>
                    <th className="p-3">Pelanggan & Lokasi</th>
                    <th className="p-3">Tipe Prioritas</th>
                    <th className="p-3">Material</th>
                    <th className="p-3 text-right">Harga Normal</th>
                    <th className="p-3 text-right">Harga Khusus</th>
                    <th className="p-3 text-center">Status</th>
                    <th className="p-3 text-center">Hapus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {customers.flatMap((c) =>
                    (c.specialPrices || []).map((sp) => {
                      const mat = materials.find((m) => m.id === sp.materialId);
                      const loc = c.locations?.find((l) => l.id === sp.locationId);
                      return (
                        <tr key={`${c.id}_${sp.id}`} className={!sp.isActive ? 'opacity-50' : ''}>
                          <td className="p-3">
                            <div className="font-bold text-slate-900">{c.name}</div>
                            <div className="text-[10px] text-slate-500">
                              {loc ? `Lokasi: ${loc.label} (${loc.distanceKm} km)` : 'Semua lokasi pelanggan'}
                            </div>
                          </td>
                          <td className="p-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                                sp.type === 'contract_project'
                                  ? 'bg-purple-100 text-purple-800'
                                  : 'bg-blue-100 text-blue-800'
                              }`}
                            >
                              {sp.type === 'contract_project' ? 'Kontrak Proyek' : 'Khusus Pelanggan'}
                            </span>
                            {sp.notes && <div className="text-[10px] text-slate-400 mt-0.5">{sp.notes}</div>}
                          </td>
                          <td className="p-3 font-bold text-slate-800">{mat?.name || sp.materialId}</td>
                          <td className="p-3 text-right font-mono text-slate-500">
                            {mat ? toRupiah(mat.sellingPrice) : '-'}
                          </td>
                          <td className="p-3 text-right font-mono font-black text-emerald-700">
                            {toRupiah(sp.price)}
                          </td>
                          <td className="p-3 text-center">
                            <button
                              type="button"
                              onClick={() => toggleSpecialPriceActive(c.id, sp.id)}
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                sp.isActive
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-slate-100 text-slate-500 border-slate-200'
                              }`}
                            >
                              {sp.isActive ? 'Aktif' : 'Nonaktif'}
                            </button>
                          </td>
                          <td className="p-3 text-center">
                            <button
                              type="button"
                              onClick={() => deleteSpecialPrice(c.id, sp.id)}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                  {customers.every((c) => !c.specialPrices || c.specialPrices.length === 0) && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400">
                        Belum ada harga kontrak proyek atau harga khusus pelanggan terdaftar.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: SAKLAR FITUR, URUTAN PRIORITAS & PENGAMAN MARGIN */}
      {/* ===================================================================== */}
      {subTab === 'umum' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Master Feature Switches */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-orange-500" /> Komponen Pengaturan Harga yang Aktif
            </h3>
            <p className="text-xs text-slate-500">
              Owner dapat mengaktifkan atau menonaktifkan setiap jenis aturan harga & biaya pengiriman sesuai kebijakan toko.
            </p>

            <div className="space-y-2.5 text-xs">
              {[
                { key: 'enableNormalStorePrice', label: 'Harga Normal Toko (Standar Dasar)' },
                { key: 'enableZonePricing', label: 'Harga Berdasarkan Zona Jarak (Radius Km)' },
                { key: 'enablePerKmPricing', label: 'Harga Berdasarkan Kilometer (Tarif per Km)' },
                { key: 'enableAreaPricing', label: 'Harga Berdasarkan Wilayah / Kondisi Jalan' },
                { key: 'enableShippingFee', label: 'Biaya Pengiriman (Ongkos Kirim Armada)' },
                { key: 'enableUnloadingFee', label: 'Biaya Bongkar Muat' },
                { key: 'enableCustomerSpecialPrice', label: 'Harga Khusus Pelanggan / Lokasi' },
                { key: 'enableProjectContractPrice', label: 'Harga Khusus Kontrak Proyek' },
                { key: 'enableManualPrice', label: 'Harga Manual di Layar Kasir' },
              ].map((item) => {
                const enabled = Boolean((pricingConfig as any)[item.key]);
                return (
                  <label
                    key={item.key}
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-colors ${
                      enabled ? 'bg-emerald-50/50 border-emerald-200' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <span className="font-bold text-slate-800">{item.label}</span>
                    <input
                      type="checkbox"
                      checked={enabled}
                      onChange={() =>
                        setPricingConfig((prev) => ({
                          ...prev,
                          [item.key]: !enabled,
                        }))
                      }
                      className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                    />
                  </label>
                );
              })}
            </div>
          </div>

          {/* Priority Order & Margin Safety */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <Route className="w-4 h-4 text-blue-600" /> Urutan Prioritas Penentuan Harga
              </h3>
              <p className="text-xs text-slate-500">
                Jika satu produk memenuhi beberapa aturan sekaligus, sistem akan memilih aturan dengan prioritas paling atas.
              </p>

              <div className="space-y-2">
                {pricingConfig.priorityOrder.map((key: PricingPriorityKey, idx: number) => (
                  <div
                    key={key}
                    className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-slate-900 text-white font-black text-[11px] flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="font-bold text-slate-800">{PRIORITY_LABELS[key] || key}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => movePriority(idx, -1)}
                        className="p-1.5 bg-white border border-slate-200 rounded-lg disabled:opacity-30 hover:bg-slate-100"
                        title="Naikkan prioritas"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === pricingConfig.priorityOrder.length - 1}
                        onClick={() => movePriority(idx, 1)}
                        className="p-1.5 bg-white border border-slate-200 rounded-lg disabled:opacity-30 hover:bg-slate-100"
                        title="Turunkan prioritas"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Margin Safety & Global Km Rates */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" /> Pengaman Margin Keuntungan & Tarif Global Km
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">
                    Batas Margin Minimum (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="90"
                    step="0.5"
                    value={pricingConfig.minMarginPercent}
                    onChange={(e) =>
                      setPricingConfig((prev) => ({
                        ...prev,
                        minMarginPercent: Math.max(0, parseFloat(e.target.value) || 0),
                      }))
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono font-bold"
                  />
                  <span className="text-[10px] text-slate-400 block mt-1">
                    0% = peringatan jika harga di bawah modal HPP.
                  </span>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">
                    Tarif Default / Km / Unit (Rp)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={pricingConfig.defaultRatePerKmPerUnit}
                    onChange={(e) =>
                      setPricingConfig((prev) => ({
                        ...prev,
                        defaultRatePerKmPerUnit: Math.max(0, parseFloat(e.target.value) || 0),
                      }))
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">
                    Tarif Default Ongkir Armada / Km (Rp)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={pricingConfig.defaultShippingRatePerKm}
                    onChange={(e) =>
                      setPricingConfig((prev) => ({
                        ...prev,
                        defaultShippingRatePerKm: Math.max(0, parseFloat(e.target.value) || 0),
                      }))
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono font-bold"
                  />
                </div>

                <div className="flex items-center">
                  <label className="flex items-center gap-2.5 p-3 bg-red-50 border border-red-200 rounded-xl cursor-pointer w-full">
                    <input
                      type="checkbox"
                      checked={pricingConfig.requireOwnerPinBelowMinMargin}
                      onChange={() =>
                        setPricingConfig((prev) => ({
                          ...prev,
                          requireOwnerPinBelowMinMargin: !prev.requireOwnerPinBelowMinMargin,
                        }))
                      }
                      className="w-4 h-4 rounded text-red-600"
                    />
                    <span className="text-[11px] font-bold text-red-900">
                      Wajib PIN Owner jika harga di bawah modal / batas minimum
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 5: SIMULATOR HARGA OWNER */}
      {/* ===================================================================== */}
      {subTab === 'simulator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Simulator Inputs */}
          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-orange-500" /> Simulator Perhitungan Harga & Margin
                </h3>
                <p className="text-[11px] text-slate-500">
                  Khusus simulasi owner sebelum aturan diterapkan. Tidak membuat transaksi dan tidak mengubah stok.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">
                  Ambil Cepat Data dari Katalog Produk (Opsional)
                </label>
                <select
                  value={simMaterialId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setSimMaterialId(id);
                    const found = materials.find((m) => m.id === id);
                    if (found) {
                      setSimItemName(found.name);
                      setSimNormalPrice(String(found.sellingPrice));
                      setSimCostPrice(String(found.purchasePrice));
                      setSimMethod(found.distancePricingMethod || 'percentage');
                      if (found.distanceCustomPercentage !== undefined) {
                        setSimPct(String(found.distanceCustomPercentage));
                      }
                      if (found.distanceNominalPerUnit !== undefined) {
                        setSimNominal(String(found.distanceNominalPerUnit));
                      }
                      if (found.distanceRatePerKm !== undefined) {
                        setSimRateKm(String(found.distanceRatePerKm));
                      }
                    }
                  }}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 font-bold"
                >
                  <option value="">-- Input Manual / Pilih Produk --</option>
                  {materials.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} (Normal: {toRupiah(m.sellingPrice)} | Modal: {toRupiah(m.purchasePrice)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Nama Barang</label>
                <input
                  type="text"
                  value={simItemName}
                  onChange={(e) => setSimItemName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Harga Normal (Rp)</label>
                <input
                  type="number"
                  value={simNormalPrice}
                  onChange={(e) => setSimNormalPrice(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Modal / HPP (Rp)</label>
                <input
                  type="number"
                  value={simCostPrice}
                  onChange={(e) => setSimCostPrice(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Pilih Zona</label>
                <select
                  value={simZoneId}
                  onChange={(e) => {
                    const zId = e.target.value;
                    setSimZoneId(zId);
                    const z = zones.find((item) => item.id === zId);
                    if (z) {
                      setSimPct(String(z.percentageIncrease));
                      setSimNominal(String(z.extraPerItemNominal));
                      setSimShippingFee(String(z.fixedShippingFee));
                      setSimUnloadingFee(String(z.unloadingFee));
                      setSimDistanceKm(String(z.maxKm ? Math.round((z.minKm + z.maxKm) / 2) : z.minKm + 5));
                    }
                  }}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-bold bg-white"
                >
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.name} (+{z.percentageIncrease}%)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Jarak Pengiriman (km)</label>
                <input
                  type="number"
                  step="0.5"
                  value={simDistanceKm}
                  onChange={(e) => setSimDistanceKm(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Jumlah Barang</label>
                <input
                  type="number"
                  min="1"
                  value={simQuantity}
                  onChange={(e) => setSimQuantity(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Metode Kenaikan</label>
                <select
                  value={simMethod}
                  onChange={(e) => setSimMethod(e.target.value as DistancePricingMethod)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-bold bg-white"
                >
                  {(Object.keys(METHOD_LABELS) as DistancePricingMethod[]).map((mKey) => (
                    <option key={mKey} value={mKey}>
                      {METHOD_LABELS[mKey].name}
                    </option>
                  ))}
                </select>
              </div>

              {(simMethod === 'percentage' || simMethod === 'combined') && (
                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Persentase Kenaikan (%)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={simPct}
                    onChange={(e) => setSimPct(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono font-bold text-orange-600"
                  />
                </div>
              )}

              {(simMethod === 'nominal' || simMethod === 'combined') && (
                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Tambahan Nominal / Unit (Rp)</label>
                  <input
                    type="number"
                    value={simNominal}
                    onChange={(e) => setSimNominal(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono font-bold text-blue-700"
                  />
                </div>
              )}

              {simMethod === 'per_km' && (
                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Tarif per Km per Unit (Rp)</label>
                  <input
                    type="number"
                    value={simRateKm}
                    onChange={(e) => setSimRateKm(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono font-bold text-purple-700"
                  />
                </div>
              )}

              <div>
                <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Ongkos Kirim (Rp)</label>
                <input
                  type="number"
                  value={simShippingFee}
                  onChange={(e) => setSimShippingFee(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Biaya Bongkar (Rp)</label>
                <input
                  type="number"
                  value={simUnloadingFee}
                  onChange={(e) => setSimUnloadingFee(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono font-bold"
                />
              </div>
            </div>
          </div>

          {/* Simulator Output */}
          <div className="lg:col-span-5 bg-slate-900 text-white p-6 rounded-2xl shadow-xl flex flex-col justify-between space-y-5">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <div>
                  <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">Hasil Simulasi Real-Time</span>
                  <h4 className="font-black text-base text-white">{simResult.itemName}</h4>
                </div>
                <span className="px-2.5 py-1 bg-slate-800 rounded-lg text-[10px] font-mono text-slate-300">
                  {simQuantity} unit • {simDistanceKm} km
                </span>
              </div>

              {simResult.isBelowCost && (
                <div className="mb-4 p-3 bg-red-950/70 border border-red-500/50 rounded-xl flex items-start gap-2 text-xs text-red-200">
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <span>Peringatan! Harga akhir per unit di bawah modal HPP.</span>
                </div>
              )}

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Harga Normal / Unit:</span>
                  <span className="font-mono font-bold text-white">{toRupiah(simResult.normalPrice)}</span>
                </div>
                <div className="flex justify-between text-amber-300">
                  <span>Kenaikan Harga / Unit:</span>
                  <span className="font-mono font-bold">
                    {simResult.unitPriceIncrease >= 0 ? '+' : ''}
                    {toRupiah(simResult.unitPriceIncrease)}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-black bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                  <span>Harga Akhir / Unit:</span>
                  <span className="font-mono text-amber-400">{toRupiah(simResult.finalUnitPrice)}</span>
                </div>

                <div className="border-t border-slate-800 my-2 pt-2 space-y-2">
                  <div className="flex justify-between text-slate-300">
                    <span>Total Barang ({simQuantity} unit):</span>
                    <span className="font-mono font-bold">{toRupiah(simResult.totalItemsAdjusted)}</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Total Ongkir + Biaya Bongkar:</span>
                    <span className="font-mono font-bold text-blue-300">
                      +{toRupiah(simResult.totalShippingAndUnloading)}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-black text-emerald-400 pt-1 border-t border-slate-800">
                    <span>Total Pembayaran Konsumen:</span>
                    <span className="font-mono">{toRupiah(simResult.totalPayment)}</span>
                  </div>
                </div>

                <div className="border-t border-slate-800 pt-3 space-y-1.5">
                  <div className="flex justify-between text-slate-400">
                    <span>Total Modal Barang (HPP):</span>
                    <span className="font-mono">{toRupiah(simResult.totalCost)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-300 font-bold">
                    <span>Estimasi Laba Bersih Barang:</span>
                    <span className="font-mono">{toRupiah(simResult.estimatedProfit)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-300 font-bold">
                    <span>Margin Keuntungan:</span>
                    <span className="font-mono">{simResult.marginPercent.toFixed(1)}%</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700/60 text-[11px] text-slate-300 flex items-start gap-2">
              <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>Simulator hanya menghitung perkiraan tanpa menyimpan transaksi maupun mengurangi stok fisik gudang.</span>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL: TAMBAH / EDIT ZONA JARAK */}
      {/* ===================================================================== */}
      {isZoneModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden my-auto border border-slate-200">
            <div className="bg-slate-900 text-white p-5 flex justify-between items-center">
              <h3 className="font-bold text-sm">{editingZone ? 'Edit Zona Pengiriman' : 'Tambah Zona Pengiriman Baru'}</h3>
              <button type="button" onClick={() => setIsZoneModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveZone} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Nama Zona *</label>
                  <input
                    type="text"
                    required
                    value={zName}
                    onChange={(e) => setZName(e.target.value)}
                    placeholder="Contoh: Zona 3 (>7–12 km)"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-bold"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Jarak Minimum (km)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    required
                    value={zMinKm}
                    onChange={(e) => setZMinKm(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono font-bold"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[10px] font-bold text-slate-600 uppercase">Jarak Maksimum (km)</label>
                    <label className="flex items-center gap-1 text-[10px] font-bold text-amber-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={zUnlimitedMax}
                        onChange={(e) => setZUnlimitedMax(e.target.checked)}
                      />
                      Tak Terbatas (&gt; Min Km)
                    </label>
                  </div>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    disabled={zUnlimitedMax}
                    value={zUnlimitedMax ? '' : zMaxKm}
                    placeholder={zUnlimitedMax ? 'Tak Terbatas' : '12'}
                    onChange={(e) => setZMaxKm(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono font-bold disabled:bg-slate-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">
                    Wilayah Cakupan (pisahkan dengan koma)
                  </label>
                  <input
                    type="text"
                    value={zAreas}
                    onChange={(e) => setZAreas(e.target.value)}
                    placeholder="Pakem, Kalasan, Mlati, Depok"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Persentase Kenaikan Harga (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={zPercentage}
                    onChange={(e) => setZPercentage(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono font-bold text-orange-600"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Biaya Tambahan per Barang (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    value={zExtraPerItem}
                    onChange={(e) => setZExtraPerItem(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Biaya Kirim Tetap / Ongkir (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    value={zFixedShipping}
                    onChange={(e) => setZFixedShipping(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono font-bold text-blue-700"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Tarif per Kilometer (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    value={zRatePerKm}
                    onChange={(e) => setZRatePerKm(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Biaya Bongkar (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    value={zUnloadingFee}
                    onChange={(e) => setZUnloadingFee(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Minimum Order (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    value={zMinOrder}
                    onChange={(e) => setZMinOrder(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono font-bold"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Catatan Zona</label>
                  <input
                    type="text"
                    value={zNotes}
                    onChange={(e) => setZNotes(e.target.value)}
                    placeholder="Keterangan rute atau ketentuan armada"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>

                <label className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-xl cursor-pointer">
                  <input
                    type="checkbox"
                    checked={zIsNegotiation}
                    onChange={(e) => setZIsNegotiation(e.target.checked)}
                  />
                  <span className="font-bold text-amber-900">Mode Harga Negosiasi (Tampilkan peringatan di kasir)</span>
                </label>

                <label className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-xl cursor-pointer">
                  <input
                    type="checkbox"
                    checked={zIsActive}
                    onChange={(e) => setZIsActive(e.target.checked)}
                  />
                  <span className="font-bold text-emerald-900">Status Zona Aktif</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsZoneModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white font-black rounded-xl"
                >
                  Simpan Zona
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL: TAMBAH / EDIT ATURAN WILAYAH */}
      {/* ===================================================================== */}
      {isAreaModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
            <div className="bg-slate-900 text-white p-5 flex justify-between items-center">
              <h3 className="font-bold text-sm">{editingArea ? 'Edit Aturan Wilayah' : 'Tambah Aturan Wilayah Baru'}</h3>
              <button type="button" onClick={() => setIsAreaModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveArea} className="p-6 space-y-3 text-xs">
              <div>
                <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Nama Wilayah / Kecamatan *</label>
                <input
                  type="text"
                  required
                  value={aName}
                  onChange={(e) => setAName(e.target.value)}
                  placeholder="Contoh: Cangkringan"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-bold"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Jarak Default (km)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={aDistKm}
                    onChange={(e) => setADistKm(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Zona Terkait</label>
                  <select
                    value={aZoneId}
                    onChange={(e) => setAZoneId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="">Otomatis dari Jarak</option>
                    {zones.map((z) => (
                      <option key={z.id} value={z.id}>{z.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">+% Wilayah</label>
                  <input
                    type="number"
                    step="0.5"
                    value={aExtraPct}
                    onChange={(e) => setAExtraPct(e.target.value)}
                    className="w-full px-2.5 py-2 border border-slate-200 rounded-xl font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">+Ongkir (Rp)</label>
                  <input
                    type="number"
                    value={aExtraShipping}
                    onChange={(e) => setAExtraShipping(e.target.value)}
                    className="w-full px-2.5 py-2 border border-slate-200 rounded-xl font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">+Bongkar (Rp)</label>
                  <input
                    type="number"
                    value={aExtraUnloading}
                    onChange={(e) => setAExtraUnloading(e.target.value)}
                    className="w-full px-2.5 py-2 border border-slate-200 rounded-xl font-mono font-bold"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Catatan Kondisi Jalan</label>
                <input
                  type="text"
                  value={aRoadNote}
                  onChange={(e) => setARoadNote(e.target.value)}
                  placeholder="Contoh: Jalan menanjak / akses sempit"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <label className="flex items-center gap-2 pt-1 cursor-pointer">
                <input type="checkbox" checked={aIsActive} onChange={(e) => setAIsActive(e.target.checked)} />
                <span className="font-bold text-slate-700">Aturan Wilayah Aktif</span>
              </label>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button type="button" onClick={() => setIsAreaModalOpen(false)} className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-600">
                  Batal
                </button>
                <button type="submit" className="px-5 py-2 bg-orange-500 text-white font-black rounded-xl">
                  Simpan Wilayah
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL: PENGATURAN METODE HARGA JARAK PER PRODUK */}
      {/* ===================================================================== */}
      {editingProduct && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden my-auto border border-slate-200">
            <div className="bg-slate-900 text-white p-5 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-sm">Metode Harga Jarak: {editingProduct.name}</h3>
                <span className="text-[10px] text-slate-400">
                  Modal HPP: {toRupiah(editingProduct.purchasePrice)} • Harga Normal: {toRupiah(editingProduct.sellingPrice)} / {editingProduct.unit}
                </span>
              </div>
              <button type="button" onClick={() => setEditingProduct(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProductPricing} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto text-xs">
              <div>
                <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Pilih Metode Harga Jarak Produk</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(Object.keys(METHOD_LABELS) as DistancePricingMethod[]).map((mKey) => {
                    const info = METHOD_LABELS[mKey];
                    const selected = pMethod === mKey;
                    return (
                      <button
                        key={mKey}
                        type="button"
                        onClick={() => setPMethod(mKey)}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          selected
                            ? 'bg-orange-50 border-orange-500 ring-1 ring-orange-500'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="font-bold text-slate-900">{info.name}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5">{info.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Persentase Khusus (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="Ikut zona"
                    value={pCustomPct}
                    onChange={(e) => setPCustomPct(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Nominal / Unit (Rp)</label>
                  <input
                    type="number"
                    placeholder="Ikut zona"
                    value={pNominal}
                    onChange={(e) => setPNominal(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Tarif / Km (Rp)</label>
                  <input
                    type="number"
                    placeholder="1000"
                    value={pRateKm}
                    onChange={(e) => setPRateKm(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Ongkir Khusus (Rp)</label>
                  <input
                    type="number"
                    placeholder="Ikut zona"
                    value={pShippingOverride}
                    onChange={(e) => setPShippingOverride(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white font-mono font-bold"
                  />
                </div>
              </div>

              {/* Per-zone override matrix */}
              <div>
                <div className="text-[10px] font-bold text-slate-600 uppercase mb-2">
                  Override Spesifik per Zona (Opsional — misal Besi Zona 3 naik 3%, Pasir Zona 3 +Rp 25.000)
                </div>
                <div className="space-y-2">
                  {zones.map((z) => {
                    const row = pZoneOverrides[z.id] || {};
                    return (
                      <div key={z.id} className="grid grid-cols-4 gap-2 items-center p-2 bg-slate-50 rounded-xl border border-slate-200/80">
                        <div className="font-bold text-slate-800 text-[11px]">{z.name}</div>
                        <input
                          type="number"
                          step="0.1"
                          placeholder={`% (Zona: ${z.percentageIncrease}%)`}
                          value={row.percentage || ''}
                          onChange={(e) =>
                            setPZoneOverrides((prev) => ({
                              ...prev,
                              [z.id]: { ...prev[z.id], percentage: e.target.value },
                            }))
                          }
                          className="px-2 py-1 border border-slate-200 rounded-lg bg-white text-[11px] font-mono"
                        />
                        <input
                          type="number"
                          placeholder={`+Rp (Zona: ${z.extraPerItemNominal})`}
                          value={row.nominal || ''}
                          onChange={(e) =>
                            setPZoneOverrides((prev) => ({
                              ...prev,
                              [z.id]: { ...prev[z.id], nominal: e.target.value },
                            }))
                          }
                          className="px-2 py-1 border border-slate-200 rounded-lg bg-white text-[11px] font-mono"
                        />
                        <input
                          type="number"
                          placeholder={`Rp/km`}
                          value={row.ratePerKm || ''}
                          onChange={(e) =>
                            setPZoneOverrides((prev) => ({
                              ...prev,
                              [z.id]: { ...prev[z.id], ratePerKm: e.target.value },
                            }))
                          }
                          className="px-2 py-1 border border-slate-200 rounded-lg bg-white text-[11px] font-mono"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button type="button" onClick={() => setEditingProduct(null)} className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-600">
                  Batal
                </button>
                <button type="submit" className="px-5 py-2 bg-orange-500 text-white font-black rounded-xl">
                  Simpan Pengaturan Produk
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
