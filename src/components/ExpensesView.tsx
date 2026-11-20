import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Calendar, Tag, CreditCard, Search, X, Check, ArrowDownCircle } from 'lucide-react';
import { Expense } from '../types';
import { toRupiah } from './ReceiptModal';

interface ExpensesViewProps {
  expenses: Expense[];
  setExpenses: React.Dispatch<React.SetStateAction<Expense[]>>;
}

const EXPENSE_CATEGORIES = [
  'Bensin & Transport',
  'Listrik & Air',
  'Gaji Karyawan',
  'Makan & Konsumsi',
  'Operasional Toko',
  'Lain-lain'
] as const;

export default function ExpensesView({ expenses, setExpenses }: ExpensesViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');

  // Form States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);
  const [formCategory, setFormCategory] = useState<Expense['category']>('Bensin & Transport');
  const [formAmount, setFormAmount] = useState('');
  const [formNotes, setFormNotes] = useState('');

  // Calculations
  const stats = useMemo(() => {
    const totalCount = expenses.length;
    const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0);

    // Grouping by category for visual analytics
    const categoryTotals: Record<string, number> = {};
    expenses.forEach(e => {
      categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
    });

    return {
      totalCount,
      totalAmount,
      categoryTotals
    };
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    return expenses.filter(e => {
      const matchesSearch = e.notes.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'Semua' || e.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [expenses, searchQuery, selectedCategory]);

  // Handle Save
  const handleSaveExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formAmount || parseFloat(formAmount) <= 0) {
      alert('Masukkan jumlah pengeluaran yang valid!');
      return;
    }

    const newExpense: Expense = {
      id: `exp_${Date.now()}`,
      date: formDate,
      category: formCategory,
      amount: parseFloat(formAmount),
      notes: formNotes.trim() || 'Tanpa keterangan'
    };

    setExpenses(prev => [newExpense, ...prev]);
    setIsFormOpen(false);
    setFormAmount('');
    setFormNotes('');
  };

  // Handle Delete
  const handleDeleteExpense = (id: string, notes: string) => {
    const confirm = window.confirm(`Apakah Anda yakin ingin menghapus catatan pengeluaran "${notes}"?`);
    if (confirm) {
      setExpenses(prev => prev.filter(e => e.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-sans font-black text-2xl text-slate-900 tracking-tight">Catatan Pengeluaran Operasional</h2>
          <p className="text-xs text-slate-500 mt-1">Registrasikan seluruh pengeluaran toko (bahan bakar, gaji, utilitas) untuk kalkulasi laba bersih yang akurat.</p>
        </div>
        <button
          id="btn-add-expense-form"
          onClick={() => setIsFormOpen(true)}
          className="flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-black px-4 py-2.5 rounded-xl text-xs transition-all shadow-md shadow-orange-500/15 shrink-0"
        >
          <Plus className="w-5 h-5" /> Catat Pengeluaran Baru
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Opex Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/50 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mb-2 block">Total Pengeluaran</span>
          <div className="flex items-end justify-between">
            <span className="font-sans font-black text-2xl text-red-600 leading-none font-mono">{toRupiah(stats.totalAmount)}</span>
            <span className="text-[10px] text-red-400 font-medium">Bulan Ini</span>
          </div>
        </div>

        {/* Categories breakups quick lists */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/50 shadow-sm col-span-1 md:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-3">
          {EXPENSE_CATEGORIES.map(cat => {
            const amount = stats.categoryTotals[cat] || 0;
            return (
              <div key={cat} className="p-2.5 bg-slate-50 rounded-xl flex flex-col justify-between border border-slate-100">
                <span className="text-[9px] font-bold text-slate-400 uppercase truncate tracking-tight">{cat}</span>
                <span className="text-xs font-mono font-bold text-slate-800">{toRupiah(amount).replace(',00', '')}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/50 shadow-sm flex flex-col md:flex-row items-center gap-4 justify-between">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            id="exp-search-query"
            type="text"
            placeholder="Cari pengeluaran berdasarkan catatan..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-slate-50/50"
          />
        </div>

        <select
          id="exp-filter-category"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-xl text-xs bg-white text-gray-700 w-full md:w-auto"
        >
          <option value="Semua">Semua Kategori</option>
          {EXPENSE_CATEGORIES.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* Expenses Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-gray-50 text-gray-500 uppercase font-bold border-b border-gray-100">
                <th className="p-4 w-[15%]">Tanggal</th>
                <th className="p-4 w-[25%]">Kategori Pengeluaran</th>
                <th className="p-4 w-[40%]">Keterangan / Catatan</th>
                <th className="p-4 w-[15%] text-right">Nominal Pengeluaran</th>
                <th className="p-4 w-[5%] text-center">Hapus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredExpenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="p-4 font-mono text-gray-600">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      <span>{exp.date}</span>
                    </div>
                  </td>
                  <td className="p-4 font-semibold text-gray-900 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>{exp.category}</span>
                  </td>
                  <td className="p-4 text-gray-700 italic">{exp.notes}</td>
                  <td className="p-4 text-right font-mono font-bold text-red-600">{toRupiah(exp.amount)}</td>
                  <td className="p-4 text-center">
                    <button
                      onClick={() => handleDeleteExpense(exp.id, exp.notes)}
                      className="p-1 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Hapus Catatan"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}

              {filteredExpenses.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-gray-400">
                    Belum ada pengeluaran operasional terdaftar untuk filter ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Expense Form Dialog */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="bg-zinc-950 text-white p-5 flex justify-between items-center">
              <h3 className="font-sans font-bold text-md flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-amber-500" /> Catat Pengeluaran Operasional
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveExpense} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-1">Tanggal Pengeluaran <span className="text-red-500">*</span></label>
                <input
                  type="date"
                  required
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-1">Kategori Pengeluaran <span className="text-red-500">*</span></label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as Expense['category'])}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs bg-white focus:ring-2 focus:ring-amber-500 focus:outline-none text-gray-700"
                >
                  {EXPENSE_CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-1">Nominal Pengeluaran (Rp) <span className="text-red-500">*</span></label>
                <input
                  type="number"
                  required
                  placeholder="Contoh: 150000"
                  value={formAmount}
                  onChange={(e) => setFormAmount(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm font-mono font-bold text-red-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-1">Keterangan / Catatan Tambahan</label>
                <textarea
                  placeholder="Contoh: Pembelian bensin truk engkel pengiriman pasir Sleman"
                  rows={3}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-4 border-t border-gray-100 justify-end">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-500 rounded-xl text-xs font-medium"
                >
                  Batal
                </button>
                <button
                  id="btn-save-expense-submit"
                  type="submit"
                  className="px-5 py-2 bg-amber-500 text-zinc-950 font-sans font-black rounded-xl text-xs"
                >
                  Simpan Pengeluaran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
