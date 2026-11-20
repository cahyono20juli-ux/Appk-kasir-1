import React, { useState, useMemo } from 'react';
import { 
  Search, Plus, ClipboardList, CheckCircle2, AlertCircle, 
  ChevronDown, ChevronUp, PackageCheck, User, Truck, 
  Calendar, FileText, Printer, FileDown, Undo2 
} from 'lucide-react';
import { Deposit, WithdrawalLog, WithdrawalItemDetail, Customer, Material, StoreConfig, SavedFleetVehicle } from '../types';
import { toRupiah } from './ReceiptModal';
import { loadSavedVehicles, getDefaultVehicle, upsertSavedVehicle } from '../utils/fleetStorage';

interface DepositViewProps {
  deposits: Deposit[];
  setDeposits: React.Dispatch<React.SetStateAction<Deposit[]>>;
  customers: Customer[];
  materials?: Material[];
  setMaterials?: React.Dispatch<React.SetStateAction<Material[]>>;
  config?: StoreConfig;
  onSaveVehicles?: (vehicles: SavedFleetVehicle[]) => void;
}

export default function DepositView({
  deposits,
  setDeposits,
  customers,
  materials = [],
  setMaterials,
  config,
  onSaveVehicles
}: DepositViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Aktif' | 'Selesai' | 'Semua'>('Aktif');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [withdrawalError, setWithdrawalError] = useState<string | null>(null);
  
  // Withdrawal Form Modal States
  const [activeDepositForWithdrawal, setActiveDepositForWithdrawal] = useState<Deposit | null>(null);
  const [withdrawalItems, setWithdrawalItems] = useState<{ [materialId: string]: number }>({});
  const [recipientName, setRecipientName] = useState('');
  const [driverName, setDriverName] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [withdrawalNotes, setWithdrawalNotes] = useState('');
  
  // View Details Modal State
  const [selectedDepositForHistory, setSelectedDepositForHistory] = useState<Deposit | null>(null);

  // Print state for Withdrawal Receipt (Surat Jalan Pengambilan)
  const [printingWithdrawal, setPrintingWithdrawal] = useState<{ deposit: Deposit, withdrawal: WithdrawalLog } | null>(null);

  // Filtered deposits
  const filteredDeposits = useMemo(() => {
    return deposits.filter(dep => {
      const matchesSearch = 
        dep.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (dep.invoiceNumber && dep.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
        dep.items.some(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesStatus = 
        statusFilter === 'Semua' || 
        dep.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [deposits, searchQuery, statusFilter]);

  // Statistics
  const stats = useMemo(() => {
    let totalDepositsCount = deposits.length;
    let activeDepositsCount = deposits.filter(d => d.status === 'Aktif').length;
    let completedDepositsCount = deposits.filter(d => d.status === 'Selesai').length;
    
    let totalDepositedItemsCount = 0;
    let totalWithdrawnItemsCount = 0;
    
    deposits.forEach(d => {
      d.items.forEach(i => {
        totalDepositedItemsCount += i.totalQty;
        totalWithdrawnItemsCount += i.withdrawnQty;
      });
    });

    return {
      totalDepositsCount,
      activeDepositsCount,
      completedDepositsCount,
      totalDepositedItemsCount,
      totalWithdrawnItemsCount,
      remainingItemsCount: totalDepositedItemsCount - totalWithdrawnItemsCount
    };
  }, [deposits]);

  const [savedVehicles, setSavedVehicles] = useState<SavedFleetVehicle[]>(() =>
    loadSavedVehicles(config)
  );

  // Handle open withdrawal modal (auto-fill saved default vehicle/driver)
  const openWithdrawalModal = (dep: Deposit) => {
    const latestFleet = loadSavedVehicles(config);
    setSavedVehicles(latestFleet);
    const defFleet = getDefaultVehicle(latestFleet);

    setActiveDepositForWithdrawal(dep);
    const initialQtys: { [materialId: string]: number } = {};
    dep.items.forEach(i => {
      initialQtys[i.materialId] = 0; // default input is 0
    });
    setWithdrawalItems(initialQtys);
    setRecipientName(dep.customerName || '');
    setDriverName(defFleet?.driverName || '');
    setVehicleNumber(defFleet?.vehicleNumber || '');
    setWithdrawalNotes('');
    setWithdrawalError(null);
  };

  // Submit withdrawal (pengambilan barang dicicil atau sekaligus -> langsung potong stok inventaris produk!)
  const handleWithdrawalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDepositForWithdrawal) return;
    setWithdrawalError(null);

    const itemsToWithdraw: WithdrawalItemDetail[] = [];
    const baseDeductByMaterial: Record<string, number> = {};
    let totalQtyToWithdraw = 0;
    let errorMsg: string | null = null;

    activeDepositForWithdrawal.items.forEach(i => {
      const inputQty = withdrawalItems[i.materialId] || 0;
      const remaining = i.totalQty - i.withdrawnQty;

      if (inputQty < 0) {
        errorMsg = `Jumlah pengambilan ${i.name} tidak boleh negatif!`;
        return;
      }

      if (inputQty > remaining) {
        errorMsg = `Jumlah pengambilan ${i.name} (${inputQty}) melebihi sisa titipan (${remaining} ${i.unit})!`;
        return;
      }

      if (inputQty > 0) {
        const mat = materials.find(m => m.id === i.materialId);
        const factor =
          i.conversionFactor ||
          mat?.conversions?.find(c => c.unitName === i.unit)?.conversionFactor ||
          1;
        itemsToWithdraw.push({
          materialId: i.materialId,
          name: i.name,
          unit: i.unit,
          quantity: inputQty,
          conversionFactor: factor,
        });
        baseDeductByMaterial[i.materialId] = (baseDeductByMaterial[i.materialId] || 0) + inputQty * factor;
        totalQtyToWithdraw += inputQty;
      }
    });

    if (errorMsg) {
      setWithdrawalError(errorMsg);
      return;
    }

    if (totalQtyToWithdraw === 0) {
      setWithdrawalError("Silakan masukkan jumlah barang yang ingin diambil (minimal 1 barang).");
      return;
    }

    if (!recipientName.trim()) {
      setWithdrawalError("Nama penerima barang wajib diisi!");
      return;
    }

    // Auto-remember newly entered vehicle plate & driver for future withdrawals
    if (vehicleNumber.trim()) {
      const nextFleet = upsertSavedVehicle(savedVehicles, {
        vehicleNumber: vehicleNumber.trim().toUpperCase(),
        driverName: driverName.trim(),
      });
      setSavedVehicles(nextFleet);
      onSaveVehicles?.(nextFleet);
    }

    // Create withdrawal log entry with per-item installment details
    const newLogId = 'wd_' + Date.now();
    const newLog: WithdrawalLog = {
      id: newLogId,
      date: new Date().toISOString(),
      quantity: totalQtyToWithdraw,
      items: itemsToWithdraw,
      recipientName: recipientName.trim(),
      driverName: driverName.trim() || undefined,
      vehicleNumber: vehicleNumber.trim().toUpperCase() || undefined,
      notes: withdrawalNotes.trim() || undefined
    };

    // 1. Deduct physical inventory stock for withdrawn installment quantities
    if (setMaterials) {
      setMaterials(prev =>
        prev.map(m => {
          const deductBase = baseDeductByMaterial[m.id] || 0;
          if (deductBase <= 0) return m;
          return {
            ...m,
            stock: Math.max(0, Number((m.stock - deductBase).toFixed(4))),
          };
        })
      );
    }

    // 2. Update the deposit in global state
    const updatedDeposits = deposits.map(dep => {
      if (dep.id !== activeDepositForWithdrawal.id) return dep;

      const updatedItems = dep.items.map(item => {
        const withdrawQty = withdrawalItems[item.materialId] || 0;
        return {
          ...item,
          withdrawnQty: item.withdrawnQty + withdrawQty
        };
      });

      const isFullyWithdrawn = updatedItems.every(i => i.withdrawnQty === i.totalQty);

      return {
        ...dep,
        items: updatedItems,
        withdrawals: [newLog, ...dep.withdrawals],
        status: (isFullyWithdrawn ? 'Selesai' : 'Aktif') as 'Aktif' | 'Selesai',
        notes: `Pengambilan terakhir pada ${new Date().toLocaleDateString('id-ID')}.`
      };
    });

    setDeposits(updatedDeposits);
    
    // Offer to print receipt immediately
    const completedDepositObj = updatedDeposits.find(d => d.id === activeDepositForWithdrawal.id)!;
    setPrintingWithdrawal({
      deposit: completedDepositObj,
      withdrawal: newLog
    });

    setActiveDepositForWithdrawal(null);
  };

  // Render printed withdrawal receipt (thermal / paper slip)
  if (printingWithdrawal) {
    const { deposit, withdrawal } = printingWithdrawal;
    return (
      <div className="max-w-lg mx-auto py-4 sm:py-6 space-y-4 print:py-0 print:space-y-0">
        <div className="bg-white p-6 sm:p-8 border border-gray-200 shadow-lg font-mono text-xs rounded-2xl relative space-y-6 print:border-none print:shadow-none print:p-0">

        <div className="text-center pb-4 border-b border-dashed border-gray-300">
          <h2 className="font-sans font-black text-lg text-slate-900 tracking-tight">TB. ERINA</h2>
          <p className="text-[9px] text-gray-500 uppercase font-sans font-semibold mt-1">Surat Jalan / Bukti Pengambilan Titipan</p>
          <p className="text-[9px] text-gray-400 font-sans">Sleman, D.I. Yogyakarta</p>
        </div>

        <div className="space-y-1.5 py-2">
          <div className="flex justify-between">
            <span>No. Dokumen:</span>
            <span className="font-bold">{withdrawal.id.toUpperCase()}</span>
          </div>
          <div className="flex justify-between">
            <span>Invoice Asal:</span>
            <span>{deposit.invoiceNumber}</span>
          </div>
          <div className="flex justify-between">
            <span>Waktu Ambil:</span>
            <span>{new Date(withdrawal.date).toLocaleString('id-ID')}</span>
          </div>
          <div className="flex justify-between">
            <span>Konsumen:</span>
            <span className="font-bold">{deposit.customerName}</span>
          </div>
          {deposit.customerPhone && (
            <div className="flex justify-between">
              <span>Telepon:</span>
              <span>{deposit.customerPhone}</span>
            </div>
          )}
        </div>

        <div className="border-t border-b border-dashed border-gray-300 py-3 space-y-2">
          <div className="grid grid-cols-12 font-bold text-[10px] text-gray-500 uppercase">
            <span className="col-span-8">Nama Barang</span>
            <span className="col-span-4 text-right">Diambil</span>
          </div>
          <div className="space-y-1.5">
            {withdrawal.items && withdrawal.items.length > 0 ? (
              withdrawal.items.map((wItem, index) => (
                <div key={index} className="grid grid-cols-12 text-[11px]">
                  <div className="col-span-8 font-sans font-medium text-slate-800">
                    {wItem.name}
                  </div>
                  <div className="col-span-4 text-right font-bold text-orange-600 font-mono">
                    {wItem.quantity} {wItem.unit}
                  </div>
                </div>
              ))
            ) : (
              deposit.items.map((item, index) => (
                <div key={index} className="grid grid-cols-12 text-[11px]">
                  <div className="col-span-8 font-sans font-medium text-slate-800">
                    {item.name}
                  </div>
                  <div className="col-span-4 text-right font-bold text-orange-600 font-mono">
                    {item.totalQty - item.withdrawnQty === 0 ? 'Lunas' : `${item.withdrawnQty} / ${item.totalQty} ${item.unit}`}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="space-y-1 py-1 text-[10px] text-slate-600 bg-slate-50 p-3 rounded-xl border">
          <div className="font-bold text-slate-700 font-sans mb-1 uppercase tracking-wider text-[8px]">Keterangan Pengiriman / Penerima:</div>
          <div className="flex justify-between">
            <span>Penerima:</span>
            <span className="font-bold text-slate-800">{withdrawal.recipientName}</span>
          </div>
          {withdrawal.driverName && (
            <div className="flex justify-between">
              <span>Sopir Toko:</span>
              <span>{withdrawal.driverName}</span>
            </div>
          )}
          {withdrawal.vehicleNumber && (
            <div className="flex justify-between">
              <span>No. Kendaraan:</span>
              <span className="font-mono">{withdrawal.vehicleNumber}</span>
            </div>
          )}
          {withdrawal.notes && (
            <div className="mt-1 pt-1 border-t border-gray-200">
              <span className="italic text-gray-500">"{withdrawal.notes}"</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 text-center pt-8 border-t border-dashed border-gray-200 font-sans text-[10px]">
          <div>
            <p className="text-gray-400 mb-10">Penerima Barang,</p>
            <p className="font-bold border-b border-gray-300 pb-1 max-w-[120px] mx-auto">{withdrawal.recipientName}</p>
          </div>
          <div>
            <p className="text-gray-400 mb-10">Hormat Kami (Kasir),</p>
            <p className="font-bold border-b border-gray-300 pb-1 max-w-[120px] mx-auto">TB. ERINA</p>
          </div>
        </div>

        <div className="text-center text-[9px] text-gray-400 pt-4">
          <p>Terima kasih atas kerja samanya.</p>
          <p className="mt-0.5">Simpan dokumen ini sebagai tanda bukti resmi.</p>
        </div>
        </div>

        {/* Tombol Aksi di Bawah Lembar Tampilan Cetak */}
        <div className="print:hidden flex flex-col sm:flex-row gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 py-3 px-4 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-2xl font-black text-xs flex items-center justify-center gap-2 transition-colors shadow-md shadow-blue-600/20 cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Cetak Surat Jalan
          </button>
          <button
            type="button"
            onClick={() => setPrintingWithdrawal(null)}
            className="sm:w-40 py-3 px-4 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-2xs cursor-pointer"
          >
            <Undo2 className="w-4 h-4" /> Kembali
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-sans font-black text-2xl text-slate-900 tracking-tight">Layanan "Beli Titip" Toko</h2>
          <p className="text-xs text-slate-500 mt-1">
            Pantau dan kelola barang belanjaan konsumen yang dititipkan di toko untuk diambil atau dikirim bertahap.
          </p>
        </div>
      </div>

      {/* Bento Grid Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/50 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mb-2 block">Aktif Dititipkan</span>
          <div className="flex items-end justify-between">
            <span className="font-sans font-black text-2xl text-slate-900 leading-none">{stats.activeDepositsCount} Nota</span>
            <span className="text-xs text-orange-500 font-bold bg-orange-50 px-2.5 py-0.5 rounded-lg">Belum Ambil</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/50 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mb-2 block">Sudah Lunas Diambil</span>
          <div className="flex items-end justify-between">
            <span className="font-sans font-black text-2xl text-emerald-600 leading-none">{stats.completedDepositsCount} Nota</span>
            <span className="text-xs text-emerald-600 font-bold bg-emerald-50 px-2.5 py-0.5 rounded-lg">Lengkap</span>
          </div>
        </div>

        <div className="bg-orange-500 p-5 rounded-2xl border border-orange-600 shadow-md flex flex-col justify-between text-white">
          <span className="text-[10px] font-bold text-white/80 uppercase tracking-tighter mb-2 block">Volume Sisa Titipan</span>
          <div className="flex items-end justify-between">
            <span className="font-sans font-black text-2xl leading-none">{stats.remainingItemsCount} Item</span>
            <span className="text-[9px] bg-white/20 px-2 py-0.5 rounded font-extrabold uppercase tracking-wider">Di Gudang</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/50 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mb-2 block">Rasio Pengambilan</span>
          <div className="flex items-end justify-between">
            <span className="font-sans font-black text-xl md:text-2xl text-slate-800 leading-none">
              {stats.totalDepositedItemsCount > 0 
                ? ((stats.totalWithdrawnItemsCount / stats.totalDepositedItemsCount) * 100).toFixed(0) 
                : 0}%
            </span>
            <span className="text-[10px] text-slate-500 font-medium">Terdistribusi</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/50 shadow-sm flex flex-col md:flex-row items-center gap-4 justify-between">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Cari titipan berdasarkan nama konsumen, nomor invoice, atau nama barang..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-slate-50/50"
          />
        </div>

        <div className="flex border border-slate-200 bg-slate-50 p-1 rounded-xl w-full md:w-auto shrink-0">
          {(['Aktif', 'Selesai', 'Semua'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`flex-1 md:flex-initial px-4 py-1.5 rounded-lg text-xs font-bold transition-all
                ${statusFilter === tab
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200/50'
                  : 'text-slate-500 hover:text-slate-900'
                }
              `}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Deposits List */}
      <div className="space-y-4">
        {filteredDeposits.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-slate-200/50 shadow-xs flex flex-col items-center justify-center">
            <ClipboardList className="w-12 h-12 text-slate-300 mb-3" />
            <div className="font-bold text-slate-700">Tidak ada data titipan</div>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">
              Tidak ada catatan titipan barang yang cocok dengan penyaringan atau kriteria pencarian Anda.
            </p>
          </div>
        ) : (
          filteredDeposits.map(dep => {
            const isExpanded = expandedId === dep.id;
            const remainingCount = dep.items.reduce((sum, i) => sum + (i.totalQty - i.withdrawnQty), 0);
            const isFinished = dep.status === 'Selesai';

            return (
              <div 
                key={dep.id} 
                className="bg-white rounded-2xl border border-slate-200/60 shadow-xs overflow-hidden transition-all hover:border-slate-300/80"
              >
                {/* Accordion Trigger Header */}
                <div 
                  onClick={() => setExpandedId(isExpanded ? null : dep.id)}
                  className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 cursor-pointer select-none bg-slate-50/20 hover:bg-slate-50/50 transition-colors"
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-sans font-black text-sm text-slate-900">{dep.customerName}</span>
                      <span className="font-mono text-xs font-semibold text-slate-400">({dep.invoiceNumber})</span>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider
                        ${isFinished 
                          ? 'bg-emerald-100 text-emerald-700' 
                          : 'bg-orange-100 text-orange-700'
                        }
                      `}>
                        {dep.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {new Date(dep.date).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </span>
                      <span className="font-semibold text-slate-700">
                        {dep.items.length} Macam Barang • Sisa {remainingCount} Unit
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-3 sm:pt-0">
                    <div className="text-right">
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Total Pengambilan</span>
                      <span className="text-xs font-bold text-slate-700">
                        {dep.withdrawals.length} Kali Ambil
                      </span>
                    </div>
                    <div>
                      {isExpanded ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                    </div>
                  </div>
                </div>

                {/* Accordion Expand Body */}
                {isExpanded && (
                  <div className="border-t border-slate-100 p-5 space-y-6">
                    {/* Items Bento Blocks */}
                    <div>
                      <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-3">Detail Barang Titipan:</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {dep.items.map((item, index) => {
                          const takenPercent = (item.withdrawnQty / item.totalQty) * 100;
                          const remains = item.totalQty - item.withdrawnQty;

                          return (
                            <div key={index} className="p-4 rounded-xl border border-slate-200/60 bg-slate-50/30 flex flex-col justify-between space-y-3">
                              <div className="flex justify-between items-start">
                                <div className="max-w-[70%]">
                                  <span className="font-bold text-xs text-slate-800 block leading-tight">{item.name}</span>
                                  <span className="text-[9px] text-slate-400 font-bold mt-1 block">UNIT: {item.unit.toUpperCase()}</span>
                                </div>
                                <span className="font-sans font-black text-sm text-slate-700 font-mono">
                                  {remains === 0 ? 'LUNAS' : `${remains} ${item.unit} sisa`}
                                </span>
                              </div>

                              {/* Progress bar */}
                              <div className="space-y-1">
                                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden flex">
                                  <div 
                                    className="bg-emerald-500 h-full rounded-full transition-all duration-300" 
                                    style={{ width: `${takenPercent}%` }}
                                  ></div>
                                </div>
                                <div className="flex justify-between text-[10px] text-slate-500">
                                  <span>Sudah diambil: {item.withdrawnQty}</span>
                                  <span>Total: {item.totalQty}</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Action buttons & withdrawal history */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2 border-t border-slate-100">
                      {/* Left: Withdraw Action */}
                      <div className="lg:col-span-1 bg-slate-50 p-4 rounded-xl border flex flex-col justify-between">
                        <div>
                          <h5 className="font-bold text-xs text-slate-800 uppercase tracking-wider mb-1">Ambil / Kirim Titipan</h5>
                          <p className="text-[10px] text-slate-500 leading-relaxed mb-4">
                            Catat penarikan barang titipan oleh konsumen, sopir, atau perwakilan proyek. Anda dapat menarik sebagian atau seluruhnya sekaligus.
                          </p>
                        </div>

                        {!isFinished ? (
                          <button
                            onClick={() => openWithdrawalModal(dep)}
                            className="w-full py-2 bg-orange-500 hover:bg-orange-600 text-white font-black rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm shadow-orange-500/10 cursor-pointer"
                          >
                            <PackageCheck className="w-4 h-4" /> Ambil Barang Sekarang
                          </button>
                        ) : (
                          <div className="p-3 bg-emerald-50 text-emerald-800 text-center rounded-xl font-bold text-xs border border-emerald-100 flex items-center justify-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Semua Barang Sudah Diambil
                          </div>
                        )}
                      </div>

                      {/* Right: Withdrawal History Logs */}
                      <div className="lg:col-span-2 space-y-3">
                        <h5 className="font-bold text-[10px] text-slate-400 uppercase tracking-widest block">Riwayat Pengambilan Berjalan:</h5>
                        {dep.withdrawals.length === 0 ? (
                          <p className="text-xs text-slate-400 italic py-4 text-center">Belum pernah ada riwayat pengambilan.</p>
                        ) : (
                          <div className="max-h-52 overflow-y-auto space-y-2.5 pr-1">
                            {dep.withdrawals.map((log) => (
                              <div key={log.id} className="p-3 bg-white rounded-xl border border-slate-100 flex items-start gap-3 justify-between">
                                <div className="space-y-1 flex-1">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-xs font-bold text-slate-800">{log.recipientName}</span>
                                    <span className="text-[10px] text-slate-400 font-medium">
                                      {new Date(log.date).toLocaleString('id-ID', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}
                                    </span>
                                  </div>
                                  <div className="flex gap-4 text-[10px] text-slate-500 font-semibold">
                                    {log.driverName && (
                                      <span className="flex items-center gap-1">
                                        <User className="w-3.5 h-3.5" /> Sopir: {log.driverName}
                                      </span>
                                    )}
                                    {log.vehicleNumber && (
                                      <span className="flex items-center gap-1 font-mono">
                                        <Truck className="w-3.5 h-3.5" /> {log.vehicleNumber}
                                      </span>
                                    )}
                                  </div>
                                  {log.notes && (
                                    <p className="text-[10px] text-slate-400 italic mt-1 font-sans">
                                      "{log.notes}"
                                    </p>
                                  )}
                                </div>

                                <div className="flex flex-col items-end gap-2 shrink-0">
                                  <span className="px-2 py-0.5 bg-orange-50 text-orange-700 rounded text-[10px] font-bold font-mono">
                                    +{log.quantity} Unit
                                  </span>
                                  <button
                                    onClick={() => setPrintingWithdrawal({ deposit: dep, withdrawal: log })}
                                    className="p-1 hover:bg-slate-100 text-blue-600 hover:text-blue-700 rounded transition-colors flex items-center gap-1 text-[9px] font-bold"
                                    title="Cetak Surat Jalan"
                                  >
                                    <Printer className="w-3.5 h-3.5" /> Surat Jalan
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      {/* Withdrawal Form Modal overlay */}
      {activeDepositForWithdrawal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200 animate-scale-up">
            <div className="bg-slate-900 text-white p-6">
              <h3 className="font-sans font-black text-lg tracking-tight">Formulir Penarikan Titipan</h3>
              <p className="text-xs text-slate-400 mt-1">
                Konsumen: {activeDepositForWithdrawal.customerName} ({activeDepositForWithdrawal.invoiceNumber})
              </p>
            </div>

            <form onSubmit={handleWithdrawalSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
              {withdrawalError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{withdrawalError}</span>
                </div>
              )}

              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-[11px] text-blue-900">
                Pengambilan barang (cicilan / bertahap) akan langsung memotong stok fisik di <strong>Inventaris Toko</strong> sesuai jumlah yang diambil sekarang.
              </div>

              {/* Item quantities input */}
              <div className="space-y-3">
                <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block">Jumlah Barang yang Diambil:</label>
                <div className="space-y-3.5 max-h-52 overflow-y-auto pr-1">
                  {activeDepositForWithdrawal.items.map((item) => {
                    const remains = item.totalQty - item.withdrawnQty;
                    if (remains === 0) return null; // fully taken, hide
                    const mat = materials.find(m => m.id === item.materialId);

                    return (
                      <div key={item.materialId} className="p-3 bg-slate-50 border rounded-xl flex items-center justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <span className="font-bold text-xs text-slate-800 block truncate">{item.name}</span>
                          <span className="text-[10px] text-slate-500 font-semibold block mt-0.5">
                            Sisa Titip: {remains} {item.unit}
                            {mat ? ` · Stok Gudang: ${mat.stock} ${mat.unit}` : ''}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            max={remains}
                            value={withdrawalItems[item.materialId] || ''}
                            onChange={(e) => setWithdrawalItems(prev => ({
                              ...prev,
                              [item.materialId]: parseInt(e.target.value) || 0
                            }))}
                            placeholder="0"
                            className="w-20 px-2 py-1 bg-white border border-slate-200 rounded-lg text-center font-mono font-bold text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
                          />
                          <span className="text-xs text-slate-500 font-bold w-12">{item.unit}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recipient Details */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block">Informasi Penerima & Pengiriman:</label>

                {savedVehicles.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold text-slate-500 mr-1">Armada Tersimpan:</span>
                    {savedVehicles.map((v) => {
                      const active =
                        vehicleNumber.trim().toUpperCase() === v.vehicleNumber.trim().toUpperCase();
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => {
                            setVehicleNumber(v.vehicleNumber);
                            setDriverName(v.driverName);
                          }}
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer ${
                            active
                              ? 'bg-orange-500 text-white border-orange-500'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <span className="font-mono">{v.vehicleNumber}</span> · {v.driverName}
                        </button>
                      );
                    })}
                  </div>
                )}
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 font-bold uppercase block">Nama Penerima/Pengambil: *</span>
                    <input
                      type="text"
                      required
                      placeholder="Bpk. Joko / Mandor Sugeng"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 font-bold uppercase block">Sopir Toko (Jika dikirim):</span>
                    <input
                      type="text"
                      placeholder="Slamet / Pak No"
                      value={driverName}
                      onChange={(e) => setDriverName(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 font-bold uppercase block">No. Plat Kendaraan:</span>
                    <input
                      type="text"
                      placeholder="AB 1234 EX"
                      value={vehicleNumber}
                      onChange={(e) => setVehicleNumber(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500 uppercase font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 font-bold uppercase block">Keterangan / Catatan Tambahan:</span>
                    <input
                      type="text"
                      placeholder="Ambil sisa 10 sak pakai motor bajaj"
                      value={withdrawalNotes}
                      onChange={(e) => setWithdrawalNotes(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="pt-4 flex gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveDepositForWithdrawal(null)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-black rounded-xl text-xs transition-colors shadow-md shadow-orange-500/10"
                >
                  Simpan Pengambilan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
