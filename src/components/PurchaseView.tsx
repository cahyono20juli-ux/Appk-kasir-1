import React, { useState } from 'react';
import { 
  Truck, Plus, Search, Filter, Calendar, PackageCheck, 
  FileText, CheckCircle2, Clock, Trash2, Printer, AlertCircle, X, ChevronRight 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Material, PurchaseOrder, PurchaseItem, StoreConfig } from '../types';

interface PurchaseViewProps {
  purchases: PurchaseOrder[];
  setPurchases: React.Dispatch<React.SetStateAction<PurchaseOrder[]>>;
  materials: Material[];
  setMaterials: React.Dispatch<React.SetStateAction<Material[]>>;
  config?: StoreConfig;
}

const toRupiah = (val: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(val);
};

export default function PurchaseView({
  purchases,
  setPurchases,
  materials,
  setMaterials,
  config
}: PurchaseViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Lunas' | 'Hutang'>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState<PurchaseOrder | null>(null);

  // Form State for new purchase
  const defaultPoNumber = `PO-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(purchases.length + 1).padStart(3, '0')}`;
  const [poNumber, setPoNumber] = useState(defaultPoNumber);
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().slice(0, 10));
  const [supplierName, setSupplierName] = useState('');
  const [supplierPhone, setSupplierPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Transfer' | 'Hutang Supplier'>('Cash');
  const [paymentStatus, setPaymentStatus] = useState<'Lunas' | 'Hutang'>('Lunas');
  const [notes, setNotes] = useState('');
  const [updateCostPrice, setUpdateCostPrice] = useState(true);

  // Items builder state
  const [cartItems, setCartItems] = useState<{
    materialId: string;
    quantity: number;
    purchasePrice: number;
  }[]>([]);

  // Selected item inputs
  const [currentMaterialId, setCurrentMaterialId] = useState('');
  const [currentQty, setCurrentQty] = useState<number | ''>('');
  const [currentPrice, setCurrentPrice] = useState<number | ''>('');

  const commonSuppliers = [
    'PT Semen Gresik / SIG',
    'CV Pasir Progo Mandiri',
    'Distributor Besi Baja Sleman',
    'Sentra Bata Merah Godean',
    'Pabrik Cat & Thinner Utama'
  ];

  const handleSelectMaterial = (id: string) => {
    setCurrentMaterialId(id);
    const found = materials.find(m => m.id === id);
    if (found) {
      setCurrentPrice(found.purchasePrice);
    }
  };

  const handleAddItemToCart = () => {
    if (!currentMaterialId) {
      alert('Pilih material terlebih dahulu!');
      return;
    }
    const qty = Number(currentQty);
    const price = Number(currentPrice);

    if (!qty || qty <= 0) {
      alert('Kuantitas harus lebih dari 0!');
      return;
    }
    if (price < 0 || isNaN(price)) {
      alert('Harga beli tidak valid!');
      return;
    }

    // Check if already in cart
    const existingIndex = cartItems.findIndex(i => i.materialId === currentMaterialId);
    if (existingIndex >= 0) {
      const updated = [...cartItems];
      updated[existingIndex].quantity += qty;
      updated[existingIndex].purchasePrice = price;
      setCartItems(updated);
    } else {
      setCartItems([...cartItems, { materialId: currentMaterialId, quantity: qty, purchasePrice: price }]);
    }

    // Reset inputs
    setCurrentMaterialId('');
    setCurrentQty('');
    setCurrentPrice('');
  };

  const handleRemoveItem = (index: number) => {
    setCartItems(cartItems.filter((_, i) => i !== index));
  };

  const calculateTotalCost = () => {
    return cartItems.reduce((acc, item) => acc + (item.quantity * item.purchasePrice), 0);
  };

  const handleSavePurchase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierName.trim()) {
      alert('Nama Supplier/Distributor wajib diisi!');
      return;
    }
    if (cartItems.length === 0) {
      alert('Tambahkan minimal 1 jenis barang yang dibeli!');
      return;
    }

    const totalCost = calculateTotalCost();

    const formattedItems: PurchaseItem[] = cartItems.map(item => {
      const mat = materials.find(m => m.id === item.materialId);
      return {
        materialId: item.materialId,
        materialName: mat ? mat.name : 'Barang',
        unit: mat ? mat.unit : 'Pcs',
        quantity: item.quantity,
        purchasePrice: item.purchasePrice,
        total: item.quantity * item.purchasePrice
      };
    });

    const newPO: PurchaseOrder = {
      id: `po-${Date.now()}`,
      poNumber: poNumber.trim() || defaultPoNumber,
      date: new Date(purchaseDate).toISOString(),
      supplierName: supplierName.trim(),
      supplierPhone: supplierPhone.trim() || undefined,
      paymentMethod,
      paymentStatus: paymentMethod === 'Hutang Supplier' ? 'Hutang' : paymentStatus,
      items: formattedItems,
      totalCost,
      notes: notes.trim() || undefined
    };

    // Update stock & cost price in materials state
    setMaterials(prev => {
      return prev.map(mat => {
        const itemBought = cartItems.find(i => i.materialId === mat.id);
        if (itemBought) {
          return {
            ...mat,
            stock: Number(mat.stock) + Number(itemBought.quantity),
            costPrice: updateCostPrice ? Number(itemBought.purchasePrice) : mat.costPrice
          };
        }
        return mat;
      });
    });

    // Save purchase order
    setPurchases(prev => [newPO, ...prev]);

    // Reset form
    setCartItems([]);
    setSupplierName('');
    setSupplierPhone('');
    setNotes('');
    setIsCreateModalOpen(false);
    alert(`Pembelian ${newPO.poNumber} berhasil disimpan! Stok inventaris otomatis bertambah.`);
  };

  const handleDeletePurchase = (id: string, poNum: string) => {
    if (window.confirm(`Hapus data pembelian ${poNum}? Catatan: Stok material yang sudah masuk tidak akan otomatis dikurangi.`)) {
      setPurchases(prev => prev.filter(p => p.id !== id));
      if (selectedPurchase?.id === id) {
        setSelectedPurchase(null);
      }
    }
  };

  const handlePrintPO = (order: PurchaseOrder) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Gagal membuka jendela cetak. Pastikan izin pop-up aktif.');
      return;
    }

    const docHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Bukti_Pembelian_${order.poNumber}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 25px; font-size: 13px; line-height: 1.5; color: #111; }
          .header { border-bottom: 2px solid #000; padding-bottom: 12px; margin-bottom: 15px; display: flex; justify-content: space-between; align-items: center; }
          .title h2 { margin: 0; font-size: 20px; text-transform: uppercase; }
          .info-box { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
          .card { border: 1px solid #ccc; padding: 10px; border-radius: 6px; background: #fafafa; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { border: 1px solid #333; padding: 8px 10px; text-align: left; }
          th { background: #f0f0f0; }
          .text-right { text-align: right; }
          .text-center { text-align: center; }
          .total-row { font-weight: bold; background: #fdf5e6; }
          .signatures { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-top: 40px; text-align: center; }
          .sig-box { height: 90px; border-bottom: 1px solid #000; margin-bottom: 5px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            ${config.showLogoOnReceipt && config.logoUrl ? `<img src="${config.logoUrl}" style="max-height: 45px; margin-bottom: 5px;" /><br/>` : ''}
            <strong style="font-size: 18px;">${config.name}</strong><br/>
            ${config.address}<br/>
            Telp: ${config.phone}
          </div>
          <div class="title" style="text-align: right;">
            <h2>BUKTI MASUK BARANG (PO)</h2>
            <strong>No: ${order.poNumber}</strong><br/>
            Tgl: ${new Date(order.date).toLocaleDateString('id-ID')}
          </div>
        </div>

        <div class="info-box">
          <div class="card">
            <strong>DATA SUPPLIER / DISTRIBUTOR:</strong><br/>
            Nama: ${order.supplierName}<br/>
            Telp/Kontak: ${order.supplierPhone || '-'}<br/>
            Status: <strong>${order.paymentStatus} (${order.paymentMethod})</strong>
          </div>
          <div class="card">
            <strong>INFORMASI GUDANG:</strong><br/>
            Penerima: Admin Gudang ${config.name || 'Bangunan POS'}<br/>
            Catatan: ${order.notes || 'Pembelian stok material gudang.'}
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th class="text-center" style="width: 8%;">No</th>
              <th>Nama Material</th>
              <th class="text-center" style="width: 15%;">Jumlah</th>
              <th class="text-right" style="width: 20%;">Harga Beli</th>
              <th class="text-right" style="width: 25%;">Total Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${order.items.map((item, idx) => `
              <tr>
                <td class="text-center">${idx + 1}</td>
                <td><strong>${item.materialName}</strong></td>
                <td class="text-center">${item.quantity} ${item.unit}</td>
                <td class="text-right">${toRupiah(item.purchasePrice)}</td>
                <td class="text-right">${toRupiah(item.total)}</td>
              </tr>
            `).join('')}
            <tr class="total-row">
              <td colspan="4" class="text-right">TOTAL NILAI PEMBELIAN:</td>
              <td class="text-right" style="font-size: 14px;">${toRupiah(order.totalCost)}</td>
            </tr>
          </tbody>
        </table>

        <div class="signatures">
          <div>
            <p>Diterima Oleh (Gudang ${config.name || 'Bangunan POS'}):</p>
            <div class="sig-box"></div>
            <p>( ................................................. )</p>
          </div>
          <div>
            <p>Pengirim / Driver Supplier:</p>
            <div class="sig-box"></div>
            <p>( ${order.supplierName} )</p>
          </div>
        </div>

        <script>
          window.onload = function() {
            window.print();
            setTimeout(function() { window.close(); }, 500);
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(docHtml);
    printWindow.document.close();
  };

  // Filtered Purchases
  const filteredPurchases = purchases.filter(po => {
    const matchSearch = po.poNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      po.supplierName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      po.items.some(i => i.materialName.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchStatus = statusFilter === 'all' ? true : po.paymentStatus === statusFilter;
    return matchSearch && matchStatus;
  });

  // Calculate Metrics
  const totalPurchaseValue = purchases.reduce((sum, p) => sum + p.totalCost, 0);
  const totalDebtSupplier = purchases.filter(p => p.paymentStatus === 'Hutang').reduce((sum, p) => sum + p.totalCost, 0);
  const totalItemsProcured = purchases.reduce((sum, p) => sum + p.items.reduce((s, i) => s + i.quantity, 0), 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-orange-100 text-orange-600 rounded-xl">
              <Truck className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">Pembelian Stok Barang (Restock)</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Catat pengadaan bahan bangunan dari pabrik & distributor supplier langsung menambah inventaris toko.
          </p>
        </div>

        <button
          id="btn-open-new-purchase"
          onClick={() => {
            setPoNumber(`PO-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(purchases.length + 1).padStart(3, '0')}`);
            setIsCreateModalOpen(true);
          }}
          className="px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-orange-500/20 active:scale-95"
        >
          <Plus className="w-4 h-4" /> Catat Pembelian Stok Baru
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
            <span>Total Pembelian Stok</span>
            <PackageCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-xl font-black text-slate-900">{toRupiah(totalPurchaseValue)}</div>
          <div className="text-[11px] text-slate-400 mt-1">{purchases.length} transaksi PO tercatat</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
            <span>Hutang Supplier (Tempo)</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-xl font-black text-amber-600">{toRupiah(totalDebtSupplier)}</div>
          <div className="text-[11px] text-slate-400 mt-1">Tagihan tempo yang belum dilunasi</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
            <span>Total Material Masuk</span>
            <Truck className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-xl font-black text-slate-900">{totalItemsProcured.toLocaleString('id-ID')} unit/sak/m³</div>
          <div className="text-[11px] text-slate-400 mt-1">Akumulasi pasokan masuk gudang</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 flex flex-col md:flex-row gap-3 items-center justify-between shadow-xs">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            id="input-search-purchase"
            type="text"
            placeholder="Cari No. PO, supplier, atau barang..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-orange-500 outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
          <span className="text-xs font-bold text-slate-500 shrink-0 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Status:
          </span>
          {(['all', 'Lunas', 'Hutang'] as const).map(status => (
            <button
              key={status}
              id={`filter-purchase-${status}`}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                statusFilter === status
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {status === 'all' ? 'Semua Pembelian' : status === 'Lunas' ? 'Lunas' : 'Hutang Supplier'}
            </button>
          ))}
        </div>
      </div>

      {/* Purchases List Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3.5 px-4">No. PO & Tanggal</th>
                <th className="py-3.5 px-4">Supplier / Distributor</th>
                <th className="py-3.5 px-4">Daftar Barang Masuk</th>
                <th className="py-3.5 px-4 text-right">Total Biaya</th>
                <th className="py-3.5 px-4 text-center">Metode & Status</th>
                <th className="py-3.5 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPurchases.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-slate-400">
                    <Truck className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    Belum ada riwayat pembelian stok barang yang cocok.
                  </td>
                </tr>
              ) : (
                filteredPurchases.map(order => (
                  <tr key={order.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-bold text-slate-900">{order.poNumber}</div>
                      <div className="text-[11px] text-slate-400">
                        {new Date(order.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">{order.supplierName}</div>
                      {order.supplierPhone && (
                        <div className="text-[10px] text-slate-400">Telp: {order.supplierPhone}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="space-y-0.5">
                        {order.items.slice(0, 2).map((it, idx) => (
                          <div key={idx} className="text-slate-700">
                            • <span className="font-semibold">{it.materialName}</span>: {it.quantity} {it.unit}
                          </div>
                        ))}
                        {order.items.length > 2 && (
                          <div className="text-[10px] text-slate-400 italic">
                            +{order.items.length - 2} material lainnya...
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="font-black text-slate-900 text-sm">{toRupiah(order.totalCost)}</div>
                      <div className="text-[10px] text-slate-400">{order.items.length} item material</div>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex flex-col items-center gap-1">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          order.paymentStatus === 'Lunas'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {order.paymentStatus}
                        </span>
                        <span className="text-[10px] text-slate-500">{order.paymentMethod}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          id={`btn-view-po-${order.id}`}
                          onClick={() => setSelectedPurchase(order)}
                          className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                          title="Lihat Rincian"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                        <button
                          id={`btn-print-po-${order.id}`}
                          onClick={() => handlePrintPO(order)}
                          className="p-1.5 text-orange-600 hover:text-orange-700 hover:bg-orange-50 rounded-lg transition-colors"
                          title="Cetak Bukti Masuk"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button
                          id={`btn-delete-po-${order.id}`}
                          onClick={() => handleDeletePurchase(order.id, order.poNumber)}
                          className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                          title="Hapus Data PO"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Catat Pembelian Baru */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-6 max-h-[90vh] flex flex-col"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="p-2 bg-orange-100 text-orange-600 rounded-xl">
                    <Truck className="w-5 h-5" />
                  </span>
                  <div>
                    <h3 className="font-black text-slate-900 text-base">Form Pembelian Stok Barang</h3>
                    <p className="text-xs text-slate-500">Stok material yang diinput akan otomatis ditambahkan ke Inventaris Toko</p>
                  </div>
                </div>
                <button
                  id="btn-close-create-po"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSavePurchase} className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Nomor PO / Faktur Masuk</label>
                    <input
                      id="input-po-number"
                      type="text"
                      value={poNumber}
                      onChange={(e) => setPoNumber(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold focus:ring-2 focus:ring-orange-500 outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal Pembelian</label>
                    <input
                      id="input-po-date"
                      type="date"
                      value={purchaseDate}
                      onChange={(e) => setPurchaseDate(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-orange-500 outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Nama Supplier / Distributor</label>
                    <input
                      id="input-po-supplier"
                      type="text"
                      list="supplier-list"
                      placeholder="Misal: PT Semen Gresik"
                      value={supplierName}
                      onChange={(e) => setSupplierName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-orange-500 outline-none"
                      required
                    />
                    <datalist id="supplier-list">
                      {commonSuppliers.map((s, idx) => (
                        <option key={idx} value={s} />
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">No. Telp / Kontak Supplier (Opsional)</label>
                    <input
                      id="input-po-supplier-phone"
                      type="text"
                      placeholder="0812-xxxx-xxxx"
                      value={supplierPhone}
                      onChange={(e) => setSupplierPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-orange-500 outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Metode Pembayaran</label>
                    <select
                      id="select-po-payment-method"
                      value={paymentMethod}
                      onChange={(e) => {
                        const m = e.target.value as any;
                        setPaymentMethod(m);
                        if (m === 'Hutang Supplier') {
                          setPaymentStatus('Hutang');
                        } else {
                          setPaymentStatus('Lunas');
                        }
                      }}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-orange-500 outline-none"
                    >
                      <option value="Cash">Cash / Tunai</option>
                      <option value="Transfer">Transfer Bank</option>
                      <option value="Hutang Supplier">Hutang Supplier (Tempo)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Status Pembayaran</label>
                    <select
                      id="select-po-payment-status"
                      value={paymentStatus}
                      onChange={(e) => setPaymentStatus(e.target.value as any)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-orange-500 outline-none"
                    >
                      <option value="Lunas">Lunas</option>
                      <option value="Hutang">Belum Lunas (Hutang)</option>
                    </select>
                  </div>
                </div>

                {/* Section: Tambah Material */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                  <div className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center justify-between">
                    <span>Input Barang Masuk</span>
                    <span className="text-[11px] text-orange-600 lowercase font-normal">*pilih material lalu masukkan qty & harga beli</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="sm:col-span-1">
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">Pilih Material</label>
                      <select
                        id="select-item-material"
                        value={currentMaterialId}
                        onChange={(e) => handleSelectMaterial(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-orange-500 outline-none"
                      >
                        <option value="">-- Pilih Barang --</option>
                        {materials.map(m => (
                          <option key={m.id} value={m.id}>
                            {m.name} (Stok: {m.stock} {m.unit})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">Kuantitas Masuk</label>
                      <input
                        id="input-item-qty"
                        type="number"
                        min="1"
                        placeholder="Qty"
                        value={currentQty}
                        onChange={(e) => setCurrentQty(e.target.value === '' ? '' : Number(e.target.value))}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-orange-500 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">Harga Beli Satuan (Rp)</label>
                      <input
                        id="input-item-price"
                        type="number"
                        min="0"
                        placeholder="Harga Beli"
                        value={currentPrice}
                        onChange={(e) => setCurrentPrice(e.target.value === '' ? '' : Number(e.target.value))}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-orange-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      id="btn-add-item-to-po"
                      onClick={handleAddItemToCart}
                      className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" /> Tambah ke Daftar PO
                    </button>
                  </div>

                  {/* Cart Table */}
                  {cartItems.length > 0 && (
                    <div className="mt-3 bg-white rounded-xl border border-slate-200 overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-100 text-slate-600 font-bold border-b border-slate-200 text-[10px]">
                          <tr>
                            <th className="p-2">Material</th>
                            <th className="p-2 text-center">Qty</th>
                            <th className="p-2 text-right">Harga Beli</th>
                            <th className="p-2 text-right">Subtotal</th>
                            <th className="p-2 text-center w-8">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {cartItems.map((item, idx) => {
                            const mat = materials.find(m => m.id === item.materialId);
                            const sub = item.quantity * item.purchasePrice;
                            return (
                              <tr key={idx}>
                                <td className="p-2 font-semibold text-slate-800">
                                  {mat ? mat.name : item.materialId}
                                </td>
                                <td className="p-2 text-center font-bold text-slate-900">
                                  {item.quantity} {mat?.unit || 'unit'}
                                </td>
                                <td className="p-2 text-right text-slate-600">
                                  {toRupiah(item.purchasePrice)}
                                </td>
                                <td className="p-2 text-right font-bold text-slate-900">
                                  {toRupiah(sub)}
                                </td>
                                <td className="p-2 text-center">
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveItem(idx)}
                                    className="p-1 text-red-500 hover:bg-red-50 rounded"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                        <tfoot className="bg-orange-50 font-bold border-t border-orange-100 text-slate-900">
                          <tr>
                            <td colSpan={3} className="p-2 text-right">TOTAL BIAYA BELANJA:</td>
                            <td className="p-2 text-right text-orange-600 font-black">{toRupiah(calculateTotalCost())}</td>
                            <td></td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="chk-update-cost"
                    checked={updateCostPrice}
                    onChange={(e) => setUpdateCostPrice(e.target.checked)}
                    className="w-4 h-4 text-orange-600 rounded border-slate-300 focus:ring-orange-500"
                  />
                  <label htmlFor="chk-update-cost" className="text-xs font-semibold text-slate-700">
                    Perbarui harga modal / harga beli di database Master Material
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Catatan Tambahan (Opsional)</label>
                  <textarea
                    id="input-po-notes"
                    rows={2}
                    placeholder="Contoh: Pengiriman truk tronton tiba pukul 14:00 WIB..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-orange-500 outline-none"
                  />
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsCreateModalOpen(false)}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    id="btn-save-purchase-order"
                    className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-black rounded-xl text-xs flex items-center gap-2 transition-all shadow-md shadow-orange-500/20"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Simpan Pembelian & Tambah Stok
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Detail PO */}
      <AnimatePresence>
        {selectedPurchase && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-bold text-orange-600 uppercase tracking-widest">Detail Pembelian</span>
                  <h3 className="font-black text-slate-900 text-base">{selectedPurchase.poNumber}</h3>
                </div>
                <button
                  onClick={() => setSelectedPurchase(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-2xl space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Supplier:</span>
                  <span className="font-bold text-slate-800">{selectedPurchase.supplierName}</span>
                </div>
                {selectedPurchase.supplierPhone && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Telp Supplier:</span>
                    <span className="font-semibold text-slate-800">{selectedPurchase.supplierPhone}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-500">Tanggal:</span>
                  <span className="font-semibold text-slate-800">
                    {new Date(selectedPurchase.date).toLocaleDateString('id-ID', { dateStyle: 'full' })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Status Bayar:</span>
                  <span className={`font-bold px-2 py-0.5 rounded-full text-[10px] ${
                    selectedPurchase.paymentStatus === 'Lunas' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {selectedPurchase.paymentStatus} ({selectedPurchase.paymentMethod})
                  </span>
                </div>
              </div>

              <div>
                <div className="text-xs font-bold text-slate-800 mb-2">Daftar Material Diterima:</div>
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100 text-slate-600 text-[10px]">
                      <tr>
                        <th className="p-2">Material</th>
                        <th className="p-2 text-center">Qty</th>
                        <th className="p-2 text-right">Harga</th>
                        <th className="p-2 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedPurchase.items.map((it, idx) => (
                        <tr key={idx}>
                          <td className="p-2 font-medium text-slate-800">{it.materialName}</td>
                          <td className="p-2 text-center font-bold">{it.quantity} {it.unit}</td>
                          <td className="p-2 text-right text-slate-600">{toRupiah(it.purchasePrice)}</td>
                          <td className="p-2 text-right font-bold text-slate-900">{toRupiah(it.total)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-slate-50 font-bold border-t border-slate-200 text-slate-900">
                      <tr>
                        <td colSpan={3} className="p-2 text-right">Total:</td>
                        <td className="p-2 text-right text-orange-600 font-black">{toRupiah(selectedPurchase.totalCost)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {selectedPurchase.notes && (
                <div className="p-3 bg-amber-50 rounded-xl text-xs text-amber-900">
                  <span className="font-bold">Catatan:</span> {selectedPurchase.notes}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => handlePrintPO(selectedPurchase)}
                  className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors"
                >
                  <Printer className="w-4 h-4" /> Cetak Bukti Masuk
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPurchase(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors"
                >
                  Tutup
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
