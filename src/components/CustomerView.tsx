import React, { useState, useMemo } from 'react';
import { Search, Plus, Edit2, Trash2, Phone, MapPin, DollarSign, Check, X, AlertCircle, Building2, Navigation } from 'lucide-react';
import { Customer, CustomerLocation, DeliveryZone, Material, AreaPricingRule } from '../types';
import { toRupiah } from './ReceiptModal';
import { findZoneByDistance } from '../utils/pricingEngine';

interface CustomerViewProps {
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  setTransactions: React.Dispatch<React.SetStateAction<any[]>>;
  zones?: DeliveryZone[];
  areaRules?: AreaPricingRule[];
  materials?: Material[];
}

export default function CustomerView({
  customers,
  setCustomers,
  setTransactions,
  zones = [],
  areaRules = [],
  materials = []
}: CustomerViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDebtOnly, setFilterDebtOnly] = useState(false);

  // Form Modal States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formDebt, setFormDebt] = useState('0');

  // Location Manager Modal States
  const [managingLocCustomer, setManagingLocCustomer] = useState<Customer | null>(null);
  const [locLabel, setLocLabel] = useState('Proyek A');
  const [locAddress, setLocAddress] = useState('');
  const [locArea, setLocArea] = useState('');
  const [locDistanceKm, setLocDistanceKm] = useState('5');
  const [locZoneId, setLocZoneId] = useState('');
  const [locNotes, setLocNotes] = useState('');
  const [locCoordinates, setLocCoordinates] = useState('');
  const [locIsProject, setLocIsProject] = useState(false);
  const [editingLocId, setEditingLocId] = useState<string | null>(null);

  // Debt Payment/Settlement Modal States
  const [settlingCustomer, setSettlingCustomer] = useState<Customer | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payNotes, setPayNotes] = useState('');

  // Calculations
  const stats = useMemo(() => {
    const totalCustomers = customers.length;
    const debtHolders = customers.filter(c => c.debt > 0).length;
    const totalOutstandingDebt = customers.reduce((sum, c) => sum + c.debt, 0);

    return {
      totalCustomers,
      debtHolders,
      totalOutstandingDebt
    };
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    return customers.filter(c => {
      const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            c.phone.includes(searchQuery) || 
                            c.address.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDebt = !filterDebtOnly || c.debt > 0;
      return matchesSearch && matchesDebt;
    });
  }, [customers, searchQuery, filterDebtOnly]);

  // Open Form
  const openAddForm = () => {
    setEditingCustomer(null);
    setFormName('');
    setFormPhone('');
    setFormAddress('');
    setFormDebt('0');
    setIsFormOpen(true);
  };

  const openEditForm = (cust: Customer) => {
    setEditingCustomer(cust);
    setFormName(cust.name);
    setFormPhone(cust.phone);
    setFormAddress(cust.address);
    setFormDebt(cust.debt.toString());
    setIsFormOpen(true);
  };

  // Submit Add/Edit
  const handleSaveCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      alert('Nama konsumen wajib diisi!');
      return;
    }

    const customerData: Customer = {
      id: editingCustomer ? editingCustomer.id : `cust_${Date.now()}`,
      name: formName.trim(),
      phone: formPhone.trim(),
      address: formAddress.trim(),
      debt: Math.max(0, parseFloat(formDebt) || 0),
      locations: editingCustomer?.locations || (formAddress.trim() ? [{
        id: `loc_${Date.now()}`,
        label: 'Alamat Utama',
        address: formAddress.trim(),
        area: '',
        distanceKm: 0,
        zoneId: zones[0]?.id,
        deliveryNotes: ''
      }] : []),
      specialPrices: editingCustomer?.specialPrices || []
    };

    setCustomers(prev => {
      if (editingCustomer) {
        return prev.map(c => c.id === editingCustomer.id ? customerData : c);
      } else {
        return [...prev, customerData];
      }
    });

    setIsFormOpen(false);
  };

  // Location management handlers
  const openManageLocations = (cust: Customer) => {
    setManagingLocCustomer(cust);
    setEditingLocId(null);
    setLocLabel('Proyek A');
    setLocAddress('');
    setLocArea('');
    setLocDistanceKm('3');
    setLocZoneId('');
    setLocNotes('');
    setLocCoordinates('');
    setLocIsProject(true);
  };

  const handleEditLocation = (loc: CustomerLocation) => {
    setEditingLocId(loc.id);
    setLocLabel(loc.label);
    setLocAddress(loc.address);
    setLocArea(loc.area || '');
    setLocDistanceKm(String(loc.distanceKm));
    setLocZoneId(loc.zoneId || '');
    setLocNotes(loc.deliveryNotes || '');
    setLocCoordinates(loc.coordinates || '');
    setLocIsProject(Boolean(loc.isProject));
  };

  const handleSaveLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!managingLocCustomer || !locLabel.trim() || !locAddress.trim()) return;

    const dist = Math.max(0, parseFloat(locDistanceKm) || 0);
    const autoZone = findZoneByDistance(dist, zones).zone;
    const newLoc: CustomerLocation = {
      id: editingLocId || `loc_${Date.now()}`,
      label: locLabel.trim(),
      address: locAddress.trim(),
      area: locArea.trim(),
      distanceKm: dist,
      zoneId: locZoneId || autoZone?.id,
      deliveryNotes: locNotes.trim() || undefined,
      coordinates: locCoordinates.trim() || undefined,
      isProject: locIsProject
    };

    setCustomers(prev => prev.map(c => {
      if (c.id !== managingLocCustomer.id) return c;
      const existingLocs = c.locations || [];
      const updatedLocs = editingLocId
        ? existingLocs.map(l => l.id === editingLocId ? newLoc : l)
        : [...existingLocs, newLoc];
      const updatedCust = { ...c, locations: updatedLocs };
      setManagingLocCustomer(updatedCust);
      return updatedCust;
    }));

    setEditingLocId(null);
    setLocLabel('Proyek Baru');
    setLocAddress('');
    setLocArea('');
    setLocDistanceKm('5');
    setLocZoneId('');
    setLocNotes('');
    setLocCoordinates('');
  };

  const handleDeleteLocation = (customerId: string, locId: string) => {
    if (!window.confirm('Hapus alamat pengiriman ini?')) return;
    setCustomers(prev => prev.map(c => {
      if (c.id !== customerId) return c;
      const updated = { ...c, locations: (c.locations || []).filter(l => l.id !== locId) };
      if (managingLocCustomer?.id === customerId) setManagingLocCustomer(updated);
      return updated;
    }));
  };

  // Delete Customer
  const handleDeleteCustomer = (id: string, name: string) => {
    const isConfirmed = window.confirm(`Apakah Anda yakin ingin menghapus data konsumen "${name}"?`);
    if (isConfirmed) {
      setCustomers(prev => prev.filter(c => c.id !== id));
    }
  };

  // Settle Outstanding Debt
  const handlePayDebt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!settlingCustomer) return;

    const payment = Math.max(0, parseFloat(payAmount) || 0);
    if (payment <= 0) {
      alert('Masukkan nominal pembayaran yang valid!');
      return;
    }

    if (payment > settlingCustomer.debt) {
      alert(`Nominal pembayaran (${toRupiah(payment)}) melebihi total piutang (${toRupiah(settlingCustomer.debt)})!`);
      return;
    }

    // 1. Deduct customer debt
    setCustomers(prev => prev.map(c => 
      c.id === settlingCustomer.id 
        ? { ...c, debt: Math.max(0, c.debt - payment) } 
        : c
    ));

    // 2. Log payment as a special transaction for cash registers
    const invoiceNumber = `RCV-${Date.now().toString().slice(-6)}`;
    const newTx = {
      id: `tx_rcv_${Date.now()}`,
      invoiceNumber,
      date: new Date().toISOString(),
      customerId: settlingCustomer.id,
      customerName: settlingCustomer.name,
      customerPhone: settlingCustomer.phone,
      customerAddress: settlingCustomer.address,
      items: [
        {
          materialId: 'PAYMENT_CREDIT',
          name: `Cicilan/Pelunasan Piutang - ${payNotes || 'Tanpa keterangan'}`,
          unit: 'transaksi',
          quantity: 1,
          purchasePrice: 0,
          sellingPrice: payment,
          discount: 0,
          total: payment
        }
      ],
      totalRevenue: payment,
      totalCost: 0, // No COGS for direct receivable recovery
      paymentMethod: 'Cash' as const,
      amountPaid: payment,
      change: 0,
      isDelivered: false,
      notes: `Pelunasan Piutang. Catatan: ${payNotes}`
    };

    setTransactions(prev => [newTx, ...prev]);

    alert(`Berhasil merekam pelunasan piutang senilai ${toRupiah(payment)} untuk ${settlingCustomer.name}!`);
    setSettlingCustomer(null);
    setPayAmount('');
    setPayNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-sans font-black text-2xl text-slate-900 tracking-tight">Data Konsumen & Piutang</h2>
          <p className="text-xs text-slate-500 mt-1">Kelola data pelanggan, alamat proyek, dan riwayat tagihan piutang toko Bangunan POS.</p>
        </div>
        <button
          id="btn-add-customer-form"
          onClick={openAddForm}
          className="flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-black px-4 py-2.5 rounded-xl text-xs transition-all shadow-md shadow-orange-500/15 shrink-0"
        >
          <Plus className="w-5 h-5" /> Daftarkan Konsumen Baru
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/50 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mb-2 block">Total Konsumen</span>
          <div className="flex items-end justify-between">
            <span className="font-sans font-black text-2xl text-slate-900 leading-none">{stats.totalCustomers} Orang</span>
            <span className="text-xs text-slate-400 font-medium">Terdaftar</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/50 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mb-2 block">Konsumen Berpiutang</span>
          <div className="flex items-end justify-between">
            <span className="font-sans font-black text-2xl text-red-600 leading-none">{stats.debtHolders} Orang</span>
            <span className="text-xs text-red-400 font-medium">Belum Lunas</span>
          </div>
        </div>

        <div className="bg-orange-500 p-5 rounded-2xl border border-orange-600 shadow-md flex flex-col justify-between text-white">
          <span className="text-[10px] font-bold text-white/80 uppercase tracking-tighter mb-2 block">Total Piutang Berjalan</span>
          <div className="flex items-end justify-between">
            <span className="font-sans font-black text-lg md:text-xl font-mono leading-none text-white">{toRupiah(stats.totalOutstandingDebt).replace(',00', '')}</span>
            <span className="text-[9px] bg-white/20 px-2 py-0.5 rounded font-extrabold uppercase tracking-wider">Tagihan Aktif</span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/50 shadow-sm flex flex-col md:flex-row items-center gap-4 justify-between">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            id="cust-search-query"
            type="text"
            placeholder="Cari konsumen berdasarkan nama, nomor telepon, atau alamat proyek..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-slate-50/50"
          />
        </div>

        <button
          id="btn-toggle-debt-filter"
          type="button"
          onClick={() => setFilterDebtOnly(!filterDebtOnly)}
          className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all shrink-0 flex items-center gap-1.5
            ${filterDebtOnly
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
            }
          `}
        >
          <DollarSign className="w-3.5 h-3.5" /> Hanya yang Memiliki Hutang
        </button>
      </div>

      {/* Customers List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredCustomers.map((c) => (
          <div key={c.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-amber-200 transition-all flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-sans font-bold text-gray-900 text-base">{c.name}</h3>
                {c.debt > 0 ? (
                  <span className="inline-block px-2.5 py-1 bg-red-100 text-red-800 text-[10px] font-bold rounded-full uppercase tracking-wider">
                    Piutang: {toRupiah(c.debt)}
                  </span>
                ) : (
                  <span className="inline-block px-2.5 py-1 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full uppercase tracking-wider">
                    Lunas
                  </span>
                )}
              </div>

              <div className="space-y-2 text-xs text-gray-600 mb-6">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <span>{c.phone || 'Tidak ada nomor telepon'}</span>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
                  <span className="line-clamp-2">{c.address || 'Ambil di toko / Alamat kosong'}</span>
                </div>
                {/* Saved delivery locations chips */}
                {c.locations && c.locations.length > 0 && (
                  <div className="pt-1.5 space-y-1">
                    <div className="text-[10px] font-bold text-slate-500 uppercase">
                      Lokasi Pengiriman Tersimpan ({c.locations.length}):
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {c.locations.map((loc) => {
                        const matchedZone = zones.find(z => z.id === loc.zoneId) || findZoneByDistance(loc.distanceKm, zones).zone;
                        return (
                          <span
                            key={loc.id}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-blue-50 text-blue-800 border border-blue-200 text-[10px] font-bold"
                            title={`${loc.address} • ${loc.distanceKm} km`}
                          >
                            <Navigation className="w-2.5 h-2.5" />
                            <span>{loc.label}</span>
                            <span className="font-mono text-blue-600">({loc.distanceKm} km{matchedZone ? ` • ${matchedZone.name.split(' ')[0]} ${matchedZone.name.split(' ')[1] || ''}` : ''})</span>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-gray-50 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => openManageLocations(c)}
                  className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 font-bold rounded-lg text-xs transition-colors flex items-center gap-1"
                >
                  <MapPin className="w-3.5 h-3.5" /> Lokasi ({c.locations?.length || 0})
                </button>
                <button
                  onClick={() => openEditForm(c)}
                  className="px-2.5 py-1.5 border border-gray-200 hover:bg-gray-50 text-gray-600 font-medium rounded-lg text-xs transition-colors"
                >
                  Edit Profil
                </button>
                <button
                  onClick={() => handleDeleteCustomer(c.id, c.name)}
                  className="px-2.5 py-1.5 border border-red-100 hover:bg-red-50 text-red-600 rounded-lg text-xs transition-colors"
                >
                  Hapus
                </button>
              </div>

              {c.debt > 0 && (
                <button
                  onClick={() => setSettlingCustomer(c)}
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs transition-colors shadow-xs"
                >
                  Bayar Cicilan
                </button>
              )}
            </div>
          </div>
        ))}

        {filteredCustomers.length === 0 && (
          <div className="col-span-full bg-white py-16 rounded-2xl border border-gray-100 text-center text-gray-400">
            Tidak ada data konsumen yang cocok dengan filter saat ini.
          </div>
        )}
      </div>

      {/* Customer Add / Edit Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="bg-zinc-950 text-white p-5 flex justify-between items-center">
              <h3 className="font-sans font-bold text-md">
                {editingCustomer ? 'Edit Data Konsumen' : 'Daftarkan Konsumen Baru'}
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomer} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-1">Nama Konsumen / Instansi <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Bpk. Bambang Hermawan"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-1">No. HP / WhatsApp</label>
                <input
                  type="text"
                  placeholder="Contoh: 08123456789"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-1">Alamat Pengiriman Proyek / Rumah</label>
                <textarea
                  placeholder="Jl. Kaliurang Km 10, Sardonoharjo"
                  rows={3}
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-1">Saldo Piutang Awal (Rp)</label>
                <input
                  type="number"
                  placeholder="0"
                  value={formDebt}
                  onChange={(e) => setFormDebt(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs font-mono font-bold text-red-600 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <p className="text-[10px] text-gray-400 mt-1">Gunakan field ini jika konsumen memiliki hutang terdahulu sebelum menggunakan aplikasi.</p>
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
                  id="btn-save-customer-submit"
                  type="submit"
                  className="px-5 py-2 bg-amber-500 text-zinc-950 font-sans font-black rounded-xl text-xs"
                >
                  Simpan Konsumen
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Credit settlement / Debt pay Modal */}
      {settlingCustomer && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="bg-zinc-950 text-white p-5 flex justify-between items-center">
              <h3 className="font-sans font-bold text-md flex items-center gap-2">
                <Check className="w-5 h-5 text-emerald-400" /> Pelunasan Piutang
              </h3>
              <button onClick={() => setSettlingCustomer(null)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePayDebt} className="p-6 space-y-4">
              <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 text-xs">
                <div className="flex justify-between mb-1 text-gray-600">
                  <span>Nama Pelanggan:</span>
                  <span className="font-bold text-gray-900">{settlingCustomer.name}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Sisa Piutang Saat Ini:</span>
                  <span className="font-bold font-mono text-red-700">{toRupiah(settlingCustomer.debt)}</span>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-1">Nominal Pembayaran (Rp) <span className="text-red-500">*</span></label>
                <input
                  type="number"
                  required
                  placeholder="Masukkan jumlah yang di bayar..."
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  max={settlingCustomer.debt}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm font-mono font-bold text-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => setPayAmount(settlingCustomer.debt.toString())}
                  className="text-[10px] text-emerald-600 font-bold hover:underline mt-1 block"
                >
                  Bayar Lunas Sekaligus
                </button>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-1">Catatan Pembayaran</label>
                <input
                  type="text"
                  placeholder="Contoh: Pembayaran cicilan tahap 1 proyek Sleman"
                  value={payNotes}
                  onChange={(e) => setPayNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex gap-2 pt-4 border-t border-gray-100 justify-end">
                <button
                  type="button"
                  onClick={() => setSettlingCustomer(null)}
                  className="px-4 py-2 border border-gray-200 text-gray-500 rounded-xl text-xs font-medium"
                >
                  Batal
                </button>
                <button
                  id="btn-confirm-pay-debt"
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-sans font-bold rounded-xl text-xs"
                >
                  Simpan Pembayaran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Multi-Location Manager Modal */}
      {managingLocCustomer && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full overflow-hidden my-auto border border-slate-200">
            <div className="bg-slate-900 text-white p-5 flex justify-between items-center">
              <div>
                <h3 className="font-sans font-bold text-sm flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-orange-400" />
                  Alamat & Lokasi Pengiriman: {managingLocCustomer.name}
                </h3>
                <span className="text-[10px] text-slate-400">
                  Simpan beberapa alamat (Rumah, Toko, Proyek A/B, Gudang) beserta jarak & zona pengiriman
                </span>
              </div>
              <button type="button" onClick={() => setManagingLocCustomer(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto text-xs">
              {/* Saved Locations List */}
              <div className="space-y-2.5">
                <h4 className="font-bold text-slate-700 uppercase text-[11px]">Daftar Lokasi Tersimpan</h4>
                {(managingLocCustomer.locations || []).length === 0 ? (
                  <div className="p-4 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center text-slate-400">
                    Belum ada lokasi pengiriman tersimpan untuk pelanggan ini.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {(managingLocCustomer.locations || []).map((loc) => {
                      const z = zones.find(item => item.id === loc.zoneId) || findZoneByDistance(loc.distanceKm, zones).zone;
                      return (
                        <div key={loc.id} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col justify-between gap-2">
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-black text-slate-900 flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-orange-500" /> {loc.label}
                              </span>
                              <span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full text-[10px] font-mono font-bold">
                                {loc.distanceKm} km
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-700 mt-1">{loc.address}</div>
                            <div className="text-[10px] text-slate-500 mt-1">
                              Wilayah: <strong>{loc.area || '-'}</strong> • Zona: <strong>{z?.name || 'Otomatis'}</strong>
                            </div>
                            {loc.coordinates && (
                              <div className="text-[10px] font-mono text-slate-400 mt-0.5">Koordinat: {loc.coordinates}</div>
                            )}
                            {loc.deliveryNotes && (
                              <div className="text-[10px] text-amber-800 bg-amber-50 px-2 py-1 rounded-lg mt-1.5">
                                Catatan: {loc.deliveryNotes}
                              </div>
                            )}
                          </div>

                          <div className="flex justify-end gap-1.5 pt-2 border-t border-slate-200/70">
                            <button
                              type="button"
                              onClick={() => handleEditLocation(loc)}
                              className="px-2.5 py-1 bg-white border border-slate-200 hover:bg-slate-100 text-blue-600 font-bold rounded-lg text-[10px]"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteLocation(managingLocCustomer.id, loc.id)}
                              className="px-2.5 py-1 bg-white border border-red-200 hover:bg-red-50 text-red-600 font-bold rounded-lg text-[10px]"
                            >
                              Hapus
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Add / Edit Location Form */}
              <form onSubmit={handleSaveLocation} className="p-4 bg-blue-50/50 border border-blue-200 rounded-2xl space-y-3">
                <div className="font-black text-blue-950 text-xs uppercase tracking-wider">
                  {editingLocId ? 'Edit Lokasi Pengiriman' : '+ Tambah Lokasi Pengiriman Baru'}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1">Nama Lokasi *</label>
                    <input
                      type="text"
                      required
                      placeholder="Rumah / Toko / Proyek A / Gudang"
                      value={locLabel}
                      onChange={(e) => setLocLabel(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1">Wilayah / Kecamatan</label>
                    <input
                      type="text"
                      list="customer-area-list"
                      placeholder="Contoh: Ngaglik / Pakem"
                      value={locArea}
                      onChange={(e) => {
                        const val = e.target.value;
                        setLocArea(val);
                        const match = areaRules.find(r => r.areaName.toLowerCase() === val.toLowerCase());
                        if (match) {
                          setLocDistanceKm(String(match.defaultDistanceKm));
                          if (match.zoneId) setLocZoneId(match.zoneId);
                        }
                      }}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                    />
                    <datalist id="customer-area-list">
                      {areaRules.filter(a => a.isActive).map(a => (
                        <option key={a.id} value={a.areaName} />
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1">Jarak dari Toko (km)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      required
                      value={locDistanceKm}
                      onChange={(e) => {
                        setLocDistanceKm(e.target.value);
                        const d = parseFloat(e.target.value) || 0;
                        const z = findZoneByDistance(d, zones).zone;
                        if (z) setLocZoneId(z.id);
                      }}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white font-mono font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Alamat Lengkap *</label>
                  <input
                    type="text"
                    required
                    placeholder="Jl. Kaliurang Km. 15, Sleman"
                    value={locAddress}
                    onChange={(e) => setLocAddress(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1">Zona Pengiriman</label>
                    <select
                      value={locZoneId}
                      onChange={(e) => setLocZoneId(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white font-bold"
                    >
                      <option value="">Otomatis dari Jarak</option>
                      {zones.filter(z => z.isActive).map(z => (
                        <option key={z.id} value={z.id}>{z.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1">Koordinat Opsional (Lat, Lng)</label>
                    <input
                      type="text"
                      placeholder="-7.7051, 110.4152"
                      value={locCoordinates}
                      onChange={(e) => setLocCoordinates(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1">Catatan Pengiriman</label>
                    <input
                      type="text"
                      placeholder="Info akses truk / mandor"
                      value={locNotes}
                      onChange={(e) => setLocNotes(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={locIsProject}
                      onChange={(e) => setLocIsProject(e.target.checked)}
                    />
                    <span className="font-bold text-slate-700 text-[11px]">Tandai sebagai Lokasi Proyek (Bisa pakai Harga Kontrak Proyek)</span>
                  </label>

                  <div className="flex gap-2">
                    {editingLocId && (
                      <button
                        type="button"
                        onClick={() => setEditingLocId(null)}
                        className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-600"
                      >
                        Batal Edit
                      </button>
                    )}
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl"
                    >
                      {editingLocId ? 'Simpan Perubahan Lokasi' : '+ Tambahkan Lokasi'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
