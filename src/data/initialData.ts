import {
  Material, Customer, Transaction, Expense, StoreConfig, UserAccount, Deposit,
  Employee, EmployeeRoleDef, AttendanceRecord, KasbonRecord, PayrollRecord, PurchaseOrder,
  ItemCategory, DeliveryZone, AreaPricingRule, DistancePricingConfig, Quotation
} from '../types';
import { BANGUNAN_POS_LOGO_URL } from '../components/BrandLogo';

export const INITIAL_MATERIALS: Material[] = [
  {
    id: 'mat_1',
    code: 'SEM-TR-50',
    name: 'Semen Tiga Roda 50kg',
    category: 'Semen',
    stock: 120,
    minStock: 25,
    unit: 'sak',
    purchasePrice: 62000,
    sellingPrice: 68000,
    description: 'Semen Portland Pozolan berkualitas tinggi untuk plesteran dan cor.',
    distancePricingMethod: 'percentage',
    conversions: [
      { id: 'u_1_1', unitName: 'Pallet (40 Sak)', conversionFactor: 40, sellingPrice: 2650000, description: '1 Pallet pabrik = 40 sak semen' },
      { id: 'u_1_2', unitName: 'Ton (20 Sak)', conversionFactor: 20, sellingPrice: 1340000, description: '1 Ton = 20 sak @ 50kg' }
    ]
  },
  {
    id: 'mat_2',
    code: 'SEM-GC-40',
    name: 'Semen Gresik 40kg',
    category: 'Semen',
    stock: 15, // Low stock on purpose
    minStock: 20,
    unit: 'sak',
    purchasePrice: 51000,
    sellingPrice: 56000,
    description: 'Semen Gresik handal untuk konstruksi struktural.',
    distancePricingMethod: 'percentage',
    conversions: [
      { id: 'u_2_1', unitName: 'Pallet (40 Sak)', conversionFactor: 40, sellingPrice: 2200000, description: '1 Pallet = 40 sak @ 40kg' }
    ]
  },
  {
    id: 'mat_3',
    code: 'PAS-M-M3',
    name: 'Pasir Merapi Hitam',
    category: 'Pasir & Batu',
    stock: 45,
    minStock: 10,
    unit: 'm3',
    purchasePrice: 210000,
    sellingPrice: 260000,
    description: 'Pasir Merapi murni bertekstur kasar, sangat baik untuk pengecoran.',
    distancePricingMethod: 'nominal',
    distanceNominalPerUnit: 15000,
    distanceZoneOverrides: {
      zone_1: { nominal: 0 },
      zone_2: { nominal: 15000 },
      zone_3: { nominal: 25000 },
      zone_4: { nominal: 40000 }
    },
    conversions: [
      { id: 'u_3_1', unitName: 'Truk Dump (6 m³)', conversionFactor: 6, sellingPrice: 1450000, description: '1 Bak Truk Dump standar = 6 kubik' },
      { id: 'u_3_2', unitName: 'Pick Up L300 (1.5 m³)', conversionFactor: 1.5, sellingPrice: 380000, description: '1 Bak Pick Up = 1.5 kubik' },
      { id: 'u_3_3', unitName: 'Karung Cor', conversionFactor: 0.04, sellingPrice: 18000, description: 'Kemasan karung praktis @ ~25-30 skop' }
    ]
  },
  {
    id: 'mat_4',
    code: 'BATA-MR-PCS',
    name: 'Batu Bata Merah Oven',
    category: 'Pasir & Batu',
    stock: 8500,
    minStock: 1500,
    unit: 'pcs',
    purchasePrice: 750,
    sellingPrice: 950,
    description: 'Bata merah press oven ukuran standar, presisi dan kokoh.',
    conversions: [
      { id: 'u_4_1', unitName: 'Truk Engkel (5.000 Pcs)', conversionFactor: 5000, sellingPrice: 4600000, description: '1 Muatan truk engkel = 5.000 biji' },
      { id: 'u_4_2', unitName: 'Pick Up (1.500 Pcs)', conversionFactor: 1500, sellingPrice: 1400000, description: '1 Muatan pick up = 1.500 biji' }
    ]
  },
  {
    id: 'mat_5',
    code: 'BESI-BETON-8',
    name: 'Besi Beton Polos 8mm SNI',
    category: 'Besi & Baja',
    stock: 8, // Low stock on purpose
    minStock: 15,
    unit: 'batang',
    purchasePrice: 43000,
    sellingPrice: 49500,
    description: 'Besi beton polos SNI panjang standar 12 meter.',
    distancePricingMethod: 'percentage',
    distanceZoneOverrides: {
      zone_3: { percentage: 3 }
    },
    conversions: [
      { id: 'u_5_1', unitName: 'Ikat (10 Batang)', conversionFactor: 10, sellingPrice: 485000, description: '1 Ikat pabrik = 10 batang' }
    ]
  },
  {
    id: 'mat_6',
    code: 'BESI-BETON-10',
    name: 'Besi Beton Ulir 10mm SNI',
    category: 'Besi & Baja',
    stock: 40,
    minStock: 15,
    unit: 'batang',
    purchasePrice: 68000,
    sellingPrice: 77000,
    description: 'Besi ulir kuat untuk penahan gempa berkualitas tinggi.',
    distancePricingMethod: 'percentage',
    distanceZoneOverrides: {
      zone_3: { percentage: 3 }
    },
    conversions: [
      { id: 'u_6_1', unitName: 'Ikat (10 Batang)', conversionFactor: 10, sellingPrice: 755000, description: '1 Ikat pabrik = 10 batang' }
    ]
  },
  {
    id: 'mat_7',
    code: 'CAT-DUL-5',
    name: 'Cat Tembok Dulux Weathershield Putih 5kg',
    category: 'Cat & Kimia',
    stock: 18,
    minStock: 5,
    unit: 'pail',
    purchasePrice: 285000,
    sellingPrice: 320000,
    description: 'Cat eksterior premium tahan cuaca ekstrem.',
    distancePricingMethod: 'separate_shipping',
    conversions: [
      { id: 'u_7_1', unitName: 'Dus (4 Pail)', conversionFactor: 4, sellingPrice: 1250000, description: '1 Dus isi 4 pail' }
    ]
  },
  {
    id: 'mat_8',
    code: 'PAKU-K-3INC',
    name: 'Paku Kayu 3 inch',
    category: 'Alat & Aksesoris',
    stock: 48,
    minStock: 10,
    unit: 'kg',
    purchasePrice: 17000,
    sellingPrice: 22000,
    description: 'Paku besi berkualitas tajam tidak mudah bengkok.',
    distancePricingMethod: 'fixed_normal',
    conversions: [
      { id: 'u_8_1', unitName: 'Dus (25 Kg)', conversionFactor: 25, sellingPrice: 520000, description: '1 Dus peti paku utuh 25 kg' },
      { id: 'u_8_2', unitName: 'Ons (100 gr)', conversionFactor: 0.1, sellingPrice: 2500, description: 'Eceran per 1 ons' }
    ]
  },
  {
    id: 'mat_9',
    code: 'PIPA-PVC-3',
    name: 'Pipa PVC Wavin 3 inch AW',
    category: 'Pipa & Plumbing',
    stock: 22,
    minStock: 8,
    unit: 'batang',
    purchasePrice: 112000,
    sellingPrice: 130000,
    description: 'Pipa saluran air tebal tipe AW tahan tekanan tinggi.',
    distancePricingMethod: 'per_km',
    distanceRatePerKm: 1000,
    conversions: [
      { id: 'u_9_1', unitName: 'Meter (Eceran)', conversionFactor: 0.25, sellingPrice: 35000, description: 'Eceran per 1 meter (1 batang = 4 meter)' }
    ]
  }
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'cust_1',
    name: 'Bpk. Joko Susilo (Kontraktor)',
    phone: '081234567890',
    address: 'Jl. Merdeka Barat No. 45, Sleman',
    debt: 1250000, // Has outstanding debt
    locations: [
      {
        id: 'loc_1_1',
        label: 'Proyek A (Ruko Ngaglik)',
        address: 'Jl. Kaliurang Km. 11, Ngaglik, Sleman',
        area: 'Ngaglik',
        distanceKm: 2.5,
        zoneId: 'zone_1',
        deliveryNotes: 'Masuk gang ruko 100m, muat truk engkel',
        isProject: true
      },
      {
        id: 'loc_1_2',
        label: 'Proyek B (Perum Pakem Asri)',
        address: 'Jl. Kaliurang Km. 19, Pakem, Sleman',
        area: 'Pakem',
        distanceKm: 9.5,
        zoneId: 'zone_3',
        deliveryNotes: 'Jalan menanjak, butuh koordinasi bongkar dengan mandor Pak No',
        isProject: true
      },
      {
        id: 'loc_1_3',
        label: 'Rumah Pribadi',
        address: 'Jl. Merdeka Barat No. 45, Sleman',
        area: 'Sleman Kota',
        distanceKm: 6,
        zoneId: 'zone_2',
        deliveryNotes: 'Letakkan di garasi samping'
      }
    ],
    specialPrices: [
      {
        id: 'sp_1_1',
        materialId: 'mat_1',
        price: 66000,
        type: 'contract_project',
        locationId: 'loc_1_2',
        notes: 'Kontrak proyek Pakem 200 sak Semen Tiga Roda',
        isActive: true
      }
    ]
  },
  {
    id: 'cust_2',
    name: 'Ibu Erni Rahmawati',
    phone: '085789123456',
    address: 'Perum Gading Indah Blok C-12, Kaliurang',
    debt: 0,
    locations: [
      {
        id: 'loc_2_1',
        label: 'Rumah',
        address: 'Perum Gading Indah Blok C-12, Kaliurang',
        area: 'Ngaglik',
        distanceKm: 4.5,
        zoneId: 'zone_2',
        deliveryNotes: 'Portal perumahan buka 08.00 - 17.00'
      }
    ],
    specialPrices: []
  },
  {
    id: 'cust_3',
    name: 'Haji Mustofa (Toko Bangun Jaya)',
    phone: '089987654321',
    address: 'Jl. Palagan Tentara Pelajar Km. 9',
    debt: 3400000, // Has outstanding debt
    locations: [
      {
        id: 'loc_3_1',
        label: 'Toko / Gudang Utama',
        address: 'Jl. Palagan Tentara Pelajar Km. 9, Sleman',
        area: 'Palagan / Ngaglik',
        distanceKm: 5.5,
        zoneId: 'zone_2',
        deliveryNotes: 'Bongkar di pintu gudang belakang'
      },
      {
        id: 'loc_3_2',
        label: 'Gudang Cabang Tempel',
        address: 'Jl. Magelang Km. 18, Tempel, Sleman',
        area: 'Tempel',
        distanceKm: 15,
        zoneId: 'zone_4',
        deliveryNotes: 'Akses jalan raya besar',
        isProject: true
      }
    ],
    specialPrices: [
      {
        id: 'sp_3_1',
        materialId: 'mat_5',
        price: 48500,
        type: 'customer_special',
        notes: 'Harga langganan toko mitra',
        isActive: true
      }
    ]
  }
];

export const INITIAL_EXPENSES: Expense[] = [
  {
    id: 'exp_1',
    date: '2026-07-01',
    category: 'Bensin & Transport',
    amount: 150000,
    notes: 'Bensin truk engkel kirim semen Kaliurang'
  },
  {
    id: 'exp_2',
    date: '2026-07-03',
    category: 'Makan & Konsumsi',
    amount: 75000,
    notes: 'Makan siang kuli muat pasir'
  },
  {
    id: 'exp_3',
    date: '2026-07-05',
    category: 'Listrik & Air',
    amount: 450000,
    notes: 'Tagihan listrik kantor Bangunan POS Juli 2026'
  },
  {
    id: 'exp_4',
    date: '2026-07-06',
    category: 'Gaji Karyawan',
    amount: 1200000,
    notes: 'Gaji mingguan sopir dan kuli bongkar muat'
  }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx_1',
    invoiceNumber: 'INV-20260701-001',
    date: '2026-07-01T09:30:00.000Z',
    customerId: 'cust_1',
    customerName: 'Bpk. Joko Susilo (Kontraktor)',
    customerPhone: '081234567890',
    customerAddress: 'Jl. Merdeka Barat No. 45, Sleman',
    items: [
      {
        materialId: 'mat_1',
        name: 'Semen Tiga Roda 50kg',
        unit: 'sak',
        quantity: 20,
        purchasePrice: 62000,
        sellingPrice: 68000,
        discount: 0,
        total: 1360000
      },
      {
        materialId: 'mat_3',
        name: 'Pasir Merapi Hitam',
        unit: 'm3',
        quantity: 5,
        purchasePrice: 210000,
        sellingPrice: 260000,
        discount: 0,
        total: 1300000
      }
    ],
    totalRevenue: 2660000,
    totalCost: 2290000, // (20*62000) + (5*210000) = 1240000 + 1050000 = 2290000
    paymentMethod: 'Piutang',
    amountPaid: 1410000,
    change: 0, // Customer paid partially, rest is added to debt (1250000 debt)
    isDelivered: true,
    vehicleNumber: 'AB 1234 EX',
    driverName: 'Slamet',
    notes: 'Kirim pagi jam 10. DP lunas, sisa tagihan masuk piutang.',
    deliveryLocationId: 'loc_1_1',
    deliveryLocationName: 'Proyek A (Ruko Ngaglik)',
    deliveryArea: 'Ngaglik',
    deliveryDistanceKm: 2.5,
    deliveryZoneId: 'zone_1',
    deliveryZoneName: 'Zona 1 (0–3 km)',
    shippingFee: 0,
    unloadingFee: 0,
    itemsSubtotalNormal: 2660000,
    itemsSubtotalAdjusted: 2660000,
    priceAdjustmentTotal: 0
  },
  {
    id: 'tx_2',
    invoiceNumber: 'INV-20260703-001',
    date: '2026-07-03T14:15:00.000Z',
    customerId: 'cust_2',
    customerName: 'Ibu Erni Rahmawati',
    customerPhone: '085789123456',
    customerAddress: 'Perum Gading Indah Blok C-12, Kaliurang',
    items: [
      {
        materialId: 'mat_7',
        name: 'Cat Tembok Dulux Weathershield Putih 5kg',
        unit: 'pail',
        quantity: 2,
        purchasePrice: 285000,
        sellingPrice: 320000,
        discount: 10000, // Flat discount
        total: 630000
      },
      {
        materialId: 'mat_8',
        name: 'Paku Kayu 3 inch',
        unit: 'kg',
        quantity: 3,
        purchasePrice: 17000,
        sellingPrice: 22000,
        discount: 0,
        total: 66000
      }
    ],
    totalRevenue: 696000,
    totalCost: 621000, // (2*285000) + (3*17000) = 570000 + 51000 = 621000
    paymentMethod: 'Cash',
    amountPaid: 700000,
    change: 4000,
    isDelivered: false,
    notes: 'Bawa sendiri oleh konsumen.'
  },
  {
    id: 'tx_3',
    invoiceNumber: 'INV-20260705-001',
    date: '2026-07-05T11:00:00.000Z',
    customerId: null,
    customerName: 'Konsumen Umum (Tunai)',
    items: [
      {
        materialId: 'mat_1',
        name: 'Semen Tiga Roda 50kg',
        unit: 'sak',
        quantity: 5,
        purchasePrice: 62000,
        sellingPrice: 68000,
        discount: 0,
        total: 340000
      }
    ],
    totalRevenue: 340000,
    totalCost: 310000,
    paymentMethod: 'Transfer',
    amountPaid: 340000,
    change: 0,
    isDelivered: false
  }
];

export const INITIAL_CONFIG: StoreConfig = {
  name: 'Bangunan POS',
  address: 'Jl. Kaliurang Km. 12.5, Sardonoharjo, Ngaglik, Sleman, D.I. Yogyakarta',
  phone: '0812-7777-8888 / (0274) 888999',
  ownerGmail: 'cahyono20juli@gmail.com',
  logoUrl: BANGUNAN_POS_LOGO_URL,
  showLogoOnReceipt: true,
  receiptPaperSize: '80mm',
  receiptSlogan: 'Material Siap Kirim Kilat',
  receiptFooterMsg: 'Terima kasih atas kunjungan Anda di Bangunan POS. Barang yang sudah dibeli tidak dapat ditukar/dikembalikan kecuali ada perjanjian sebelumnya.',
  showCashierName: true,
  showCustomerPhone: true,
  showDeliveryInfo: true,
  bankAccountInfo: 'BCA: 8020-888-999 a/n BANGUNAN POS | Mandiri: 137-00-998877 a/n BANGUNAN POS',
  logoSize: 'md',
  suratJalanPaperSize: '80mm',
  hidePriceOnSuratJalan: false,
  defaultPrintView: 'surat-jalan',
  androidPrintMode: 'system',
  compactAndroidReceipt: true
};

export const INITIAL_CATEGORIES: ItemCategory[] = [
  { id: 'cat_semen', name: 'Semen', color: 'orange', description: 'Semen Portland, Semen Gresik, Tiga Roda, Mortar instan' },
  { id: 'cat_pasir', name: 'Pasir & Batu', color: 'amber', description: 'Pasir Merapi, Pasir Pasang, Split, Batu Bata, Hebel' },
  { id: 'cat_besi', name: 'Besi & Baja', color: 'blue', description: 'Besi Beton Polos/Ulir, Baja Ringan, Wiremesh, Spandek' },
  { id: 'cat_kayu', name: 'Kayu & Bambu', color: 'yellow', description: 'Kayu Balok, Kaso, Triplek, Papan Cor, Bambu' },
  { id: 'cat_atap', name: 'Seng & Atap', color: 'teal', description: 'Seng Gelombang, Asbes, Genteng Metal, Nok Karpus' },
  { id: 'cat_cat', name: 'Cat & Kimia', color: 'purple', description: 'Cat Tembok, Cat Besi/Kayu, Waterproofing, Thinner, Lem' },
  { id: 'cat_pipa', name: 'Pipa & Plumbing', color: 'cyan', description: 'Pipa PVC AW/D, Sambungan Knee, Socket, Kran Air' },
  { id: 'cat_alat', name: 'Alat & Aksesoris', color: 'emerald', description: 'Paku Kayu/Beton, Sekrup, Kuas, Cangkul, Meteran, Ember' },
  { id: 'cat_lain', name: 'Lain-lain', color: 'slate', description: 'Material dan perlengkapan bangunan lainnya' }
];

export const CATEGORIES = INITIAL_CATEGORIES.map(c => c.name);

export const INITIAL_USERS: UserAccount[] = [
  {
    id: 'usr_1',
    username: 'Owner Bangunan POS',
    role: 'owner',
    pin: '1234',
    allowedTabs: ['home', 'cashier', 'quotations', 'inventory', 'purchases', 'customers', 'deposit', 'attendance', 'reports', 'expenses', 'pricing_settings', 'sheets', 'bulk_upload', 'settings', 'backup']
  },
  {
    id: 'usr_2',
    username: 'Kasir Utama',
    role: 'kasir',
    pin: '2222',
    allowedTabs: ['home', 'cashier', 'quotations', 'customers', 'deposit', 'attendance', 'settings']
  },
  {
    id: 'usr_3',
    username: 'Admin Gudang',
    role: 'admin',
    pin: '3333',
    allowedTabs: ['home', 'cashier', 'quotations', 'inventory', 'purchases', 'customers', 'deposit', 'attendance', 'sheets', 'settings']
  }
];

export const INITIAL_DEPOSITS: Deposit[] = [
  {
    id: 'dep_1',
    customerId: 'cust_1',
    customerName: 'Bpk. Joko Susilo (Kontraktor)',
    customerPhone: '081234567890',
    invoiceNumber: 'INV-20260701-001',
    date: '2026-07-01T09:30:00.000Z',
    items: [
      {
        materialId: 'mat_1',
        name: 'Semen Tiga Roda 50kg',
        unit: 'sak',
        baseUnit: 'sak',
        conversionFactor: 1,
        totalQty: 50,
        withdrawnQty: 20
      }
    ],
    withdrawals: [
      {
        id: 'wd_1',
        date: '2026-07-03T10:00:00.000Z',
        quantity: 20,
        items: [
          {
            materialId: 'mat_1',
            name: 'Semen Tiga Roda 50kg',
            unit: 'sak',
            quantity: 20,
            conversionFactor: 1
          }
        ],
        recipientName: 'Kuli Joko (Pak No)',
        driverName: 'Slamet',
        vehicleNumber: 'AB 1234 EX',
        notes: 'Pengambilan pertama 20 sak dibawa dengan engkel'
      }
    ],
    status: 'Aktif',
    notes: 'Total titip 50 sak. Sisa 30 sak.'
  }
];

export const INITIAL_QUOTATIONS: Quotation[] = [
  {
    id: 'qtn_1',
    quotationNumber: 'QTN-20260705-001',
    date: '2026-07-05T09:00:00.000Z',
    validUntil: '2026-07-19',
    customerId: 'cust_1',
    customerName: 'Bpk. Joko Susilo (Kontraktor)',
    customerPhone: '081234567890',
    customerAddress: 'Jl. Kaliurang Km. 19, Pakem, Sleman',
    projectTitle: 'Pengecoran Ruko Tahap 2 - Pakem',
    deliveryLocationId: 'loc_1_2',
    deliveryLocationName: 'Proyek B (Perum Pakem Asri)',
    deliveryArea: 'Pakem',
    deliveryDistanceKm: 9.5,
    deliveryZoneId: 'zone_3',
    deliveryZoneName: 'Zona 3 (>7–12 km)',
    isDelivered: true,
    shippingFee: 50000,
    unloadingFee: 25000,
    extraDiscount: 50000,
    items: [
      {
        id: 'qi_1',
        materialId: 'mat_1',
        code: 'SEM-TR-50',
        name: 'Semen Tiga Roda 50kg',
        unit: 'sak',
        baseUnit: 'sak',
        conversionFactor: 1,
        quantity: 60,
        purchasePrice: 62000,
        normalPrice: 68000,
        sellingPrice: 66000,
        discount: 0,
        total: 3960000,
        notes: 'Harga khusus kontrak proyek Pakem'
      },
      {
        id: 'qi_2',
        materialId: 'mat_6',
        code: 'BESI-BETON-10',
        name: 'Besi Beton Ulir 10mm SNI',
        unit: 'batang',
        baseUnit: 'batang',
        conversionFactor: 1,
        quantity: 30,
        purchasePrice: 68000,
        normalPrice: 77000,
        sellingPrice: 79300,
        discount: 0,
        total: 2379000,
        notes: 'Penyesuaian Zona 3 (+3%)'
      }
    ],
    subtotal: 6339000,
    totalAmount: 6364000,
    totalCost: 5760000,
    status: 'Terkirim',
    notes: 'Penawaran berlaku 14 hari. Pembayaran tempo 14 hari atau DP 50%.',
    updatedAt: '2026-07-05T09:00:00.000Z'
  }
];

// ==========================================
// DATA AWAL: KARYAWAN, ABSENSI & GAJI TB. ERINA
// ==========================================

export const INITIAL_EMPLOYEE_ROLES: EmployeeRoleDef[] = [
  {
    id: 'role_sopir',
    name: 'Sopir Truk Material',
    description: 'Mengemudikan truk engkel & dump truk untuk pengiriman pasir, batu bata, dan semen ke lokasi proyek.',
    defaultWageType: 'Harian',
    standardDailyWage: 110000,
    standardMonthlyWage: 2800000,
    standardDailyAllowance: 30000,
    standardOvertimeRate: 20000
  },
  {
    id: 'role_kuli',
    name: 'Tukang Angkut / Kuli Muat',
    description: 'Bongkar muat sak semen, besi beton, bata ringan, dan pasir ke bak truk / mobil konsumen.',
    defaultWageType: 'Harian',
    standardDailyWage: 95000,
    standardMonthlyWage: 2400000,
    standardDailyAllowance: 25000,
    standardOvertimeRate: 15000
  },
  {
    id: 'role_kasir',
    name: 'Kasir Toko',
    description: 'Melayani transaksi pembayaran nota di kasir POS, cetak invoice, dan rekap penerimaan kas harian.',
    defaultWageType: 'Bulanan',
    standardDailyWage: 90000,
    standardMonthlyWage: 2500000,
    standardDailyAllowance: 25000,
    standardOvertimeRate: 20000
  },
  {
    id: 'role_gudang',
    name: 'Admin Gudang & Stok',
    description: 'Pengecekan fisik stok material masuk dari pabrik / supplier dan penataan gudang.',
    defaultWageType: 'Bulanan',
    standardDailyWage: 95000,
    standardMonthlyWage: 2600000,
    standardDailyAllowance: 25000,
    standardOvertimeRate: 20000
  },
  {
    id: 'role_helper',
    name: 'Helper Armada',
    description: 'Mendampingi sopir pengiriman, mengikat muatan, dan membantu menurunkan barang di lokasi.',
    defaultWageType: 'Harian',
    standardDailyWage: 85000,
    standardMonthlyWage: 2200000,
    standardDailyAllowance: 20000,
    standardOvertimeRate: 15000
  }
];

export const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: 'emp_1',
    name: 'Slamet Riyadi',
    role: 'Sopir Truk Material',
    phone: '081329871122',
    address: 'Jl. Kaliurang Km. 8, Sinduharjo',
    wageType: 'Harian',
    dailyWage: 110000,
    monthlyWage: 2800000,
    dailyAllowance: 30000,
    overtimeRatePerHour: 20000,
    startDate: '2024-03-10',
    status: 'Aktif',
    notes: 'Pegang truk engkel No. Pol AB 1234 EX'
  },
  {
    id: 'emp_2',
    name: 'Wawan Prasetyo',
    role: 'Tukang Angkut / Kuli Muat',
    phone: '085643112233',
    address: 'Dusun Minomartani, Ngaglik',
    wageType: 'Harian',
    dailyWage: 95000,
    monthlyWage: 2400000,
    dailyAllowance: 25000,
    overtimeRatePerHour: 15000,
    startDate: '2024-05-15',
    status: 'Aktif',
    notes: 'Kuat angkat semen 50kg dan besi'
  },
  {
    id: 'emp_3',
    name: 'Budi Santoso',
    role: 'Tukang Angkut / Kuli Muat',
    phone: '087839223344',
    address: 'Jl. Palagan Tentara Pelajar',
    wageType: 'Harian',
    dailyWage: 95000,
    monthlyWage: 2400000,
    dailyAllowance: 25000,
    overtimeRatePerHour: 15000,
    startDate: '2024-06-01',
    status: 'Aktif'
  },
  {
    id: 'emp_4',
    name: 'Siti Rahayu',
    role: 'Kasir Toko',
    phone: '082133445566',
    address: 'Perumahan Candi Indah, Sleman',
    wageType: 'Bulanan',
    dailyWage: 90000,
    monthlyWage: 2500000,
    dailyAllowance: 25000,
    overtimeRatePerHour: 20000,
    startDate: '2024-01-05',
    status: 'Aktif',
    notes: 'Kasir shift pagi & siang'
  },
  {
    id: 'emp_5',
    name: 'Agus Setiawan',
    role: 'Helper Armada',
    phone: '089677889900',
    address: 'Jakal Km. 10, Sukoharjo',
    wageType: 'Harian',
    dailyWage: 85000,
    monthlyWage: 2200000,
    dailyAllowance: 20000,
    overtimeRatePerHour: 15000,
    startDate: '2024-08-20',
    status: 'Aktif',
    notes: 'Kenek armada pengiriman'
  }
];

export const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  {
    id: 'att_1',
    employeeId: 'emp_1',
    employeeName: 'Slamet Riyadi',
    date: '2026-09-14',
    status: 'Hadir',
    checkInTime: '07:30',
    checkOutTime: '17:00',
    overtimeHours: 1,
    notes: 'Kirim bata ringan ke Tempel lembur 1 jam'
  },
  {
    id: 'att_2',
    employeeId: 'emp_2',
    employeeName: 'Wawan Prasetyo',
    date: '2026-09-14',
    status: 'Hadir',
    checkInTime: '07:45',
    checkOutTime: '16:30',
    overtimeHours: 0
  },
  {
    id: 'att_3',
    employeeId: 'emp_3',
    employeeName: 'Budi Santoso',
    date: '2026-09-14',
    status: 'Hadir',
    checkInTime: '07:50',
    checkOutTime: '16:30',
    overtimeHours: 0
  },
  {
    id: 'att_4',
    employeeId: 'emp_4',
    employeeName: 'Siti Rahayu',
    date: '2026-09-14',
    status: 'Hadir',
    checkInTime: '07:40',
    checkOutTime: '16:30',
    overtimeHours: 0
  },
  {
    id: 'att_5',
    employeeId: 'emp_5',
    employeeName: 'Agus Setiawan',
    date: '2026-09-14',
    status: 'Izin',
    overtimeHours: 0,
    notes: 'Izin mengurus perpanjangan SIM C'
  },
  {
    id: 'att_6',
    employeeId: 'emp_1',
    employeeName: 'Slamet Riyadi',
    date: '2026-09-15',
    status: 'Hadir',
    checkInTime: '07:35',
    checkOutTime: '16:30',
    overtimeHours: 0
  },
  {
    id: 'att_7',
    employeeId: 'emp_2',
    employeeName: 'Wawan Prasetyo',
    date: '2026-09-15',
    status: 'Hadir',
    checkInTime: '07:40',
    checkOutTime: '16:30',
    overtimeHours: 0
  },
  {
    id: 'att_8',
    employeeId: 'emp_3',
    employeeName: 'Budi Santoso',
    date: '2026-09-15',
    status: 'Hadir',
    checkInTime: '07:45',
    checkOutTime: '16:30',
    overtimeHours: 0
  },
  {
    id: 'att_9',
    employeeId: 'emp_4',
    employeeName: 'Siti Rahayu',
    date: '2026-09-15',
    status: 'Hadir',
    checkInTime: '07:30',
    checkOutTime: '16:30',
    overtimeHours: 0
  },
  {
    id: 'att_10',
    employeeId: 'emp_5',
    employeeName: 'Agus Setiawan',
    date: '2026-09-15',
    status: 'Hadir',
    checkInTime: '07:55',
    checkOutTime: '16:30',
    overtimeHours: 0
  }
];

export const INITIAL_KASBON: KasbonRecord[] = [
  {
    id: 'kb_1',
    employeeId: 'emp_1',
    employeeName: 'Slamet Riyadi',
    date: '2026-09-05',
    amount: 300000,
    paidAmount: 150000,
    status: 'Belum Lunas',
    reason: 'Kebutuhan servis mendadak motor pribadi',
    payments: [
      {
        id: 'kbp_1',
        date: '2026-09-10',
        amount: 150000,
        notes: 'Potong gaji mingguan periode 1'
      }
    ]
  },
  {
    id: 'kb_2',
    employeeId: 'emp_2',
    employeeName: 'Wawan Prasetyo',
    date: '2026-09-08',
    amount: 200000,
    paidAmount: 0,
    status: 'Belum Lunas',
    reason: 'Beli obat dan vitamin anak',
    payments: []
  }
];

export const INITIAL_PAYROLLS: PayrollRecord[] = [
  {
    id: 'pay_1',
    payrollNumber: 'SLIP-20260907-001',
    employeeId: 'emp_1',
    employeeName: 'Slamet Riyadi',
    employeeRole: 'Sopir Truk Material',
    periodStart: '2026-09-01',
    periodEnd: '2026-09-07',
    paymentDate: '2026-09-07',
    presentDays: 6,
    halfDays: 0,
    sickDays: 0,
    permissionDays: 0,
    absentDays: 0,
    overtimeHours: 3,
    baseWage: 660000,       // 6 x 110.000
    allowanceTotal: 180000, // 6 x 30.000
    overtimeTotal: 60000,   // 3 x 20.000
    bonus: 50000,           // Bonus ritase lancar
    kasbonDeduction: 150000,// Potong kas bon
    otherDeduction: 0,
    netSalary: 800000,      // (660k + 180k + 60k + 50k) - 150k
    paymentMethod: 'Tunai',
    status: 'Lunas',
    notes: 'Gaji mingguan minggu pertama September 2026'
  }
];

export const INITIAL_PURCHASES: PurchaseOrder[] = [
  {
    id: 'po_1',
    poNumber: 'PO-20260702-001',
    date: '2026-07-02T08:00:00.000Z',
    supplierName: 'PT Semen Indonesia Distributor',
    supplierPhone: '0811-2233-4455',
    paymentMethod: 'Transfer',
    paymentStatus: 'Lunas',
    items: [
      {
        materialId: 'mat_1',
        materialName: 'Semen Tiga Roda 50kg',
        unit: 'sak',
        quantity: 100,
        purchasePrice: 62000,
        total: 6200000
      },
      {
        materialId: 'mat_2',
        materialName: 'Semen Gresik 40kg',
        unit: 'sak',
        quantity: 50,
        purchasePrice: 51000,
        total: 2550000
      }
    ],
    totalCost: 8750000,
    notes: 'Restock semen 1 truk tronton langsung dari pabrik'
  },
  {
    id: 'po_2',
    poNumber: 'PO-20260704-001',
    date: '2026-07-04T10:30:00.000Z',
    supplierName: 'Pangkalan Pasir Merapi Sleman',
    supplierPhone: '0813-9988-7766',
    paymentMethod: 'Cash',
    paymentStatus: 'Lunas',
    items: [
      {
        materialId: 'mat_3',
        materialName: 'Pasir Merapi Hitam',
        unit: 'm3',
        quantity: 30,
        purchasePrice: 210000,
        total: 6300000
      }
    ],
    totalCost: 6300000,
    notes: 'Pasir cor 5 truk dump masuk gudang barat'
  }
];

// ==========================================
// DATA AWAL: ZONA JARAK & PENGATURAN HARGA PENGIRIMAN
// ==========================================

export const INITIAL_DELIVERY_ZONES: DeliveryZone[] = [
  {
    id: 'zone_1',
    name: 'Zona 1 (0–3 km)',
    minKm: 0,
    maxKm: 3,
    areas: ['Sardonoharjo', 'Ngaglik', 'Jakal Km 10–14'],
    percentageIncrease: 0,
    extraPerItemNominal: 0,
    fixedShippingFee: 0,
    ratePerKm: 0,
    unloadingFee: 0,
    minOrder: 0,
    isNegotiation: false,
    notes: 'Area sekitar toko, bebas kenaikan harga dan gratis ongkir standar.',
    isActive: true
  },
  {
    id: 'zone_2',
    name: 'Zona 2 (>3–7 km)',
    minKm: 3,
    maxKm: 7,
    areas: ['Sleman Kota', 'Palagan', 'Minomartani', 'Condongcatur'],
    percentageIncrease: 2,
    extraPerItemNominal: 10000,
    fixedShippingFee: 25000,
    ratePerKm: 3500,
    unloadingFee: 15000,
    minOrder: 300000,
    isNegotiation: false,
    notes: 'Radius menengah perkotaan Sleman.',
    isActive: true
  },
  {
    id: 'zone_3',
    name: 'Zona 3 (>7–12 km)',
    minKm: 7,
    maxKm: 12,
    areas: ['Pakem', 'Kalasan', 'Mlati', 'Depok', 'Kaliurang Tengah'],
    percentageIncrease: 4,
    extraPerItemNominal: 20000,
    fixedShippingFee: 50000,
    ratePerKm: 5000,
    unloadingFee: 25000,
    minOrder: 500000,
    isNegotiation: false,
    notes: 'Area penyangga luar ringroad atau rute tanjakan ringan.',
    isActive: true
  },
  {
    id: 'zone_4',
    name: 'Zona 4 (>12–20 km)',
    minKm: 12,
    maxKm: 20,
    areas: ['Tempel', 'Cangkringan', 'Godean', 'Turi', 'Prambanan'],
    percentageIncrease: 6,
    extraPerItemNominal: 35000,
    fixedShippingFee: 85000,
    ratePerKm: 6500,
    unloadingFee: 40000,
    minOrder: 1000000,
    isNegotiation: false,
    notes: 'Pengiriman luar kecamatan dengan jarak tempuh jauh.',
    isActive: true
  },
  {
    id: 'zone_5',
    name: 'Zona 5 (>20 km - Negosiasi)',
    minKm: 20,
    maxKm: null,
    areas: ['Luar Sleman / Bantul / Kota / Gunungkidul / Kulonprogo'],
    percentageIncrease: 8,
    extraPerItemNominal: 50000,
    fixedShippingFee: 150000,
    ratePerKm: 8000,
    unloadingFee: 60000,
    minOrder: 2000000,
    isNegotiation: true,
    notes: 'Luar jangkauan standar (>20 km). Harap konfirmasi harga & ongkos armada dengan Owner.',
    isActive: true
  }
];

export const INITIAL_AREA_RULES: AreaPricingRule[] = [
  {
    id: 'area_1',
    areaName: 'Ngaglik',
    defaultDistanceKm: 2.5,
    zoneId: 'zone_1',
    extraPercentage: 0,
    extraShippingFee: 0,
    extraUnloadingFee: 0,
    roadConditionNote: 'Jalan aspal rata, dekat toko',
    isActive: true
  },
  {
    id: 'area_2',
    areaName: 'Sleman Kota',
    defaultDistanceKm: 6,
    zoneId: 'zone_2',
    extraPercentage: 0,
    extraShippingFee: 0,
    extraUnloadingFee: 0,
    roadConditionNote: 'Akses jalan kabupaten lancar',
    isActive: true
  },
  {
    id: 'area_3',
    areaName: 'Pakem',
    defaultDistanceKm: 9.5,
    zoneId: 'zone_3',
    extraPercentage: 0,
    extraShippingFee: 10000,
    extraUnloadingFee: 0,
    roadConditionNote: 'Jalur menanjak ke utara Kaliurang',
    isActive: true
  },
  {
    id: 'area_4',
    areaName: 'Cangkringan',
    defaultDistanceKm: 15,
    zoneId: 'zone_4',
    extraPercentage: 1,
    extraShippingFee: 25000,
    extraUnloadingFee: 15000,
    roadConditionNote: 'Jalan menanjak & akses proyek pasir berbukit',
    isActive: true
  },
  {
    id: 'area_5',
    areaName: 'Tempel',
    defaultDistanceKm: 15,
    zoneId: 'zone_4',
    extraPercentage: 0,
    extraShippingFee: 0,
    extraUnloadingFee: 0,
    roadConditionNote: 'Jalur utama Magelang-Jogja',
    isActive: true
  }
];

export const INITIAL_DISTANCE_PRICING_CONFIG: DistancePricingConfig = {
  enableDistancePricing: true,
  enableNormalStorePrice: true,
  enableZonePricing: true,
  enablePerKmPricing: true,
  enableAreaPricing: true,
  enableShippingFee: true,
  enableUnloadingFee: true,
  enableCustomerSpecialPrice: true,
  enableProjectContractPrice: true,
  enableManualPrice: true,
  priorityOrder: ['contract_project', 'customer_special', 'zone_distance', 'normal_store'],
  requireOwnerPinBelowMinMargin: true,
  minMarginPercent: 0,
  defaultRatePerKmPerUnit: 1000,
  defaultShippingRatePerKm: 5000
};


