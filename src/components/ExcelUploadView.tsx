import React, { useState, useRef } from 'react';
import { 
  FileUp, Download, CheckCircle2, AlertTriangle, ShieldAlert, 
  FileSpreadsheet, ArrowRight, Trash2, Eye, RefreshCw, 
  Layers, DollarSign, Package, Users, Truck, Info, Lock
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { Material, Customer, Transaction, TransactionItem, PaymentMethod, UserAccount } from '../types';
import { toRupiah } from './ReceiptModal';

interface ExcelUploadViewProps {
  materials: Material[];
  setMaterials: React.Dispatch<React.SetStateAction<Material[]>>;
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  transactions: Transaction[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  currentUser: UserAccount;
  onNavigateToReports?: () => void;
}

interface ParsedRow {
  invoiceNumber: string;
  date: string;
  customerName: string;
  customerPhone?: string;
  customerAddress?: string;
  itemCode?: string;
  itemName: string;
  unit: string;
  quantity: number;
  sellingPrice: number;
  purchasePrice?: number;
  discount: number;
  paymentMethod: string;
  amountPaid?: number;
  driverName?: string;
  vehicleNumber?: string;
  notes?: string;
  isValid: boolean;
  validationError?: string;
}

export default function ExcelUploadView({
  materials,
  setMaterials,
  customers,
  setCustomers,
  transactions,
  setTransactions,
  currentUser,
  onNavigateToReports
}: ExcelUploadViewProps) {
  // Permission verification: Only owner or users explicitly granted upload access
  const isAuthorized = currentUser.role === 'owner' || 
    currentUser.allowedTabs?.includes('excel_upload') || 
    currentUser.allowedTabs?.includes('bulk_upload');

  const [fileName, setFileName] = useState<string | null>(null);
  const [parsedRows, setParsedRows] = useState<ParsedRow[]>([]);
  const [previewTransactions, setPreviewTransactions] = useState<Transaction[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [importSuccess, setImportSuccess] = useState<{
    txCount: number;
    itemCount: number;
    revenue: number;
    materialsUpdated: number;
    customersUpdated: number;
  } | null>(null);

  // Settings for import
  const [deductStock, setDeductStock] = useState<boolean>(true);
  const [autoAddCustomer, setAutoAddCustomer] = useState<boolean>(true);
  const [recordDebt, setRecordDebt] = useState<boolean>(true);

  const [selectedTxDetail, setSelectedTxDetail] = useState<Transaction | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Generate & Download Template Excel (.xlsx)
  const handleDownloadTemplate = () => {
    const templateData = [
      {
        "No Faktur": "INV-20261015-001",
        "Tanggal (YYYY-MM-DD)": "2026-10-15 08:30",
        "Nama Konsumen": "Bpk. Joko Susilo (Kontraktor)",
        "No HP Konsumen": "081234567890",
        "Alamat Proyek": "Jl. Merdeka Barat No. 45, Sleman",
        "Kode Barang": "SEMEN-TR-50",
        "Nama Barang": "Semen Tiga Roda 50kg",
        "Satuan": "sak",
        "Jumlah Qty": 25,
        "Harga Satuan": 68000,
        "Diskon Satuan": 0,
        "Metode Bayar (Cash/Transfer/Piutang)": "Cash",
        "Nominal Dibayar": 1700000,
        "Sopir / Driver": "Slamet",
        "No Polisi Kendaraan": "AB 1234 EX",
        "Catatan Proyek": "Cor sloof lantai 2 ruko"
      },
      {
        "No Faktur": "INV-20261015-001",
        "Tanggal (YYYY-MM-DD)": "2026-10-15 08:30",
        "Nama Konsumen": "Bpk. Joko Susilo (Kontraktor)",
        "No HP Konsumen": "081234567890",
        "Alamat Proyek": "Jl. Merdeka Barat No. 45, Sleman",
        "Kode Barang": "PASIR-MERAPI",
        "Nama Barang": "Pasir Merapi Hitam",
        "Satuan": "m3",
        "Jumlah Qty": 2,
        "Harga Satuan": 250000,
        "Diskon Satuan": 0,
        "Metode Bayar (Cash/Transfer/Piutang)": "Cash",
        "Nominal Dibayar": 1700000,
        "Sopir / Driver": "Slamet",
        "No Polisi Kendaraan": "AB 1234 EX",
        "Catatan Proyek": "Cor sloof lantai 2 ruko"
      },
      {
        "No Faktur": "INV-20261015-002",
        "Tanggal (YYYY-MM-DD)": "2026-10-15 10:15",
        "Nama Konsumen": "Ibu Erni Rahmawati",
        "No HP Konsumen": "085789123456",
        "Alamat Proyek": "Perum Gading Indah Blok C-12, Kaliurang",
        "Kode Barang": "CAT-DULUX-PUTIH",
        "Nama Barang": "Cat Tembok Dulux Putih 5kg",
        "Satuan": "pail",
        "Jumlah Qty": 4,
        "Harga Satuan": 145000,
        "Diskon Satuan": 5000,
        "Metode Bayar (Cash/Transfer/Piutang)": "Transfer",
        "Nominal Dibayar": 560000,
        "Sopir / Driver": "Bambang",
        "No Polisi Kendaraan": "AB 8888 BB",
        "Catatan Proyek": "Renovasi kamar depan"
      },
      {
        "No Faktur": "INV-20261015-003",
        "Tanggal (YYYY-MM-DD)": "2026-10-15 13:45",
        "Nama Konsumen": "Haji Mustofa (Toko Bangun Jaya)",
        "No HP Konsumen": "089987654321",
        "Alamat Proyek": "Jl. Palagan Tentara Pelajar Km. 9",
        "Kode Barang": "BESI-10-SNI",
        "Nama Barang": "Besi Beton 10mm SNI (BJKU)",
        "Satuan": "batang",
        "Jumlah Qty": 30,
        "Harga Satuan": 85000,
        "Diskon Satuan": 0,
        "Metode Bayar (Cash/Transfer/Piutang)": "Piutang",
        "Nominal Dibayar": 1000000,
        "Sopir / Driver": "Anto",
        "No Polisi Kendaraan": "AB 9012 CC",
        "Catatan Proyek": "DP 1jt, sisa piutang tempo 14 hari"
      }
    ];

    const ws = XLSX.utils.json_to_sheet(templateData);
    
    // Set auto column width
    ws['!cols'] = [
      { wch: 18 }, // No Faktur
      { wch: 18 }, // Tanggal
      { wch: 28 }, // Nama Konsumen
      { wch: 15 }, // No HP
      { wch: 32 }, // Alamat
      { wch: 18 }, // Kode Barang
      { wch: 28 }, // Nama Barang
      { wch: 10 }, // Satuan
      { wch: 12 }, // Jumlah Qty
      { wch: 14 }, // Harga Satuan
      { wch: 14 }, // Diskon
      { wch: 16 }, // Metode Bayar
      { wch: 16 }, // Nominal Dibayar
      { wch: 16 }, // Sopir
      { wch: 18 }, // No Polisi
      { wch: 30 }  // Catatan
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Format Transaksi Penjualan");

    // Add Instructions sheet
    const instructions = [
      { "PANDUAN PENGISIAN TEMPLATE EXCEL BANGUNAN POS": "" },
      { "PANDUAN PENGISIAN TEMPLATE EXCEL BANGUNAN POS": "1. Baris yang memiliki 'No Faktur' yang SAMA akan digabungkan menjadi 1 nota transaksi penjualan." },
      { "PANDUAN PENGISIAN TEMPLATE EXCEL BANGUNAN POS": "2. Kode Barang atau Nama Barang akan dicocokkan otomatis dengan master inventaris Bangunan POS." },
      { "PANDUAN PENGISIAN TEMPLATE EXCEL BANGUNAN POS": "3. Jika stok barang terdaftar, stok gudang akan otomatis dipotong sesuai Qty yang diunggah." },
      { "PANDUAN PENGISIAN TEMPLATE EXCEL BANGUNAN POS": "4. Metode bayar yang didukung: Cash, Transfer, atau Piutang." },
      { "PANDUAN PENGISIAN TEMPLATE EXCEL BANGUNAN POS": "5. Jika metode bayar 'Piutang', sisa belum bayar (Total - Nominal Dibayar) otomatis ditambahkan ke saldo hutang konsumen." },
      { "PANDUAN PENGISIAN TEMPLATE EXCEL BANGUNAN POS": "6. Simpan file dalam format .xlsx atau .xls atau .csv sebelum diunggah." }
    ];
    const wsGuide = XLSX.utils.json_to_sheet(instructions);
    wsGuide['!cols'] = [{ wch: 90 }];
    XLSX.utils.book_append_sheet(wb, wsGuide, "Petunjuk Pengisian");

    XLSX.writeFile(wb, "Template_Upload_Transaksi_Bangunan_POS.xlsx");
  };

  // Helper to normalize keys from messy excel headers
  const normalizeKey = (key: string): string => {
    return key.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
  };

  // Process uploaded Excel file
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setIsProcessing(true);
    setImportSuccess(null);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const buffer = evt.target?.result;
        const wb = XLSX.read(buffer, { type: 'array' });
        const firstSheetName = wb.SheetNames[0];
        const ws = wb.Sheets[firstSheetName];
        const rawJson: any[] = XLSX.utils.sheet_to_json(ws);

        if (!rawJson || rawJson.length === 0) {
          alert('File Excel kosong atau tidak memiliki data baris transaksi!');
          setIsProcessing(false);
          return;
        }

        // Parse and validate rows
        const parsed: ParsedRow[] = [];
        
        rawJson.forEach((row, idx) => {
          // Normalize row keys
          const normRow: Record<string, any> = {};
          Object.keys(row).forEach(k => {
            normRow[normalizeKey(k)] = row[k];
          });

          // Extract fields with fallbacks
          const invoiceNumber = normRow['nofaktur'] || normRow['invoice'] || normRow['faktur'] || `INV-IMP-${Date.now()}-${idx + 1}`;
          
          let dateStr = normRow['tanggal'] || normRow['tanggalyyyymmdd'] || normRow['date'] || new Date().toISOString();
          // Handle excel serial dates if any
          if (typeof dateStr === 'number') {
            const excelEpoch = new Date(1899, 11, 30);
            dateStr = new Date(excelEpoch.getTime() + dateStr * 86400000).toISOString();
          } else if (typeof dateStr === 'string' && !dateStr.includes('T')) {
            // Check if string like "2026-10-15 08:30"
            const d = new Date(dateStr);
            if (!isNaN(d.getTime())) {
              dateStr = d.toISOString();
            } else {
              dateStr = new Date().toISOString();
            }
          }

          const customerName = (normRow['namakonsumen'] || normRow['konsumen'] || normRow['pelanggan'] || normRow['namapelanggan'] || 'Umum / Walk-in').toString().trim();
          const customerPhone = (normRow['nohpkonsumen'] || normRow['nohppelanggan'] || normRow['phone'] || normRow['nohp'] || '').toString().trim();
          const customerAddress = (normRow['alamatproyek'] || normRow['alamat'] || normRow['address'] || '').toString().trim();

          const itemCode = (normRow['kodebarang'] || normRow['sku'] || normRow['kode'] || '').toString().trim();
          const itemName = (normRow['namabarang'] || normRow['item'] || normRow['nama'] || normRow['barang'] || '').toString().trim();
          const unit = (normRow['satuan'] || normRow['unit'] || 'pcs').toString().trim();
          const quantity = Number(normRow['jumlahqty'] || normRow['jumlah'] || normRow['qty'] || normRow['kuantitas'] || 1);
          const sellingPrice = Number(normRow['hargasatuan'] || normRow['harga'] || normRow['price'] || 0);
          const discount = Number(normRow['diskonsatuan'] || normRow['diskon'] || normRow['potongan'] || 0);

          let paymentMethod = (normRow['metodebayar'] || normRow['metodebayarcashtransferpiutang'] || normRow['metodepembayaran'] || normRow['payment'] || 'Cash').toString().trim();
          if (paymentMethod.toLowerCase().includes('transfer')) paymentMethod = 'Transfer';
          else if (paymentMethod.toLowerCase().includes('piutang') || paymentMethod.toLowerCase().includes('kredit') || paymentMethod.toLowerCase().includes('tempo')) paymentMethod = 'Piutang';
          else paymentMethod = 'Cash';

          const amountPaid = normRow['nominaldibayar'] !== undefined ? Number(normRow['nominaldibayar']) : undefined;
          const driverName = (normRow['sopirdriver'] || normRow['sopir'] || normRow['driver'] || '').toString().trim();
          const vehicleNumber = (normRow['nopolisikendaraan'] || normRow['nopolisi'] || normRow['plat'] || '').toString().trim();
          const notes = (normRow['catatanproyek'] || normRow['catatan'] || normRow['notes'] || '').toString().trim();

          // Validation
          let isValid = true;
          let validationError = '';

          if (!itemName) {
            isValid = false;
            validationError = 'Nama barang tidak boleh kosong';
          } else if (isNaN(quantity) || quantity <= 0) {
            isValid = false;
            validationError = 'Qty harus berupa angka lebih dari 0';
          } else if (isNaN(sellingPrice) || sellingPrice < 0) {
            isValid = false;
            validationError = 'Harga satuan tidak valid';
          }

          parsed.push({
            invoiceNumber,
            date: dateStr,
            customerName,
            customerPhone: customerPhone || undefined,
            customerAddress: customerAddress || undefined,
            itemCode: itemCode || undefined,
            itemName,
            unit,
            quantity,
            sellingPrice,
            discount,
            paymentMethod,
            amountPaid,
            driverName: driverName || undefined,
            vehicleNumber: vehicleNumber || undefined,
            notes: notes || undefined,
            isValid,
            validationError
          });
        });

        setParsedRows(parsed);

        // Group rows into Transactions
        const invoiceGroups: Record<string, ParsedRow[]> = {};
        parsed.forEach(row => {
          if (!invoiceGroups[row.invoiceNumber]) {
            invoiceGroups[row.invoiceNumber] = [];
          }
          invoiceGroups[row.invoiceNumber].push(row);
        });

        const compiledTx: Transaction[] = [];

        Object.keys(invoiceGroups).forEach(invNum => {
          const rows = invoiceGroups[invNum];
          const firstRow = rows[0];

          // Match customer
          const matchedCust = customers.find(c => 
            c.name.toLowerCase() === firstRow.customerName.toLowerCase() ||
            (firstRow.customerPhone && c.phone === firstRow.customerPhone)
          );

          // Build transaction items
          const items: TransactionItem[] = rows.map((r, itemIdx) => {
            // Find in catalog
            const matchedMat = materials.find(m => 
              (r.itemCode && m.code.toLowerCase() === r.itemCode.toLowerCase()) ||
              m.name.toLowerCase() === r.itemName.toLowerCase()
            );

            const purchasePrice = matchedMat ? matchedMat.purchasePrice : Math.round(r.sellingPrice * 0.82); // default 82% HPP if unknown
            const lineTotal = Math.max(0, (r.sellingPrice - r.discount) * r.quantity);

            return {
              materialId: matchedMat ? matchedMat.id : `mat_temp_${Date.now()}_${itemIdx}`,
              name: r.itemName,
              unit: matchedMat ? matchedMat.unit : r.unit,
              quantity: r.quantity,
              purchasePrice: purchasePrice,
              sellingPrice: r.sellingPrice,
              discount: r.discount,
              total: lineTotal
            };
          });

          const totalRevenue = items.reduce((sum, item) => sum + item.total, 0);
          const totalCost = items.reduce((sum, item) => sum + (item.purchasePrice * item.quantity), 0);

          let paymentMethod: PaymentMethod = 'Cash';
          if (firstRow.paymentMethod === 'Transfer') paymentMethod = 'Transfer';
          if (firstRow.paymentMethod === 'Piutang') paymentMethod = 'Piutang';

          const amountPaid = firstRow.amountPaid !== undefined 
            ? firstRow.amountPaid 
            : (paymentMethod === 'Piutang' ? 0 : totalRevenue);
            
          const change = Math.max(0, amountPaid - totalRevenue);

          compiledTx.push({
            id: `tx_imported_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
            invoiceNumber: invNum,
            date: firstRow.date,
            customerId: matchedCust ? matchedCust.id : null,
            customerName: firstRow.customerName,
            customerPhone: firstRow.customerPhone || matchedCust?.phone,
            customerAddress: firstRow.customerAddress || matchedCust?.address,
            items,
            totalRevenue,
            totalCost,
            paymentMethod,
            amountPaid,
            change,
            isDelivered: !!(firstRow.driverName || firstRow.vehicleNumber),
            driverName: firstRow.driverName,
            vehicleNumber: firstRow.vehicleNumber,
            notes: firstRow.notes ? `[Import Excel] ${firstRow.notes}` : '[Import Excel]'
          });
        });

        setPreviewTransactions(compiledTx);
        setIsProcessing(false);
      } catch (err) {
        console.error(err);
        alert(`Gagal membaca berkas Excel: ${err instanceof Error ? err.message : 'Pastikan format file .xlsx/.xls/.csv valid.'}`);
        setIsProcessing(false);
      }
    };

    reader.readAsArrayBuffer(file);
  };

  // Clear current upload
  const handleClear = () => {
    setFileName(null);
    setParsedRows([]);
    setPreviewTransactions([]);
    setImportSuccess(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Commit & execute import
  const handleCommitImport = () => {
    if (previewTransactions.length === 0) {
      alert('Tidak ada transaksi yang dapat diimpor!');
      return;
    }

    const confirmExecute = window.confirm(
      `Apakah Anda yakin ingin mengimpor ${previewTransactions.length} nota transaksi penjualan ke dalam pembukuan Bangunan POS?\n\n` +
      `Total Omset: ${toRupiah(previewTransactions.reduce((s, t) => s + t.totalRevenue, 0))}\n` +
      `Opsi: ${deductStock ? 'Potong stok gudang' : 'Tanpa potong stok'} & ${autoAddCustomer ? 'Tambah konsumen otomatis' : 'Lewati'}.`
    );

    if (!confirmExecute) return;

    let updatedMaterials = [...materials];
    let updatedCustomers = [...customers];
    let materialsChangedCount = 0;
    let newCustomersAddedCount = 0;

    // 1. Process Stock Deductions
    if (deductStock) {
      previewTransactions.forEach(tx => {
        tx.items.forEach(item => {
          const matIndex = updatedMaterials.findIndex(m => m.id === item.materialId || m.name.toLowerCase() === item.name.toLowerCase());
          if (matIndex >= 0) {
            updatedMaterials[matIndex] = {
              ...updatedMaterials[matIndex],
              stock: Math.max(0, updatedMaterials[matIndex].stock - item.quantity)
            };
            materialsChangedCount++;
          }
        });
      });
      setMaterials(updatedMaterials);
    }

    // 2. Process Customers & Outstanding Receivables (Piutang)
    previewTransactions.forEach(tx => {
      let cust = updatedCustomers.find(c => 
        c.name.toLowerCase() === tx.customerName.toLowerCase() ||
        (tx.customerPhone && c.phone === tx.customerPhone)
      );

      const unpaidAmount = Math.max(0, tx.totalRevenue - tx.amountPaid);

      if (!cust && autoAddCustomer && tx.customerName && tx.customerName !== 'Umum / Walk-in') {
        const newCustId = `cust_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
        const newCustomer: Customer = {
          id: newCustId,
          name: tx.customerName,
          phone: tx.customerPhone || '-',
          address: tx.customerAddress || '-',
          debt: (recordDebt && tx.paymentMethod === 'Piutang') ? unpaidAmount : 0
        };
        updatedCustomers.push(newCustomer);
        tx.customerId = newCustId;
        newCustomersAddedCount++;
      } else if (cust && recordDebt && tx.paymentMethod === 'Piutang' && unpaidAmount > 0) {
        cust.debt += unpaidAmount;
        tx.customerId = cust.id;
      }
    });

    if (autoAddCustomer || recordDebt) {
      setCustomers(updatedCustomers);
    }

    // 3. Append to Transactions
    const combinedTransactions = [...previewTransactions, ...transactions];
    setTransactions(combinedTransactions);

    // Save summary
    const totalRev = previewTransactions.reduce((s, t) => s + t.totalRevenue, 0);
    const totalItemsCount = previewTransactions.reduce((s, t) => s + t.items.length, 0);

    setImportSuccess({
      txCount: previewTransactions.length,
      itemCount: totalItemsCount,
      revenue: totalRev,
      materialsUpdated: materialsChangedCount,
      customersUpdated: newCustomersAddedCount
    });

    // Reset upload preview
    setParsedRows([]);
    setPreviewTransactions([]);
    setFileName(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // If user is not authorized, render an impenetrable security notice
  if (!isAuthorized) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center">
        <div className="bg-white p-8 rounded-3xl border border-red-200/80 shadow-2xl space-y-5">
          <div className="w-16 h-16 bg-red-100 border-2 border-red-200 text-red-600 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
            <Lock className="w-8 h-8" />
          </div>

          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-red-600 bg-red-50 px-2.5 py-1 rounded-full border border-red-200">
              Akses Ditolak
            </span>
            <h2 className="text-xl font-black text-slate-900 mt-2">Fitur Khusus Pengguna Terotorisasi</h2>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Anda saat ini masuk sebagai <strong>{currentUser.username}</strong> ({currentUser.role}). Akun Anda tidak memiliki otorisasi untuk melakukan <em>Upload Masal Transaksi Penjualan Excel</em>.
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left text-xs space-y-2">
            <div className="font-bold text-slate-800 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-amber-500" /> Cara Membuka Akses:
            </div>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              Silakan minta <strong>Owner Bangunan POS</strong> untuk mengaktifkan izin <em>"Upload Masal Excel"</em> pada pengaturan akun Anda di menu <strong>Backup Cloud & Otorisasi Pengguna</strong>.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const totalUploadedRevenue = previewTransactions.reduce((sum, t) => sum + t.totalRevenue, 0);
  const totalUploadedCost = previewTransactions.reduce((sum, t) => sum + t.totalCost, 0);
  const estimatedGrossProfit = totalUploadedRevenue - totalUploadedCost;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header Bento Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-700 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
              Otorisasi Aktif: {currentUser.role.toUpperCase()}
            </span>
            <span className="text-xs text-slate-400 font-mono">• BANGUNAN POS</span>
          </div>
          <h2 className="font-sans font-black text-2xl text-slate-900 tracking-tight mt-1 flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
            Upload Masal Transaksi Penjualan (Excel)
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Impor ratusan transaksi penjualan, proyek konstruksi, atau rekap nota fisik sekaligus ke dalam buku kas Bangunan POS menggunakan file spreadsheet Excel (.xlsx, .xls) atau CSV.
          </p>
        </div>

        {/* Template Button */}
        <button
          id="btn-download-excel-template"
          onClick={handleDownloadTemplate}
          className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-emerald-400 hover:text-emerald-300 font-bold rounded-xl text-xs flex items-center gap-2 transition-all shadow-sm shrink-0 border border-slate-800"
        >
          <Download className="w-4 h-4 text-emerald-400" />
          <span>Unduh Template Excel (.xlsx)</span>
        </button>
      </div>

      {/* Success Notification Alert */}
      {importSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm animate-fade-in">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 bg-emerald-500 text-white rounded-xl flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-emerald-950">Berhasil Mengimpor Transaksi Penjualan!</h4>
              <p className="text-xs text-emerald-800 mt-0.5 leading-relaxed">
                Sebanyak <strong>{importSuccess.txCount} faktur nota</strong> ({importSuccess.itemCount} item material) dengan total omset <strong>{toRupiah(importSuccess.revenue)}</strong> telah resmi tercatat di pembukuan toko.
                {importSuccess.materialsUpdated > 0 && ` Stok gudang untuk ${importSuccess.materialsUpdated} material telah disesuaikan.`}
                {importSuccess.customersUpdated > 0 && ` ${importSuccess.customersUpdated} konsumen baru telah didaftarkan.`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onNavigateToReports && (
              <button
                onClick={onNavigateToReports}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <span>Buka Laporan Keuangan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={() => setImportSuccess(null)}
              className="p-2 text-emerald-700 hover:bg-emerald-100 rounded-lg text-xs"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Main Upload Dropzone Area */}
      {previewTransactions.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border-2 border-dashed border-slate-300 hover:border-emerald-500/80 transition-all flex flex-col items-center justify-center text-center space-y-4 shadow-xs">
          <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shadow-inner">
            <FileUp className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <h3 className="font-bold text-base text-slate-800">
              Pilih File Excel Transaksi Penjualan
            </h3>
            <p className="text-xs text-slate-500 max-w-md">
              Mendukung format berkas <strong>.xlsx</strong>, <strong>.xls</strong>, atau <strong>.csv</strong>. Sistem akan otomatis memvalidasi nama material, menghitung omset, serta mengelompokkan barang berdasarkan nomor faktur.
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx, .xls, .csv"
            onChange={handleFileUpload}
            className="hidden"
            id="excel-file-input"
          />

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              id="btn-browse-excel"
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl text-xs flex items-center gap-2 transition-all shadow-md shadow-emerald-600/20 active:scale-95"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Telusuri File di Komputer</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors border border-slate-200"
            >
              <Download className="w-4 h-4" />
              <span>Contoh Format Template</span>
            </button>
          </div>

          <div className="pt-4 flex items-center gap-6 text-[11px] text-slate-400 font-medium border-t border-slate-100 w-full max-w-lg justify-center">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Multi-Item per Faktur
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Deteksi Stok Otomatis
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Pratinjau Sebelum Impor
            </span>
          </div>
        </div>
      ) : (
        /* Preview & Verification Bento View */
        <div className="space-y-6">
          {/* File & Options Control Bar */}
          <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 rounded-xl flex items-center justify-center shrink-0">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-emerald-400 font-mono uppercase font-bold">Berkas Siap Diverifikasi:</span>
                <div className="font-bold text-sm text-white flex items-center gap-2">
                  <span>{fileName}</span>
                  <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-300 font-mono">
                    {parsedRows.length} baris • {previewTransactions.length} faktur
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleClear}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5 text-red-400" />
                <span>Batal & Ganti File</span>
              </button>

              <button
                id="btn-confirm-import-sales"
                onClick={handleCommitImport}
                className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black rounded-xl text-xs flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/20 active:scale-95"
              >
                <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
                <span>Konfirmasi & Simpan {previewTransactions.length} Faktur</span>
              </button>
            </div>
          </div>

          {/* Configuration Options Bento */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4 text-xs">
            <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
              Opsi Pemrosesan Data:
            </span>

            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={deductStock}
                  onChange={(e) => setDeductStock(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span className="font-semibold text-slate-700">Potong Stok Barang Gudang</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoAddCustomer}
                  onChange={(e) => setAutoAddCustomer(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span className="font-semibold text-slate-700">Daftarkan Konsumen Baru Otomatis</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={recordDebt}
                  onChange={(e) => setRecordDebt(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span className="font-semibold text-slate-700">Catat Piutang untuk Pembayaran Kredit</span>
              </label>
            </div>
          </div>

          {/* Summary Bento Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Faktur / Nota</span>
              <div className="text-xl font-black text-slate-900 mt-1 font-mono">
                {previewTransactions.length}
              </div>
              <span className="text-[10px] text-slate-500 mt-0.5 block">{parsedRows.length} baris item barang</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider block">Total Omset Penjualan</span>
              <div className="text-xl font-black text-emerald-700 mt-1 font-mono">
                {toRupiah(totalUploadedRevenue)}
              </div>
              <span className="text-[10px] text-emerald-600/70 mt-0.5 block">Pendapatan kotor impor</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-[10px] text-amber-600 font-bold uppercase tracking-wider block">Total Modal HPP</span>
              <div className="text-xl font-black text-slate-800 mt-1 font-mono">
                {toRupiah(totalUploadedCost)}
              </div>
              <span className="text-[10px] text-slate-400 mt-0.5 block">Harga pokok pembelian</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-[10px] text-blue-600 font-bold uppercase tracking-wider block">Estimasi Laba Kotor</span>
              <div className="text-xl font-black text-blue-700 mt-1 font-mono">
                {toRupiah(estimatedGrossProfit)}
              </div>
              <span className="text-[10px] text-blue-600/70 mt-0.5 block">Margin profit ~{totalUploadedRevenue > 0 ? Math.round((estimatedGrossProfit / totalUploadedRevenue) * 100) : 0}%</span>
            </div>
          </div>

          {/* Table of Parsed Transactions */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-800">Daftar Transaksi Hasil Pembacaan Excel</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Periksa keakuratan data sebelum menyimpan secara permanen.</p>
              </div>

              <span className="text-xs bg-slate-100 text-slate-600 font-bold px-2.5 py-1 rounded-lg">
                {previewTransactions.length} Transaksi Siap
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200/60">
                  <tr>
                    <th className="py-3 px-4">No Faktur</th>
                    <th className="py-3 px-4">Tanggal</th>
                    <th className="py-3 px-4">Konsumen</th>
                    <th className="py-3 px-4">Jumlah Item</th>
                    <th className="py-3 px-4">Total Omset</th>
                    <th className="py-3 px-4">Metode Bayar</th>
                    <th className="py-3 px-4">Logistik / Armada</th>
                    <th className="py-3 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {previewTransactions.map((tx, idx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">
                        {tx.invoiceNumber}
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {new Date(tx.date).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{tx.customerName}</div>
                        {tx.customerAddress && (
                          <div className="text-[10px] text-slate-400 truncate max-w-[160px]">{tx.customerAddress}</div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className="bg-slate-100 text-slate-700 font-mono font-bold px-2 py-0.5 rounded">
                          {tx.items.length} macam
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono font-black text-emerald-700">
                        {toRupiah(tx.totalRevenue)}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase
                          ${tx.paymentMethod === 'Cash' 
                            ? 'bg-emerald-100 text-emerald-800' 
                            : tx.paymentMethod === 'Transfer'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }
                        `}>
                          {tx.paymentMethod}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-500 text-[11px]">
                        {tx.driverName || tx.vehicleNumber ? (
                          <div className="flex items-center gap-1 font-mono">
                            <Truck className="w-3 h-3 text-slate-400" />
                            <span>{tx.driverName || '-'} ({tx.vehicleNumber || '-'})</span>
                          </div>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => setSelectedTxDetail(tx)}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-[10px] inline-flex items-center gap-1 transition-colors"
                        >
                          <Eye className="w-3 h-3 text-slate-500" />
                          <span>Rincian</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Transaction Detail Modal */}
      {selectedTxDetail && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 animate-scale-in">
            <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] text-emerald-400 font-mono uppercase font-bold">Rincian Faktur Impor</span>
                <h3 className="font-mono font-black text-base text-white">{selectedTxDetail.invoiceNumber}</h3>
              </div>
              <button
                onClick={() => setSelectedTxDetail(null)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200/60">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Konsumen:</span>
                  <div className="font-bold text-slate-800">{selectedTxDetail.customerName}</div>
                  <div className="text-[10px] text-slate-500">{selectedTxDetail.customerPhone || '-'}</div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Metode Pembayaran:</span>
                  <div className="font-bold text-slate-800">{selectedTxDetail.paymentMethod}</div>
                  <div className="text-[10px] text-slate-500">Dibayar: {toRupiah(selectedTxDetail.amountPaid)}</div>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-xs text-slate-700 uppercase tracking-wider mb-2">Item Belanjaan:</h4>
                <div className="space-y-2">
                  {selectedTxDetail.items.map((item, i) => (
                    <div key={i} className="p-2.5 rounded-xl border border-slate-200 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-slate-800">{item.name}</div>
                        <div className="text-[10px] text-slate-400">
                          {item.quantity} {item.unit} x {toRupiah(item.sellingPrice)}
                          {item.discount > 0 && ` (Disc: -${toRupiah(item.discount)})`}
                        </div>
                      </div>
                      <div className="text-right font-mono font-bold text-slate-900">
                        {toRupiah(item.total)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 flex items-center justify-between">
                <span className="font-bold text-emerald-900 text-xs">Total Nilai Faktur:</span>
                <span className="font-mono font-black text-emerald-700 text-base">{toRupiah(selectedTxDetail.totalRevenue)}</span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setSelectedTxDetail(null)}
                className="px-4 py-2 bg-slate-800 text-white font-bold rounded-xl text-xs hover:bg-slate-700 transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
