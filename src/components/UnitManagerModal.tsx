import React, { useState } from 'react';
import { 
  Boxes, X, Plus, Trash2, Check, Sparkles, Calculator, 
  Layers, Package, ChevronRight, HelpCircle, ArrowRight, 
  CheckCircle2, AlertCircle, ShoppingCart, Truck, Tag
} from 'lucide-react';
import { Material, UnitConversion, ItemCategory } from '../types';
import { toRupiah } from './ReceiptModal';

interface UnitManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  materials: Material[];
  setMaterials: React.Dispatch<React.SetStateAction<Material[]>>;
  categories: ItemCategory[];
  onSelectForPos?: (material: Material, unitName: string, factor: number) => void;
}

interface StandardUnitTemplate {
  id: string;
  category: string;
  name: string;
  targetBaseUnit: string;
  factor: number;
  description: string;
  typicalDiscountPct: number;
}

const STANDARD_TEMPLATES: StandardUnitTemplate[] = [
  {
    id: 'tpl_truk_pasir',
    category: 'Pasir & Batu',
    name: 'Truk Dump (6 m³)',
    targetBaseUnit: 'm3',
    factor: 6,
    description: '1 Bak Truk Dump standar = 6 kubik pasir/batu split',
    typicalDiscountPct: 7
  },
  {
    id: 'tpl_pickup_pasir',
    category: 'Pasir & Batu',
    name: 'Pick Up L300 (1.5 m³)',
    targetBaseUnit: 'm3',
    factor: 1.5,
    description: '1 Bak Pick Up L300 munjung = 1.5 kubik',
    typicalDiscountPct: 2
  },
  {
    id: 'tpl_karung_cor',
    category: 'Pasir & Batu',
    name: 'Karung Cor (0.04 m³)',
    targetBaseUnit: 'm3',
    factor: 0.04,
    description: 'Eceran karung praktis @ ~25-30 skop cor',
    typicalDiscountPct: 0
  },
  {
    id: 'tpl_truk_bata',
    category: 'Pasir & Batu',
    name: 'Truk Engkel (5.000 Pcs)',
    targetBaseUnit: 'pcs',
    factor: 5000,
    description: '1 Muatan truk engkel bata merah oven',
    typicalDiscountPct: 4
  },
  {
    id: 'tpl_pickup_bata',
    category: 'Pasir & Batu',
    name: 'Pick Up Bata (1.500 Pcs)',
    targetBaseUnit: 'pcs',
    factor: 1500,
    description: '1 Muatan pick up bata merah',
    typicalDiscountPct: 2
  },
  {
    id: 'tpl_pallet_hebel',
    category: 'Pasir & Batu',
    name: 'Pallet Hebel (1.8 m³)',
    targetBaseUnit: 'pcs',
    factor: 111,
    description: '1 Pallet bata ringan hebel t.10cm = 111 pcs (1.8 m³)',
    typicalDiscountPct: 5
  },
  {
    id: 'tpl_pallet_semen',
    category: 'Semen',
    name: 'Pallet (40 Sak)',
    targetBaseUnit: 'sak',
    factor: 40,
    description: '1 Pallet pabrik = 40 sak semen (2 Ton jika 50kg)',
    typicalDiscountPct: 3
  },
  {
    id: 'tpl_ton_semen',
    category: 'Semen',
    name: 'Ton (20 Sak 50kg)',
    targetBaseUnit: 'sak',
    factor: 20,
    description: '1 Ton = 20 sak @ 50kg atau 25 sak @ 40kg',
    typicalDiscountPct: 2
  },
  {
    id: 'tpl_ikat_besi',
    category: 'Besi & Baja',
    name: 'Ikat (10 Batang)',
    targetBaseUnit: 'batang',
    factor: 10,
    description: '1 Ikat pabrik standar = 10 batang besi beton',
    typicalDiscountPct: 2
  },
  {
    id: 'tpl_bundel_besi',
    category: 'Besi & Baja',
    name: 'Bundel (100 Batang)',
    targetBaseUnit: 'batang',
    factor: 100,
    description: 'Partai proyek kontraktor = 100 batang',
    typicalDiscountPct: 5
  },
  {
    id: 'tpl_dus_paku',
    category: 'Alat & Aksesoris',
    name: 'Dus Peti (25 Kg)',
    targetBaseUnit: 'kg',
    factor: 25,
    description: '1 Dus peti kemasan pabrik paku kayu / beton = 25 kg',
    typicalDiscountPct: 5
  },
  {
    id: 'tpl_ons_eceran',
    category: 'Alat & Aksesoris',
    name: 'Ons Eceran (0.1 Kg)',
    targetBaseUnit: 'kg',
    factor: 0.1,
    description: '1 Ons = 100 gram untuk eceran kecil tukang',
    typicalDiscountPct: 0
  },
  {
    id: 'tpl_kodi_triplek',
    category: 'Kayu & Bambu',
    name: 'Kodi (20 Lembar)',
    targetBaseUnit: 'lembar',
    factor: 20,
    description: '1 Kodi lembaran triplek/multiplex = 20 lembar',
    typicalDiscountPct: 4
  },
  {
    id: 'tpl_ikat_kaso',
    category: 'Kayu & Bambu',
    name: 'Ikat Kaso (10 Batang)',
    targetBaseUnit: 'batang',
    factor: 10,
    description: '1 Ikat kayu kaso/reng = 10 batang 4 meter',
    typicalDiscountPct: 3
  },
  {
    id: 'tpl_dus_cat',
    category: 'Cat & Kimia',
    name: 'Dus (4 Pail)',
    targetBaseUnit: 'pail',
    factor: 4,
    description: '1 Dus kemasan kaleng cat eksterior/interior = 4 pail',
    typicalDiscountPct: 3
  },
  {
    id: 'tpl_meter_pipa',
    category: 'Pipa & Plumbing',
    name: 'Meter Eceran (0.25 Batang)',
    targetBaseUnit: 'batang',
    factor: 0.25,
    description: 'Potongan eceran 1 meter (1 batang utuh = 4 meter)',
    typicalDiscountPct: 0
  }
];

export default function UnitManagerModal({
  isOpen,
  onClose,
  materials,
  setMaterials,
  categories,
  onSelectForPos
}: UnitManagerModalProps) {
  const [activeTab, setActiveTab] = useState<'kamus' | 'material-list' | 'simulasi'>('kamus');
  
  // Attach Template to Material state
  const [selectedTemplate, setSelectedTemplate] = useState<StandardUnitTemplate | null>(null);
  const [targetMaterialId, setTargetMaterialId] = useState<string>('');
  const [attachMessage, setAttachMessage] = useState<string | null>(null);

  // Simulation state
  const [calcMaterialId, setCalcMaterialId] = useState<string>(materials[0]?.id || '');
  const [calcSelectedUnitFactor, setCalcSelectedUnitFactor] = useState<number>(1);
  const [calcSelectedUnitName, setCalcSelectedUnitName] = useState<string>('');
  const [calcQty, setCalcQty] = useState<string>('1');

  if (!isOpen) return null;

  // Selected Material for simulation
  const calcMaterial = materials.find(m => m.id === calcMaterialId) || materials[0];

  // Apply template to material
  const handleApplyTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTemplate || !targetMaterialId) return;

    const targetMat = materials.find(m => m.id === targetMaterialId);
    if (!targetMat) return;

    // Check if material already has this conversion name
    const alreadyExists = targetMat.conversions?.some(
      c => c.unitName.toLowerCase() === selectedTemplate.name.toLowerCase()
    );

    if (alreadyExists) {
      alert(`Material "${targetMat.name}" sudah memiliki satuan "${selectedTemplate.name}"!`);
      return;
    }

    const calculatedPrice = selectedTemplate.typicalDiscountPct > 0
      ? Math.round(targetMat.sellingPrice * selectedTemplate.factor * (1 - selectedTemplate.typicalDiscountPct / 100))
      : targetMat.sellingPrice * selectedTemplate.factor;

    const newConversion: UnitConversion = {
      id: `u_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
      unitName: selectedTemplate.name,
      conversionFactor: selectedTemplate.factor,
      sellingPrice: calculatedPrice,
      description: selectedTemplate.description
    };

    setMaterials(prev => prev.map(m => {
      if (m.id !== targetMaterialId) return m;
      return {
        ...m,
        conversions: [...(m.conversions || []), newConversion]
      };
    }));

    setAttachMessage(`Satuan "${selectedTemplate.name}" berhasil ditambahkan ke "${targetMat.name}"!`);
    setTimeout(() => {
      setAttachMessage(null);
      setSelectedTemplate(null);
      setTargetMaterialId('');
    }, 2500);
  };

  // Remove conversion from material
  const handleRemoveConversion = (materialId: string, convId: string, convName: string) => {
    if (!window.confirm(`Hapus jenis satuan "${convName}" dari material ini?`)) return;

    setMaterials(prev => prev.map(m => {
      if (m.id !== materialId) return m;
      return {
        ...m,
        conversions: m.conversions?.filter(c => c.id !== convId)
      };
    }));
  };

  // Filter materials that have conversions
  const materialsWithConversions = materials.filter(m => m.conversions && m.conversions.length > 0);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 font-sans">
      <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white flex items-center justify-between shrink-0 shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 text-white rounded-2xl flex items-center justify-center backdrop-blur-xs border border-white/30 shadow-inner">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-sans font-black text-base text-white">Kamus & Master Jenis Quantiti (Multi-Satuan)</h3>
                <span className="text-[10px] bg-white/20 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  TB. ERINA
                </span>
              </div>
              <p className="text-[11px] text-white/80">Pengaturan satuan penjualan bertingkat (Truk, Pallet, Ikat, Dus, Karung, dll.)</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 gap-2 shrink-0">
          <button
            onClick={() => setActiveTab('kamus')}
            className={`py-3 px-4 font-bold text-xs border-b-2 flex items-center gap-2 transition-all ${
              activeTab === 'kamus'
                ? 'border-orange-600 text-orange-600 bg-white shadow-2xs'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Kamus Satuan Standar Toko Bangunan</span>
          </button>

          <button
            onClick={() => setActiveTab('material-list')}
            className={`py-3 px-4 font-bold text-xs border-b-2 flex items-center gap-2 transition-all ${
              activeTab === 'material-list'
                ? 'border-orange-600 text-orange-600 bg-white shadow-2xs'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Material Ber-Multi Satuan ({materialsWithConversions.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('simulasi')}
            className={`py-3 px-4 font-bold text-xs border-b-2 flex items-center gap-2 transition-all ${
              activeTab === 'simulasi'
                ? 'border-orange-600 text-orange-600 bg-white shadow-2xs'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Simulasi & Hitung Cepat Satuan</span>
          </button>
        </div>

        {/* Body Container */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {/* TAB 1: KAMUS SATUAN STANDAR */}
          {activeTab === 'kamus' && (
            <div className="space-y-5">
              <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200/80 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <h4 className="font-bold text-amber-950 text-sm flex items-center gap-1.5">
                    <Boxes className="w-4 h-4 text-amber-600" /> Standar Satuan & Kemasan Material Bangunan
                  </h4>
                  <p className="text-[11px] text-amber-800">
                    Pilih template satuan di bawah ini untuk langsung dipasangkan ke material yang Anda jual. Sistem akan otomatis menghitung harga jual partai/grosir dan mengatur pemotongan stok fisik secara akurat saat checkout.
                  </p>
                </div>
              </div>

              {/* Success Notification */}
              {attachMessage && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-xl flex items-center gap-2 font-bold text-xs animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{attachMessage}</span>
                </div>
              )}

              {/* Attach Modal Panel */}
              {selectedTemplate && (
                <form onSubmit={handleApplyTemplate} className="p-4 bg-orange-50/70 border border-orange-300 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-orange-950 text-xs flex items-center gap-1.5">
                      <Tag className="w-4 h-4 text-orange-600" />
                      Pasangkan Satuan: <strong>{selectedTemplate.name}</strong> (Faktor: x{selectedTemplate.factor} {selectedTemplate.targetBaseUnit})
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedTemplate(null)}
                      className="text-slate-400 hover:text-slate-700 font-bold"
                    >
                      Batal
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                    <div className="sm:col-span-8">
                      <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block mb-1">
                        Pilih Material Penerima Satuan Ini:
                      </label>
                      <select
                        required
                        value={targetMaterialId}
                        onChange={(e) => setTargetMaterialId(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      >
                        <option value="">-- Pilih Material dari Inventaris --</option>
                        {materials.map(m => (
                          <option key={m.id} value={m.id}>
                            [{m.category}] {m.name} (Satuan Dasar: {m.unit})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-4">
                      <button
                        type="submit"
                        className="w-full py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black rounded-xl text-xs shadow-md shadow-orange-500/20 flex items-center justify-center gap-1.5"
                      >
                        <Check className="w-4 h-4 stroke-[3]" /> Pasangkan Sekarang
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* Grid of Templates */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {STANDARD_TEMPLATES.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="p-4 bg-white rounded-2xl border border-slate-200 hover:border-amber-400 hover:shadow-md transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                          {tpl.category}
                        </span>
                        <span className="text-[10px] font-mono font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-200">
                          x{tpl.factor} {tpl.targetBaseUnit}
                        </span>
                      </div>

                      <h4 className="font-bold text-slate-900 text-sm group-hover:text-amber-700 transition-colors">
                        {tpl.name}
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-1">{tpl.description}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[10px] text-slate-400">
                        {tpl.typicalDiscountPct > 0 ? `Estimasi Diskon Partai: ~${tpl.typicalDiscountPct}%` : 'Harga Standar Konversi'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTemplate(tpl);
                          setTargetMaterialId('');
                        }}
                        className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold rounded-xl text-[11px] flex items-center gap-1 transition-all"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Pasang ke Barang</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: DAFTAR MATERIAL MULTI-SATUAN AKTIF */}
          {activeTab === 'material-list' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">
                    Material dengan Multi-Satuan Aktif ({materialsWithConversions.length} Item)
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Material di bawah ini dapat dijual di kasir menggunakan berbagai jenis satuan selain satuan dasarnya.
                  </p>
                </div>
              </div>

              {materialsWithConversions.length === 0 ? (
                <div className="p-12 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300 space-y-2">
                  <Boxes className="w-8 h-8 text-slate-400 mx-auto" />
                  <p className="font-bold text-slate-700">Belum Ada Material Ber-Multi Satuan</p>
                  <p className="text-slate-500 text-xs max-w-md mx-auto">
                    Gunakan tab "Kamus Satuan Standar" di atas atau edit data material di inventaris untuk menambahkan jenis satuan seperti Truk Dump, Pallet, atau Ikat.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {materialsWithConversions.map((mat) => (
                    <div
                      key={mat.id}
                      className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                              {mat.code}
                            </span>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-orange-700 bg-orange-100 px-2 py-0.5 rounded-full">
                              {mat.category}
                            </span>
                            <h5 className="font-bold text-slate-900 text-sm">{mat.name}</h5>
                          </div>
                          <span className="text-[11px] text-slate-500 mt-0.5 block">
                            Satuan Dasar Fisik: <strong>{mat.unit}</strong> | Stok Fisik: <strong className="font-mono">{mat.stock} {mat.unit}</strong> | HPP: {toRupiah(mat.purchasePrice)} | Jual Dasar: {toRupiah(mat.sellingPrice)}
                          </span>
                        </div>

                        {onSelectForPos && (
                          <button
                            type="button"
                            onClick={() => {
                              onSelectForPos(mat, mat.conversions![0].unitName, mat.conversions![0].conversionFactor);
                              onClose();
                            }}
                            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold rounded-xl text-xs flex items-center gap-1.5 self-start sm:self-center shrink-0"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" /> Jual di Kasir
                          </button>
                        )}
                      </div>

                      {/* Conversions List */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                        {mat.conversions?.map((conv) => {
                          const autoPrice = mat.sellingPrice * conv.conversionFactor;
                          const effectivePrice = conv.sellingPrice || autoPrice;
                          const discountFromRetail = autoPrice - effectivePrice;
                          const equivStock = (mat.stock / conv.conversionFactor).toFixed(1).replace('.0', '');

                          return (
                            <div
                              key={conv.id}
                              className="p-3 bg-amber-50/60 rounded-xl border border-amber-200/70 flex flex-col justify-between"
                            >
                              <div>
                                <div className="flex items-center justify-between mb-1">
                                  <span className="font-bold text-amber-950 text-xs flex items-center gap-1">
                                    <Boxes className="w-3.5 h-3.5 text-amber-600" />
                                    {conv.unitName}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveConversion(mat.id, conv.id, conv.unitName)}
                                    className="text-slate-400 hover:text-red-600 p-0.5"
                                    title="Hapus satuan ini"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>

                                <div className="text-[11px] text-amber-900 font-mono">
                                  1 {conv.unitName} = <strong>{conv.conversionFactor} {mat.unit}</strong>
                                </div>
                                {conv.description && (
                                  <p className="text-[10px] text-amber-800/80 mt-0.5 italic">{conv.description}</p>
                                )}
                              </div>

                              <div className="mt-2 pt-2 border-t border-amber-200/50 flex items-end justify-between">
                                <div>
                                  <span className="text-[9px] text-slate-500 uppercase block font-bold">Harga Jual:</span>
                                  <span className="font-mono font-black text-slate-900 text-xs">
                                    {toRupiah(effectivePrice)}
                                  </span>
                                  {discountFromRetail > 0 && (
                                    <span className="text-[9px] text-emerald-700 block font-bold">
                                      Hemat {toRupiah(discountFromRetail)}
                                    </span>
                                  )}
                                </div>

                                <div className="text-right">
                                  <span className="text-[9px] text-slate-500 uppercase block font-bold">Setara Sisa:</span>
                                  <span className="font-mono font-bold text-slate-700 text-xs">
                                    ~{equivStock} unit
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: SIMULASI & HITUNG CEPAT SATUAN */}
          {activeTab === 'simulasi' && (
            <div className="space-y-5">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex items-start gap-3">
                <Calculator className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Simulasi Penjualan & Konversi Muatan Fisik</h4>
                  <p className="text-[11px] text-slate-500">
                    Kalkulator interaktif untuk mengecek setara volume fisik, validasi sisa stok gudang, dan estimasi armada sebelum membuat faktur.
                  </p>
                </div>
              </div>

              {/* Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block mb-1">
                    Pilih Material:
                  </label>
                  <select
                    value={calcMaterialId}
                    onChange={(e) => {
                      const id = e.target.value;
                      setCalcMaterialId(id);
                      const m = materials.find(x => x.id === id);
                      if (m && m.conversions && m.conversions.length > 0) {
                        setCalcSelectedUnitFactor(m.conversions[0].conversionFactor);
                        setCalcSelectedUnitName(m.conversions[0].unitName);
                      } else if (m) {
                        setCalcSelectedUnitFactor(1);
                        setCalcSelectedUnitName(m.unit);
                      }
                    }}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-800"
                  >
                    {materials.map(m => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block mb-1">
                    Pilih Satuan Penjualan:
                  </label>
                  <select
                    value={calcSelectedUnitFactor}
                    onChange={(e) => {
                      const factor = parseFloat(e.target.value) || 1;
                      setCalcSelectedUnitFactor(factor);
                      if (factor === 1) {
                        setCalcSelectedUnitName(calcMaterial.unit);
                      } else {
                        const conv = calcMaterial.conversions?.find(c => c.conversionFactor === factor);
                        setCalcSelectedUnitName(conv ? conv.unitName : calcMaterial.unit);
                      }
                    }}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-800"
                  >
                    <option value={1}>Satuan Dasar: {calcMaterial.unit}</option>
                    {calcMaterial.conversions?.map(conv => (
                      <option key={conv.id} value={conv.conversionFactor}>
                        {conv.unitName} (x{conv.conversionFactor} {calcMaterial.unit})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block mb-1">
                    Jumlah Kuantitas Yang Dijual:
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={calcQty}
                    onChange={(e) => setCalcQty(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono font-bold text-slate-800"
                  />
                </div>
              </div>

              {/* Simulation Result Bento Box */}
              {(() => {
                const qtyNum = parseFloat(calcQty) || 0;
                const totalBaseQty = qtyNum * calcSelectedUnitFactor;
                const isStockSufficient = calcMaterial.stock >= totalBaseQty;
                const remainingStock = calcMaterial.stock - totalBaseQty;

                // Price calculation
                let unitPrice = calcMaterial.sellingPrice * calcSelectedUnitFactor;
                if (calcSelectedUnitFactor !== 1) {
                  const conv = calcMaterial.conversions?.find(c => c.conversionFactor === calcSelectedUnitFactor);
                  if (conv?.sellingPrice) {
                    unitPrice = conv.sellingPrice;
                  }
                }
                const totalRevenue = unitPrice * qtyNum;
                const totalCost = (calcMaterial.purchasePrice * calcSelectedUnitFactor) * qtyNum;
                const margin = totalRevenue - totalCost;

                return (
                  <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-5 rounded-2xl border border-slate-700 shadow-xl space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-700/80">
                      <div>
                        <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">
                          Hasil Simulasi Penjualan:
                        </span>
                        <h4 className="font-black text-lg text-white">
                          {qtyNum} {calcSelectedUnitName || calcMaterial.unit} {calcMaterial.name}
                        </h4>
                      </div>

                      <div className={`px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                        isStockSufficient ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'
                      }`}>
                        {isStockSufficient ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" /> Stok Mencukupi di Gudang
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-4 h-4" /> Stok Fisik Kurang!
                          </>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                      <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                        <span className="text-[10px] text-slate-400 block mb-0.5">Total Fisik Dasar:</span>
                        <span className="font-mono font-black text-amber-400 text-base">
                          {totalBaseQty} {calcMaterial.unit}
                        </span>
                        <span className="text-[9px] text-slate-400 block mt-0.5">
                          {qtyNum} x {calcSelectedUnitFactor} {calcMaterial.unit}
                        </span>
                      </div>

                      <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                        <span className="text-[10px] text-slate-400 block mb-0.5">Sisa Stok Fisik:</span>
                        <span className={`font-mono font-black text-base ${isStockSufficient ? 'text-white' : 'text-red-400'}`}>
                          {remainingStock} {calcMaterial.unit}
                        </span>
                        <span className="text-[9px] text-slate-400 block mt-0.5">
                          Dari stok awal {calcMaterial.stock} {calcMaterial.unit}
                        </span>
                      </div>

                      <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                        <span className="text-[10px] text-slate-400 block mb-0.5">Total Tagihan Jual:</span>
                        <span className="font-mono font-black text-emerald-400 text-base">
                          {toRupiah(totalRevenue)}
                        </span>
                        <span className="text-[9px] text-slate-400 block mt-0.5">
                          @ {toRupiah(unitPrice)} per {calcSelectedUnitName || calcMaterial.unit}
                        </span>
                      </div>

                      <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                        <span className="text-[10px] text-slate-400 block mb-0.5">Estimasi Margin Laba:</span>
                        <span className="font-mono font-black text-cyan-400 text-base">
                          {toRupiah(margin)}
                        </span>
                        <span className="text-[9px] text-slate-400 block mt-0.5">
                          Modal: {toRupiah(totalCost)}
                        </span>
                      </div>
                    </div>

                    {/* Quick checkout CTA */}
                    {onSelectForPos && isStockSufficient && (
                      <div className="pt-2 flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectForPos(calcMaterial, calcSelectedUnitName || calcMaterial.unit, calcSelectedUnitFactor);
                            onClose();
                          }}
                          className="px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-orange-500/20 active:scale-95 transition-transform"
                        >
                          <ShoppingCart className="w-4 h-4" /> Masukkan ke Kasir & Buka POS
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <Boxes className="w-4 h-4 text-orange-600" />
            <span>Multi-Satuan TB. ERINA: Otomatis konversi fisik, harga grosir, dan audit stok.</span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-xl text-xs transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
