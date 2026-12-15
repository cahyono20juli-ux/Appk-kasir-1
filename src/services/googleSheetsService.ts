import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  User, 
  signOut 
} from 'firebase/auth';
import { auth } from '../firebase';
import { formatFirebaseAuthError, FriendlyAuthError } from '../utils/authErrors';
import { Material, Customer, Transaction, Expense, StoreConfig, Deposit, PurchaseOrder, Employee, AttendanceRecord, KasbonRecord, PayrollRecord } from '../types';

export { formatFirebaseAuthError };
export type { FriendlyAuthError };

// Google Auth Provider with requested Google Sheets and Drive scopes
export const SCOPES = [
  'https://www.googleapis.com/auth/drive',
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/spreadsheets.readonly'
];

const provider = new GoogleAuthProvider();
SCOPES.forEach(scope => provider.addScope(scope));
provider.setCustomParameters({
  prompt: 'select_account'
});

// Flag to track sign-in in flight
let isSigningIn = false;
// STRICT REQUIREMENT: In-memory only cache for access token, never localStorage
let cachedAccessToken: string | null = null;

// Share the Google OAuth token obtained during the app's primary Gmail login.
export const setGoogleSheetsAccessToken = (token: string | null): void => {
  cachedAccessToken = token;
};

// Auth listener
export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        // Token not cached in memory yet, require re-auth or user interaction
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

// Sign in with Google Popup
export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Gagal mendapatkan token akses Google dari Firebase Auth.');
    }

    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: unknown) {
    const friendly = formatFirebaseAuthError(error);
    if (!friendly.isCancelled) {
      console.error('Sign in error:', error);
    }
    const wrapped = new Error(friendly.message) as Error & { code?: string; isCancelled?: boolean };
    wrapped.code = friendly.code;
    wrapped.isCancelled = friendly.isCancelled;
    throw wrapped;
  } finally {
    isSigningIn = false;
  }
};

// Get current in-memory access token
export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

// Sign out and clear in-memory token
export const logout = async () => {
  await signOut(auth);
  cachedAccessToken = null;
};

// Helper to check authentication before API calls
async function requireAccessToken(): Promise<string> {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('Sesi Google belum terhubung atau token kadaluarsa. Silakan login kembali dengan akun Google Anda.');
  }
  return token;
}

// --------------------------------------------------------------------------
// GOOGLE DRIVE & GOOGLE SHEETS API OPERATIONS
// --------------------------------------------------------------------------

export interface DriveSpreadsheetFile {
  id: string;
  name: string;
  webViewLink?: string;
  modifiedTime?: string;
}

// 1. List user's spreadsheets from Google Drive
export const listSpreadsheets = async (): Promise<DriveSpreadsheetFile[]> => {
  const token = await requireAccessToken();
  const query = encodeURIComponent("mimeType='application/vnd.google-apps.spreadsheet' and trashed=false");
  const fields = encodeURIComponent('files(id,name,webViewLink,modifiedTime)');
  const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=${fields}&pageSize=25&orderBy=modifiedTime desc`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Gagal mengambil daftar spreadsheet (${res.status})`);
  }

  const data = await res.json();
  return data.files || [];
};

// 2. Create a brand-new Spreadsheet with multiple sheets (tabs)
export const createSpreadsheet = async (
  title: string,
  sheetTitles: string[] = ['Inventaris Material', 'Riwayat Transaksi', 'Pengeluaran', 'Pelanggan & Piutang']
): Promise<{ spreadsheetId: string; spreadsheetUrl: string }> => {
  const token = await requireAccessToken();

  const body = {
    properties: {
      title
    },
    sheets: sheetTitles.map(t => ({
      properties: {
        title: t,
        gridProperties: {
          frozenRowCount: 1
        }
      }
    }))
  };

  const res = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Gagal membuat spreadsheet baru (${res.status})`);
  }

  const data = await res.json();
  return {
    spreadsheetId: data.spreadsheetId,
    spreadsheetUrl: data.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${data.spreadsheetId}/edit`
  };
};

// 3. Write data to a specific range in a spreadsheet
export const clearSheetData = async (
  spreadsheetId: string,
  range: string
): Promise<void> => {
  const token = await requireAccessToken();
  const encodedRange = encodeURIComponent(range);
  const res = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodedRange}:clear`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({})
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Gagal membersihkan data Sheet (${res.status})`);
  }
};

export const writeSheetData = async (
  spreadsheetId: string,
  range: string,
  values: (string | number | boolean | null)[][]
): Promise<any> => {
  const token = await requireAccessToken();
  const encodedRange = encodeURIComponent(range);
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodedRange}?valueInputOption=USER_ENTERED`;

  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      range,
      majorDimension: 'ROWS',
      values
    })
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Gagal menulis data ke Sheet (${res.status})`);
  }

  return await res.json();
};

// 4. Append rows to a specific sheet
export const appendSheetData = async (
  spreadsheetId: string,
  range: string,
  values: (string | number | boolean | null)[][]
): Promise<any> => {
  const token = await requireAccessToken();
  const encodedRange = encodeURIComponent(range);
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodedRange}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      majorDimension: 'ROWS',
      values
    })
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Gagal menambahkan data ke Sheet (${res.status})`);
  }

  return await res.json();
};

// 5. Read data from a specific sheet range
export const readSheetData = async (
  spreadsheetId: string,
  range: string
): Promise<(string | number)[][]> => {
  const token = await requireAccessToken();
  const encodedRange = encodeURIComponent(range);
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodedRange}`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Gagal membaca data dari Sheet (${res.status})`);
  }

  const data = await res.json();
  return data.values || [];
};

// 6. Get Spreadsheet details (sheets/tabs metadata)
export const getSpreadsheetMetadata = async (spreadsheetId: string): Promise<any> => {
  const token = await requireAccessToken();
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}?fields=properties,sheets.properties`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Gagal mengambil info spreadsheet (${res.status})`);
  }

  return await res.json();
};

// 7. Ensure sheet/tab exists or add it
export const ensureSheetExists = async (spreadsheetId: string, sheetTitle: string): Promise<void> => {
  const token = await requireAccessToken();
  const meta = await getSpreadsheetMetadata(spreadsheetId);
  const existingSheets = meta.sheets || [];
  const found = existingSheets.some((s: any) => s.properties?.title === sheetTitle);

  if (!found) {
    // Add sheet tab via batchUpdate
    const body = {
      requests: [
        {
          addSheet: {
            properties: {
              title: sheetTitle,
              gridProperties: {
                frozenRowCount: 1
              }
            }
          }
        }
      ]
    };

    const res = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}:batchUpdate`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    if (!res.ok) {
      console.warn(`Could not add sheet ${sheetTitle}, might already exist or permission error.`);
    }
  }
};

// --------------------------------------------------------------------------
// BUSINESS LOGIC: FULL STORE EXPORT TO GOOGLE SHEETS
// --------------------------------------------------------------------------

export interface ExportToSheetsPayload {
  materials: Material[];
  transactions: Transaction[];
  expenses: Expense[];
  customers: Customer[];
  deposits: Deposit[];
  purchases: PurchaseOrder[];
  config: StoreConfig;
  employees?: Employee[];
  attendanceRecords?: AttendanceRecord[];
  kasbonRecords?: KasbonRecord[];
  payrollRecords?: PayrollRecord[];
}

export const exportAllStoreData = async (
  payload: ExportToSheetsPayload,
  existingSpreadsheetId?: string,
  customTitle?: string
): Promise<{ spreadsheetId: string; spreadsheetUrl: string }> => {
  const { materials, transactions, expenses, customers, deposits, purchases, config } = payload;
  const employees = payload.employees || [];
  const attendanceRecords = payload.attendanceRecords || [];
  const kasbonRecords = payload.kasbonRecords || [];
  const payrollRecords = payload.payrollRecords || [];
  const now = new Date();
  const dateStr = now.toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });
  const title = customTitle || `${config.name || 'TB. ERINA'} - Database & Laporan (${dateStr})`;

  const SHEET_NAMES = [
    'Ringkasan Toko',
    'Inventaris Material',
    'Riwayat Penjualan',
    'Data Pelanggan & Piutang',
    'Pengeluaran Toko',
    'Beli Titip (Deposit)',
    'Restock Kulakan',
    'Data Karyawan',
    'Absensi Karyawan',
    'Kasbon Karyawan',
    'Penggajian'
  ];

  let spreadsheetId = existingSpreadsheetId;
  let spreadsheetUrl = '';

  if (!spreadsheetId) {
    const created = await createSpreadsheet(title, SHEET_NAMES);
    spreadsheetId = created.spreadsheetId;
    spreadsheetUrl = created.spreadsheetUrl;
  } else {
    spreadsheetUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;
    // Ensure all required sheets exist
    for (const name of SHEET_NAMES) {
      await ensureSheetExists(spreadsheetId, name);
    }
  }

  // Clear old values first so deleted records do not remain as stale rows.
  for (const name of SHEET_NAMES) {
    await clearSheetData(spreadsheetId, `'${name}'!A:Z`);
  }

  // --- 1. RINGKASAN TOKO ---
  const totalOmset = transactions.reduce((acc, t) => acc + t.totalRevenue, 0);
  const totalHPP = transactions.reduce((acc, t) => acc + t.totalCost, 0);
  const totalLabaKotor = totalOmset - totalHPP;
  const totalPengeluaran = expenses.reduce((acc, e) => acc + e.amount, 0);
  const totalLabaBersih = totalLabaKotor - totalPengeluaran;
  const totalNilaiAset = materials.reduce((acc, m) => acc + (m.stock * m.purchasePrice), 0);
  const totalPotensiOmset = materials.reduce((acc, m) => acc + (m.stock * m.sellingPrice), 0);
  const totalPiutang = customers.reduce((acc, c) => acc + (c.debt || 0), 0);
  const lowStockCount = materials.filter(m => m.stock <= m.minStock).length;

  const summaryValues: (string | number)[][] = [
    ['RINGKASAN EKSEKUTIF KASIR & INVENTARIS TOKO BANGUNAN'],
    ['Nama Toko', config.name || 'TB. ERINA'],
    ['Alamat', config.address || '-'],
    ['No. Telepon / WA', config.phone || '-'],
    ['Tanggal Sinkronisasi', now.toLocaleString('id-ID')],
    [''],
    ['INDIKATOR KEUANGAN & BISNIS', 'NILAI (RP)', 'KETERANGAN'],
    ['Total Omset Penjualan', totalOmset, `${transactions.length} Transaksi`],
    ['Total HPP Penjualan', totalHPP, 'Modal barang terjual'],
    ['Laba Kotor', totalLabaKotor, 'Omset dikurangi HPP'],
    ['Total Biaya Operasional', totalPengeluaran, `${expenses.length} Catatan pengeluaran`],
    ['Laba Bersih Toko', totalLabaBersih, 'Laba kotor dikurangi biaya operasional'],
    ['Total Piutang Pelanggan', totalPiutang, `${customers.filter(c => c.debt > 0).length} Pelanggan belum lunas`],
    ['Total Nilai Aset Stok (HPP)', totalNilaiAset, `${materials.length} Macam barang di gudang`],
    ['Potensi Omset Stok (Harga Jual)', totalPotensiOmset, 'Nilai jual seluruh stok saat ini'],
    ['Peringatan Stok Menipis', lowStockCount, 'Item berada di bawah batas minimum']
  ];
  await writeSheetData(spreadsheetId, "'Ringkasan Toko'!A1:C16", summaryValues);

  // --- 2. INVENTARIS MATERIAL ---
  const materialHeaders = [
    'No', 'Kode Barang', 'Nama Material', 'Kategori', 'Stok Saat Ini', 
    'Satuan', 'Batas Min', 'Status Stok', 'Harga Beli / HPP (Rp)', 
    'Harga Jual (Rp)', 'Margin Keuntungan (Rp)', 'Persentase Margin', 'Total Nilai Aset (Rp)'
  ];
  const materialRows = materials.map((m, idx) => {
    const margin = m.sellingPrice - m.purchasePrice;
    const marginPct = m.purchasePrice > 0 ? `${((margin / m.purchasePrice) * 100).toFixed(1)}%` : '0%';
    const status = m.stock <= 0 ? 'HABIS' : m.stock <= m.minStock ? 'MENIPIS' : 'AMAN';
    return [
      idx + 1,
      m.code,
      m.name,
      m.category,
      m.stock,
      m.unit,
      m.minStock,
      status,
      m.purchasePrice,
      m.sellingPrice,
      margin,
      marginPct,
      m.stock * m.purchasePrice
    ];
  });
  await writeSheetData(spreadsheetId, "'Inventaris Material'!A1:M" + (materialRows.length + 1), [
    materialHeaders,
    ...materialRows
  ]);

  // --- 3. RIWAYAT PENJUALAN ---
  const txHeaders = [
    'No', 'No Faktur', 'Tanggal & Jam', 'Nama Pelanggan', 'No HP', 
    'Alamat Pengiriman', 'Metode Bayar', 'Total Omset (Rp)', 'Total HPP (Rp)', 
    'Laba Bersih (Rp)', 'Jumlah Item', 'Rincian Muatan Material', 'Plat Armada / Sopir'
  ];
  const txRows = transactions.map((t, idx) => {
    const itemsSummary = t.items.map(it => `${it.name} (${it.quantity} ${it.unit})`).join('; ');
    const armada = [t.vehicleNumber, t.driverName].filter(Boolean).join(' - ') || '-';
    return [
      idx + 1,
      t.invoiceNumber,
      new Date(t.date).toLocaleString('id-ID'),
      t.customerName,
      t.customerPhone || '-',
      t.customerAddress || '-',
      t.paymentMethod,
      t.totalRevenue,
      t.totalCost,
      t.totalRevenue - t.totalCost,
      t.items.length,
      itemsSummary,
      armada
    ];
  });
  await writeSheetData(spreadsheetId, "'Riwayat Penjualan'!A1:M" + (txRows.length + 1), [
    txHeaders,
    ...txRows
  ]);

  // --- 4. DATA PELANGGAN & PIUTANG ---
  const custHeaders = ['No', 'Nama Pelanggan / Mandor', 'Nomor Telepon / WA', 'Alamat Proyek / Domisili', 'Sisa Piutang (Rp)', 'Status Pembayaran'];
  const custRows = customers.map((c, idx) => [
    idx + 1,
    c.name,
    c.phone || '-',
    c.address || '-',
    c.debt || 0,
    c.debt > 0 ? 'MEMILIKI PIUTANG' : 'LUNAS'
  ]);
  await writeSheetData(spreadsheetId, "'Data Pelanggan & Piutang'!A1:F" + (custRows.length + 1), [
    custHeaders,
    ...custRows
  ]);

  // --- 5. PENGELUARAN TOKO ---
  const expHeaders = ['No', 'Tanggal', 'Kategori Pengeluaran', 'Nominal (Rp)', 'Catatan / Keterangan'];
  const expRows = expenses.map((e, idx) => [
    idx + 1,
    new Date(e.date).toLocaleDateString('id-ID'),
    e.category,
    e.amount,
    e.notes || '-'
  ]);
  await writeSheetData(spreadsheetId, "'Pengeluaran Toko'!A1:E" + (expRows.length + 1), [
    expHeaders,
    ...expRows
  ]);

  // --- 6. BELI TITIP (DEPOSIT) ---
  const depHeaders = ['No', 'No Faktur Ref', 'Tanggal', 'Nama Pelanggan', 'Daftar Barang Titip', 'Total Qty Titip', 'Qty Terambil', 'Status Titip'];
  const depRows = deposits.map((d, idx) => {
    const itemsStr = d.items.map(it => `${it.name}: ${it.withdrawnQty}/${it.totalQty} ${it.unit}`).join('; ');
    const totalQ = d.items.reduce((s, it) => s + it.totalQty, 0);
    const withQ = d.items.reduce((s, it) => s + it.withdrawnQty, 0);
    return [
      idx + 1,
      d.invoiceNumber,
      new Date(d.date).toLocaleDateString('id-ID'),
      d.customerName,
      itemsStr,
      totalQ,
      withQ,
      d.status
    ];
  });
  await writeSheetData(spreadsheetId, "'Beli Titip (Deposit)'!A1:H" + (depRows.length + 1), [
    depHeaders,
    ...depRows
  ]);

  // --- 7. RESTOCK KULAKAN ---
  const purHeaders = ['No', 'No PO', 'Tanggal', 'Nama Supplier', 'No HP Supplier', 'Metode Bayar', 'Status Bayar', 'Total Biaya (Rp)', 'Rincian Material'];
  const purRows = purchases.map((p, idx) => {
    const rincian = p.items.map(it => `${it.materialName} (${it.quantity} ${it.unit} @ ${it.purchasePrice})`).join('; ');
    return [
      idx + 1,
      p.poNumber,
      new Date(p.date).toLocaleDateString('id-ID'),
      p.supplierName,
      p.supplierPhone || '-',
      p.paymentMethod,
      p.paymentStatus,
      p.totalCost,
      rincian
    ];
  });
  await writeSheetData(spreadsheetId, "'Restock Kulakan'!A1:I" + (purRows.length + 1), [
    purHeaders,
    ...purRows
  ]);

  // --- 8. DATA KARYAWAN ---
  const employeeHeaders = ['No', 'Nama Karyawan', 'Jabatan', 'No. HP', 'Alamat', 'Sistem Upah', 'Upah Harian (Rp)', 'Gaji Bulanan (Rp)', 'Uang Makan/Hari (Rp)', 'Tarif Lembur/Jam (Rp)', 'Tanggal Mulai', 'Status'];
  const employeeRows = employees.map((e, idx) => [
    idx + 1, e.name, e.role, e.phone || '-', e.address || '-', e.wageType,
    e.dailyWage, e.monthlyWage, e.dailyAllowance, e.overtimeRatePerHour, e.startDate, e.status
  ]);
  await writeSheetData(spreadsheetId, "'Data Karyawan'!A1:L" + (employeeRows.length + 1), [employeeHeaders, ...employeeRows]);

  // --- 9. ABSENSI KARYAWAN ---
  const attendanceHeaders = ['No', 'Tanggal', 'Nama Karyawan', 'Status', 'Jam Masuk', 'Jam Pulang', 'Jam Lembur', 'Catatan'];
  const attendanceRows = attendanceRecords.map((a, idx) => [
    idx + 1, a.date, a.employeeName, a.status, a.checkInTime || '-', a.checkOutTime || '-', a.overtimeHours || 0, a.notes || '-'
  ]);
  await writeSheetData(spreadsheetId, "'Absensi Karyawan'!A1:H" + (attendanceRows.length + 1), [attendanceHeaders, ...attendanceRows]);

  // --- 10. KASBON KARYAWAN ---
  const kasbonHeaders = ['No', 'Tanggal', 'Nama Karyawan', 'Nominal Kasbon (Rp)', 'Sudah Dibayar (Rp)', 'Sisa Kasbon (Rp)', 'Status', 'Alasan'];
  const kasbonRows = kasbonRecords.map((k, idx) => [
    idx + 1, k.date, k.employeeName, k.amount, k.paidAmount, Math.max(0, k.amount - k.paidAmount), k.status, k.reason || '-'
  ]);
  await writeSheetData(spreadsheetId, "'Kasbon Karyawan'!A1:H" + (kasbonRows.length + 1), [kasbonHeaders, ...kasbonRows]);

  // --- 11. PENGGAJIAN ---
  const payrollHeaders = ['No', 'No Slip', 'Nama Karyawan', 'Jabatan', 'Periode Mulai', 'Periode Selesai', 'Tanggal Bayar', 'Hadir', 'Setengah Hari', 'Sakit', 'Izin', 'Alpa', 'Jam Lembur', 'Gaji Pokok (Rp)', 'Tunjangan (Rp)', 'Lembur (Rp)', 'Bonus (Rp)', 'Potongan Kasbon (Rp)', 'Potongan Lain (Rp)', 'Gaji Bersih (Rp)', 'Metode Bayar', 'Status'];
  const payrollRows = payrollRecords.map((p, idx) => [
    idx + 1, p.payrollNumber, p.employeeName, p.employeeRole, p.periodStart, p.periodEnd, p.paymentDate,
    p.presentDays, p.halfDays, p.sickDays, p.permissionDays, p.absentDays, p.overtimeHours,
    p.baseWage, p.allowanceTotal, p.overtimeTotal, p.bonus, p.kasbonDeduction, p.otherDeduction,
    p.netSalary, p.paymentMethod, p.status
  ]);
  await writeSheetData(spreadsheetId, "'Penggajian'!A1:V" + (payrollRows.length + 1), [payrollHeaders, ...payrollRows]);

  return { spreadsheetId, spreadsheetUrl };
};

// --------------------------------------------------------------------------
// IMPORT INVENTORY / MATERIALS FROM GOOGLE SHEETS
// --------------------------------------------------------------------------
export interface ImportedMaterialRow {
  code: string;
  name: string;
  category: string;
  stock: number;
  minStock: number;
  unit: string;
  purchasePrice: number;
  sellingPrice: number;
  description?: string;
  isValid: boolean;
  validationError?: string;
}

export const parseMaterialsFromSheet = async (
  spreadsheetId: string,
  sheetName: string = 'Inventaris Material'
): Promise<ImportedMaterialRow[]> => {
  const rows = await readSheetData(spreadsheetId, `'${sheetName}'!A1:N1000`);
  if (!rows || rows.length < 2) {
    throw new Error(`Sheet '${sheetName}' tidak memiliki data baris yang cukup.`);
  }

  const headerRow = rows[0].map(h => String(h).trim().toLowerCase());
  
  // Find column indices by scanning headers
  const colCode = headerRow.findIndex(h => h.includes('kode'));
  const colName = headerRow.findIndex(h => h.includes('nama'));
  const colCat = headerRow.findIndex(h => h.includes('kategori'));
  const colStock = headerRow.findIndex(h => h.includes('stok saat ini') || h.includes('stok'));
  const colUnit = headerRow.findIndex(h => h.includes('satuan'));
  const colMin = headerRow.findIndex(h => h.includes('batas min') || h.includes('min'));
  const colHPP = headerRow.findIndex(h => h.includes('harga beli') || h.includes('hpp'));
  const colPrice = headerRow.findIndex(h => h.includes('harga jual'));

  const parsedItems: ImportedMaterialRow[] = [];

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length === 0 || !row[colName >= 0 ? colName : 2]) continue;

    const name = String(row[colName >= 0 ? colName : 2] || '').trim();
    if (!name) continue;

    const code = String(row[colCode >= 0 ? colCode : 1] || `MAT-${Date.now()}-${i}`).trim();
    const category = String(row[colCat >= 0 ? colCat : 3] || 'Material Dasar').trim();
    const stock = Number(String(row[colStock >= 0 ? colStock : 4]).replace(/[^0-9.-]+/g, '')) || 0;
    const unit = String(row[colUnit >= 0 ? colUnit : 5] || 'Pcs').trim();
    const minStock = Number(String(row[colMin >= 0 ? colMin : 6]).replace(/[^0-9.-]+/g, '')) || 5;
    const purchasePrice = Number(String(row[colHPP >= 0 ? colHPP : 8]).replace(/[^0-9.-]+/g, '')) || 0;
    const sellingPrice = Number(String(row[colPrice >= 0 ? colPrice : 9]).replace(/[^0-9.-]+/g, '')) || 0;

    let isValid = true;
    let validationError: string | undefined = undefined;

    if (!name) {
      isValid = false;
      validationError = 'Nama barang kosong';
    } else if (sellingPrice < 0) {
      isValid = false;
      validationError = 'Harga jual tidak boleh negatif';
    }

    parsedItems.push({
      code,
      name,
      category,
      stock,
      minStock,
      unit,
      purchasePrice,
      sellingPrice,
      isValid,
      validationError
    });
  }

  return parsedItems;
};
