export interface UnitConversion {
  id: string;
  unitName: string; // e.g. "Truk Dump", "Pick Up", "Pallet", "Ikat", "Dus", "Karung", "Meter"
  conversionFactor: number; // Factor to base unit (e.g. 1 Truk = 6 m3 -> factor: 6)
  sellingPrice?: number; // Optional special / wholesale price for this unit
  barcode?: string;
  description?: string;
}

export interface ItemCategory {
  id: string;
  name: string;
  description?: string;
  color?: string; // color theme: 'orange' | 'amber' | 'blue' | 'emerald' | 'purple' | 'red' | 'cyan' | 'slate'
  iconName?: string;
}

export type DistancePricingMethod =
  | 'percentage'        // A. Persentase kenaikan dari harga normal
  | 'nominal'           // B. Tambahan nominal rupiah per unit barang
  | 'per_km'            // C. Tarif tambahan berdasarkan kilometer
  | 'separate_shipping' // D. Ongkos kirim terpisah tanpa mengubah harga barang
  | 'combined'          // E. Kombinasi kenaikan harga barang dan ongkos kirim
  | 'fixed_normal';     // F. Tidak mengikuti aturan zona atau harga tetap

export type PricingPriorityKey =
  | 'contract_project'
  | 'customer_special'
  | 'zone_distance'
  | 'normal_store';

export type PriceSource =
  | 'manual'
  | 'contract_project'
  | 'customer_special'
  | 'zone_distance'
  | 'area_rule'
  | 'normal_store';

export interface ProductZoneOverride {
  percentage?: number;
  nominal?: number;
  ratePerKm?: number;
}

export interface Material {
  id: string;
  code: string;
  name: string;
  category: string; // Kelompok / Jenis Barang (e.g. Semen, Pasir & Batu, Besi & Baja)
  subCategory?: string; // Sub-kelompok / Klasifikasi spesifik
  stock: number; // Stock in base unit
  minStock: number;
  unit: string; // Satuan Dasar (Base Unit): e.g. 'sak', 'm3', 'batang', 'kg', 'pcs', 'pail'
  purchasePrice: number; // HPP Satuan Dasar (Harga Pokok Pembelian) - TIDAK BOLEH BERUBAH AKIBAT JARAK
  sellingPrice: number; // Harga Jual Satuan Dasar
  description?: string;
  conversions?: UnitConversion[]; // Fitur Jenis Kuantitas / Multi-Satuan
  locationRack?: string; // Lokasi rak / gudang
  // Pengaturan Harga Jarak per Produk
  distancePricingMethod?: DistancePricingMethod;
  distanceCustomPercentage?: number; // Persentase khusus produk jika beda dengan standar zona
  distanceNominalPerUnit?: number; // Tambahan nominal rupiah per unit barang
  distanceRatePerKm?: number; // Tarif tambahan per km per unit barang
  distanceShippingFeeOverride?: number; // Ongkos kirim khusus produk untuk metode D/E
  distanceZoneOverrides?: Record<string, ProductZoneOverride>; // Penyesuaian spesifik per zona ID
}

export interface CustomerSpecialPrice {
  id: string;
  materialId: string;
  unitName?: string; // Opsional jika spesifik satuan tertentu
  price: number;
  type: 'contract_project' | 'customer_special';
  locationId?: string; // Opsional jika berlaku hanya di lokasi/proyek tertentu
  notes?: string;
  isActive: boolean;
}

export interface CustomerLocation {
  id: string;
  label: string; // Rumah, Toko, Proyek A, Proyek B, Gudang, dll
  address: string;
  area: string; // Wilayah / Kecamatan
  distanceKm: number;
  zoneId?: string;
  deliveryNotes?: string;
  coordinates?: string; // Koordinat opsional (lat, lng)
  isProject?: boolean;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  debt: number; // Piutang outstanding
  locations?: CustomerLocation[];
  specialPrices?: CustomerSpecialPrice[];
}

export interface DeliveryZone {
  id: string;
  name: string;
  minKm: number;
  maxKm: number | null; // null = tak terbatas (> minKm)
  areas: string[]; // Wilayah cakupan
  percentageIncrease: number;
  extraPerItemNominal: number;
  fixedShippingFee: number;
  ratePerKm: number;
  unloadingFee: number;
  minOrder: number;
  isNegotiation?: boolean; // Harga negosiasi (misal >20 km)
  notes?: string;
  isActive: boolean;
}

export interface AreaPricingRule {
  id: string;
  areaName: string; // Nama wilayah / kecamatan
  defaultDistanceKm: number;
  zoneId?: string;
  extraPercentage: number;
  extraShippingFee: number;
  extraUnloadingFee: number;
  roadConditionNote?: string;
  isActive: boolean;
}

export interface DistancePricingConfig {
  enableDistancePricing: boolean;
  enableNormalStorePrice: boolean;
  enableZonePricing: boolean;
  enablePerKmPricing: boolean;
  enableAreaPricing: boolean;
  enableShippingFee: boolean;
  enableUnloadingFee: boolean;
  enableCustomerSpecialPrice: boolean;
  enableProjectContractPrice: boolean;
  enableManualPrice: boolean;
  priorityOrder: PricingPriorityKey[];
  requireOwnerPinBelowMinMargin: boolean;
  minMarginPercent: number; // Default 0% (tidak boleh rugi di bawah HPP)
  defaultRatePerKmPerUnit: number;
  defaultShippingRatePerKm: number;
}

export interface CartItem {
  id: string; // Unique id for cart entry (e.g. `${material.id}_${selectedUnit}`)
  material: Material;
  quantity: number; // Quantity in selected unit
  selectedUnit?: string; // Selected unit name (default: material.unit)
  conversionFactor?: number; // Multiplier to base unit (default: 1)
  unitPrice?: number; // Base normal price per selected unit
  customPrice?: number; // Manual override price
  manualOverrideAuthorizedBy?: string; // Nama owner yang menyetujui harga di bawah margin min
  discount: number; // Total discount amount
}

export type PaymentMethod = 'Cash' | 'Transfer' | 'Piutang';

export interface TransactionItem {
  materialId: string;
  name: string;
  unit: string; // Selected unit sold (e.g. "Truk", "Pallet", "sak")
  baseUnit?: string; // Base unit of material (e.g. "m3")
  conversionFactor?: number; // e.g. 6 (1 Truk = 6 m3)
  baseQuantity?: number; // Total qty in base unit (e.g. 12 m3 for 2 Truk)
  quantity: number;
  purchasePrice: number; // Cached HPP for accurate Profit reports (never altered by distance)
  normalPrice?: number; // Snapshot harga normal satuan saat transaksi
  sellingPrice: number; // Final selling price per unit
  priceAdjustment?: number; // Selisih harga akhir - harga normal per unit
  adjustmentMethod?: DistancePricingMethod | 'manual' | 'contract_project' | 'customer_special';
  adjustmentValueLabel?: string; // Contoh: '+4%', '+Rp 25.000', '10 km x Rp 1.000'
  priceSource?: PriceSource;
  priceSourceLabel?: string;
  discount: number;
  total: number;
}

export interface Transaction {
  id: string;
  invoiceNumber: string;
  date: string; // ISO format string
  customerId: string | null;
  customerName: string; // Saved for quick view
  customerPhone?: string;
  customerAddress?: string;
  items: TransactionItem[];
  totalRevenue: number; // Total akhir transaksi (termasuk ongkir, bongkar, & biaya tambahan)
  totalCost: number; // Total HPP
  paymentMethod: PaymentMethod;
  amountPaid: number;
  change: number;
  isDelivered: boolean;
  vehicleNumber?: string;
  driverName?: string;
  notes?: string;
  // Snapshot Pengiriman & Harga Berbasis Jarak (Immutability Guarantee)
  deliveryLocationId?: string;
  deliveryLocationName?: string; // Rumah, Proyek A, Toko, dll
  deliveryArea?: string; // Wilayah / Kecamatan
  deliveryDistanceKm?: number;
  deliveryZoneId?: string;
  deliveryZoneName?: string;
  isOutOfZone?: boolean;
  shippingFee?: number; // Ongkos kirim final saat transaksi
  unloadingFee?: number; // Biaya bongkar final saat transaksi
  extraDeliveryFee?: number; // Biaya tambahan lainnya
  itemsSubtotalNormal?: number; // Subtotal barang sebelum penyesuaian jarak
  itemsSubtotalAdjusted?: number; // Subtotal barang setelah penyesuaian jarak
  priceAdjustmentTotal?: number; // Total selisih kenaikan harga barang
  ownerOverrideApproved?: boolean;
}

export interface Expense {
  id: string;
  date: string;
  category: 'Bensin & Transport' | 'Listrik & Air' | 'Gaji Karyawan' | 'Makan & Konsumsi' | 'Operasional Toko' | 'Lain-lain';
  amount: number;
  notes: string;
}

export interface StoreConfig {
  name: string;
  address: string;
  phone: string;
  ownerGmail: string;
  // Pengaturan Struk & Logo Toko
  logoUrl?: string; // Base64 data URL atau URL gambar
  showLogoOnReceipt?: boolean;
  receiptPaperSize?: '58mm' | '80mm' | 'A4';
  receiptSlogan?: string;
  receiptFooterMsg?: string;
  showCashierName?: boolean;
  showCustomerPhone?: boolean;
  showDeliveryInfo?: boolean;
  bankAccountInfo?: string;
  logoSize?: 'sm' | 'md' | 'lg';
  // Pengaturan Surat Jalan (Kertas Struk & A4)
  suratJalanPaperSize?: '58mm' | '80mm' | 'A4';
  hidePriceOnSuratJalan?: boolean;
  suratJalanNotes?: string;
  showChecklistBox?: boolean;
  // Pengaturan Aplikasi & Kompatibilitas Android
  defaultPrintView?: 'struk' | 'surat-jalan';
  androidPrintMode?: 'system' | 'rawbt' | 'share_text';
  compactAndroidReceipt?: boolean;
  savedVehicles?: SavedFleetVehicle[];
  userAccessConfigured?: boolean;
  initialSyncEmail?: string;
  initialSyncUid?: string;
}

export interface SavedFleetVehicle {
  id: string;
  vehicleNumber: string;
  driverName: string;
  label?: string;
  isDefault?: boolean;
}

// PEMBELIAN STOK BARANG DARI SUPPLIER
export interface PurchaseItem {
  materialId: string;
  materialName: string;
  unit: string;
  quantity: number;
  purchasePrice: number; // Harga beli satuan saat transaksi restock
  total: number;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string; // Misal: PO-20260915-001
  date: string; // ISO format
  supplierName: string;
  supplierPhone?: string;
  paymentMethod: 'Cash' | 'Transfer' | 'Hutang Supplier';
  paymentStatus: 'Lunas' | 'Hutang';
  items: PurchaseItem[];
  totalCost: number;
  notes?: string;
}

// MULTI-USER & ROLE-BASED ACCESS CONTROL
export interface UserAccount {
  id: string;
  username: string;
  email?: string;
  firebaseUid?: string;
  authProvider?: 'pin' | 'gmail';
  role: 'owner' | 'admin' | 'kasir';
  pin: string; // 4 to 6 digit PIN code for secure switching
  allowedTabs: string[]; // e.g. ['cashier', 'inventory', 'customers', 'expenses', 'reports', 'backup', 'deposit']
}

// BELI TITIP / DEPOSIT BARANG
export interface DepositItem {
  materialId: string;
  name: string;
  unit: string;
  baseUnit?: string;
  conversionFactor?: number; // Multiplier ke satuan dasar saat pengambilan cicilan
  totalQty: number;      // Total qty purchased and deposited
  withdrawnQty: number;  // Qty already picked up
}

export interface WithdrawalItemDetail {
  materialId: string;
  name: string;
  unit: string;
  quantity: number;
  conversionFactor?: number;
}

export interface WithdrawalLog {
  id: string;
  date: string;
  quantity: number;
  items?: WithdrawalItemDetail[];
  recipientName: string; // E.g., tukang, sopir, or customer themselves
  driverName?: string;
  vehicleNumber?: string;
  notes?: string;
}

export interface Deposit {
  id: string;
  customerId: string | null;
  customerName: string;
  customerPhone?: string;
  invoiceNumber: string; // Linked invoice
  date: string; // Deposit start date
  items: DepositItem[];
  withdrawals: WithdrawalLog[];
  status: 'Aktif' | 'Selesai'; // 'Aktif' means some items are pending, 'Selesai' means fully withdrawn
  notes?: string;
}

// ==========================================
// PENAWARAN CLIENT (QUOTATION / PROPOSAL)
// ==========================================

export type QuotationStatus = 'Draft' | 'Terkirim' | 'Disetujui' | 'Ditolak' | 'Kadaluarsa';

export interface QuotationItem {
  id: string;
  materialId: string;
  code?: string;
  name: string;
  unit: string;
  baseUnit?: string;
  conversionFactor: number;
  quantity: number;
  purchasePrice: number; // HPP referensi
  normalPrice: number;
  sellingPrice: number; // Harga penawaran yang bisa diedit
  discount: number; // Total potongan nominal item
  total: number; // (quantity * sellingPrice) - discount
  notes?: string;
}

export interface Quotation {
  id: string;
  quotationNumber: string; // Misal: QTN-20260705-001
  date: string; // ISO string
  validUntil: string; // YYYY-MM-DD
  customerId: string | null;
  customerName: string;
  customerPhone?: string;
  customerAddress?: string;
  projectTitle?: string;
  deliveryLocationId?: string;
  deliveryLocationName?: string;
  deliveryArea?: string;
  deliveryDistanceKm?: number;
  deliveryZoneId?: string;
  deliveryZoneName?: string;
  isDelivered: boolean;
  shippingFee: number;
  unloadingFee: number;
  extraDiscount: number; // Diskon tambahan nota penawaran
  items: QuotationItem[];
  subtotal: number;
  totalAmount: number;
  totalCost: number;
  status: QuotationStatus;
  notes?: string;
  convertedInvoiceNumber?: string;
  updatedAt: string;
}

// ==========================================
// KARYAWAN, ABSENSI, KAS BON & PENGGAJIAN
// ==========================================

export type AttendanceStatus = 'Hadir' | 'Izin' | 'Sakit' | 'Alpa' | 'Setengah Hari';

export interface EmployeeRoleDef {
  id: string;
  name: string; // Misal: Sopir Truk, Kuli / Tukang Angkut, Kasir, Admin Gudang, Helper Bongkar Muat
  description: string;
  defaultWageType: 'Harian' | 'Bulanan';
  standardDailyWage: number;
  standardMonthlyWage: number;
  standardDailyAllowance: number; // Uang makan / transport harian
  standardOvertimeRate: number;   // Tarif lembur per jam
}

export interface Employee {
  id: string;
  name: string;
  role: string; // Jenis Karyawan (Sopir Truk, Kuli Angkut, dll)
  phone: string;
  address?: string;
  wageType: 'Harian' | 'Bulanan';
  dailyWage: number;           // Gaji harian (jika harian)
  monthlyWage: number;         // Gaji bulanan (jika bulanan)
  dailyAllowance: number;      // Uang makan / transport per hari hadir
  overtimeRatePerHour: number; // Tarif lembur per jam
  startDate: string;           // YYYY-MM-DD
  status: 'Aktif' | 'Non-Aktif';
  notes?: string;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  checkInTime?: string;  // Contoh: '07:45'
  checkOutTime?: string; // Contoh: '17:00'
  overtimeHours: number; // Jumlah jam lembur
  notes?: string;
}

export interface KasbonPayment {
  id: string;
  date: string;
  amount: number;
  notes?: string;
  payrollId?: string; // Jika terpotong otomatis saat cetak slip gaji
}

export interface KasbonRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string; // YYYY-MM-DD
  amount: number;
  paidAmount: number; // Jumlah yang sudah dicicil / dipotong gaji
  status: 'Belum Lunas' | 'Lunas';
  reason: string;
  payments: KasbonPayment[];
}

export interface PayrollRecord {
  id: string;
  payrollNumber: string; // Misal: SLIP-20260901-001
  employeeId: string;
  employeeName: string;
  employeeRole: string;
  periodStart: string; // YYYY-MM-DD
  periodEnd: string;   // YYYY-MM-DD
  paymentDate: string; // YYYY-MM-DD
  presentDays: number;
  halfDays: number;
  sickDays: number;
  permissionDays: number;
  absentDays: number;
  overtimeHours: number;
  baseWage: number;       // Pokok dihitung
  allowanceTotal: number; // Total uang makan & transport
  overtimeTotal: number;  // Total uang lembur
  bonus: number;          // Bonus tambahan
  kasbonDeduction: number;// Potongan kas bon
  otherDeduction: number; // Potongan lain (denda, dll)
  netSalary: number;      // Total diterima
  paymentMethod: 'Tunai' | 'Transfer';
  status: 'Lunas' | 'Draft';
  notes?: string;
}

