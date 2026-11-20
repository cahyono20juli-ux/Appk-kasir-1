import React, { useState, useMemo } from 'react';
import { 
  Search, Plus, Edit2, Trash2, ArrowUpRight, AlertTriangle, 
  Package, Check, Save, X, RefreshCw, FileSpreadsheet, 
  Layers, ChevronDown, ChevronRight, Boxes, Calculator, 
  PlusCircle, Tag, Sparkles, LayoutGrid, ListFilter
} from 'lucide-react';
import { Material, ItemCategory, UnitConversion, DistancePricingMethod, Deposit } from '../types';
import { toRupiah } from './ReceiptModal';
import CategoryModal, { getCategoryBadgeStyle } from './CategoryModal';
import UnitManagerModal from './UnitManagerModal';
import { METHOD_LABELS } from '../utils/pricingEngine';

interface InventoryViewProps {
  materials: Material[];
  setMaterials: React.Dispatch<React.SetStateAction<Material[]>>;
  categories: ItemCategory[];
  setCategories: React.Dispatch<React.SetStateAction<ItemCategory[]>>;
  deposits?: Deposit[];
  onNavigateToSheets?: () => void;
  onSelectForPos?: (material: Material, unitName: string, factor: number) => void;
}

export default function InventoryView({ 
  materials, 
  setMaterials, 
  categories = [], 
  setCategories,
  deposits = [],
  onNavigateToSheets,
  onSelectForPos
}: InventoryViewProps) {
  // Navigation & filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [filterLowStock, setFilterLowStock] = useState(false);
  const [viewMode, setViewMode] = useState<'table' | 'grouped'>('table');
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});

  // Category modal state
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  // Unit Manager modal state (Fitur Jenis Quantiti)
  const [isUnitModalOpen, setIsUnitModalOpen] = useState(false);

  // Form states (Add/Edit Material)
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);

  const [formCode, setFormCode] = useState('');
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('Semen');
  const [formStock, setFormStock] = useState('');
  const [formMinStock, setFormMinStock] = useState('10');
  const [formUnit, setFormUnit] = useState('sak');
  const [formPurchasePrice, setFormPurchasePrice] = useState('');
  const [formSellingPrice, setFormSellingPrice] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formLocationRack, setFormLocationRack] = useState('');
  const [formDistanceMethod, setFormDistanceMethod] = useState<DistancePricingMethod>('percentage');
  const [formDistanceCustomPct, setFormDistanceCustomPct] = useState('');
  const [formDistanceNominal, setFormDistanceNominal] = useState('');
  const [formDistanceRateKm, setFormDistanceRateKm] = useState('');
  const [formDistanceShippingOverride, setFormDistanceShippingOverride] = useState('');

  // Multi-unit conversions state inside form
  const [formConversions, setFormConversions] = useState<UnitConversion[]>([]);

  // Quick Restock State
  const [restockingMaterialId, setRestockingMaterialId] = useState<string | null>(null);
  const [restockAmount, setRestockAmount] = useState('');
  const [restockUnitFactor, setRestockUnitFactor] = useState<number>(1);
  const [restockUnitName, setRestockUnitName] = useState<string>('');

  // Auto generate simple item SKU code
  const handleGenerateSKU = () => {
    const prefix = formCategory.toUpperCase().substring(0, 3).replace(/[^A-Z]/g, '') || 'MAT';
    const suffix = Math.floor(100 + Math.random() * 900);
    setFormCode(`${prefix}-${suffix}`);
  };

  // Toggle Category accordion in grouped view
  const toggleCategoryExpand = (catName: string) => {
    setExpandedCategories(prev => ({
      ...prev,
      [catName]: prev[catName] === undefined ? false : !prev[catName]
    }));
  };

  // Filter logic
  const filteredMaterials = useMemo(() => {
    return materials.filter(m => {
      const matchesSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            m.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            (m.description && m.description.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCategory = selectedCategory === 'Semua' || m.category === selectedCategory;
      const matchesLowStock = !filterLowStock || m.stock <= m.minStock;
      return matchesSearch && matchesCategory && matchesLowStock;
    });
  }, [materials, searchQuery, selectedCategory, filterLowStock]);

  // Grouped materials by Category
  const groupedByCategory = useMemo(() => {
    const groups: Record<string, Material[]> = {};
    
    // Initialize groups with existing categories
    categories.forEach(cat => {
      groups[cat.name] = [];
    });
    
    // Distribute materials
    filteredMaterials.forEach(m => {
      const catKey = m.category || 'Lain-lain';
      if (!groups[catKey]) {
        groups[catKey] = [];
      }
      groups[catKey].push(m);
    });

    return groups;
  }, [filteredMaterials, categories]);

  // Map active Beli Titip (pending pickup + installment progress) per materialId
  const depositByMaterial = useMemo(() => {
    const map: Record<
      string,
      {
        pendingBase: number;
        totalDepositedBase: number;
        withdrawnBase: number;
        activeCount: number;
        holders: Array<{ customerName: string; invoiceNumber: string; remainingQty: number; withdrawnQty: number; totalQty: number; unit: string }>;
      }
    > = {};

    deposits.forEach((dep) => {
      if (dep.status !== 'Aktif') return;
      dep.items.forEach((di) => {
        const mat = materials.find((m) => m.id === di.materialId);
        const factor =
          di.conversionFactor ||
          mat?.conversions?.find((c) => c.unitName === di.unit)?.conversionFactor ||
          1;
        const remBase = Math.max(0, di.totalQty - di.withdrawnQty) * factor;
        const totBase = di.totalQty * factor;
        const wBase = di.withdrawnQty * factor;

        if (!map[di.materialId]) {
          map[di.materialId] = {
            pendingBase: 0,
            totalDepositedBase: 0,
            withdrawnBase: 0,
            activeCount: 0,
            holders: [],
          };
        }
        map[di.materialId].pendingBase += remBase;
        map[di.materialId].totalDepositedBase += totBase;
        map[di.materialId].withdrawnBase += wBase;
        if (di.totalQty - di.withdrawnQty > 0) {
          map[di.materialId].activeCount += 1;
          map[di.materialId].holders.push({
            customerName: dep.customerName,
            invoiceNumber: dep.invoiceNumber,
            remainingQty: di.totalQty - di.withdrawnQty,
            withdrawnQty: di.withdrawnQty,
            totalQty: di.totalQty,
            unit: di.unit,
          });
        }
      });
    });

    return map;
  }, [deposits, materials]);

  // General inventory statistics
  const stats = useMemo(() => {
    const totalItems = materials.length;
    const lowStockItems = materials.filter(m => m.stock <= m.minStock).length;
    const outOfStockItems = materials.filter(m => m.stock <= 0).length;
    const totalAssetsValue = materials.reduce((sum, m) => sum + (m.stock * m.purchasePrice), 0);
    const totalSellingValue = materials.reduce((sum, m) => sum + (m.stock * m.sellingPrice), 0);
    const potentialProfit = totalSellingValue - totalAssetsValue;
    const totalTitipanUnits = (Object.values(depositByMaterial) as Array<{ pendingBase: number }>).reduce(
      (s, d) => s + d.pendingBase,
      0
    );

    return {
      totalItems,
      lowStockItems,
      outOfStockItems,
      totalAssetsValue,
      potentialProfit,
      totalTitipanUnits,
    };
  }, [materials, depositByMaterial]);

  // Handle Form open for Add/Edit
  const openAddForm = () => {
    setEditingMaterial(null);
    setFormCode('');
    setFormName('');
    setFormCategory(categories[0]?.name || 'Semen');
    setFormStock('');
    setFormMinStock('15');
    setFormUnit('sak');
    setFormPurchasePrice('');
    setFormSellingPrice('');
    setFormDescription('');
    setFormLocationRack('');
    setFormDistanceMethod('percentage');
    setFormDistanceCustomPct('');
    setFormDistanceNominal('');
    setFormDistanceRateKm('');
    setFormDistanceShippingOverride('');
    setFormConversions([]);
    setIsFormOpen(true);
  };

  const openEditForm = (item: Material) => {
    setEditingMaterial(item);
    setFormCode(item.code);
    setFormName(item.name);
    setFormCategory(item.category);
    setFormStock(item.stock.toString());
    setFormMinStock(item.minStock.toString());
    setFormUnit(item.unit);
    setFormPurchasePrice(item.purchasePrice.toString());
    setFormSellingPrice(item.sellingPrice.toString());
    setFormDescription(item.description || '');
    setFormLocationRack(item.locationRack || '');
    setFormDistanceMethod(item.distancePricingMethod || 'percentage');
    setFormDistanceCustomPct(item.distanceCustomPercentage !== undefined ? String(item.distanceCustomPercentage) : '');
    setFormDistanceNominal(item.distanceNominalPerUnit !== undefined ? String(item.distanceNominalPerUnit) : '');
    setFormDistanceRateKm(item.distanceRatePerKm !== undefined ? String(item.distanceRatePerKm) : '');
    setFormDistanceShippingOverride(item.distanceShippingFeeOverride !== undefined ? String(item.distanceShippingFeeOverride) : '');
    setFormConversions(item.conversions ? [...item.conversions] : []);
    setIsFormOpen(true);
  };

  // Multi-unit conversion helpers inside form
  const handleAddConversion = () => {
    const newConv: UnitConversion = {
      id: `u_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
      unitName: '',
      conversionFactor: 1,
      sellingPrice: undefined,
      description: ''
    };
    setFormConversions(prev => [...prev, newConv]);
  };

  const handleUpdateConversion = (id: string, field: keyof UnitConversion, value: any) => {
    setFormConversions(prev => prev.map(c => {
      if (c.id !== id) return c;
      return { ...c, [field]: value };
    }));
  };

  const handleRemoveConversion = (id: string) => {
    setFormConversions(prev => prev.filter(c => c.id !== id));
  };

  // Quick multi-unit preset injector for building materials
  const applyPresetConversion = (presetType: string) => {
    const basePrice = parseFloat(formSellingPrice) || 0;

    let preset: UnitConversion | null = null;
    if (presetType === 'pallet_semen') {
      preset = {
        id: `u_${Date.now()}`,
        unitName: 'Pallet (40 Sak)',
        conversionFactor: 40,
        sellingPrice: basePrice > 0 ? Math.round(basePrice * 40 * 0.98) : undefined, // 2% wholesale discount
        description: '1 Pallet pabrik = 40 sak semen'
      };
    } else if (presetType === 'truk_pasir') {
      preset = {
        id: `u_${Date.now()}`,
        unitName: 'Truk Dump (6 m³)',
        conversionFactor: 6,
        sellingPrice: basePrice > 0 ? Math.round(basePrice * 6 * 0.95) : undefined,
        description: '1 Bak Truk Dump standar = 6 kubik'
      };
    } else if (presetType === 'pickup_pasir') {
      preset = {
        id: `u_${Date.now()}`,
        unitName: 'Pick Up L300 (1.5 m³)',
        conversionFactor: 1.5,
        sellingPrice: basePrice > 0 ? Math.round(basePrice * 1.5) : undefined,
        description: '1 Bak Pick Up = 1.5 kubik'
      };
    } else if (presetType === 'ikat_besi') {
      preset = {
        id: `u_${Date.now()}`,
        unitName: 'Ikat (10 Batang)',
        conversionFactor: 10,
        sellingPrice: basePrice > 0 ? Math.round(basePrice * 10 * 0.98) : undefined,
        description: '1 Ikat pabrik = 10 batang'
      };
    } else if (presetType === 'truk_bata') {
      preset = {
        id: `u_${Date.now()}`,
        unitName: 'Truk Engkel (5.000 Pcs)',
        conversionFactor: 5000,
        sellingPrice: basePrice > 0 ? Math.round(basePrice * 5000 * 0.96) : undefined,
        description: '1 Muatan truk = 5.000 biji'
      };
    } else if (presetType === 'dus_paku') {
      preset = {
        id: `u_${Date.now()}`,
        unitName: 'Dus Peti (25 Kg)',
        conversionFactor: 25,
        sellingPrice: basePrice > 0 ? Math.round(basePrice * 25 * 0.95) : undefined,
        description: '1 Dus utuh kemasan pabrik = 25 kg'
      };
    }

    if (preset) {
      setFormConversions(prev => [...prev, preset!]);
    }
  };

  // Save / Submit Material
  const handleSaveMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCode.trim() || !formName.trim() || !formStock.trim() || !formPurchasePrice.trim() || !formSellingPrice.trim()) {
      alert('Mohon lengkapi semua field yang wajib diisi!');
      return;
    }

    // Filter valid conversions
    const cleanedConversions = formConversions
      .filter(c => c.unitName.trim().length > 0 && c.conversionFactor > 0)
      .map(c => ({
        ...c,
        unitName: c.unitName.trim(),
        conversionFactor: Number(c.conversionFactor),
        sellingPrice: c.sellingPrice && c.sellingPrice > 0 ? Number(c.sellingPrice) : undefined
      }));

    const materialData: Material = {
      id: editingMaterial ? editingMaterial.id : `mat_${Date.now()}`,
      code: formCode.trim().toUpperCase(),
      name: formName.trim(),
      category: formCategory,
      stock: Math.max(0, parseInt(formStock) || 0),
      minStock: Math.max(0, parseInt(formMinStock) || 0),
      unit: formUnit.trim().toLowerCase(),
      purchasePrice: Math.max(0, parseFloat(formPurchasePrice) || 0),
      sellingPrice: Math.max(0, parseFloat(formSellingPrice) || 0),
      description: formDescription.trim() || undefined,
      locationRack: formLocationRack.trim() || undefined,
      conversions: cleanedConversions.length > 0 ? cleanedConversions : undefined,
      distancePricingMethod: formDistanceMethod,
      distanceCustomPercentage: formDistanceCustomPct !== '' ? parseFloat(formDistanceCustomPct) : undefined,
      distanceNominalPerUnit: formDistanceNominal !== '' ? parseFloat(formDistanceNominal) : undefined,
      distanceRatePerKm: formDistanceRateKm !== '' ? parseFloat(formDistanceRateKm) : undefined,
      distanceShippingFeeOverride: formDistanceShippingOverride !== '' ? parseFloat(formDistanceShippingOverride) : undefined,
      distanceZoneOverrides: editingMaterial?.distanceZoneOverrides
    };

    setMaterials(prev => {
      if (editingMaterial) {
        return prev.map(m => m.id === editingMaterial.id ? materialData : m);
      } else {
        if (prev.some(m => m.code.toUpperCase() === materialData.code)) {
          alert('Kode barang / SKU sudah terdaftar! Harap gunakan kode lain.');
          return prev;
        }
        return [...prev, materialData];
      }
    });

    setIsFormOpen(false);
  };

  // Delete Material
  const handleDeleteMaterial = (id: string, name: string) => {
    const isConfirmed = window.confirm(`Apakah Anda yakin ingin menghapus material "${name}" dari inventaris? Tindakan ini tidak dapat dibatalkan.`);
    if (isConfirmed) {
      setMaterials(prev => prev.filter(m => m.id !== id));
    }
  };

  // Restock logic with multi-unit support
  const handleQuickRestock = (item: Material) => {
    const rawAmount = parseFloat(restockAmount) || 0;
    if (rawAmount <= 0) {
      alert('Mohon masukkan jumlah restock yang valid!');
      return;
    }

    const multiplier = restockUnitFactor > 0 ? restockUnitFactor : 1;
    const baseQuantityToAdd = Math.round(rawAmount * multiplier);

    setMaterials(prev => prev.map(m => 
      m.id === item.id 
        ? { ...m, stock: m.stock + baseQuantityToAdd } 
        : m
    ));

    setRestockingMaterialId(null);
    setRestockAmount('');
    setRestockUnitFactor(1);
    setRestockUnitName('');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-sans">
      {/* Header and Add button */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-orange-100 text-orange-600 rounded-xl">
              <Package className="w-5 h-5" />
            </span>
            <h2 className="font-sans font-black text-2xl text-slate-900 tracking-tight">
              Manajemen Inventaris & Multi-Satuan
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Pengelompokkan jenis barang, stok gudang, batas kritis, serta pengaturan jenis kuantitas bertingkat (Truk, Pallet, Ikat, Dus, dll).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Button to open Category Manager */}
          <button
            id="btn-open-category-modal"
            onClick={() => setIsCategoryModalOpen(true)}
            className="flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold px-3.5 py-2.5 rounded-xl text-xs transition-all shadow-sm border border-slate-800"
          >
            <Layers className="w-4 h-4 text-amber-400" />
            <span>Kelola Jenis / Kategori ({categories.length})</span>
          </button>

          {/* Button to open Unit & Quantity Manager */}
          <button
            id="btn-open-unit-manager"
            onClick={() => setIsUnitModalOpen(true)}
            className="flex items-center justify-center gap-1.5 bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 font-bold px-3.5 py-2.5 rounded-xl text-xs transition-all shadow-2xs"
            title="Buka kamus standar satuan bangunan & simulasi muatan multi-unit"
          >
            <Boxes className="w-4 h-4 text-amber-600" />
            <span>Kamus & Jenis Quantiti</span>
          </button>

          {onNavigateToSheets && (
            <button
              id="btn-inventory-open-sheets"
              onClick={onNavigateToSheets}
              className="flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3.5 py-2.5 rounded-xl text-xs transition-all shadow-sm"
            >
              <FileSpreadsheet className="w-4 h-4" /> Google Sheets
            </button>
          )}

          <button
            id="btn-add-new-material"
            onClick={openAddForm}
            className="flex items-center justify-center gap-1.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black px-4 py-2.5 rounded-xl text-xs transition-all shadow-md shadow-orange-500/20 active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[3]" /> Tambah Material
          </button>
        </div>
      </div>

      {/* Top Bento Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">Total Jenis Material</span>
          <div className="flex items-end justify-between">
            <span className="font-sans font-black text-2xl text-slate-900 leading-none">{stats.totalItems} Item</span>
            <span className="text-[10px] bg-slate-100 text-slate-700 font-bold px-2 py-0.5 rounded-full">{categories.length} Kategori</span>
          </div>
        </div>

        <div className="bg-orange-500 p-5 rounded-2xl border border-orange-600 shadow-md flex flex-col justify-between text-white">
          <span className="text-[10px] font-bold text-white/80 uppercase tracking-wider mb-2 block">Stok Hampir Habis</span>
          <div className="flex items-end justify-between">
            <span className="font-sans font-black text-2xl leading-none">{stats.lowStockItems} Item</span>
            <span className="text-[9px] bg-white/20 px-2 py-0.5 rounded font-extrabold uppercase tracking-wider">Perlu Reorder</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">Total Nilai Aset HPP</span>
          <div className="flex items-end justify-between">
            <span className="font-sans font-black text-lg md:text-xl text-slate-900 font-mono leading-none">{toRupiah(stats.totalAssetsValue).replace(',00', '')}</span>
            <span className="text-[10px] text-slate-400 font-medium">Modal Stok</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">Potensi Margin Untung</span>
          <div className="flex items-end justify-between">
            <span className="font-sans font-black text-lg md:text-xl text-emerald-700 font-mono leading-none">{toRupiah(stats.potentialProfit).replace(',00', '')}</span>
            <span className="text-[10px] text-emerald-600 font-semibold">Margin Sehat</span>
          </div>
        </div>
      </div>

      {/* Category Pills Navigation (Quick Group Filters) */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-black uppercase text-slate-600 tracking-wider flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-orange-500" />
            Pengelompokkan Kategori / Jenis Barang:
          </span>

          <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-xs">
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1 rounded-lg font-bold flex items-center gap-1 transition-all ${
                viewMode === 'table' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <ListFilter className="w-3.5 h-3.5" />
              <span>Tabel Lengkap</span>
            </button>
            <button
              onClick={() => setViewMode('grouped')}
              className={`px-3 py-1 rounded-lg font-bold flex items-center gap-1 transition-all ${
                viewMode === 'grouped' ? 'bg-white text-orange-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Kelompokkan per Jenis</span>
            </button>
          </div>
        </div>

        {/* Scrollable Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          <button
            onClick={() => setSelectedCategory('Semua')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 border
              ${selectedCategory === 'Semua' 
                ? 'bg-slate-900 text-white border-slate-900 shadow-sm' 
                : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200/80'
              }
            `}
          >
            <span>Semua Jenis</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${selectedCategory === 'Semua' ? 'bg-slate-700 text-white' : 'bg-slate-200 text-slate-700'}`}>
              {materials.length}
            </span>
          </button>

          {categories.map((cat) => {
            const count = materials.filter(m => m.category === cat.name).length;
            const isSelected = selectedCategory === cat.name;

            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.name)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 border
                  ${isSelected 
                    ? 'bg-orange-500 text-white border-orange-600 shadow-sm' 
                    : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                  }
                `}
              >
                <span>{cat.name}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${isSelected ? 'bg-orange-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Toolbar / Search Filter & Controls */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-xs flex flex-col md:flex-row items-center gap-4 justify-between">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            id="inv-search-query"
            type="text"
            placeholder="Cari material berdasarkan nama, deskripsi atau kode barang..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500 bg-slate-50/50"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          {/* Low Stock filter toggle button */}
          <button
            id="btn-toggle-low-stock-filter"
            type="button"
            onClick={() => setFilterLowStock(!filterLowStock)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5
              ${filterLowStock
                ? 'bg-red-50 border-red-200 text-red-700'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }
            `}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
            <span>Hanya Stok Kritis</span>
          </button>
        </div>
      </div>

      {/* VIEW MODE 1: Standard Table View */}
      {viewMode === 'table' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900 text-white font-bold border-b border-slate-800 text-[11px]">
                  <th className="p-3.5 w-[12%]">Kode SKU</th>
                  <th className="p-3.5 w-[28%]">Nama Material</th>
                  <th className="p-3.5 w-[14%]">Jenis / Kategori</th>
                  <th className="p-3.5 w-[18%] text-right">Stok Fisik & Multi-Satuan</th>
                  <th className="p-3.5 w-[12%] text-right">Harga Pokok (HPP)</th>
                  <th className="p-3.5 w-[12%] text-right">Harga Jual</th>
                  <th className="p-3.5 w-[10%] text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredMaterials.map((item) => {
                  const isLow = item.stock <= item.minStock;
                  const isOut = item.stock <= 0;
                  const isRestocking = restockingMaterialId === item.id;
                  
                  return (
                    <tr key={item.id} className={`hover:bg-slate-50/70 transition-colors ${isLow ? 'bg-red-50/20' : ''}`}>
                      <td className="p-3.5 font-mono font-bold text-slate-700">
                        {item.code}
                        {item.locationRack && (
                          <span className="block text-[9px] text-slate-400 font-sans">Rak: {item.locationRack}</span>
                        )}
                      </td>
                      <td className="p-3.5">
                        <div>
                          <span className="font-bold text-slate-900 text-sm block">{item.name}</span>
                          {item.description && <span className="text-[10px] text-slate-400 block mt-0.5 line-clamp-1">{item.description}</span>}
                          
                          {/* Distance Pricing Method + Unit conversions pills badge */}
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            <span className="inline-flex items-center gap-1 text-[9px] font-bold bg-blue-50 text-blue-800 border border-blue-200 px-1.5 py-0.5 rounded">
                              Jarak: {METHOD_LABELS[item.distancePricingMethod || 'percentage'].short}
                            </span>
                            {item.conversions && item.conversions.map((conv) => (
                              <span 
                                key={conv.id}
                                className="inline-flex items-center gap-1 text-[9px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-1.5 py-0.5 rounded"
                                title={`1 ${conv.unitName} = ${conv.conversionFactor} ${item.unit}`}
                              >
                                <Boxes className="w-2.5 h-2.5 text-amber-600" />
                                <span>{conv.unitName}</span>
                                {conv.sellingPrice && <span className="text-amber-900">({toRupiah(conv.sellingPrice)})</span>}
                              </span>
                            ))}
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${getCategoryBadgeStyle(categories.find(c => c.name === item.category)?.color)}`}>
                          {item.category}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        {isRestocking ? (
                          <div className="flex flex-col gap-1.5 items-end">
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                placeholder="Qty"
                                value={restockAmount}
                                onChange={(e) => setRestockAmount(e.target.value)}
                                className="w-16 px-2 py-1 border border-orange-500 rounded-lg text-right font-bold text-xs focus:ring-1 focus:ring-orange-500"
                                autoFocus
                              />

                              {/* Unit selector for restock */}
                              {item.conversions && item.conversions.length > 0 && (
                                <select
                                  value={restockUnitFactor}
                                  onChange={(e) => {
                                    const factor = parseFloat(e.target.value) || 1;
                                    setRestockUnitFactor(factor);
                                    const conv = item.conversions?.find(c => c.conversionFactor === factor);
                                    setRestockUnitName(conv ? conv.unitName : item.unit);
                                  }}
                                  className="px-1.5 py-1 border border-slate-300 rounded-lg text-[10px] font-bold bg-white text-slate-800"
                                >
                                  <option value={1}>{item.unit}</option>
                                  {item.conversions.map(c => (
                                    <option key={c.id} value={c.conversionFactor}>{c.unitName}</option>
                                  ))}
                                </select>
                              )}

                              <button
                                onClick={() => handleQuickRestock(item)}
                                className="p-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg shadow-xs"
                                title="Konfirmasi Tambah Stok"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => setRestockingMaterialId(null)}
                                className="p-1 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg"
                                title="Batal"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <span className="text-[9px] text-slate-500 italic">
                              Masuk ke stok: +{(parseFloat(restockAmount) || 0) * restockUnitFactor} {item.unit}
                            </span>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <div className="flex items-center justify-end gap-2">
                              <span className={`font-mono font-bold text-sm ${isOut ? 'text-red-600' : isLow ? 'text-orange-600 font-bold' : 'text-slate-900'}`}>
                                {item.stock} {item.unit}
                              </span>
                              <button
                                onClick={() => {
                                  setRestockingMaterialId(item.id);
                                  setRestockAmount('');
                                  setRestockUnitFactor(1);
                                  setRestockUnitName(item.unit);
                                }}
                                title="Restock cepat"
                                className="p-1 bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 rounded-lg transition-colors"
                              >
                                <RefreshCw className="w-3 h-3" />
                              </button>
                            </div>

                            {/* Beli Titip Stock Allocation Breakdown */}
                            {(() => {
                              const depInfo = depositByMaterial[item.id];
                              if (!depInfo || depInfo.pendingBase <= 0) return null;
                              const freeStock = Math.max(0, item.stock - depInfo.pendingBase);
                              return (
                                <div className="text-[10px] font-mono bg-amber-50 border border-amber-200 rounded-lg px-2 py-1 text-left space-y-0.5">
                                  <div className="flex justify-between gap-2 text-amber-900 font-bold">
                                    <span>Titipan Ditoko:</span>
                                    <span>{depInfo.pendingBase} {item.unit}</span>
                                  </div>
                                  <div className="flex justify-between gap-2 text-emerald-800 font-bold">
                                    <span>Bebas Jual:</span>
                                    <span>{freeStock} {item.unit}</span>
                                  </div>
                                  {depInfo.withdrawnBase > 0 && (
                                    <div className="text-[9px] text-slate-600">
                                      Dicicil ambil: {depInfo.withdrawnBase}/{depInfo.totalDepositedBase} {item.unit}
                                    </div>
                                  )}
                                </div>
                              );
                            })()}

                            {/* Alternative multi-unit breakdown */}
                            {item.conversions && item.conversions.length > 0 && item.stock > 0 && (
                              <div className="text-[10px] text-slate-500 font-mono">
                                Setara: {item.conversions.map((conv, idx) => {
                                  const equiv = (item.stock / conv.conversionFactor).toFixed(1).replace('.0', '');
                                  return (
                                    <span key={conv.id}>
                                      {idx > 0 && ' • '}
                                      <strong>{equiv}</strong> {conv.unitName.split(' ')[0]}
                                    </span>
                                  );
                                })}
                              </div>
                            )}
                            
                            {isLow && (
                              <span className="text-[9px] text-red-600 font-bold block mt-0.5">
                                {isOut ? 'HABIS! Segera order' : `Kritis < ${item.minStock} ${item.unit}`}
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="p-3.5 text-right font-mono text-slate-600">{toRupiah(item.purchasePrice)}</td>
                      <td className="p-3.5 text-right font-mono font-black text-slate-900 text-sm">{toRupiah(item.sellingPrice)}</td>
                      <td className="p-3.5 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => openEditForm(item)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                            title="Edit material & jenis satuan"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteMaterial(item.id, item.name)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                            title="Hapus material"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredMaterials.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-12 text-center text-slate-400">
                      Tidak ada material terdaftar untuk filter saat ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW MODE 2: Grouped by Category View */}
      {viewMode === 'grouped' && (
        <div className="space-y-4">
          {Object.keys(groupedByCategory).map((catName) => {
            const catItems = groupedByCategory[catName];
            const catObj = categories.find(c => c.name === catName);
            const isExpanded = expandedCategories[catName] !== false; // default open
            const totalStockVal = catItems.reduce((sum, m) => sum + (m.stock * m.purchasePrice), 0);
            const lowCount = catItems.filter(m => m.stock <= m.minStock).length;

            if (catItems.length === 0 && selectedCategory !== 'Semua') return null;

            return (
              <div 
                key={catName} 
                className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden transition-all"
              >
                {/* Accordion Category Header */}
                <div 
                  onClick={() => toggleCategoryExpand(catName)}
                  className="p-4 bg-slate-50/70 hover:bg-slate-100/70 cursor-pointer flex items-center justify-between transition-colors border-b border-slate-200/60"
                >
                  <div className="flex items-center gap-3">
                    <button className="text-slate-400 hover:text-slate-700">
                      {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </button>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${getCategoryBadgeStyle(catObj?.color)}`}>
                          {catName}
                        </span>
                        <span className="font-bold text-sm text-slate-800">({catItems.length} Material Terdaftar)</span>
                        {lowCount > 0 && (
                          <span className="text-[10px] bg-red-100 text-red-700 font-bold px-2 py-0.5 rounded-full border border-red-200">
                            {lowCount} perlu restock
                          </span>
                        )}
                      </div>
                      {catObj?.description && (
                        <p className="text-[11px] text-slate-400 mt-0.5">{catObj.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Nilai Stok Kategori:</span>
                    <span className="font-mono font-bold text-xs text-slate-800">{toRupiah(totalStockVal)}</span>
                  </div>
                </div>

                {/* Category Items List */}
                {isExpanded && (
                  <div className="divide-y divide-slate-100">
                    {catItems.length === 0 ? (
                      <div className="p-6 text-center text-slate-400 text-xs">
                        Belum ada material terdaftar di kategori ini.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="bg-white text-slate-400 uppercase text-[10px] font-bold border-b border-slate-100">
                              <th className="p-3">Kode SKU</th>
                              <th className="p-3">Nama Material</th>
                              <th className="p-3 text-right">Stok Fisik & Konversi</th>
                              <th className="p-3 text-right">HPP</th>
                              <th className="p-3 text-right">Harga Jual</th>
                              <th className="p-3 text-center">Aksi</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {catItems.map((item) => (
                              <tr key={item.id} className="hover:bg-slate-50/50">
                                <td className="p-3 font-mono font-bold text-slate-700">{item.code}</td>
                                <td className="p-3">
                                  <div className="font-bold text-slate-900">{item.name}</div>
                                  {item.conversions && item.conversions.length > 0 && (
                                    <div className="flex flex-wrap gap-1 mt-1">
                                      {item.conversions.map(conv => (
                                        <span key={conv.id} className="text-[9px] bg-amber-50 text-amber-800 border border-amber-200 px-1.5 py-0.2 rounded font-medium">
                                          {conv.unitName} (x{conv.conversionFactor})
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </td>
                                <td className="p-3 text-right">
                                  <span className="font-mono font-bold text-slate-900 block">{item.stock} {item.unit}</span>
                                  {depositByMaterial[item.id]?.pendingBase > 0 && (
                                    <span className="text-[9.5px] font-mono font-bold text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded inline-block mt-0.5">
                                      Titip: {depositByMaterial[item.id].pendingBase} · Bebas: {Math.max(0, item.stock - depositByMaterial[item.id].pendingBase)} {item.unit}
                                    </span>
                                  )}
                                  {item.conversions && item.conversions.length > 0 && item.stock > 0 && (
                                    <span className="text-[10px] text-slate-400 font-mono block">
                                      Setara: {(item.stock / item.conversions[0].conversionFactor).toFixed(1)} {item.conversions[0].unitName.split(' ')[0]}
                                    </span>
                                  )}
                                </td>
                                <td className="p-3 text-right font-mono text-slate-500">{toRupiah(item.purchasePrice)}</td>
                                <td className="p-3 text-right font-mono font-black text-slate-900">{toRupiah(item.sellingPrice)}</td>
                                <td className="p-3 text-center">
                                  <div className="flex items-center justify-center gap-1">
                                    <button
                                      onClick={() => openEditForm(item)}
                                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                                      title="Edit"
                                    >
                                      <Edit2 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteMaterial(item.id, item.name)}
                                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                                      title="Hapus"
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
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Slide-over / Modal Form (Add / Edit Material + Multi-Satuan) */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden my-auto border border-slate-200">
            <div className="bg-slate-900 text-white p-5 flex justify-between items-center">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 bg-orange-500/20 text-orange-400 rounded-xl flex items-center justify-center border border-orange-500/30">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-sans font-bold text-sm text-white">
                    {editingMaterial ? 'Edit Data Material & Multi-Satuan' : 'Tambah Material Bangunan Baru'}
                  </h3>
                  <span className="text-[10px] text-slate-400">Atur kelompok barang dan jenis kuantitas penjualan</span>
                </div>
              </div>
              <button
                onClick={() => setIsFormOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveMaterial} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto text-xs">
              {/* Category & Code Section */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Category Dropdown */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block">
                      Kelompok / Jenis Barang <span className="text-red-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setIsCategoryModalOpen(true)}
                      className="text-[10px] text-orange-600 hover:underline font-bold"
                    >
                      + Tambah Jenis
                    </button>
                  </div>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-white text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.name}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                {/* Code / SKU input */}
                <div>
                  <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block mb-1">
                    Kode Barang / SKU <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      required
                      placeholder="SEM-TR-50 atau PAS-01"
                      value={formCode}
                      onChange={(e) => setFormCode(e.target.value)}
                      className="flex-1 px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono font-bold uppercase focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                    <button
                      type="button"
                      onClick={handleGenerateSKU}
                      className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors shrink-0"
                    >
                      Auto SKU
                    </button>
                  </div>
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Nama Material Bangunan <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Semen Tiga Roda 50kg, Pasir Merapi, Besi 10mm SNI"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 font-bold text-slate-900"
                />
              </div>

              {/* Base Unit, Stock, Safety limit */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-200/60">
                <div>
                  <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block mb-1">
                    Satuan Dasar (Base Unit) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="sak, m3, batang, kg, pcs, pail"
                    value={formUnit}
                    onChange={(e) => setFormUnit(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
                  />
                  <span className="text-[9px] text-slate-400 block mt-0.5">Satuan fisik hitungan gudang</span>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block mb-1">
                    Stok Fisik Saat Ini <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="0"
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
                  />
                  <span className="text-[9px] text-slate-400 block mt-0.5">Dihitung dalam {formUnit || 'satuan dasar'}</span>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block mb-1">
                    Batas Minimum (Kritis) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="10"
                    value={formMinStock}
                    onChange={(e) => setFormMinStock(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
                  />
                  <span className="text-[9px] text-slate-400 block mt-0.5">Peringatan reorder supplier</span>
                </div>
              </div>

              {/* Base Pricing */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block mb-1">
                    Harga Beli / HPP per {formUnit || 'Satuan'} (Rp) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="62000"
                    value={formPurchasePrice}
                    onChange={(e) => setFormPurchasePrice(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block mb-1">
                    Harga Jual Satuan Dasar (Rp) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="68000"
                    value={formSellingPrice}
                    onChange={(e) => setFormSellingPrice(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              {/* ======================================================== */}
              {/* FITUR JENIS QUANTITI / MULTI-SATUAN BERKATEGORI */}
              {/* ======================================================== */}
              <div className="p-4 bg-amber-50/60 rounded-2xl border border-amber-200/80 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-xs text-amber-950 flex items-center gap-1.5">
                      <Boxes className="w-4 h-4 text-amber-600" />
                      Fitur Jenis Quantiti & Konversi Satuan Penjualan (Multi-Unit)
                    </h4>
                    <p className="text-[10px] text-amber-800 mt-0.5">
                      Izinkan kasir menjual material dalam satuan berbeda (misal: 1 Truk Pasir = 6 m³, 1 Pallet Semen = 40 sak, 1 Ikat Besi = 10 batang).
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddConversion}
                    className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-[11px] flex items-center gap-1 shrink-0 shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Satuan Lain</span>
                  </button>
                </div>

                {/* Quick Presets Buttons for Building Materials */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-amber-200/60">
                  <span className="text-[10px] font-bold text-amber-900 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-600" /> Template Satuan Cepat:
                  </span>
                  <button
                    type="button"
                    onClick={() => applyPresetConversion('pallet_semen')}
                    className="px-2 py-0.5 bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-[10px] font-semibold"
                  >
                    + Pallet Semen (40 Sak)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPresetConversion('truk_pasir')}
                    className="px-2 py-0.5 bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-[10px] font-semibold"
                  >
                    + Truk Dump Pasir (6 m³)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPresetConversion('pickup_pasir')}
                    className="px-2 py-0.5 bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-[10px] font-semibold"
                  >
                    + Pick Up Pasir (1.5 m³)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPresetConversion('ikat_besi')}
                    className="px-2 py-0.5 bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-[10px] font-semibold"
                  >
                    + Ikat Besi (10 Batang)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPresetConversion('truk_bata')}
                    className="px-2 py-0.5 bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-[10px] font-semibold"
                  >
                    + Truk Bata (5.000 Pcs)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPresetConversion('dus_paku')}
                    className="px-2 py-0.5 bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-[10px] font-semibold"
                  >
                    + Dus Paku (25 Kg)
                  </button>
                </div>

                {/* Conversion Rows */}
                {formConversions.length === 0 ? (
                  <div className="p-3 bg-white/70 rounded-xl border border-dashed border-amber-300 text-center text-amber-700 text-[11px]">
                    Belum ada jenis satuan tambahan. Klik "Tambah Satuan Lain" atau pilih template di atas jika barang ini bisa dijual per Truk, Pallet, Ikat, Dus, atau Karung.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {formConversions.map((conv, idx) => {
                      const calculatedPrice = (parseFloat(formSellingPrice) || 0) * (conv.conversionFactor || 1);

                      return (
                        <div key={conv.id} className="p-3 bg-white rounded-xl border border-amber-200/80 shadow-xs space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[11px] text-amber-950 font-mono">
                              Satuan Tambahan #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveConversion(conv.id)}
                              className="text-red-500 hover:text-red-700 p-1"
                              title="Hapus satuan ini"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <div>
                              <label className="text-[9px] font-bold text-slate-500 uppercase block mb-0.5">
                                Nama Satuan Baru
                              </label>
                              <input
                                type="text"
                                placeholder="Contoh: Truk Dump, Pallet, Ikat"
                                value={conv.unitName}
                                onChange={(e) => handleUpdateConversion(conv.id, 'unitName', e.target.value)}
                                className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-bold text-slate-800"
                              />
                            </div>

                            <div>
                              <label className="text-[9px] font-bold text-slate-500 uppercase block mb-0.5">
                                Isi per Satuan (x {formUnit || 'dasar'})
                              </label>
                              <input
                                type="number"
                                step="any"
                                placeholder="6"
                                value={conv.conversionFactor}
                                onChange={(e) => handleUpdateConversion(conv.id, 'conversionFactor', parseFloat(e.target.value) || 1)}
                                className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-800"
                              />
                            </div>

                            <div>
                              <div className="flex items-center justify-between mb-0.5">
                                <label className="text-[9px] font-bold text-slate-500 uppercase block">
                                  Harga Jual Khusus (Rp)
                                </label>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateConversion(conv.id, 'sellingPrice', calculatedPrice)}
                                  className="text-[9px] text-amber-700 hover:underline font-bold"
                                  title="Hitung otomatis dari harga dasar x faktor"
                                >
                                  Hitung Otomatis
                                </button>
                              </div>
                              <input
                                type="number"
                                placeholder={calculatedPrice > 0 ? String(calculatedPrice) : "Harga khusus grosir"}
                                value={conv.sellingPrice !== undefined ? conv.sellingPrice : ''}
                                onChange={(e) => handleUpdateConversion(conv.id, 'sellingPrice', e.target.value ? parseFloat(e.target.value) : undefined)}
                                className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-mono font-black text-slate-900"
                              />
                            </div>
                          </div>

                          <div className="text-[10px] text-slate-500 flex items-center justify-between pt-1 border-t border-slate-100">
                            <span>
                              1 <strong>{conv.unitName || 'Satuan'}</strong> = {conv.conversionFactor || 1} {formUnit || 'satuan dasar'}.
                            </span>
                            <span className="font-mono font-semibold text-emerald-700">
                              Harga: {conv.sellingPrice ? toRupiah(conv.sellingPrice) : (calculatedPrice > 0 ? `${toRupiah(calculatedPrice)} (Otomatis)` : '-')}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* ======================================================== */}
              {/* PENGATURAN METODE HARGA BERDASARKAN JARAK PER BARANG */}
              {/* ======================================================== */}
              <div className="p-4 bg-blue-50/60 rounded-2xl border border-blue-200/80 space-y-3">
                <div>
                  <h4 className="font-bold text-xs text-blue-950">Pengaturan Metode Harga Jarak Pengiriman</h4>
                  <p className="text-[10px] text-blue-800 mt-0.5">
                    Pilih metode penyesuaian harga saat barang dikirim ke zona jarak pelanggan (HPP tetap tidak berubah).
                  </p>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-700 uppercase block mb-1">
                    Metode Penyesuaian Harga Jarak
                  </label>
                  <select
                    value={formDistanceMethod}
                    onChange={(e) => setFormDistanceMethod(e.target.value as DistancePricingMethod)}
                    className="w-full px-3 py-2 border border-blue-200 rounded-xl text-xs font-bold bg-white text-slate-900"
                  >
                    {(Object.keys(METHOD_LABELS) as DistancePricingMethod[]).map((mKey) => (
                      <option key={mKey} value={mKey}>
                        {METHOD_LABELS[mKey].name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <label className="text-[9px] font-bold text-slate-600 uppercase block mb-0.5">% Khusus Produk</label>
                    <input
                      type="number"
                      step="0.1"
                      placeholder="Ikut zona"
                      value={formDistanceCustomPct}
                      onChange={(e) => setFormDistanceCustomPct(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white text-xs font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-slate-600 uppercase block mb-0.5">+Nominal / {formUnit || 'unit'}</label>
                    <input
                      type="number"
                      placeholder="Ikut zona"
                      value={formDistanceNominal}
                      onChange={(e) => setFormDistanceNominal(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white text-xs font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-slate-600 uppercase block mb-0.5">Tarif / Km (Rp)</label>
                    <input
                      type="number"
                      placeholder="1000"
                      value={formDistanceRateKm}
                      onChange={(e) => setFormDistanceRateKm(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white text-xs font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-slate-600 uppercase block mb-0.5">Ongkir Khusus (Rp)</label>
                    <input
                      type="number"
                      placeholder="Ikut zona"
                      value={formDistanceShippingOverride}
                      onChange={(e) => setFormDistanceShippingOverride(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white text-xs font-mono font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* Description & Rack Location */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block mb-1">
                    Lokasi Rak / Gudang
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Gudang Barat, Rak Besi A-01"
                    value={formLocationRack}
                    onChange={(e) => setFormLocationRack(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block mb-1">
                    Deskripsi / Catatan Material
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Pasir cor tekstur kasar kualitas Merapi"
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold rounded-xl text-xs transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-orange-500/20 active:scale-95"
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>{editingMaterial ? 'Simpan Perubahan' : 'Tambahkan ke Inventaris'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Manager Modal */}
      <CategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        categories={categories}
        setCategories={setCategories}
        materials={materials}
        setMaterials={setMaterials}
      />

      {/* Unit & Multi-Satuan Manager Modal */}
      <UnitManagerModal
        isOpen={isUnitModalOpen}
        onClose={() => setIsUnitModalOpen(false)}
        materials={materials}
        setMaterials={setMaterials}
        categories={categories}
        onSelectForPos={onSelectForPos}
      />
    </div>
  );
}
