import React, { useState } from 'react';
import { Layers, Plus, Edit2, Trash2, X, Check, AlertTriangle, Package, FolderPlus, Palette, Tag } from 'lucide-react';
import { ItemCategory, Material } from '../types';
import { toRupiah } from './ReceiptModal';

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: ItemCategory[];
  setCategories: React.Dispatch<React.SetStateAction<ItemCategory[]>>;
  materials: Material[];
  setMaterials: React.Dispatch<React.SetStateAction<Material[]>>;
}

const AVAILABLE_COLORS = [
  { id: 'orange', label: 'Oranye', bg: 'bg-orange-500', text: 'text-orange-700', badge: 'bg-orange-100 text-orange-800 border-orange-200' },
  { id: 'amber', label: 'Kuning Amber', bg: 'bg-amber-500', text: 'text-amber-700', badge: 'bg-amber-100 text-amber-800 border-amber-200' },
  { id: 'blue', label: 'Biru', bg: 'bg-blue-500', text: 'text-blue-700', badge: 'bg-blue-100 text-blue-800 border-blue-200' },
  { id: 'emerald', label: 'Hijau Emerald', bg: 'bg-emerald-500', text: 'text-emerald-700', badge: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  { id: 'purple', label: 'Ungu', bg: 'bg-purple-500', text: 'text-purple-700', badge: 'bg-purple-100 text-purple-800 border-purple-200' },
  { id: 'teal', label: 'Teal / Pirus', bg: 'bg-teal-500', text: 'text-teal-700', badge: 'bg-teal-100 text-teal-800 border-teal-200' },
  { id: 'cyan', label: 'Cyan / Biru Muda', bg: 'bg-cyan-500', text: 'text-cyan-700', badge: 'bg-cyan-100 text-cyan-800 border-cyan-200' },
  { id: 'red', label: 'Merah', bg: 'bg-red-500', text: 'text-red-700', badge: 'bg-red-100 text-red-800 border-red-200' },
  { id: 'slate', label: 'Abu-Abu', bg: 'bg-slate-500', text: 'text-slate-700', badge: 'bg-slate-100 text-slate-800 border-slate-200' }
];

export const getCategoryBadgeStyle = (color?: string) => {
  const found = AVAILABLE_COLORS.find(c => c.id === color);
  return found?.badge || 'bg-slate-100 text-slate-800 border-slate-200';
};

export default function CategoryModal({
  isOpen,
  onClose,
  categories,
  setCategories,
  materials,
  setMaterials
}: CategoryModalProps) {
  const [editingCategory, setEditingCategory] = useState<ItemCategory | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formColor, setFormColor] = useState('orange');
  const [searchFilter, setSearchFilter] = useState('');

  if (!isOpen) return null;

  const handleStartAdd = () => {
    setEditingCategory(null);
    setFormName('');
    setFormDescription('');
    setFormColor('orange');
    setIsAdding(true);
  };

  const handleStartEdit = (cat: ItemCategory) => {
    setEditingCategory(cat);
    setFormName(cat.name);
    setFormDescription(cat.description || '');
    setFormColor(cat.color || 'orange');
    setIsAdding(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = formName.trim();
    if (!cleanName) {
      alert('Nama kategori tidak boleh kosong!');
      return;
    }

    if (editingCategory) {
      const oldName = editingCategory.name;
      // Update existing
      setCategories(prev => prev.map(c => 
        c.id === editingCategory.id 
          ? { ...c, name: cleanName, description: formDescription.trim(), color: formColor }
          : c
      ));

      // Update materials that used the old category name
      if (oldName !== cleanName) {
        setMaterials(prev => prev.map(m => 
          m.category === oldName ? { ...m, category: cleanName } : m
        ));
      }
    } else {
      // Add new
      const exists = categories.some(c => c.name.toLowerCase() === cleanName.toLowerCase());
      if (exists) {
        alert('Kategori dengan nama ini sudah ada!');
        return;
      }

      const newCategory: ItemCategory = {
        id: `cat_${Date.now()}`,
        name: cleanName,
        description: formDescription.trim(),
        color: formColor
      };
      setCategories(prev => [...prev, newCategory]);
    }

    setIsAdding(false);
    setEditingCategory(null);
    setFormName('');
    setFormDescription('');
  };

  const handleDelete = (cat: ItemCategory) => {
    const itemsInCat = materials.filter(m => m.category === cat.name);
    
    if (itemsInCat.length > 0) {
      const confirmDelete = window.confirm(
        `Kategori "${cat.name}" memiliki ${itemsInCat.length} material terdaftar!\n\n` +
        `Jika dihapus, semua material tersebut akan dipindahkan ke kategori "Lain-lain". Lanjutkan?`
      );
      if (!confirmDelete) return;

      // Reassign materials to 'Lain-lain'
      setMaterials(prev => prev.map(m => 
        m.category === cat.name ? { ...m, category: 'Lain-lain' } : m
      ));
    } else {
      if (!window.confirm(`Yakin ingin menghapus kategori "${cat.name}"?`)) return;
    }

    setCategories(prev => prev.filter(c => c.id !== cat.id));
  };

  const filteredCategories = categories.filter(c => 
    c.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
    (c.description && c.description.toLowerCase().includes(searchFilter.toLowerCase()))
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] shadow-2xl border border-slate-200 overflow-hidden flex flex-col font-sans">
        {/* Header */}
        <div className="p-5 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-500/20 text-orange-400 rounded-xl flex items-center justify-center border border-orange-500/30">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-sans font-black text-base text-white">Kelola Kelompok / Jenis Barang</h3>
              <p className="text-[11px] text-slate-400">Klasifikasi & Kategori Material Bangunan TB.ERINA</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {/* Action Toolbar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <input
              type="text"
              placeholder="Cari jenis barang..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500 flex-1"
            />

            {!isAdding && (
              <button
                id="btn-add-category"
                onClick={handleStartAdd}
                className="px-4 py-2 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Kategori Baru</span>
              </button>
            )}
          </div>

          {/* Add / Edit Inline Panel */}
          {isAdding && (
            <form onSubmit={handleSave} className="p-4 bg-orange-50/50 rounded-2xl border border-orange-200/80 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                  <Tag className="w-4 h-4 text-orange-600" />
                  {editingCategory ? `Edit Kategori: ${editingCategory.name}` : 'Buat Jenis Barang / Kategori Baru'}
                </span>
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="text-slate-400 hover:text-slate-600 font-bold text-[11px]"
                >
                  Batal
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase tracking-wider">
                    Nama Kategori / Jenis Material <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Keramik & Granit, Baja Ringan"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase tracking-wider">
                    Pilihan Warna Tag Kategori
                  </label>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {AVAILABLE_COLORS.map(col => (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => setFormColor(col.id)}
                        className={`w-6 h-6 rounded-full ${col.bg} transition-all flex items-center justify-center ${
                          formColor === col.id ? 'ring-2 ring-offset-2 ring-slate-800 scale-110' : 'opacity-70 hover:opacity-100'
                        }`}
                        title={col.label}
                      >
                        {formColor === col.id && <Check className="w-3 h-3 text-white stroke-[3]" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase tracking-wider">
                  Keterangan / Contoh Barang dalam Kategori
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Keramik lantai 40x40, 50x50, Granit tile 60x60, Bon-bon"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-3.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-xl text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-orange-600 hover:bg-orange-500 text-white font-black rounded-xl text-xs flex items-center gap-1.5 shadow-sm"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{editingCategory ? 'Simpan Perubahan' : 'Tambahkan Kategori'}</span>
                </button>
              </div>
            </form>
          )}

          {/* List of Categories */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-wider px-2">
              <span>Daftar Kategori Terdaftar ({categories.length})</span>
              <span>Jumlah Item & Nilai Stok</span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {filteredCategories.map((cat) => {
                const catMaterials = materials.filter(m => m.category === cat.name);
                const itemCount = catMaterials.length;
                const totalStockValue = catMaterials.reduce((sum, m) => sum + (m.stock * m.purchasePrice), 0);
                const lowStockCount = catMaterials.filter(m => m.stock <= m.minStock).length;

                return (
                  <div
                    key={cat.id}
                    className="p-3.5 rounded-2xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50/60 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${getCategoryBadgeStyle(cat.color)}`}>
                          {cat.name}
                        </span>
                        {lowStockCount > 0 && (
                          <span className="text-[10px] bg-red-100 text-red-700 font-bold px-2 py-0.5 rounded-full border border-red-200">
                            {lowStockCount} stok kritis
                          </span>
                        )}
                      </div>
                      {cat.description && (
                        <p className="text-[11px] text-slate-500 max-w-md">{cat.description}</p>
                      )}
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                      <div className="text-right">
                        <span className="font-mono font-bold text-xs text-slate-800 block">
                          {itemCount} Material
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {toRupiah(totalStockValue).replace(',00', '')}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleStartEdit(cat)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit Kategori"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(cat)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Hapus Kategori"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition-colors"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
}
