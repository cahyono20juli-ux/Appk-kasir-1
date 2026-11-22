import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { 
  FileSpreadsheet, Upload, Download, CheckCircle2, AlertTriangle, 
  Trash2, ShieldAlert, Lock, ArrowRight, Eye, RefreshCw, FileCheck, 
  Calendar, User, Truck, DollarSign, Package, Filter, Search, ChevronDown, ChevronUp, Check, KeyRound
} from 'lucide-react';
import { Material, Customer, Transaction, TransactionItem, PaymentMethod, UserAccount } from '../types';
import { toRupiah } from './ReceiptModal';

interface BulkUploadViewProps {
  materials: Material[];
  setMaterials: React.Dispatch<React.SetStateAction<Material[]>>;
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  transactions: Transaction[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  currentUser: UserAccount;
  onNavigateToReports: () => void;
  onOpenSwitchUser?: () => void;
}

interface ParsedRow {
  rowNumber: number;
  invoiceNumber: string;
  date: string;
  customerName: string;
  customerPhone?: string;
  customerAddress?: string;
  materialCode?: string;
  materialName: string;
  unit: string;
  quantity: number;
  sellingPrice: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  amountPaid: number;
  isDelivered: boolean;
  vehicleNumber?: string;
  driverName?: string;
  notes?: string;
  matchedMaterial?: Material;
  status: 'valid' | 'warning' | 'error';
  validationMessage?: string;
}

export default function BulkUploadView({
  materials,
  setMaterials,
  customers,
  setCustomers,
  transactions,
  setTransactions,
  currentUser,
  onNavigateToReports,
  onOpenSwitchUser
}: BulkUploadViewProps) {
  // Check authorization: Must be owner OR have 'bulk_upload' in allowedTabs
  const hasAccess = currentUser.role === 'owner' || currentUser.allowedTabs.includes('bulk_upload');

  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [parsedTransactions, setParsedTransactions] = useState<Transaction[]>([]);
  const [rawRows, setRawRows] = useState<ParsedRow[]>([]);
  const [importSummary, setImportSummary] = useState<{
    totalInvoices: number;
    totalItems: number;
    totalRevenue: number;
    totalCost: number;
    totalProfit: number;
    creditTotal: number;
  } | null>(null);

  // Import configuration flags
  const [autoDeductStock, setAutoDeductStock] = useState(true);
  const [autoRegisterCustomers, setAutoRegisterCustomers] = useState(true);
  const [autoUpdateDebt, setAutoUpdateDebt] = useState(true);

  // Filter & Search in Preview
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'cash' | 'transfer' | 'piutang'>('all');
  const [expandedInvoice, setExpandedInvoice] = useState<string | null>(null);

  // Success state
  const [uploadSuccess, setUploadSuccess] = useState<{
    invoiceCount: number;
    itemCount: number;
    revenue: number;
    stockDeducted: boolean;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // If user does not have permission, show security restricted view
  if (!hasAccess) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4">
        <div className="bg-white rounded-3xl p-8 border border-red-100 shadow-xl text-center space-y-6">
          <div className="w-16 h-16 bg-red-50 text-red-600 rounded-3xl flex items-center justify-center mx-auto border border-red-100">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-black uppercase tracking-wider px-3 py-1 bg-red-100 text-red-700 rounded-full">
              Akses Dibatasi (Otorisasi Khusus)
            </span>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">
              Fitur Upload Masal Excel Memerlukan Izin
            </h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
              Hanya pengguna dengan izin otorisasi khusus dari Owner Bangunan POS yang dapat melakukan upload masal data penjualan untuk menjaga integritas pembukuan dan stok toko.
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 max-w-sm mx-auto text-left space-y-2">
            <div className="text-[11px] text-slate-400 font-bold uppercase">Akun Pengguna Saat Ini:</div>
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800 text-sm">{currentUser.username}</span>
              <span className="text-[10px] bg-slate-200 text-slate-700 font-bold px-2 py-0.5 rounded-full uppercase">
                {currentUser.role}
              </span>
            </div>
            <p className="text-[10px] text-slate-400 italic">
              Status: Tidak memiliki hak akses "Upload Masal Transaksi (Excel)".
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            {onOpenSwitchUser && (
              <button
                onClick={onOpenSwitchUser}
                className="w-full sm:w-auto px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
              >
                <KeyRound className="w-4 h-4" />
                <span>Ganti Akun Pengguna (PIN)</span>
              </button>
            )}
            <button
              onClick={onNavigateToReports}
              className="w-full sm:w-auto px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors"
            >
              Kembali ke Laporan
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 1. Generate & Download Excel Sample Template
  const handleDownloadTemplate = (format: 'xlsx' | 'csv' = 'xlsx') => {
    // Headers matching the store's operations
    const headers = [
      'No_Faktur',
      'Tanggal',
      'Nama_Konsumen',
      'No_HP_Konsumen',
      'Alamat_Konsumen',
      'Kode_Barang',
      'Nama_Barang',
      'Satuan',
      'Qty',
      'Harga_Satuan',
      'Diskon_Item',
      'Metode_Pembayaran',
      'Jumlah_Dibayar',
      'Status_Kirim',
      'No_Polisi',
      'Nama_Sopir',
      'Catatan'
    ];

    // Realistic sample rows based on Bangunan POS building materials
    const sampleRows = [
      [
        'INV-20261015-001',
        '2026-10-15',
        'Bpk. Joko Susilo (Kontraktor)',
        '081234567890',
        'Jl. Merdeka Barat No. 45, Sleman',
        'SEMEN-TR-50',
        'Semen Tiga Roda 50kg',
        'sak',
        20,
        68000,
        0,
        'Piutang',
        500000,
        'Kirim',
        'AB 1234 EX',
        'Slamet',
        'Pengiriman pagi, sisa masuk piutang'
      ],
      [
        'INV-20261015-001', // Same invoice number = grouped into same transaction
        '2026-10-15',
        'Bpk. Joko Susilo (Kontraktor)',
        '081234567890',
        'Jl. Merdeka Barat No. 45, Sleman',
        'BESI-10-SNI',
        'Besi Beton 10mm SNI Full',
        'batang',
        15,
        78000,
        0,
        'Piutang',
        0,
        'Kirim',
        'AB 1234 EX',
        'Slamet',
        'Muatan bareng semen'
      ],
      [
        'INV-20261015-002',
        '2026-10-15',
        'Ibu Erni Rahmawati',
        '085789123456',
        'Perum Gading Indah Blok C-12',
        'CAT-DULUX-5K',
        'Cat Tembok Dulux Weathershield Putih 5kg',
        'pail',
        2,
        320000,
        10000,
        'Cash',
        630000,
        'Bawa Sendiri',
        '',
        '',
        'Lunas bawa mobil pribadi'
      ],
      [
        'INV-20261015-003',
        '2026-10-15',
        'Konsumen Umum (Tunai)',
        '',
        '',
        'PAKU-K-3INC',
        'Paku Kayu 3 inch',
        'kg',
        5,
        22000,
        0,
        'Transfer',
        110000,
        'Bawa Sendiri',
        '',
        '',
        'Transfer BCA'
      ]
    ];

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([headers, ...sampleRows]);

    // Set column widths for readability
    ws['!cols'] = [
      { wch: 18 }, // No_Faktur
      { wch: 12 }, // Tanggal
      { wch: 28 }, // Nama_Konsumen
      { wch: 15 }, // No_HP_Konsumen
      { wch: 30 }, // Alamat_Konsumen
      { wch: 15 }, // Kode_Barang
      { wch: 36 }, // Nama_Barang
      { wch: 8 },  // Satuan
      { wch: 8 },  // Qty
      { wch: 14 }, // Harga_Satuan
      { wch: 12 }, // Diskon_Item
      { wch: 18 }, // Metode_Pembayaran
      { wch: 14 }, // Jumlah_Dibayar
      { wch: 14 }, // Status_Kirim
      { wch: 12 }, // No_Polisi
      { wch: 14 }, // Nama_Sopir
      { wch: 30 }, // Catatan
    ];

    XLSX.utils.book_append_sheet(wb, ws, 'Template_Transaksi');

    if (format === 'csv') {
      XLSX.writeFile(wb, 'Template_Upload_Transaksi_BangunanPOS.csv', { bookType: 'csv' });
    } else {
      XLSX.writeFile(wb, 'Template_Upload_Transaksi_BangunanPOS.xlsx', { bookType: 'xlsx' });
    }
  };

  // 2. Parse Uploaded Excel File
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setIsProcessing(true);
    setUploadSuccess(null);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = evt.target?.result;
        const workbook = XLSX.read(data, { type: 'binary', cellDates: true });
        
        // Read first sheet
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Convert to array of objects
        const rawJson: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

        if (rawJson.length === 0) {
          alert('File Excel kosong atau tidak memiliki baris data!');
          setIsProcessing(false);
          return;
        }

        processExcelData(rawJson);
      } catch (err) {
        console.error('Error parsing Excel:', err);
        alert('Gagal membaca file Excel. Pastikan format kolom sesuai template.');
        setIsProcessing(false);
      }
    };

    reader.readAsBinaryString(selectedFile);
  };

  // Helper to normalize column names
  const getCol = (row: any, ...aliases: string[]): any => {
    for (const key of Object.keys(row)) {
      const cleanKey = key.toLowerCase().replace(/[^a-z0-9]/g, '');
      for (const alias of aliases) {
        const cleanAlias = alias.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (cleanKey === cleanAlias) {
          return row[key];
        }
      }
    }
    return '';
  };

  // Process rows into grouped transactions
  const processExcelData = (data: any[]) => {
    const parsedRows: ParsedRow[] = [];
    const groupedByInvoice = new Map<string, ParsedRow[]>();

    data.forEach((row, idx) => {
      // Extract fields with flexible aliases
      const rawInvoice = String(getCol(row, 'no_faktur', 'nofaktur', 'invoice', 'nomorfaktur', 'no_inv') || '').trim();
      const rawDate = getCol(row, 'tanggal', 'date', 'waktu', 'tgl');
      const customerName = String(getCol(row, 'nama_konsumen', 'namakonsumen', 'konsumen', 'pelanggan', 'customer') || 'Konsumen Umum (Tunai)').trim();
      const customerPhone = String(getCol(row, 'no_hp', 'nohp', 'telepon', 'phone', 'hp') || '').trim();
      const customerAddress = String(getCol(row, 'alamat', 'alamatkonsumen', 'address') || '').trim();
      
      const materialCode = String(getCol(row, 'kode_barang', 'kodebarang', 'kode', 'sku') || '').trim();
      const materialName = String(getCol(row, 'nama_barang', 'namabarang', 'material', 'item', 'produk') || '').trim();
      const unit = String(getCol(row, 'satuan', 'unit') || 'pcs').trim();
      
      const rawQty = getCol(row, 'qty', 'jumlah', 'kuantitas', 'quantity');
      const quantity = Math.max(1, Number(rawQty) || 1);
      
      const rawPrice = getCol(row, 'harga_satuan', 'hargasatuan', 'harga', 'hargajual', 'price');
      const sellingPrice = Math.max(0, Number(rawPrice) || 0);
      
      const rawDiscount = getCol(row, 'diskon_item', 'diskon', 'potongan', 'discount');
      const discount = Math.max(0, Number(rawDiscount) || 0);

      const rawPayment = String(getCol(row, 'metode_pembayaran', 'metodepembayaran', 'metode', 'pembayaran', 'payment') || 'Cash').trim();
      let paymentMethod: PaymentMethod = 'Cash';
      if (rawPayment.toLowerCase().includes('trans')) {
        paymentMethod = 'Transfer';
      } else if (rawPayment.toLowerCase().includes('piutang') || rawPayment.toLowerCase().includes('kredit') || rawPayment.toLowerCase().includes('bon')) {
        paymentMethod = 'Piutang';
      }

      const totalItem = Math.max(0, (quantity * sellingPrice) - discount);
      const rawPaid = getCol(row, 'jumlah_dibayar', 'jumlahdibayar', 'bayar', 'dibayar', 'amount_paid');
      const amountPaid = rawPaid !== '' ? Number(rawPaid) : (paymentMethod === 'Piutang' ? 0 : totalItem);

      const statusKirim = String(getCol(row, 'status_kirim', 'statuskirim', 'kirim', 'dikirim', 'is_delivered') || '').toLowerCase();
      const isDelivered = statusKirim.includes('kirim') || statusKirim.includes('ya') || statusKirim.includes('true');

      const vehicleNumber = String(getCol(row, 'no_polisi', 'nopolisi', 'plat', 'plat_nomor', 'kendaraan') || '').trim();
      const driverName = String(getCol(row, 'nama_sopir', 'namasopir', 'sopir', 'driver') || '').trim();
      const notes = String(getCol(row, 'catatan', 'keterangan', 'notes') || '').trim();

      // Format date safely
      let formattedDate = new Date().toISOString();
      if (rawDate instanceof Date && !isNaN(rawDate.getTime())) {
        formattedDate = rawDate.toISOString();
      } else if (typeof rawDate === 'string' && rawDate.trim()) {
        const parsedD = new Date(rawDate);
        if (!isNaN(parsedD.getTime())) {
          formattedDate = parsedD.toISOString();
        }
      }

      // Check material match in catalog
      let matched = materials.find(m => 
        (materialCode && m.code.toLowerCase() === materialCode.toLowerCase()) ||
        (materialName && m.name.toLowerCase() === materialName.toLowerCase())
      );

      // Invoice grouping key (if blank, generate unique one per row)
      const invoiceKey = rawInvoice || `INV-IMP-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(idx + 1).padStart(3, '0')}`;

      const parsedRow: ParsedRow = {
        rowNumber: idx + 2, // Excel 1-based + 1 for header
        invoiceNumber: invoiceKey,
        date: formattedDate,
        customerName,
        customerPhone: customerPhone || undefined,
        customerAddress: customerAddress || undefined,
        materialCode: materialCode || (matched ? matched.code : undefined),
        materialName: materialName || (matched ? matched.name : `Barang Baris ${idx + 1}`),
        unit: unit || (matched ? matched.unit : 'pcs'),
        quantity,
        sellingPrice: sellingPrice > 0 ? sellingPrice : (matched ? matched.sellingPrice : 0),
        discount,
        total: totalItem,
        paymentMethod,
        amountPaid,
        isDelivered,
        vehicleNumber: vehicleNumber || undefined,
        driverName: driverName || undefined,
        notes: notes || undefined,
        matchedMaterial: matched,
        status: matched ? 'valid' : 'warning',
        validationMessage: matched 
          ? `Sesuai inventaris (${matched.name})` 
          : 'Barang tidak ada di katalog stok; HPP akan diestimasi 85%'
      };

      parsedRows.push(parsedRow);

      if (!groupedByInvoice.has(invoiceKey)) {
        groupedByInvoice.set(invoiceKey, []);
      }
      groupedByInvoice.get(invoiceKey)!.push(parsedRow);
    });

    setRawRows(parsedRows);

    // Build actual Transaction objects
    const compiledTransactions: Transaction[] = [];
    let grandRevenue = 0;
    let grandCost = 0;
    let grandItems = 0;
    let grandCredit = 0;

    groupedByInvoice.forEach((rows, invNum) => {
      const first = rows[0];
      
      // Match customer
      const matchedCust = customers.find(c => 
        c.name.toLowerCase() === first.customerName.toLowerCase() ||
        (first.customerPhone && c.phone === first.customerPhone)
      );

      const items: TransactionItem[] = rows.map((r, i) => {
        const hpp = r.matchedMaterial 
          ? r.matchedMaterial.purchasePrice 
          : Math.round(r.sellingPrice * 0.85); // fallback estimated HPP

        return {
          materialId: r.matchedMaterial ? r.matchedMaterial.id : `custom_imp_${Date.now()}_${i}`,
          name: r.materialName,
          unit: r.unit,
          quantity: r.quantity,
          purchasePrice: hpp,
          sellingPrice: r.sellingPrice,
          discount: r.discount,
          total: r.total
        };
      });

      const txRevenue = items.reduce((sum, item) => sum + item.total, 0);
      const txCost = items.reduce((sum, item) => sum + (item.purchasePrice * item.quantity), 0);
      const txQty = items.reduce((sum, item) => sum + item.quantity, 0);

      // Determine payment & debt
      const txPaymentMethod = first.paymentMethod;
      const txAmountPaid = first.amountPaid > 0 ? first.amountPaid : (txPaymentMethod === 'Piutang' ? 0 : txRevenue);
      const txChange = Math.max(0, txAmountPaid - txRevenue);
      const txDebt = Math.max(0, txRevenue - txAmountPaid);

      if (txPaymentMethod === 'Piutang' || txDebt > 0) {
        grandCredit += txDebt;
      }

      grandRevenue += txRevenue;
      grandCost += txCost;
      grandItems += txQty;

      compiledTransactions.push({
        id: `tx_imp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        invoiceNumber: invNum,
        date: first.date,
        customerId: matchedCust ? matchedCust.id : null,
        customerName: first.customerName,
        customerPhone: first.customerPhone || (matchedCust ? matchedCust.phone : undefined),
        customerAddress: first.customerAddress || (matchedCust ? matchedCust.address : undefined),
        items,
        totalRevenue: txRevenue,
        totalCost: txCost,
        paymentMethod: txPaymentMethod,
        amountPaid: txAmountPaid,
        change: txChange,
        isDelivered: first.isDelivered,
        vehicleNumber: first.vehicleNumber,
        driverName: first.driverName,
        notes: first.notes
      });
    });

    setParsedTransactions(compiledTransactions);
    setImportSummary({
      totalInvoices: compiledTransactions.length,
      totalItems: grandItems,
      totalRevenue: grandRevenue,
      totalCost: grandCost,
      totalProfit: grandRevenue - grandCost,
      creditTotal: grandCredit
    });

    setIsProcessing(false);
  };

  // 3. Commit Transactions to the Store Database
  const handleCommitImport = () => {
    if (parsedTransactions.length === 0) return;

    const confirmMsg = `Konfirmasi Impor Masal:\n` +
      `- Jumlah Transaksi: ${parsedTransactions.length} faktur\n` +
      `- Total Omset: ${toRupiah(importSummary?.totalRevenue || 0)}\n` +
      `- Potong Stok Otomatis: ${autoDeductStock ? 'YA' : 'TIDAK'}\n` +
      `- Daftarkan Konsumen Baru: ${autoRegisterCustomers ? 'YA' : 'TIDAK'}\n\n` +
      `Lanjutkan proses impor ke database toko Bangunan POS?`;

    if (!window.confirm(confirmMsg)) return;

    // 1. Update Materials (Stock deduction if enabled)
    let updatedMaterials = [...materials];
    if (autoDeductStock) {
      parsedTransactions.forEach(tx => {
        tx.items.forEach(item => {
          const matIndex = updatedMaterials.findIndex(m => m.id === item.materialId);
          if (matIndex >= 0) {
            updatedMaterials[matIndex] = {
              ...updatedMaterials[matIndex],
              stock: Math.max(0, updatedMaterials[matIndex].stock - item.quantity)
            };
          }
        });
      });
      setMaterials(updatedMaterials);
    }

    // 2. Update Customers (Register new & adjust debt)
    let updatedCustomers = [...customers];
    parsedTransactions.forEach(tx => {
      const debtAmount = Math.max(0, tx.totalRevenue - tx.amountPaid);
      const isCredit = tx.paymentMethod === 'Piutang' || debtAmount > 0;

      const custIndex = updatedCustomers.findIndex(c => 
        c.name.toLowerCase() === tx.customerName.toLowerCase() ||
        (tx.customerPhone && c.phone === tx.customerPhone)
      );

      if (custIndex >= 0) {
        if (autoUpdateDebt && isCredit) {
          updatedCustomers[custIndex] = {
            ...updatedCustomers[custIndex],
            debt: (updatedCustomers[custIndex].debt || 0) + debtAmount
          };
        }
      } else if (autoRegisterCustomers && tx.customerName !== 'Konsumen Umum (Tunai)') {
        // Register new customer
        const newCust: Customer = {
          id: `cust_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          name: tx.customerName,
          phone: tx.customerPhone || '-',
          address: tx.customerAddress || '-',
          debt: (autoUpdateDebt && isCredit) ? debtAmount : 0
        };
        updatedCustomers.push(newCust);
        // Link customerId in transaction
        tx.customerId = newCust.id;
      }
    });
    setCustomers(updatedCustomers);

    // 3. Add Transactions to Database
    setTransactions(prev => [...parsedTransactions, ...prev]);

    // Show success summary
    setUploadSuccess({
      invoiceCount: parsedTransactions.length,
      itemCount: importSummary?.totalItems || 0,
      revenue: importSummary?.totalRevenue || 0,
      stockDeducted: autoDeductStock
    });

    // Reset temporary states
    setParsedTransactions([]);
    setRawRows([]);
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Reset current selection
  const handleReset = () => {
    setFile(null);
    setParsedTransactions([]);
    setRawRows([]);
    setImportSummary(null);
    setUploadSuccess(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Filter preview transactions
  const filteredPreview = parsedTransactions.filter(tx => {
    const matchesSearch = 
      tx.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.items.some(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesFilter = 
      filterStatus === 'all' ? true :
      filterStatus === 'cash' ? tx.paymentMethod === 'Cash' :
      filterStatus === 'transfer' ? tx.paymentMethod === 'Transfer' :
      tx.paymentMethod === 'Piutang';

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-sans">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
              <FileSpreadsheet className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">
              Upload Masal Transaksi Penjualan (Excel)
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Import puluhan nota transaksi sekaligus melalui file Excel (.xlsx, .xls) atau CSV. Sistem otomatis menghitung omset, modal HPP, laba kotor, serta memotong stok gudang.
          </p>
        </div>

        {/* Access Granted Badge & Actions */}
        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Akses Diberikan: {currentUser.username}</span>
          </div>

          <button
            onClick={onNavigateToReports}
            className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors"
          >
            Lihat Laporan
          </button>
        </div>
      </div>

      {/* Success Notification */}
      {uploadSuccess && (
        <div className="p-5 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl text-white shadow-xl space-y-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <Check className="w-6 h-6 text-white stroke-[3]" />
              </div>
              <div>
                <h3 className="font-black text-base">Berhasil Mengimpor Transaksi Penjualan!</h3>
                <p className="text-xs text-emerald-100">
                  Sebanyak <strong>{uploadSuccess.invoiceCount} faktur penjualan</strong> ({uploadSuccess.itemCount} item barang) telah ditambahkan ke database Bangunan POS.
                </p>
              </div>
            </div>
            <button
              onClick={() => setUploadSuccess(null)}
              className="text-white/80 hover:text-white text-xs font-bold px-2 py-1 bg-white/10 rounded-lg"
            >
              Tutup
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-white/20 text-xs">
            <div>
              <span className="text-emerald-200 block text-[10px]">Total Omset Ditambahkan:</span>
              <span className="font-black font-mono text-sm">{toRupiah(uploadSuccess.revenue)}</span>
            </div>
            <div>
              <span className="text-emerald-200 block text-[10px]">Stok Inventaris:</span>
              <span className="font-bold">{uploadSuccess.stockDeducted ? 'Otomatis Terpotong' : 'Tidak Dipotong'}</span>
            </div>
            <div>
              <span className="text-emerald-200 block text-[10px]">Status Laba Rugi:</span>
              <span className="font-bold">Terupdate Real-Time</span>
            </div>
            <div className="flex items-center justify-end">
              <button
                onClick={onNavigateToReports}
                className="px-3 py-1.5 bg-white text-emerald-800 font-black rounded-lg text-xs hover:bg-emerald-50 transition-colors shadow-xs"
              >
                Buka Laporan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bento Grid: Step 1 & Step 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Card 1: Template Download & Column Guide */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-orange-100 text-orange-600 rounded-lg flex items-center justify-center font-black text-xs">
                1
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900">Unduh Format Template Excel</h3>
                <span className="text-[10px] text-slate-400 font-bold uppercase">Standar Toko Bangunan</span>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Gunakan template resmi Bangunan POS agar kolom data sesuai dan terbaca otomatis oleh sistem kasir.
            </p>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-[11px] space-y-1.5 text-slate-600">
              <div className="font-bold text-slate-800 text-[11px] mb-1">Kolom Utama yang Didukung:</div>
              <ul className="list-disc list-inside space-y-0.5 text-[10px] text-slate-500">
                <li><code className="text-orange-600 font-semibold font-mono">No_Faktur</code> (otomatis gabung item jika nomor sama)</li>
                <li><code className="text-orange-600 font-semibold font-mono">Tanggal</code>, <code className="text-orange-600 font-semibold font-mono">Nama_Konsumen</code>, <code className="text-orange-600 font-semibold font-mono">No_HP</code></li>
                <li><code className="text-orange-600 font-semibold font-mono">Nama_Barang</code>, <code className="text-orange-600 font-semibold font-mono">Qty</code>, <code className="text-orange-600 font-semibold font-mono">Harga_Satuan</code></li>
                <li><code className="text-orange-600 font-semibold font-mono">Metode_Pembayaran</code> (Cash / Transfer / Piutang)</li>
                <li><code className="text-orange-600 font-semibold font-mono">Status_Kirim</code>, <code className="text-orange-600 font-semibold font-mono">No_Polisi</code>, <code className="text-orange-600 font-semibold font-mono">Nama_Sopir</code></li>
              </ul>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-2">
            <button
              id="btn-download-excel-template"
              onClick={() => handleDownloadTemplate('xlsx')}
              className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
            >
              <Download className="w-4 h-4" /> Unduh Template .XLSX
            </button>
            <button
              id="btn-download-csv-template"
              onClick={() => handleDownloadTemplate('csv')}
              className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1 transition-colors"
            >
              .CSV
            </button>
          </div>
        </div>

        {/* Card 2: File Dropzone & Configuration */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center font-black text-xs">
                  2
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">Pilih / Seret File Excel Penjualan</h3>
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Mendukung .xlsx, .xls, .csv</span>
                </div>
              </div>

              {file && (
                <button
                  onClick={handleReset}
                  className="text-xs text-red-500 hover:text-red-700 font-bold flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Ganti File
                </button>
              )}
            </div>

            {/* Dropzone area */}
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[160px]
                ${file 
                  ? 'border-emerald-400 bg-emerald-50/30' 
                  : 'border-slate-300 hover:border-orange-400 bg-slate-50/50 hover:bg-orange-50/20'
                }
              `}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileUpload}
                className="hidden"
              />

              {file ? (
                <div className="space-y-2">
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto">
                    <FileCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="font-bold text-sm text-slate-900 block">{file.name}</span>
                    <span className="text-[11px] text-slate-500">{(file.size / 1024).toFixed(1)} KB • Klik untuk ganti file</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center mx-auto">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="font-bold text-sm text-slate-800 block">Klik untuk memilih file Excel atau seret ke sini</span>
                    <span className="text-[11px] text-slate-400">File format Microsoft Excel (.xlsx / .xls) atau teks (.csv)</span>
                  </div>
                </div>
              )}
            </div>

            {/* Checkbox Options */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              <label className="flex items-start gap-2 p-2.5 bg-slate-50 hover:bg-slate-100/70 rounded-xl border border-slate-200/60 cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={autoDeductStock}
                  onChange={(e) => setAutoDeductStock(e.target.checked)}
                  className="rounded text-orange-600 focus:ring-orange-500 mt-0.5"
                />
                <div>
                  <span className="font-bold text-slate-800 block text-[11px]">Potong Stok Gudang</span>
                  <span className="text-[10px] text-slate-500 block">Kurangi sisa stok fisik material sesuai qty yang terjual</span>
                </div>
              </label>

              <label className="flex items-start gap-2 p-2.5 bg-slate-50 hover:bg-slate-100/70 rounded-xl border border-slate-200/60 cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={autoRegisterCustomers}
                  onChange={(e) => setAutoRegisterCustomers(e.target.checked)}
                  className="rounded text-orange-600 focus:ring-orange-500 mt-0.5"
                />
                <div>
                  <span className="font-bold text-slate-800 block text-[11px]">Daftarkan Konsumen Baru</span>
                  <span className="text-[10px] text-slate-500 block">Simpan otomatis ke buku pelanggan jika belum ada</span>
                </div>
              </label>

              <label className="flex items-start gap-2 p-2.5 bg-slate-50 hover:bg-slate-100/70 rounded-xl border border-slate-200/60 cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={autoUpdateDebt}
                  onChange={(e) => setAutoUpdateDebt(e.target.checked)}
                  className="rounded text-orange-600 focus:ring-orange-500 mt-0.5"
                />
                <div>
                  <span className="font-bold text-slate-800 block text-[11px]">Catat Piutang Konsumen</span>
                  <span className="text-[10px] text-slate-500 block">Update saldo tagihan jika transaksi kredit atau kurang bayar</span>
                </div>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Step 3: Preview & Confirmation Section */}
      {parsedTransactions.length > 0 && importSummary && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-md space-y-6">
          {/* Summary Metric Cards */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 bg-emerald-100 text-emerald-700 rounded-lg flex items-center justify-center font-black text-xs">
                  3
                </span>
                <div>
                  <h3 className="font-bold text-base text-slate-900">
                    Pratinjau Data Penjualan ({parsedTransactions.length} Faktur / {rawRows.length} Baris Item)
                  </h3>
                  <span className="text-[11px] text-slate-400">
                    Periksa ringkasan sebelum menyimpan secara permanen ke database toko
                  </span>
                </div>
              </div>

              {/* Commit Button Top */}
              <button
                id="btn-commit-import-top"
                onClick={handleCommitImport}
                className="px-5 py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black rounded-xl text-xs flex items-center justify-center gap-2 shadow-md shadow-orange-500/20 transition-all transform active:scale-95"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Simpan {parsedTransactions.length} Transaksi ke Database</span>
              </button>
            </div>

            {/* Bento Metric Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Total Faktur</span>
                <span className="text-base font-black text-slate-900 font-mono">{importSummary.totalInvoices} Nota</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Total Qty Barang</span>
                <span className="text-base font-black text-slate-900 font-mono">{importSummary.totalItems} Unit</span>
              </div>

              <div className="p-3 bg-orange-50 rounded-xl border border-orange-200/60">
                <span className="text-[10px] text-orange-700 font-bold uppercase block">Total Omset</span>
                <span className="text-base font-black text-orange-600 font-mono">{toRupiah(importSummary.totalRevenue)}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Modal (HPP)</span>
                <span className="text-base font-black text-slate-700 font-mono">{toRupiah(importSummary.totalCost)}</span>
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200/60">
                <span className="text-[10px] text-emerald-700 font-bold uppercase block">Laba Kotor</span>
                <span className="text-base font-black text-emerald-600 font-mono">{toRupiah(importSummary.totalProfit)}</span>
              </div>

              <div className="p-3 bg-red-50 rounded-xl border border-red-200/60">
                <span className="text-[10px] text-red-700 font-bold uppercase block">Piutang Baru</span>
                <span className="text-base font-black text-red-600 font-mono">{toRupiah(importSummary.creditTotal)}</span>
              </div>
            </div>
          </div>

          {/* Search & Filter Controls */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Cari No Faktur, Konsumen, atau Barang..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div className="flex items-center gap-1.5 w-full sm:w-auto">
              <span className="text-[11px] font-bold text-slate-500">Filter Metode:</span>
              {(['all', 'cash', 'transfer', 'piutang'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFilterStatus(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors
                    ${filterStatus === f 
                      ? 'bg-slate-900 text-white' 
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                    }
                  `}
                >
                  {f === 'all' ? 'Semua' : f}
                </button>
              ))}
            </div>
          </div>

          {/* Table of Parsed Transactions */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white font-bold border-b border-slate-800">
                  <th className="p-3 w-10 text-center">#</th>
                  <th className="p-3">No. Faktur</th>
                  <th className="p-3">Tanggal</th>
                  <th className="p-3">Konsumen</th>
                  <th className="p-3">Rincian Barang</th>
                  <th className="p-3 text-center">Metode</th>
                  <th className="p-3 text-right">Total Tagihan</th>
                  <th className="p-3 text-center">Logistik</th>
                  <th className="p-3 text-center">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {filteredPreview.map((tx, idx) => {
                  const isExpanded = expandedInvoice === tx.invoiceNumber;
                  const isCredit = tx.paymentMethod === 'Piutang' || (tx.totalRevenue > tx.amountPaid);
                  
                  return (
                    <React.Fragment key={tx.id}>
                      <tr className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-3 text-center text-slate-400 font-mono text-[11px]">{idx + 1}</td>
                        <td className="p-3 font-mono font-bold text-slate-900">
                          {tx.invoiceNumber}
                        </td>
                        <td className="p-3 text-slate-500 whitespace-nowrap text-[11px]">
                          {new Date(tx.date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </td>
                        <td className="p-3">
                          <span className="font-bold text-slate-900 block">{tx.customerName}</span>
                          {tx.customerPhone && (
                            <span className="text-[10px] text-slate-400 block font-mono">{tx.customerPhone}</span>
                          )}
                        </td>
                        <td className="p-3">
                          <span className="font-bold text-slate-800">
                            {tx.items.length} item ({tx.items.reduce((s, i) => s + i.quantity, 0)} unit)
                          </span>
                          <span className="text-[10px] text-slate-400 block truncate max-w-[200px]">
                            {tx.items.map(i => `${i.name} (${i.quantity})`).join(', ')}
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider
                            ${tx.paymentMethod === 'Cash' 
                              ? 'bg-emerald-100 text-emerald-800' 
                              : tx.paymentMethod === 'Transfer' 
                                ? 'bg-blue-100 text-blue-800' 
                                : 'bg-red-100 text-red-800'
                            }
                          `}>
                            {tx.paymentMethod}
                          </span>
                          {isCredit && (
                            <span className="text-[9px] text-red-600 block mt-0.5 font-bold">
                              Hutang: {toRupiah(tx.totalRevenue - tx.amountPaid)}
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-right font-black font-mono text-slate-900">
                          {toRupiah(tx.totalRevenue)}
                        </td>
                        <td className="p-3 text-center">
                          {tx.isDelivered ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded">
                              <Truck className="w-3 h-3" />
                              <span>{tx.driverName || 'Armada'}</span>
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-400">Bawa Sendiri</span>
                          )}
                        </td>
                        <td className="p-3 text-center">
                          <button
                            onClick={() => setExpandedInvoice(isExpanded ? null : tx.invoiceNumber)}
                            className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-600 transition-colors"
                          >
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                        </td>
                      </tr>

                      {/* Expanded Items Drawer */}
                      {isExpanded && (
                        <tr className="bg-slate-50/90">
                          <td colSpan={9} className="p-4 border-t border-slate-200">
                            <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-2">
                              <div className="font-bold text-[11px] text-slate-800 flex items-center justify-between">
                                <span>Rincian Barang Faktur {tx.invoiceNumber}:</span>
                                {tx.notes && <span className="text-slate-400 italic font-normal">Catatan: {tx.notes}</span>}
                              </div>
                              <table className="w-full text-left text-[11px]">
                                <thead>
                                  <tr className="border-b border-slate-100 text-slate-400">
                                    <th className="py-1">Nama Material</th>
                                    <th className="py-1 text-center">Qty</th>
                                    <th className="py-1 text-right">Harga Jual</th>
                                    <th className="py-1 text-right">Estimasi HPP</th>
                                    <th className="py-1 text-right">Diskon</th>
                                    <th className="py-1 text-right">Subtotal</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {tx.items.map((item, i) => (
                                    <tr key={i} className="border-b border-slate-50">
                                      <td className="py-1.5 font-bold text-slate-800">
                                        {item.name}
                                        <span className="text-[9px] text-slate-400 ml-1.5">({item.unit})</span>
                                      </td>
                                      <td className="py-1.5 text-center font-mono">{item.quantity}</td>
                                      <td className="py-1.5 text-right font-mono">{toRupiah(item.sellingPrice)}</td>
                                      <td className="py-1.5 text-right font-mono text-slate-500">{toRupiah(item.purchasePrice)}</td>
                                      <td className="py-1.5 text-right font-mono text-red-500">
                                        {item.discount > 0 ? `-${toRupiah(item.discount)}` : '0'}
                                      </td>
                                      <td className="py-1.5 text-right font-black font-mono text-slate-900">{toRupiah(item.total)}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Commit Button Bottom */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-200">
            <button
              onClick={handleReset}
              className="px-4 py-2 text-xs text-slate-500 hover:text-slate-800 font-bold transition-colors"
            >
              Batalkan & Pilih File Lain
            </button>

            <button
              id="btn-commit-import-bottom"
              onClick={handleCommitImport}
              className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 transition-all transform active:scale-95"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>Konfirmasi & Simpan {parsedTransactions.length} Transaksi ke Database Toko</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
