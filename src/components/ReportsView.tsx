import { useState, useMemo } from 'react';
import { 
  BarChart, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Bar, Legend, LineChart, Line 
} from 'recharts';
import { 
  BarChart3, TrendingUp, TrendingDown, DollarSign, ShoppingBag, Receipt, Printer, 
  Calendar, FileText, CheckCircle, Clock, PieChart as PieChartIcon, CalendarDays, ArrowUpRight, ArrowDownRight, ShieldCheck, Truck, FileSpreadsheet, FileUp,
  MapPin, Navigation, Filter, Users, Edit2, Plus, Trash2, X, AlertCircle, Package
} from 'lucide-react';
import {
  Transaction, TransactionItem, PaymentMethod, Expense, StoreConfig, PayrollRecord, PurchaseOrder, DeliveryZone,
  Material, Customer
} from '../types';
import { INITIAL_DELIVERY_ZONES } from '../data/initialData';
import { aggregateZoneSalesReport } from '../utils/pricingEngine';
import { calculateDetailedProfitMetrics } from '../utils/profitAndTransactionHelpers';
import { toRupiah, printSuratJalanThermal, triggerHtmlPrint } from '../utils/printHelpers';
import { buildWeeklySalesTrend } from '../utils/weeklySalesTrend';
import { WeeklyChartMode, WeeklySalesTrendCard } from './WeeklySalesTrendCard';

interface ReportsViewProps {
  transactions: Transaction[];
  expenses: Expense[];
  config: StoreConfig;
  payrolls?: PayrollRecord[];
  purchases?: PurchaseOrder[];
  zones?: DeliveryZone[];
  materials?: Material[];
  customers?: Customer[];
  onUpdateTransaction?: (originalTx: Transaction, updatedTx: Transaction) => void;
  onReprintTransaction: (tx: Transaction) => void;
  onNavigateToSheets?: () => void;
  onNavigateToExcelUpload?: () => void;
  canAccessExcelUpload?: boolean;
}

export default function ReportsView({ 
  transactions, 
  expenses, 
  config, 
  payrolls = [], 
  purchases = [],
  zones = INITIAL_DELIVERY_ZONES,
  materials = [],
  customers = [],
  onUpdateTransaction,
  onReprintTransaction,
  onNavigateToSheets,
  onNavigateToExcelUpload,
  canAccessExcelUpload
}: ReportsViewProps) {
  // Main view navigation tabs
  const [activeTab, setActiveTab] = useState<'penjualan' | 'laba_rugi' | 'zona' | 'riwayat'>('penjualan');
  const [profitBreakdownTab, setProfitBreakdownTab] = useState<'nota' | 'produk'>('nota');

  // Edit Transaction Modal State
  const [editingOriginalTx, setEditingOriginalTx] = useState<Transaction | null>(null);
  const [editDateStr, setEditDateStr] = useState('');
  const [editCustomerId, setEditCustomerId] = useState('');
  const [editCustomerName, setEditCustomerName] = useState('');
  const [editCustomerPhone, setEditCustomerPhone] = useState('');
  const [editPaymentMethod, setEditPaymentMethod] = useState<PaymentMethod>('Cash');
  const [editAmountPaid, setEditAmountPaid] = useState<number>(0);
  const [editIsDelivered, setEditIsDelivered] = useState(false);
  const [editDeliveryLocationName, setEditDeliveryLocationName] = useState('');
  const [editDeliveryArea, setEditDeliveryArea] = useState('');
  const [editDeliveryDistanceKm, setEditDeliveryDistanceKm] = useState<number>(0);
  const [editDeliveryZoneId, setEditDeliveryZoneId] = useState('');
  const [editVehicleNumber, setEditVehicleNumber] = useState('');
  const [editDriverName, setEditDriverName] = useState('');
  const [editShippingFee, setEditShippingFee] = useState<number>(0);
  const [editUnloadingFee, setEditUnloadingFee] = useState<number>(0);
  const [editExtraDeliveryFee, setEditExtraDeliveryFee] = useState<number>(0);
  const [editNotes, setEditNotes] = useState('');
  const [editItems, setEditItems] = useState<TransactionItem[]>([]);
  const [addMaterialId, setAddMaterialId] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [ledgerNotice, setLedgerNotice] = useState<string | null>(null);

  // Penjualan Mode: Harian, Mingguan, Bulanan, Tahunan
  const [salesPeriod, setSalesPeriod] = useState<'harian' | 'mingguan' | 'bulanan' | 'tahunan'>('harian');
  const [weeklyRangeCount, setWeeklyRangeCount] = useState<number>(8);
  const [weeklyChartMode, setWeeklyChartMode] = useState<WeeklyChartMode>('area');

  // Specific filters
  const [selectedYear, setSelectedYear] = useState<string>(() => String(new Date().getFullYear()));
  const [selectedMonth, setSelectedMonth] = useState<string>('all'); // YYYY-MM or 'all'

  // Zone Report filters
  const [zoneDateFrom, setZoneDateFrom] = useState<string>('');
  const [zoneDateTo, setZoneDateTo] = useState<string>('');
  const [zoneFilterId, setZoneFilterId] = useState<string>('all');
  const [zoneCustomerFilter, setZoneCustomerFilter] = useState<string>('all');
  const [zoneProductFilter, setZoneProductFilter] = useState<string>('all');

  // Extract available years
  const availableYears = useMemo(() => {
    const years = new Set<string>();
    years.add(String(new Date().getFullYear()));
    transactions.forEach(t => {
      years.add(String(new Date(t.date).getFullYear()));
    });
    expenses.forEach(e => {
      years.add(e.date.split('-')[0]);
    });
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [transactions, expenses]);

  // Extract available months for dropdown
  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    transactions.forEach(t => {
      const d = new Date(t.date);
      months.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    });
    expenses.forEach(e => {
      const [year, month] = e.date.split('-');
      months.add(`${year}-${month}`);
    });
    return Array.from(months).sort((a, b) => b.localeCompare(a));
  }, [transactions, expenses]);

  // Filtered transactions, expenses, & payrolls
  const filteredData = useMemo(() => {
    let txList = [...transactions];
    let expList = [...expenses];
    let payList = [...payrolls];

    if (salesPeriod === 'tahunan') {
      // All data or filtered by year
      if (selectedYear !== 'all') {
        txList = txList.filter(t => new Date(t.date).getFullYear().toString() === selectedYear);
        expList = expList.filter(e => e.date.startsWith(selectedYear));
        payList = payList.filter(p => (p.paymentDate || p.periodStart || '').startsWith(selectedYear));
      }
    } else if (salesPeriod === 'bulanan') {
      // Filtered by selected year for 12 months breakdown
      txList = txList.filter(t => new Date(t.date).getFullYear().toString() === selectedYear);
      expList = expList.filter(e => e.date.startsWith(selectedYear));
      payList = payList.filter(p => (p.paymentDate || p.periodStart || '').startsWith(selectedYear));
    } else if (salesPeriod === 'mingguan') {
      if (selectedMonth !== 'all') {
        txList = txList.filter(t => {
          const d = new Date(t.date);
          return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` === selectedMonth;
        });
        expList = expList.filter(e => e.date.startsWith(selectedMonth));
        payList = payList.filter(p => (p.paymentDate || p.periodStart || '').slice(0, 7) === selectedMonth);
      } else if (selectedYear !== 'all') {
        txList = txList.filter(t => new Date(t.date).getFullYear().toString() === selectedYear);
        expList = expList.filter(e => e.date.startsWith(selectedYear));
        payList = payList.filter(p => (p.paymentDate || p.periodStart || '').startsWith(selectedYear));
      }
    } else {
      // Harian (Daily): filter by selectedMonth if not 'all'
      if (selectedMonth !== 'all') {
        txList = txList.filter(t => {
          const d = new Date(t.date);
          return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` === selectedMonth;
        });
        expList = expList.filter(e => e.date.startsWith(selectedMonth));
        payList = payList.filter(p => (p.paymentDate || p.periodStart || '').slice(0, 7) === selectedMonth);
      }
    }

    return { transactions: txList, expenses: expList, payrolls: payList };
  }, [transactions, expenses, payrolls, salesPeriod, selectedYear, selectedMonth]);

  // Comprehensive Financial Metrics
  const financials = useMemo(() => {
    const txList = filteredData.transactions;
    const expList = filteredData.expenses;
    const payList = filteredData.payrolls;

    const totalRevenue = txList.reduce((sum, t) => sum + t.totalRevenue, 0);
    const totalCostOfGoods = txList.reduce((sum, t) => sum + t.totalCost, 0);
    const grossProfit = totalRevenue - totalCostOfGoods;
    const grossMarginPct = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;

    const opExpenses = expList.reduce((sum, e) => sum + e.amount, 0);
    const payrollExpenses = payList.reduce((sum, p) => sum + p.netSalary, 0);
    const totalOperationalCost = opExpenses + payrollExpenses;

    const netProfit = grossProfit - totalOperationalCost;
    const netMarginPct = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
    const averageTicket = txList.length > 0 ? totalRevenue / txList.length : 0;

    // Payment methods
    let cashSales = 0;
    let transferSales = 0;
    let creditSales = 0;

    txList.forEach(t => {
      if (t.paymentMethod === 'Cash') cashSales += t.totalRevenue;
      else if (t.paymentMethod === 'Transfer') transferSales += t.totalRevenue;
      else if (t.paymentMethod === 'Piutang') creditSales += t.totalRevenue;
    });

    return {
      totalRevenue,
      totalCostOfGoods,
      grossProfit,
      grossMarginPct,
      opExpenses,
      payrollExpenses,
      totalOperationalCost,
      netProfit,
      netMarginPct,
      averageTicket,
      cashSales,
      transferSales,
      creditSales,
      invoiceCount: txList.length
    };
  }, [filteredData]);

  // Detailed Profit Metrics: Per Nota, Per Produk, Rata-Rata Laba Kotor & Bersih
  const profitMetrics = useMemo(() => {
    return calculateDetailedProfitMetrics(
      filteredData.transactions,
      financials.totalOperationalCost
    );
  }, [filteredData.transactions, financials.totalOperationalCost]);

  // Open Transaction Editor
  const openEditTransaction = (tx: Transaction) => {
    setEditingOriginalTx(tx);
    const dt = new Date(tx.date);
    const localIso = !Number.isNaN(dt.getTime())
      ? new Date(dt.getTime() - dt.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
      : new Date().toISOString().slice(0, 16);
    setEditDateStr(localIso);
    setEditCustomerId(tx.customerId || '');
    setEditCustomerName(tx.customerName || 'Pelanggan Umum');
    setEditCustomerPhone(tx.customerPhone || '');
    setEditPaymentMethod(tx.paymentMethod);
    setEditAmountPaid(tx.amountPaid);
    setEditIsDelivered(Boolean(tx.isDelivered));
    setEditDeliveryLocationName(tx.deliveryLocationName || '');
    setEditDeliveryArea(tx.deliveryArea || '');
    setEditDeliveryDistanceKm(tx.deliveryDistanceKm || 0);
    setEditDeliveryZoneId(tx.deliveryZoneId || '');
    setEditVehicleNumber(tx.vehicleNumber || '');
    setEditDriverName(tx.driverName || '');
    setEditShippingFee(tx.shippingFee || 0);
    setEditUnloadingFee(tx.unloadingFee || 0);
    setEditExtraDeliveryFee(tx.extraDeliveryFee || 0);
    setEditNotes(tx.notes || '');
    setEditItems(tx.items.map((it) => ({ ...it })));
    setAddMaterialId(materials[0]?.id || '');
    setEditError(null);
  };

  const editComputedTotals = useMemo(() => {
    const subtotalItems = editItems.reduce((s, it) => s + it.total, 0);
    const deliveryTotal = editIsDelivered
      ? (Number(editShippingFee) || 0) + (Number(editUnloadingFee) || 0) + (Number(editExtraDeliveryFee) || 0)
      : 0;
    const totalRevenue = Math.max(0, subtotalItems + deliveryTotal);
    const totalCost = editItems.reduce((s, it) => s + it.purchasePrice * it.quantity, 0);
    return {
      subtotalItems,
      deliveryTotal,
      totalRevenue,
      totalCost,
      grossProfit: totalRevenue - totalCost,
    };
  }, [editItems, editIsDelivered, editShippingFee, editUnloadingFee, editExtraDeliveryFee]);

  const handleSaveEditedTransaction = () => {
    if (!editingOriginalTx) return;
    if (editItems.length === 0) {
      setEditError('Minimal harus ada 1 item barang pada faktur penjualan.');
      return;
    }

    const selectedZone = zones.find((z) => z.id === editDeliveryZoneId);
    const parsedDate = editDateStr ? new Date(editDateStr) : new Date(editingOriginalTx.date);
    const isoDate = Number.isNaN(parsedDate.getTime()) ? editingOriginalTx.date : parsedDate.toISOString();

    const paidVal = Math.max(0, Number(editAmountPaid) || 0);
    const totalRev = editComputedTotals.totalRevenue;
    const changeVal = editPaymentMethod === 'Piutang' ? 0 : Math.max(0, paidVal - totalRev);

    const updatedTx: Transaction = {
      ...editingOriginalTx,
      date: isoDate,
      customerId: editCustomerId || undefined,
      customerName: editCustomerName.trim() || 'Pelanggan Umum',
      customerPhone: editCustomerPhone.trim() || undefined,
      items: editItems,
      totalRevenue: totalRev,
      totalCost: editComputedTotals.totalCost,
      paymentMethod: editPaymentMethod,
      amountPaid: paidVal,
      change: changeVal,
      isDelivered: editIsDelivered,
      deliveryLocationName: editIsDelivered ? (editDeliveryLocationName.trim() || undefined) : undefined,
      deliveryArea: editIsDelivered ? (editDeliveryArea.trim() || undefined) : undefined,
      deliveryDistanceKm: editIsDelivered ? Number(editDeliveryDistanceKm) || 0 : undefined,
      deliveryZoneId: editIsDelivered ? (editDeliveryZoneId || undefined) : undefined,
      deliveryZoneName: editIsDelivered ? (selectedZone?.name || editingOriginalTx.deliveryZoneName) : undefined,
      vehicleNumber: editIsDelivered ? (editVehicleNumber.trim() || undefined) : undefined,
      driverName: editIsDelivered ? (editDriverName.trim() || undefined) : undefined,
      shippingFee: editIsDelivered ? Number(editShippingFee) || 0 : 0,
      unloadingFee: editIsDelivered ? Number(editUnloadingFee) || 0 : 0,
      extraDeliveryFee: editIsDelivered ? Number(editExtraDeliveryFee) || 0 : 0,
      notes: editNotes.trim() || undefined,
    };

    onUpdateTransaction?.(editingOriginalTx, updatedTx);
    setLedgerNotice(`Faktur ${updatedTx.invoiceNumber} berhasil diperbarui & stok/piutang telah disinkronkan.`);
    setEditingOriginalTx(null);
    setTimeout(() => setLedgerNotice(null), 4000);
  };

  // 1. Daily Sales Breakdown (Harian)
  const dailySalesData = useMemo(() => {
    const dateMap: Record<string, { date: string; fullDate: string; omset: number; hpp: number; labaKotor: number; count: number }> = {};

    filteredData.transactions.forEach(t => {
      const d = new Date(t.date);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });

      if (!dateMap[key]) {
        dateMap[key] = {
          date: label,
          fullDate: key,
          omset: 0,
          hpp: 0,
          labaKotor: 0,
          count: 0
        };
      }

      dateMap[key].omset += t.totalRevenue;
      dateMap[key].hpp += t.totalCost;
      dateMap[key].labaKotor += (t.totalRevenue - t.totalCost);
      dateMap[key].count += 1;
    });

    return Object.values(dateMap).sort((a, b) => a.fullDate.localeCompare(b.fullDate));
  }, [filteredData.transactions]);

  // 1b. Weekly Sales Trend Breakdown (Mingguan)
  const weeklyTrend = useMemo(() => {
    return buildWeeklySalesTrend({
      transactions,
      expenses,
      payrolls,
      selectedYear,
      selectedMonth,
      weekCount: weeklyRangeCount,
    });
  }, [transactions, expenses, payrolls, selectedYear, selectedMonth, weeklyRangeCount]);

  const selectedMonthLabel = useMemo(() => {
    if (selectedMonth === 'all') return undefined;
    const [y, mon] = selectedMonth.split('-');
    const yearNum = parseInt(y, 10);
    const monNum = parseInt(mon, 10);
    if (Number.isNaN(yearNum) || Number.isNaN(monNum)) return undefined;
    return new Date(yearNum, monNum - 1).toLocaleString('id-ID', { month: 'long', year: 'numeric' });
  }, [selectedMonth]);

  // 2. Monthly Sales Breakdown (Bulanan - 12 Bulan)
  const monthlySalesData = useMemo(() => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const months = monthNames.map((name, idx) => ({
      monthIndex: idx + 1,
      month: name,
      omset: 0,
      hpp: 0,
      labaKotor: 0,
      beban: 0,
      labaBersih: 0,
      count: 0
    }));

    // Filter transactions by selected year
    transactions
      .filter(t => new Date(t.date).getFullYear().toString() === selectedYear)
      .forEach(t => {
        const d = new Date(t.date);
        const idx = d.getMonth();
        months[idx].omset += t.totalRevenue;
        months[idx].hpp += t.totalCost;
        months[idx].labaKotor += (t.totalRevenue - t.totalCost);
        months[idx].count += 1;
      });

    // Add expenses
    expenses
      .filter(e => e.date.startsWith(selectedYear))
      .forEach(e => {
        const mIdx = parseInt(e.date.split('-')[1], 10) - 1;
        if (mIdx >= 0 && mIdx < 12) {
          months[mIdx].beban += e.amount;
        }
      });

    // Add payrolls
    payrolls
      .filter(p => (p.paymentDate || p.periodStart || '').startsWith(selectedYear))
      .forEach(p => {
        const payDate = p.paymentDate || p.periodStart || '';
        const parts = payDate.split('-');
        if (parts.length >= 2) {
          const mIdx = parseInt(parts[1], 10) - 1;
          if (mIdx >= 0 && mIdx < 12) {
            months[mIdx].beban += p.netSalary;
          }
        }
      });

    months.forEach(m => {
      m.labaBersih = m.labaKotor - m.beban;
    });

    return months;
  }, [transactions, expenses, payrolls, selectedYear]);

  // 3. Yearly Sales Breakdown (Tahunan)
  const yearlySalesData = useMemo(() => {
    const yearMap: Record<string, { year: string; omset: number; hpp: number; labaKotor: number; beban: number; labaBersih: number; count: number }> = {};

    transactions.forEach(t => {
      const y = String(new Date(t.date).getFullYear());
      if (!yearMap[y]) {
        yearMap[y] = { year: y, omset: 0, hpp: 0, labaKotor: 0, beban: 0, labaBersih: 0, count: 0 };
      }
      yearMap[y].omset += t.totalRevenue;
      yearMap[y].hpp += t.totalCost;
      yearMap[y].labaKotor += (t.totalRevenue - t.totalCost);
      yearMap[y].count += 1;
    });

    expenses.forEach(e => {
      const y = e.date.split('-')[0];
      if (!yearMap[y]) {
        yearMap[y] = { year: y, omset: 0, hpp: 0, labaKotor: 0, beban: 0, labaBersih: 0, count: 0 };
      }
      yearMap[y].beban += e.amount;
    });

    payrolls.forEach(p => {
      const payDate = p.paymentDate || p.periodStart || '';
      const y = payDate.split('-')[0];
      if (y) {
        if (!yearMap[y]) {
          yearMap[y] = { year: y, omset: 0, hpp: 0, labaKotor: 0, beban: 0, labaBersih: 0, count: 0 };
        }
        yearMap[y].beban += p.netSalary;
      }
    });

    Object.values(yearMap).forEach(item => {
      item.labaBersih = item.labaKotor - item.beban;
    });

    return Object.values(yearMap).sort((a, b) => a.year.localeCompare(b.year));
  }, [transactions, expenses, payrolls]);

  // Top Selling Products Calculation
  const topProducts = useMemo(() => {
    const counts: Record<string, { name: string; quantity: number; revenue: number; unit: string }> = {};

    filteredData.transactions.forEach(t => {
      t.items.forEach(item => {
        if (item.materialId === 'PAYMENT_CREDIT') return;

        if (counts[item.name]) {
          counts[item.name].quantity += item.quantity;
          counts[item.name].revenue += item.total;
        } else {
          counts[item.name] = {
            name: item.name,
            quantity: item.quantity,
            revenue: item.total,
            unit: item.unit
          };
        }
      });
    });

    return Object.values(counts).sort((a, b) => b.quantity - a.quantity).slice(0, 5);
  }, [filteredData.transactions]);

  // Zone filter dropdown options & aggregated Zone Sales Report
  const zoneReportFilterOptions = useMemo(() => {
    const custSet = new Set<string>();
    const prodSet = new Set<string>();
    const zoneNamesMap = new Map<string, string>();

    zones.forEach((z) => {
      zoneNamesMap.set(z.id, z.name);
    });

    transactions.forEach((tx) => {
      if (tx.customerName) custSet.add(tx.customerName);
      if (tx.deliveryZoneId && tx.deliveryZoneName && !zoneNamesMap.has(tx.deliveryZoneId)) {
        zoneNamesMap.set(tx.deliveryZoneId, tx.deliveryZoneName);
      }
      tx.items.forEach((it) => {
        if (it.materialId !== 'PAYMENT_CREDIT') {
          prodSet.add(it.name);
        }
      });
    });

    return {
      customers: Array.from(custSet).sort((a, b) => a.localeCompare(b)),
      products: Array.from(prodSet).sort((a, b) => a.localeCompare(b)),
      zoneEntries: Array.from(zoneNamesMap.entries()),
    };
  }, [transactions, zones]);

  const zoneFilteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      const txDateStr = new Date(tx.date).toISOString().slice(0, 10);
      if (zoneDateFrom && txDateStr < zoneDateFrom) return false;
      if (zoneDateTo && txDateStr > zoneDateTo) return false;

      if (zoneFilterId !== 'all') {
        if (zoneFilterId === 'pickup') {
          if (tx.isDelivered) return false;
        } else {
          const matchById = tx.deliveryZoneId === zoneFilterId;
          const zoneObj = zones.find((z) => z.id === zoneFilterId);
          const matchByName = zoneObj && tx.deliveryZoneName === zoneObj.name;
          if (!matchById && !matchByName) return false;
        }
      }

      if (zoneCustomerFilter !== 'all' && tx.customerName !== zoneCustomerFilter) {
        return false;
      }

      if (zoneProductFilter !== 'all') {
        const hasProd = tx.items.some((it) => it.name === zoneProductFilter);
        if (!hasProd) return false;
      }

      return true;
    });
  }, [transactions, zoneDateFrom, zoneDateTo, zoneFilterId, zoneCustomerFilter, zoneProductFilter, zones]);

  const zoneReport = useMemo(() => {
    return aggregateZoneSalesReport(zoneFilteredTransactions);
  }, [zoneFilteredTransactions]);

  const zoneTotalRevenue = useMemo(
    () => zoneFilteredTransactions.reduce((s, tx) => s + tx.totalRevenue, 0),
    [zoneFilteredTransactions]
  );

  const zoneTotalEstimatedProfit = useMemo(
    () => zoneFilteredTransactions.reduce((s, tx) => s + (tx.totalRevenue - tx.totalCost), 0),
    [zoneFilteredTransactions]
  );

  // Print Financial Statement
  const handlePrintIncomeStatement = () => {
    const periodLabel = salesPeriod === 'tahunan'
      ? `TAHUN ${selectedYear}`
      : salesPeriod === 'bulanan'
      ? `TAHUN ${selectedYear} (12 BULAN)`
      : salesPeriod === 'mingguan'
      ? selectedMonth === 'all'
        ? `TREN MINGGUAN (${weeklyRangeCount} PEKAN TERAKHIR - ${selectedYear})`
        : `MINGGUAN - ${new Date(`${selectedMonth}-01`).toLocaleString('id-ID', { month: 'long', year: 'numeric' }).toUpperCase()}`
      : selectedMonth === 'all'
      ? 'SEMUA PERIODE'
      : new Date(`${selectedMonth}-01`).toLocaleString('id-ID', { month: 'long', year: 'numeric' }).toUpperCase();

    const isProfit = financials.netProfit >= 0;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Laporan_Laba_Rugi_${config.name.replace(/\s+/g, '_')}_${periodLabel}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 30px; color: #111; line-height: 1.5; font-size: 13px; }
          .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 12px; margin-bottom: 20px; }
          .store-name { font-size: 22px; font-weight: bold; }
          .report-title { font-size: 16px; font-weight: bold; margin-top: 6px; text-transform: uppercase; }
          .period { font-size: 13px; color: #444; font-weight: bold; margin-top: 4px; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; }
          td, th { padding: 8px 10px; border-bottom: 1px solid #ddd; }
          th { background: #f4f4f4; text-align: left; border-bottom: 2px solid #000; font-weight: bold; }
          .text-right { text-align: right; }
          .bold { font-weight: bold; }
          .section-title { font-weight: bold; background: #fafafa; }
          .highlight-row { background: #fef3c7; font-weight: bold; font-size: 14px; border-top: 1px solid #000; border-bottom: 1px solid #000; }
          .net-profit-box { margin-top: 25px; padding: 15px; border: 2px solid ${isProfit ? '#059669' : '#dc2626'}; background: ${isProfit ? '#ecfdf5' : '#fef2f2'}; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; }
          .net-profit-val { font-size: 18px; font-weight: bold; color: ${isProfit ? '#059669' : '#dc2626'}; }
          .avg-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 18px; }
          .avg-card { border: 1px solid #ddd; border-radius: 6px; padding: 10px; background: #f8fafc; }
          .footer { margin-top: 40px; display: flex; justify-content: space-between; font-size: 12px; }
          .sig-box { height: 75px; }
        </style>
      </head>
      <body>
        <div class="header">
          ${config.showLogoOnReceipt && config.logoUrl ? `<img src="${config.logoUrl}" style="max-height: 50px; margin-bottom: 5px;" /><br/>` : ''}
          <div class="store-name">${config.name}</div>
          <div>${config.address} | Telp: ${config.phone}</div>
          <div class="report-title">Laporan Laba Rugi Komprehensif</div>
          <div class="period">PERIODE: ${periodLabel}</div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Komponen Laba Rugi</th>
              <th class="text-right">Nominal (IDR)</th>
              <th class="text-right" style="width: 15%;">Persentase</th>
            </tr>
          </thead>
          <tbody>
            <tr class="section-title">
              <td colspan="3">1. PENDAPATAN OPERASIONAL USAHA</td>
            </tr>
            <tr>
              <td style="padding-left: 20px;">Pendapatan Penjualan Material Bahan Bangunan</td>
              <td class="text-right bold">${toRupiah(financials.totalRevenue)}</td>
              <td class="text-right">100.0%</td>
            </tr>

            <tr class="section-title">
              <td colspan="3" style="padding-top: 15px;">2. HARGA POKOK PENJUALAN (HPP)</td>
            </tr>
            <tr>
              <td style="padding-left: 20px;">Beban Modal / Kulakan Material Terjual</td>
              <td class="text-right">${toRupiah(financials.totalCostOfGoods)}</td>
              <td class="text-right">${financials.totalRevenue > 0 ? ((financials.totalCostOfGoods / financials.totalRevenue) * 100).toFixed(1) : 0}%</td>
            </tr>

            <tr class="highlight-row">
              <td>LABA KOTOR (GROSS PROFIT)</td>
              <td class="text-right">${toRupiah(financials.grossProfit)}</td>
              <td class="text-right">${financials.grossMarginPct.toFixed(1)}%</td>
            </tr>

            <tr class="section-title">
              <td colspan="3" style="padding-top: 15px;">3. BEBAN BIAYA USAHA & OPERASIONAL</td>
            </tr>
            <tr>
              <td style="padding-left: 20px;">Beban Pengeluaran Rutin Toko (Listrik, BBM, Konsumsi, dll)</td>
              <td class="text-right" style="color: #dc2626;">-${toRupiah(financials.opExpenses)}</td>
              <td class="text-right">${financials.totalRevenue > 0 ? ((financials.opExpenses / financials.totalRevenue) * 100).toFixed(1) : 0}%</td>
            </tr>
            ${financials.payrollExpenses > 0 ? `
              <tr>
                <td style="padding-left: 20px;">Beban Gaji & Upah Karyawan Toko</td>
                <td class="text-right" style="color: #dc2626;">-${toRupiah(financials.payrollExpenses)}</td>
                <td class="text-right">${financials.totalRevenue > 0 ? ((financials.payrollExpenses / financials.totalRevenue) * 100).toFixed(1) : 0}%</td>
              </tr>
            ` : ''}
            <tr style="font-weight: bold; background: #f9fafb;">
              <td>Total Beban Operasional Usaha</td>
              <td class="text-right" style="color: #dc2626;">-${toRupiah(financials.totalOperationalCost)}</td>
              <td class="text-right">${financials.totalRevenue > 0 ? ((financials.totalOperationalCost / financials.totalRevenue) * 100).toFixed(1) : 0}%</td>
            </tr>
          </tbody>
        </table>

        <div class="net-profit-box">
          <div>
            <div class="bold" style="font-size: 14px;">HASIL BERSIH USAHA: ${isProfit ? 'SURPLUS / LABA BERSIH' : 'DEFISIT / RUGI BERSIH'}</div>
            <div style="font-size: 11px; color: #555;">Dihitung dari: Laba Kotor dikurangi Total Beban Usaha</div>
          </div>
          <div class="net-profit-val">${toRupiah(financials.netProfit)} (${financials.netMarginPct.toFixed(1)}%)</div>
        </div>

        <div class="avg-grid">
          <div class="avg-card">
            <div style="font-size: 10px; color: #64748b; font-weight: bold;">RATA-RATA PER NOTA (${profitMetrics.invoiceCount} Nota)</div>
            <div>Laba Kotor: <b>${toRupiah(profitMetrics.avgGrossProfitPerNota)}</b></div>
            <div>Laba Bersih: <b>${toRupiah(profitMetrics.avgNetProfitPerNota)}</b></div>
          </div>
          <div class="avg-card">
            <div style="font-size: 10px; color: #64748b; font-weight: bold;">RATA-RATA PER HARI (${profitMetrics.activeDaysCount} Hari)</div>
            <div>Laba Kotor: <b>${toRupiah(profitMetrics.avgGrossProfitPerDay)}</b></div>
            <div>Laba Bersih: <b>${toRupiah(profitMetrics.avgNetProfitPerDay)}</b></div>
          </div>
          <div class="avg-card">
            <div style="font-size: 10px; color: #64748b; font-weight: bold;">RATA-RATA PER PRODUK (${profitMetrics.productCount} Item)</div>
            <div>Laba Kotor: <b>${toRupiah(profitMetrics.avgGrossProfitPerProduct)}</b></div>
            <div>Laba Bersih: <b>${toRupiah(profitMetrics.avgNetProfitPerProduct)}</b></div>
          </div>
        </div>

        <div class="footer">
          <div>
            <p>Dibuat Oleh:</p>
            <div class="sig-box"></div>
            <p>Admin Keuangan ${config.name}</p>
          </div>
          <div style="text-align: right;">
            <p>Disetujui Oleh:</p>
            <div class="sig-box"></div>
            <p class="bold">Pemilik / Kepala Toko</p>
          </div>
        </div>
      </body>
      </html>
    `;

    triggerHtmlPrint(html);
  };


  // Export rekap transaksi, pengeluaran, dan penggajian ke PDF melalui dialog cetak browser.
  const handleExportPdf = () => {
    const periodLabel = salesPeriod === 'tahunan'
      ? `Tahun ${selectedYear}`
      : salesPeriod === 'bulanan'
      ? `12 Bulan Tahun ${selectedYear}`
      : salesPeriod === 'mingguan'
      ? (selectedMonth === 'all' ? `Mingguan ${selectedYear}` : selectedMonthLabel || selectedMonth)
      : (selectedMonth === 'all' ? 'Semua Periode' : selectedMonthLabel || selectedMonth);
    const safe = (value: unknown) => String(value ?? '').replace(/[&<>"]/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
    }[char] || char));
    const txRows = filteredData.transactions.map((tx) => `
      <tr><td>${safe(new Date(tx.date).toLocaleDateString('id-ID'))}</td>
      <td>${safe(tx.invoiceNumber)}</td><td>${safe(tx.customerName)}</td>
      <td>${safe(tx.paymentMethod)}</td><td class="num">${toRupiah(tx.totalRevenue)}</td>
      <td class="num">${toRupiah(tx.totalCost)}</td>
      <td class="num">${toRupiah(tx.totalRevenue - tx.totalCost)}</td></tr>`).join('');
    const expenseRows = filteredData.expenses.map((item) => `
      <tr><td>${safe(item.date)}</td><td>${safe(item.category)}</td>
      <td>${safe(item.notes)}</td><td class="num">${toRupiah(item.amount)}</td></tr>`).join('');
    const payrollRows = filteredData.payrolls.map((item) => `
      <tr><td>${safe(item.paymentDate || item.periodStart || '-')}</td>
      <td>${safe(item.employeeName)}</td><td class="num">${toRupiah(item.netSalary)}</td></tr>`).join('');
    const html = `<!doctype html><html lang="id"><head><meta charset="utf-8">
      <title>Rekap_TBERINA_${safe(periodLabel)}</title><style>
      @page{size:A4 landscape;margin:12mm}body{font:11px Arial,sans-serif;color:#172033}
      h1{font-size:20px;margin:0}h2{font-size:14px;margin:22px 0 8px}
      .head{text-align:center;border-bottom:2px solid #1e293b;padding-bottom:12px}
      .muted{color:#64748b}.metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:16px 0}
      .metric{border:1px solid #cbd5e1;border-radius:6px;padding:9px}
      .metric b{display:block;font-size:14px;margin-top:4px}
      table{width:100%;border-collapse:collapse;margin:8px 0 16px}
      th,td{border:1px solid #cbd5e1;padding:6px;text-align:left}
      th{background:#f1f5f9}.num{text-align:right;white-space:nowrap}
      .empty{color:#64748b;font-style:italic;padding:8px}
      .sign{display:flex;justify-content:space-between;margin-top:35px;text-align:center}
      .sign div{width:220px}.line{height:55px;border-bottom:1px solid #334155}
      @media print{thead{display:table-header-group}tr{break-inside:avoid}}
      </style></head><body>
      <header class="head">
      <h1>${safe(config.name)}</h1><div>${safe(config.address)} · ${safe(config.phone)}</div>
      <h2>REKAP OPERASIONAL & KEUANGAN</h2><b>Periode: ${safe(periodLabel)}</b>
      <div class="muted">Dicetak ${new Date().toLocaleString('id-ID')}</div></header>
      <section class="metrics">
      <div class="metric">Total Omzet<b>${toRupiah(financials.totalRevenue)}</b></div>
      <div class="metric">Total HPP<b>${toRupiah(financials.totalCostOfGoods)}</b></div>
      <div class="metric">Laba Kotor<b>${toRupiah(financials.grossProfit)}</b></div>
      <div class="metric">Laba Bersih<b>${toRupiah(financials.netProfit)}</b></div>
      </section>
      <h2>Rincian Penjualan (${filteredData.transactions.length} transaksi)</h2>
      ${txRows ? `<table><thead><tr><th>Tanggal</th><th>No. Nota</th><th>Pelanggan</th><th>Pembayaran</th><th>Omzet</th><th>HPP</th><th>Laba Kotor</th></tr></thead><tbody>${txRows}</tbody></table>` : '<p class="empty">Tidak ada transaksi pada periode ini.</p>'}
      <h2>Pengeluaran (${filteredData.expenses.length} catatan)</h2>
      ${expenseRows ? `<table><thead><tr><th>Tanggal</th><th>Kategori</th><th>Keterangan</th><th>Nominal</th></tr></thead><tbody>${expenseRows}</tbody></table>` : '<p class="empty">Tidak ada pengeluaran pada periode ini.</p>'}
      <h2>Penggajian (${filteredData.payrolls.length} catatan)</h2>
      ${payrollRows ? `<table><thead><tr><th>Tanggal Bayar/Periode</th><th>Karyawan</th><th>Gaji Bersih</th></tr></thead><tbody>${payrollRows}</tbody></table>` : '<p class="empty">Tidak ada data penggajian pada periode ini.</p>'}
      <div class="sign"><div>Disusun oleh<div class="line"></div>Admin</div><div>Disetujui oleh<div class="line"></div>Pemilik TB. ERINA</div></div>
      </body></html>`;
    triggerHtmlPrint(html, `Rekap_TBERINA_${periodLabel}`);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header with Title & Action Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-orange-100 text-orange-600 rounded-xl">
              <BarChart3 className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">Laporan Keuangan & Penjualan</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Analisis lengkap penjualan harian, bulanan, tahunan, serta perhitungan akuntansi laba kotor dan laba bersih usaha Bangunan POS.
          </p>
        </div>

        {/* Global Period Selectors */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Year selector */}
          <div className="flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-1.5 rounded-xl shadow-xs">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[11px] font-bold text-slate-500">Tahun:</span>
            <select
              id="select-report-year"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="text-xs font-bold text-slate-800 bg-transparent outline-none cursor-pointer"
            >
              {availableYears.map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          {/* Month selector if salesPeriod is harian or mingguan */}
          {(salesPeriod === 'harian' || salesPeriod === 'mingguan') && (
            <div className="flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-1.5 rounded-xl shadow-xs">
              <CalendarDays className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[11px] font-bold text-slate-500">Bulan:</span>
              <select
                id="select-report-month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="text-xs font-bold text-slate-800 bg-transparent outline-none cursor-pointer"
              >
                <option value="all">Semua Bulan</option>
                {availableMonths.map(m => {
                  const [y, mon] = m.split('-');
                  const label = new Date(parseInt(y), parseInt(mon) - 1).toLocaleString('id-ID', { month: 'long', year: 'numeric' });
                  return <option key={m} value={m}>{label}</option>;
                })}
              </select>
            </div>
          )}

          {onNavigateToSheets && (
            <button
              id="btn-report-goto-sheets"
              onClick={onNavigateToSheets}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" /> Ekspor Google Sheets
            </button>
          )}

          {canAccessExcelUpload && onNavigateToExcelUpload && (
            <button
              id="btn-report-goto-excel-upload"
              onClick={onNavigateToExcelUpload}
              className="px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <FileUp className="w-3.5 h-3.5" /> Upload Excel
            </button>
          )}

          <button
            id="btn-export-report-pdf"
            onClick={handleExportPdf}
            className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <FileText className="w-3.5 h-3.5" /> Ekspor Rekap PDF
          </button>

          <button
            id="btn-print-income-statement"
            onClick={handlePrintIncomeStatement}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-orange-400" /> Cetak Laporan Formal
          </button>
        </div>
      </div>

      {/* Primary Navigation Tabs */}
      <div className="flex flex-wrap sm:flex-nowrap border border-slate-200/80 gap-1 bg-white p-1 rounded-2xl shadow-xs">
        <button
          id="tab-btn-sales"
          onClick={() => setActiveTab('penjualan')}
          className={`flex-1 min-w-[140px] py-3 rounded-xl text-xs font-bold transition-all text-center flex items-center justify-center gap-2
            ${activeTab === 'penjualan'
              ? 'bg-slate-900 text-white shadow-md'
              : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }
          `}
        >
          <BarChart3 className="w-4 h-4" /> Penjualan
        </button>

        <button
          id="tab-btn-profit"
          onClick={() => setActiveTab('laba_rugi')}
          className={`flex-1 min-w-[140px] py-3 rounded-xl text-xs font-bold transition-all text-center flex items-center justify-center gap-2
            ${activeTab === 'laba_rugi'
              ? 'bg-slate-900 text-white shadow-md'
              : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }
          `}
        >
          <Receipt className="w-4 h-4" /> Laba Rugi
        </button>

        <button
          id="tab-btn-zona"
          onClick={() => setActiveTab('zona')}
          className={`flex-1 min-w-[150px] py-3 rounded-xl text-xs font-bold transition-all text-center flex items-center justify-center gap-2
            ${activeTab === 'zona'
              ? 'bg-slate-900 text-white shadow-md'
              : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }
          `}
        >
          <MapPin className="w-4 h-4" /> Laporan per Zona
        </button>

        <button
          id="tab-btn-ledger"
          onClick={() => setActiveTab('riwayat')}
          className={`flex-1 min-w-[140px] py-3 rounded-xl text-xs font-bold transition-all text-center flex items-center justify-center gap-2
            ${activeTab === 'riwayat'
              ? 'bg-slate-900 text-white shadow-md'
              : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }
          `}
        >
          <Clock className="w-4 h-4" /> Riwayat Ledger
        </button>
      </div>

      {/* TAB 1: PENJUALAN (HARIAN, BULANAN, TAHUNAN) */}
      {activeTab === 'penjualan' && (
        <div className="space-y-6">
          {/* Sub-selector for Harian / Mingguan / Bulanan / Tahunan */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50 p-2.5 rounded-2xl border border-slate-200">
            <span className="text-xs font-black text-slate-700 uppercase tracking-wider pl-2">
              Periode Penjualan:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(['harian', 'mingguan', 'bulanan', 'tahunan'] as const).map(mode => (
                <button
                  key={mode}
                  id={`btn-period-${mode}`}
                  onClick={() => setSalesPeriod(mode)}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    salesPeriod === mode
                      ? 'bg-orange-500 text-white shadow-sm'
                      : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
                  }`}
                >
                  {mode === 'harian'
                    ? 'Penjualan Harian'
                    : mode === 'mingguan'
                    ? 'Penjualan Mingguan'
                    : mode === 'bulanan'
                    ? 'Penjualan Bulanan'
                    : 'Penjualan Tahunan'}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Metrics Bento Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
              <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-1">
                Total Omset Penjualan
              </span>
              <span className="font-sans font-black text-xl md:text-2xl text-slate-900 block font-mono">
                {toRupiah(financials.totalRevenue)}
              </span>
              <span className="text-[11px] text-slate-400 mt-2 block">
                Dari {financials.invoiceCount} transaksi faktur
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
              <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-1">
                HPP (Modal Pokok Barang)
              </span>
              <span className="font-sans font-black text-xl md:text-2xl text-slate-700 block font-mono">
                {toRupiah(financials.totalCostOfGoods)}
              </span>
              <span className="text-[11px] text-slate-400 mt-2 block">
                Biaya kulakan material terjual
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
              <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-1">
                Laba Kotor (Gross Profit)
              </span>
              <span className="font-sans font-black text-xl md:text-2xl text-emerald-600 block font-mono">
                {toRupiah(financials.grossProfit)}
              </span>
              <span className="text-[11px] text-emerald-600 font-bold mt-2 block">
                Margin Kotor: {financials.grossMarginPct.toFixed(1)}%
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
              <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-1">
                Rata-rata Nota Belanja
              </span>
              <span className="font-sans font-black text-xl md:text-2xl text-blue-600 block font-mono">
                {toRupiah(financials.averageTicket)}
              </span>
              <span className="text-[11px] text-slate-400 mt-2 block">
                Rata-rata belanja per konsumen
              </span>
            </div>
          </div>

          {/* DYNAMIC CHART BASED ON PERIOD */}
          {salesPeriod === 'mingguan' ? (
            <WeeklySalesTrendCard
              trend={weeklyTrend}
              weekCount={weeklyRangeCount}
              onChangeWeekCount={setWeeklyRangeCount}
              chartMode={weeklyChartMode}
              onChangeChartMode={setWeeklyChartMode}
              isMonthFiltered={selectedMonth !== 'all'}
              selectedMonthLabel={selectedMonthLabel}
            />
          ) : (
            <>
              <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
                  <div>
                    <h3 className="font-sans font-bold text-sm text-slate-900 flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-orange-500" /> 
                      {salesPeriod === 'harian' 
                        ? 'Tren Grafik Penjualan Harian' 
                        : salesPeriod === 'bulanan' 
                        ? `Grafik Penjualan Bulanan (Tahun ${selectedYear})` 
                        : 'Grafik Pertumbuhan Penjualan Tahunan'}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">Perbandingan Pendapatan Omset vs Laba Kotor</p>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-bold">
                    <span className="flex items-center gap-1 text-orange-600">
                      <span className="w-3 h-3 rounded-full bg-orange-500 inline-block"></span> Omset Penjualan
                    </span>
                    <span className="flex items-center gap-1 text-emerald-600">
                      <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span> Laba Kotor
                    </span>
                  </div>
                </div>

                <div className="h-72 w-full text-[10px]">
                  {salesPeriod === 'harian' && (
                    dailySalesData.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-slate-400 text-xs">
                        Belum ada data transaksi untuk filter harian ini.
                      </div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={dailySalesData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                          <defs>
                            <linearGradient id="colorDailyRev" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#f97316" stopOpacity={0.25}/>
                              <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="colorDailyProf" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                              <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="date" stroke="#94a3b8" />
                          <YAxis stroke="#94a3b8" tickFormatter={(v) => `${(v / 1000).toLocaleString('id-ID')}k`} />
                          <Tooltip formatter={(val) => toRupiah(Number(val))} />
                          <Area type="monotone" dataKey="omset" name="Omset" stroke="#f97316" strokeWidth={2.5} fillOpacity={1} fill="url(#colorDailyRev)" />
                          <Area type="monotone" dataKey="labaKotor" name="Laba Kotor" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorDailyProf)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    )
                  )}

                  {salesPeriod === 'bulanan' && (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlySalesData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="month" stroke="#94a3b8" />
                        <YAxis stroke="#94a3b8" tickFormatter={(v) => `${(v / 1000000).toFixed(0)}Jt`} />
                        <Tooltip formatter={(val) => toRupiah(Number(val))} />
                        <Bar dataKey="omset" name="Omset Penjualan" fill="#f97316" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="labaKotor" name="Laba Kotor" fill="#10b981" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}

                  {salesPeriod === 'tahunan' && (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={yearlySalesData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="year" stroke="#94a3b8" />
                        <YAxis stroke="#94a3b8" tickFormatter={(v) => `${(v / 1000000).toFixed(0)}Jt`} />
                        <Tooltip formatter={(val) => toRupiah(Number(val))} />
                        <Bar dataKey="omset" name="Omset Tahunan" fill="#f97316" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="labaKotor" name="Laba Kotor" fill="#10b981" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* Dedicated Weekly Sales Trend Recharts Section visible on all Sales Overview views */}
              <WeeklySalesTrendCard
                trend={weeklyTrend}
                weekCount={weeklyRangeCount}
                onChangeWeekCount={setWeeklyRangeCount}
                chartMode={weeklyChartMode}
                onChangeChartMode={setWeeklyChartMode}
                isMonthFiltered={selectedMonth !== 'all'}
                selectedMonthLabel={selectedMonthLabel}
              />
            </>
          )}

          {/* PERIOD BREAKDOWN TABLE & PRODUCT RANKINGS */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Breakdown Table */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs lg:col-span-2">
              <h3 className="font-sans font-bold text-xs text-slate-800 uppercase tracking-wider mb-3">
                {salesPeriod === 'harian'
                  ? 'Rincian Penjualan Hari per Hari'
                  : salesPeriod === 'mingguan'
                  ? 'Rincian Penjualan Minggu per Minggu'
                  : salesPeriod === 'bulanan'
                  ? `Rekapitulasi 12 Bulan (${selectedYear})`
                  : 'Rekapitulasi Penjualan Tahunan'}
              </h3>

              <div className="overflow-x-auto max-h-80">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 text-[10px] sticky top-0">
                    <tr>
                      <th className="p-2.5">
                        {salesPeriod === 'harian'
                          ? 'Tanggal'
                          : salesPeriod === 'mingguan'
                          ? 'Pekan (Senin–Minggu)'
                          : salesPeriod === 'bulanan'
                          ? 'Bulan'
                          : 'Tahun'}
                      </th>
                      <th className="p-2.5 text-center">Jml Transaksi</th>
                      <th className="p-2.5 text-right">Omset</th>
                      <th className="p-2.5 text-right">HPP</th>
                      <th className="p-2.5 text-right">Laba Kotor</th>
                      <th className="p-2.5 text-right">{salesPeriod === 'mingguan' ? 'Margin / WoW' : 'Margin'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {salesPeriod === 'harian' && (
                      dailySalesData.map((row, idx) => {
                        const margin = row.omset > 0 ? ((row.labaKotor / row.omset) * 100).toFixed(1) : '0';
                        return (
                          <tr key={idx} className="hover:bg-slate-50">
                            <td className="p-2.5 font-bold text-slate-800">{row.fullDate}</td>
                            <td className="p-2.5 text-center">{row.count} nota</td>
                            <td className="p-2.5 text-right font-black text-slate-900">{toRupiah(row.omset)}</td>
                            <td className="p-2.5 text-right text-slate-600">{toRupiah(row.hpp)}</td>
                            <td className="p-2.5 text-right font-bold text-emerald-600">{toRupiah(row.labaKotor)}</td>
                            <td className="p-2.5 text-right font-semibold text-emerald-700">{margin}%</td>
                          </tr>
                        );
                      })
                    )}

                    {salesPeriod === 'mingguan' && (
                      weeklyTrend.points.map((row) => {
                        return (
                          <tr key={row.weekKey} className="hover:bg-slate-50">
                            <td className="p-2.5">
                              <div className="font-bold text-slate-800">Minggu {row.weekNumber} · {row.weekLabel}</div>
                              <div className="text-[10px] text-slate-400">{row.weekFullRange}</div>
                            </td>
                            <td className="p-2.5 text-center">{row.count} nota</td>
                            <td className="p-2.5 text-right font-black text-slate-900 font-mono">{toRupiah(row.omset)}</td>
                            <td className="p-2.5 text-right text-slate-600 font-mono">{toRupiah(row.hpp)}</td>
                            <td className="p-2.5 text-right font-bold text-emerald-600 font-mono">{toRupiah(row.labaKotor)}</td>
                            <td className="p-2.5 text-right">
                              <div className="font-semibold text-emerald-700">{row.marginPct.toFixed(1)}%</div>
                              {row.growthPct !== null && (
                                <div className={`text-[10px] font-bold ${row.growthPct >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                  {row.growthPct >= 0 ? '+' : ''}{row.growthPct.toFixed(1)}% WoW
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}

                    {salesPeriod === 'bulanan' && (
                      monthlySalesData.map((row, idx) => {
                        const margin = row.omset > 0 ? ((row.labaKotor / row.omset) * 100).toFixed(1) : '0';
                        return (
                          <tr key={idx} className="hover:bg-slate-50">
                            <td className="p-2.5 font-bold text-slate-800">{row.month} {selectedYear}</td>
                            <td className="p-2.5 text-center">{row.count} nota</td>
                            <td className="p-2.5 text-right font-black text-slate-900">{toRupiah(row.omset)}</td>
                            <td className="p-2.5 text-right text-slate-600">{toRupiah(row.hpp)}</td>
                            <td className="p-2.5 text-right font-bold text-emerald-600">{toRupiah(row.labaKotor)}</td>
                            <td className="p-2.5 text-right font-semibold text-emerald-700">{margin}%</td>
                          </tr>
                        );
                      })
                    )}

                    {salesPeriod === 'tahunan' && (
                      yearlySalesData.map((row, idx) => {
                        const margin = row.omset > 0 ? ((row.labaKotor / row.omset) * 100).toFixed(1) : '0';
                        return (
                          <tr key={idx} className="hover:bg-slate-50">
                            <td className="p-2.5 font-bold text-slate-800">Tahun {row.year}</td>
                            <td className="p-2.5 text-center">{row.count} nota</td>
                            <td className="p-2.5 text-right font-black text-slate-900">{toRupiah(row.omset)}</td>
                            <td className="p-2.5 text-right text-slate-600">{toRupiah(row.hpp)}</td>
                            <td className="p-2.5 text-right font-bold text-emerald-600">{toRupiah(row.labaKotor)}</td>
                            <td className="p-2.5 text-right font-semibold text-emerald-700">{margin}%</td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Top Products & Payment Methods */}
            <div className="space-y-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                <h3 className="font-sans font-bold text-xs text-slate-800 uppercase tracking-wider mb-3">
                  Material Paling Laris
                </h3>
                <div className="space-y-2.5">
                  {topProducts.map((p, idx) => (
                    <div key={idx} className="flex justify-between items-center text-xs">
                      <div className="max-w-[65%]">
                        <span className="font-bold text-slate-800 truncate block">{p.name}</span>
                        <span className="text-[10px] text-slate-400 font-medium">{p.quantity} {p.unit} terjual</span>
                      </div>
                      <span className="font-bold text-slate-900 font-mono">{toRupiah(p.revenue).replace(',00', '')}</span>
                    </div>
                  ))}
                  {topProducts.length === 0 && (
                    <p className="text-xs text-slate-400 text-center py-4">Belum ada penjualan material.</p>
                  )}
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                <h3 className="font-sans font-bold text-xs text-slate-800 uppercase tracking-wider mb-3">
                  Metode Pembayaran
                </h3>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Tunai (Cash):</span>
                    <span className="font-bold text-emerald-600">{toRupiah(financials.cashSales)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Transfer Bank:</span>
                    <span className="font-bold text-blue-600">{toRupiah(financials.transferSales)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Piutang (Tempo):</span>
                    <span className="font-bold text-amber-600">{toRupiah(financials.creditSales)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LABA RUGI (LABA KOTOR & LABA BERSIH) */}
      {activeTab === 'laba_rugi' && (
        <div className="space-y-6">
          {/* Laba Bersih Banner KPI */}
          <div className={`p-6 rounded-3xl border shadow-md flex flex-col md:flex-row items-center justify-between gap-4 ${
            financials.netProfit >= 0
              ? 'bg-gradient-to-r from-emerald-700 to-teal-800 text-white border-emerald-600'
              : 'bg-gradient-to-r from-red-700 to-rose-800 text-white border-red-600'
          }`}>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/20">
                  {financials.netProfit >= 0 ? 'Surplus / Laba Bersih' : 'Defisit / Rugi Bersih'}
                </span>
                <span className="text-xs text-white/80">Margin Bersih: {financials.netMarginPct.toFixed(1)}%</span>
              </div>
              <h3 className="text-2xl md:text-3xl font-black font-mono mt-1">
                {toRupiah(financials.netProfit)}
              </h3>
              <p className="text-xs text-white/75 mt-1">
                Perhitungan resmi: Omset Pendapatan ({toRupiah(financials.totalRevenue)}) - Modal HPP ({toRupiah(financials.totalCostOfGoods)}) - Total Beban Usaha ({toRupiah(financials.totalOperationalCost)})
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handlePrintIncomeStatement}
                className="px-4 py-2.5 bg-white text-slate-900 hover:bg-slate-100 font-black rounded-xl text-xs flex items-center gap-2 transition-all shadow-sm active:scale-95"
              >
                <Printer className="w-4 h-4 text-orange-600" /> Cetak Laporan Formal
              </button>
            </div>
          </div>

          {/* 2-Column Income Statement Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Detailed Statement Ledger */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-5">
              <div className="border-b border-slate-200 pb-3">
                <h4 className="font-sans font-black text-sm text-slate-900">Rincian Perhitungan Laba Rugi</h4>
                <p className="text-xs text-slate-400">Standar akuntansi toko bahan bangunan</p>
              </div>

              {/* 1. Pendapatan */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center font-bold text-slate-900 border-b border-slate-100 pb-1">
                  <span>1. PENDAPATAN USAHA (A)</span>
                  <span className="font-mono text-sm">{toRupiah(financials.totalRevenue)}</span>
                </div>
                <div className="flex justify-between text-slate-600 pl-3">
                  <span>Penjualan Material (Omset)</span>
                  <span className="font-mono">{toRupiah(financials.totalRevenue)}</span>
                </div>
              </div>

              {/* 2. HPP */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center font-bold text-slate-900 border-b border-slate-100 pb-1">
                  <span>2. HARGA POKOK PENJUALAN / HPP (B)</span>
                  <span className="font-mono text-sm text-slate-700">{toRupiah(financials.totalCostOfGoods)}</span>
                </div>
                <div className="flex justify-between text-slate-600 pl-3">
                  <span>Modal Pokok Material yang Terjual</span>
                  <span className="font-mono">{toRupiah(financials.totalCostOfGoods)}</span>
                </div>
              </div>

              {/* LABA KOTOR */}
              <div className="p-3.5 bg-orange-50 border border-orange-200 rounded-xl flex justify-between items-center">
                <div>
                  <span className="text-xs font-black text-orange-900 block">LABA KOTOR (A - B)</span>
                  <span className="text-[10px] text-orange-700">Gross Profit Margin: {financials.grossMarginPct.toFixed(1)}%</span>
                </div>
                <span className="font-mono font-black text-base text-orange-900">
                  {toRupiah(financials.grossProfit)}
                </span>
              </div>

              {/* 3. Beban Usaha */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center font-bold text-slate-900 border-b border-slate-100 pb-1">
                  <span>3. BEBAN OPERASIONAL USAHA (C)</span>
                  <span className="font-mono text-sm text-red-600">-{toRupiah(financials.totalOperationalCost)}</span>
                </div>
                <div className="flex justify-between text-slate-600 pl-3">
                  <span>Beban Operasional Rutin ({filteredData.expenses.length} pengeluaran)</span>
                  <span className="font-mono text-red-600">-{toRupiah(financials.opExpenses)}</span>
                </div>
                {financials.payrollExpenses > 0 && (
                  <div className="flex justify-between text-slate-600 pl-3">
                    <span>Beban Gaji & Upah Karyawan ({filteredData.payrolls.length} pembayaran)</span>
                    <span className="font-mono text-red-600">-{toRupiah(financials.payrollExpenses)}</span>
                  </div>
                )}
              </div>

              {/* LABA BERSIH */}
              <div className={`p-4 rounded-xl border flex justify-between items-center ${
                financials.netProfit >= 0
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-red-50 border-red-200 text-red-950'
              }`}>
                <div>
                  <span className="text-xs font-black block">LABA BERSIH USAHA (NET PROFIT)</span>
                  <span className="text-[10px] text-slate-500">Hasil Akhir = Laba Kotor - Beban Operasional</span>
                </div>
                <span className="font-mono font-black text-lg">
                  {toRupiah(financials.netProfit)}
                </span>
              </div>
            </div>

            {/* Monthly Profit Table & Trends */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
              <div className="border-b border-slate-200 pb-3">
                <h4 className="font-sans font-black text-sm text-slate-900">Tabel Performa Laba Rugi 12 Bulan ({selectedYear})</h4>
                <p className="text-xs text-slate-400">Pertumbuhan Laba Kotor vs Laba Bersih per bulan</p>
              </div>

              <div className="overflow-x-auto max-h-96">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 text-[10px] sticky top-0">
                    <tr>
                      <th className="p-2.5">Bulan</th>
                      <th className="p-2.5 text-right">Omset</th>
                      <th className="p-2.5 text-right">Laba Kotor</th>
                      <th className="p-2.5 text-right">Beban Usaha</th>
                      <th className="p-2.5 text-right">Laba Bersih</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {monthlySalesData.map((m, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-2.5 font-bold text-slate-800">{m.month}</td>
                        <td className="p-2.5 text-right font-mono text-slate-900">{toRupiah(m.omset).replace('Rp', '')}</td>
                        <td className="p-2.5 text-right font-mono font-bold text-emerald-600">{toRupiah(m.labaKotor).replace('Rp', '')}</td>
                        <td className="p-2.5 text-right font-mono text-red-600">{toRupiah(m.beban).replace('Rp', '')}</td>
                        <td className={`p-2.5 text-right font-mono font-black ${m.labaBersih >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                          {toRupiah(m.labaBersih).replace('Rp', '')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-slate-100 font-bold text-slate-900 border-t border-slate-200 sticky bottom-0">
                    <tr>
                      <td className="p-2.5">TOTAL:</td>
                      <td className="p-2.5 text-right font-mono">{toRupiah(financials.totalRevenue).replace('Rp', '')}</td>
                      <td className="p-2.5 text-right font-mono text-emerald-700">{toRupiah(financials.grossProfit).replace('Rp', '')}</td>
                      <td className="p-2.5 text-right font-mono text-red-700">{toRupiah(financials.totalOperationalCost).replace('Rp', '')}</td>
                      <td className={`p-2.5 text-right font-mono font-black ${financials.netProfit >= 0 ? 'text-emerald-800' : 'text-red-800'}`}>
                        {toRupiah(financials.netProfit).replace('Rp', '')}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>

          {/* RATA-RATA LABA KOTOR & LABA BERSIH */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className="font-sans font-black text-sm text-slate-900">
                  Laporan Rata-Rata Laba Kotor & Laba Bersih
                </h4>
                <p className="text-xs text-slate-400">
                  Rata-rata per nota faktur, per hari aktif transaksi, per item produk, serta rata-rata margin profit
                </p>
              </div>
              <span className="text-[11px] font-bold px-3 py-1 bg-slate-100 text-slate-700 rounded-xl">
                Basis: {profitMetrics.invoiceCount} Nota • {profitMetrics.activeDaysCount} Hari Aktif • {profitMetrics.productCount} Jenis Produk
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/80">
                <div className="text-[10px] font-bold text-amber-800 uppercase tracking-wider">Rata-rata Laba Kotor / Nota</div>
                <div className="text-lg font-black font-mono text-slate-900 mt-1">
                  {toRupiah(profitMetrics.avgGrossProfitPerNota)}
                </div>
                <div className="text-[11px] text-amber-700 font-semibold mt-1">
                  Margin Kotor Rata-rata: {profitMetrics.grossMarginPct.toFixed(1)}%
                </div>
              </div>

              <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
                <div className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">Rata-rata Laba Bersih / Nota</div>
                <div className={`text-lg font-black font-mono mt-1 ${profitMetrics.avgNetProfitPerNota >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                  {toRupiah(profitMetrics.avgNetProfitPerNota)}
                </div>
                <div className="text-[11px] text-emerald-700 font-semibold mt-1">
                  Margin Bersih Rata-rata: {profitMetrics.netMarginPct.toFixed(1)}%
                </div>
              </div>

              <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200/80">
                <div className="text-[10px] font-bold text-blue-800 uppercase tracking-wider">Rata-rata Laba / Hari Aktif</div>
                <div className="text-xs font-bold text-slate-700 mt-1 flex justify-between">
                  <span>Kotor:</span>
                  <span className="font-mono text-slate-900">{toRupiah(profitMetrics.avgGrossProfitPerDay)}</span>
                </div>
                <div className="text-xs font-bold text-slate-700 mt-1 flex justify-between">
                  <span>Bersih:</span>
                  <span className={`font-mono font-black ${profitMetrics.avgNetProfitPerDay >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                    {toRupiah(profitMetrics.avgNetProfitPerDay)}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200/80">
                <div className="text-[10px] font-bold text-indigo-800 uppercase tracking-wider">Rata-rata Laba / Produk</div>
                <div className="text-xs font-bold text-slate-700 mt-1 flex justify-between">
                  <span>Kotor:</span>
                  <span className="font-mono text-slate-900">{toRupiah(profitMetrics.avgGrossProfitPerProduct)}</span>
                </div>
                <div className="text-xs font-bold text-slate-700 mt-1 flex justify-between">
                  <span>Bersih:</span>
                  <span className={`font-mono font-black ${profitMetrics.avgNetProfitPerProduct >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                    {toRupiah(profitMetrics.avgNetProfitPerProduct)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* RINCIAN LABA BERSIH PER NOTA & PER PRODUK */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="font-sans font-black text-sm text-slate-900">
                  Analisis Laba Bersih Detail (Per Nota & Per Produk)
                </h4>
                <p className="text-[11px] text-slate-500">
                  Beban usaha toko ({toRupiah(financials.totalOperationalCost)}) dialokasikan proporsional berdasarkan kontribusi omzet
                </p>
              </div>
              <div className="flex gap-1.5 bg-white p-1 rounded-xl border border-slate-200">
                <button
                  type="button"
                  id="btn-profit-per-nota"
                  onClick={() => setProfitBreakdownTab('nota')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    profitBreakdownTab === 'nota'
                      ? 'bg-[#0B4A8B] text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Laba Bersih per Nota ({profitMetrics.perNotaRows.length})
                </button>
                <button
                  type="button"
                  id="btn-profit-per-produk"
                  onClick={() => setProfitBreakdownTab('produk')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    profitBreakdownTab === 'produk'
                      ? 'bg-[#0B4A8B] text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Laba Bersih per Produk ({profitMetrics.perProductRows.length})
                </button>
              </div>
            </div>

            {profitBreakdownTab === 'nota' && (
              <div className="overflow-x-auto max-h-[420px]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 text-[10px] uppercase sticky top-0">
                    <tr>
                      <th className="p-3">No. Nota</th>
                      <th className="p-3">Tanggal</th>
                      <th className="p-3">Pelanggan</th>
                      <th className="p-3 text-right">Omzet</th>
                      <th className="p-3 text-right">HPP Modal</th>
                      <th className="p-3 text-right">Laba Kotor</th>
                      <th className="p-3 text-right">Alokasi Beban</th>
                      <th className="p-3 text-right">Laba Bersih</th>
                      <th className="p-3 text-right">Margin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {profitMetrics.perNotaRows.map((row) => (
                      <tr key={row.tx.id} className="hover:bg-slate-50">
                        <td className="p-3 font-mono font-bold text-slate-900">{row.tx.invoiceNumber}</td>
                        <td className="p-3 text-slate-500">
                          {new Date(row.tx.date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: '2-digit' })}
                        </td>
                        <td className="p-3 font-semibold text-slate-800">{row.tx.customerName}</td>
                        <td className="p-3 text-right font-mono font-bold text-slate-900">{toRupiah(row.revenue)}</td>
                        <td className="p-3 text-right font-mono text-slate-600">{toRupiah(row.cost)}</td>
                        <td className="p-3 text-right font-mono font-bold text-amber-700">{toRupiah(row.grossProfit)}</td>
                        <td className="p-3 text-right font-mono text-red-600">-{toRupiah(row.allocatedOverhead)}</td>
                        <td className={`p-3 text-right font-mono font-black ${row.netProfit >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                          {toRupiah(row.netProfit)}
                        </td>
                        <td className="p-3 text-right font-mono font-bold text-slate-700">
                          {row.netMarginPct.toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                    {profitMetrics.perNotaRows.length === 0 && (
                      <tr>
                        <td colSpan={9} className="p-8 text-center text-slate-400">
                          Belum ada nota penjualan pada periode ini.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {profitBreakdownTab === 'produk' && (
              <div className="overflow-x-auto max-h-[420px]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 text-[10px] uppercase sticky top-0">
                    <tr>
                      <th className="p-3">Nama Produk / Material</th>
                      <th className="p-3 text-right">Qty Terjual</th>
                      <th className="p-3 text-center">Jml Nota</th>
                      <th className="p-3 text-right">Omzet Produk</th>
                      <th className="p-3 text-right">HPP Produk</th>
                      <th className="p-3 text-right">Laba Kotor</th>
                      <th className="p-3 text-right">Alokasi Beban</th>
                      <th className="p-3 text-right">Laba Bersih</th>
                      <th className="p-3 text-right">Rata2 / Unit</th>
                      <th className="p-3 text-right">Margin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {profitMetrics.perProductRows.map((p) => (
                      <tr key={p.productKey} className="hover:bg-slate-50">
                        <td className="p-3 font-bold text-slate-900">{p.name}</td>
                        <td className="p-3 text-right font-mono font-bold text-slate-700">
                          {p.quantitySold.toLocaleString('id-ID')} {p.unit}
                        </td>
                        <td className="p-3 text-center text-slate-600">{p.txCount}</td>
                        <td className="p-3 text-right font-mono font-bold text-slate-900">{toRupiah(p.revenue)}</td>
                        <td className="p-3 text-right font-mono text-slate-600">{toRupiah(p.cost)}</td>
                        <td className="p-3 text-right font-mono font-bold text-amber-700">{toRupiah(p.grossProfit)}</td>
                        <td className="p-3 text-right font-mono text-red-600">-{toRupiah(p.allocatedOverhead)}</td>
                        <td className={`p-3 text-right font-mono font-black ${p.netProfit >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                          {toRupiah(p.netProfit)}
                        </td>
                        <td className="p-3 text-right font-mono text-emerald-700">
                          {toRupiah(p.avgNetProfitPerUnit)}
                        </td>
                        <td className="p-3 text-right font-mono font-bold text-slate-700">
                          {p.netMarginPct.toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                    {profitMetrics.perProductRows.length === 0 && (
                      <tr>
                        <td colSpan={10} className="p-8 text-center text-slate-400">
                          Belum ada penjualan produk pada periode ini.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: LAPORAN PENJUALAN PER ZONA & JARAK */}
      {activeTab === 'zona' && (
        <div className="space-y-6">
          {/* Filter Panel */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-orange-500" />
                <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider">
                  Filter Laporan Zona & Pengiriman
                </h3>
              </div>
              {(zoneDateFrom || zoneDateTo || zoneFilterId !== 'all' || zoneCustomerFilter !== 'all' || zoneProductFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setZoneDateFrom('');
                    setZoneDateTo('');
                    setZoneFilterId('all');
                    setZoneCustomerFilter('all');
                    setZoneProductFilter('all');
                  }}
                  className="text-[11px] font-bold text-orange-600 hover:underline cursor-pointer"
                >
                  Reset Filter
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Dari Tanggal</label>
                <input
                  type="date"
                  value={zoneDateFrom}
                  onChange={(e) => setZoneDateFrom(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Sampai Tanggal</label>
                <input
                  type="date"
                  value={zoneDateTo}
                  onChange={(e) => setZoneDateTo(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Zona Pengiriman</label>
                <select
                  value={zoneFilterId}
                  onChange={(e) => setZoneFilterId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                >
                  <option value="all">Semua Zona</option>
                  <option value="pickup">Ambil di Toko</option>
                  {zoneReportFilterOptions.zoneEntries.map(([zId, zName]) => (
                    <option key={zId} value={zId}>{zName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Pelanggan</label>
                <select
                  value={zoneCustomerFilter}
                  onChange={(e) => setZoneCustomerFilter(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                >
                  <option value="all">Semua Pelanggan</option>
                  {zoneReportFilterOptions.customers.map((cName) => (
                    <option key={cName} value={cName}>{cName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Barang / Material</label>
                <select
                  value={zoneProductFilter}
                  onChange={(e) => setZoneProductFilter(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                >
                  <option value="all">Semua Barang</option>
                  {zoneReportFilterOptions.products.map((pName) => (
                    <option key={pName} value={pName}>{pName}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* KPI Cards Zona */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Omzet Zona (Terfilter)
              </span>
              <span className="font-black text-xl text-slate-900 font-mono block">
                {toRupiah(zoneTotalRevenue)}
              </span>
              <span className="text-[11px] text-slate-500 mt-1.5 block">
                {zoneFilteredTransactions.length} transaksi • Est. Laba {toRupiah(zoneTotalEstimatedProfit)}
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Total Ongkir & Bongkar
              </span>
              <span className="font-black text-xl text-blue-700 font-mono block">
                {toRupiah(zoneReport.totalShipping + zoneReport.totalUnloading)}
              </span>
              <span className="text-[11px] text-slate-500 mt-1.5 block">
                Ongkir {toRupiah(zoneReport.totalShipping)} • Bongkar {toRupiah(zoneReport.totalUnloading)}
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Total Penyesuaian Harga Jarak
              </span>
              <span className="font-black text-xl text-orange-600 font-mono block">
                {zoneReport.totalAdjustment >= 0 ? '+' : ''}{toRupiah(zoneReport.totalAdjustment)}
              </span>
              <span className="text-[11px] text-slate-500 mt-1.5 block">
                Selisih harga jual dari harga normal toko
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Rata-rata Jarak Pengiriman
              </span>
              <span className="font-black text-xl text-emerald-700 font-mono block flex items-center gap-1.5">
                <Navigation className="w-4 h-4 text-emerald-500" />
                {zoneReport.overallAvgDistanceKm} km
              </span>
              <span className="text-[11px] text-slate-500 mt-1.5 block">
                Dari seluruh pengiriman berjarak tercatat
              </span>
            </div>
          </div>

          {/* Tabel Rekapitulasi Zona */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <MapPin className="w-4 h-4 text-orange-500" /> Rincian Penjualan per Zona Pengiriman
              </h3>
              <span className="text-[11px] font-bold text-slate-500">
                {zoneReport.zones.length} Kelompok Zona
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 text-[10px] uppercase">
                  <tr>
                    <th className="p-3.5">Zona Pengiriman</th>
                    <th className="p-3.5 text-center">Jml Nota</th>
                    <th className="p-3.5 text-center">Rata2 Jarak</th>
                    <th className="p-3.5 text-right">Omzet Zona</th>
                    <th className="p-3.5 text-right">Penyesuaian Harga</th>
                    <th className="p-3.5 text-right">Ongkir + Bongkar</th>
                    <th className="p-3.5 text-right">Estimasi Laba</th>
                    <th className="p-3.5">Produk Terlaris</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {zoneReport.zones.map((z) => (
                    <tr key={z.zoneKey} className="hover:bg-slate-50/70">
                      <td className="p-3.5">
                        <div className="font-black text-slate-900">{z.zoneName}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-1">
                          <Users className="w-3 h-3 text-slate-400" /> {z.customers.length} pelanggan
                        </div>
                      </td>
                      <td className="p-3.5 text-center font-bold text-slate-800">{z.txCount}</td>
                      <td className="p-3.5 text-center font-mono font-bold text-blue-700">{z.avgDistanceKm} km</td>
                      <td className="p-3.5 text-right font-mono font-black text-slate-900">{toRupiah(z.revenue)}</td>
                      <td className="p-3.5 text-right font-mono font-bold text-orange-600">
                        {z.priceAdjustmentTotal >= 0 ? '+' : ''}{toRupiah(z.priceAdjustmentTotal)}
                      </td>
                      <td className="p-3.5 text-right font-mono text-blue-700">
                        {toRupiah(z.shippingTotal + z.unloadingTotal)}
                      </td>
                      <td className="p-3.5 text-right font-mono font-black text-emerald-700">
                        {toRupiah(z.estimatedProfit)}
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold text-slate-800">{z.topProductName}</div>
                        {z.topProductQty > 0 && (
                          <div className="text-[10px] text-slate-500">{z.topProductQty} unit terjual</div>
                        )}
                      </td>
                    </tr>
                  ))}
                  {zoneReport.zones.length === 0 && (
                    <tr>
                      <td colSpan={8} className="p-10 text-center text-slate-400">
                        Belum ada data transaksi yang sesuai filter zona.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pelanggan Berdasarkan Zona */}
          {zoneReport.zones.length > 0 && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
              <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-600" /> Daftar Pelanggan Berdasarkan Zona
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {zoneReport.zones.map((z) => (
                  <div key={z.zoneKey} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/70 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-xs text-slate-900">{z.zoneName}</span>
                      <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                        {z.customers.length} Pelanggan
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {z.customers.map((c) => (
                        <span key={c} className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-[10px] font-semibold text-slate-700">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: RIWAYAT TRANSAKSI LEDGER */}
      {activeTab === 'riwayat' && (
        <div className="space-y-4">
          {ledgerNotice && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{ledgerNotice}</span>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-sans font-bold text-xs text-slate-900 uppercase tracking-wider">
                Buku Jurnal Penjualan ({filteredData.transactions.length} Transaksi)
              </h3>
              <span className="text-xs text-slate-500 font-bold">Total Nilai: {toRupiah(financials.totalRevenue)}</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 text-[10px]">
                  <tr>
                    <th className="p-3.5">No. Faktur</th>
                    <th className="p-3.5">Waktu</th>
                    <th className="p-3.5">Pelanggan</th>
                    <th className="p-3.5">Metode Bayar</th>
                    <th className="p-3.5 text-right">Nilai Belanja</th>
                    <th className="p-3.5">Snapshot Zona & Pengiriman</th>
                    <th className="p-3.5 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredData.transactions.map((tx) => {
                    const hasAdjustedItems = tx.items.some((it) => (it.priceAdjustment || 0) !== 0);
                    const totalDeliveryCost = (tx.shippingFee || 0) + (tx.unloadingFee || 0) + (tx.extraDeliveryFee || 0);
                    return (
                      <tr key={tx.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="p-3.5 font-mono font-bold text-slate-900">
                          <div>{tx.invoiceNumber}</div>
                          {hasAdjustedItems && (
                            <span className="inline-block mt-0.5 text-[9px] font-sans font-bold text-orange-700 bg-orange-50 px-1.5 py-0.5 rounded border border-orange-200">
                              Snapshot Harga Terkunci
                            </span>
                          )}
                        </td>
                        <td className="p-3.5 text-slate-500">
                          {new Date(tx.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="p-3.5">
                          <div className="font-bold text-slate-800">{tx.customerName}</div>
                          {tx.deliveryLocationName && (
                            <div className="text-[10px] text-slate-500">{tx.deliveryLocationName}</div>
                          )}
                        </td>
                        <td className="p-3.5">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            tx.paymentMethod === 'Piutang'
                              ? 'bg-amber-100 text-amber-800'
                              : tx.paymentMethod === 'Transfer'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {tx.paymentMethod}
                          </span>
                        </td>
                        <td className="p-3.5 text-right font-mono">
                          <div className="font-black text-slate-900">{toRupiah(tx.totalRevenue)}</div>
                          {(tx.priceAdjustmentTotal || 0) !== 0 && (
                            <div className="text-[10px] text-orange-600 font-bold">
                              Penyesuaian: {(tx.priceAdjustmentTotal || 0) >= 0 ? '+' : ''}{toRupiah(tx.priceAdjustmentTotal || 0)}
                            </div>
                          )}
                        </td>
                        <td className="p-3.5">
                          {tx.isDelivered ? (
                            <div className="space-y-0.5">
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                                {tx.deliveryZoneName || tx.vehicleNumber || 'Kirim Armada'}
                                {typeof tx.deliveryDistanceKm === 'number' ? ` • ${tx.deliveryDistanceKm} km` : ''}
                              </span>
                              {totalDeliveryCost > 0 && (
                                <div className="text-[10px] text-slate-500 font-mono">
                                  Ongkir/Bongkar: {toRupiah(totalDeliveryCost)}
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-400 text-[10px]">Ambil Toko</span>
                          )}
                        </td>
                        <td className="p-3.5 text-center">
                          <div className="flex items-center justify-center gap-1.5 flex-wrap">
                            {onUpdateTransaction && (
                              <button
                                type="button"
                                onClick={() => openEditTransaction(tx)}
                                className="px-2 py-1 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors font-bold text-[10px] inline-flex items-center gap-1 cursor-pointer"
                                title="Edit & Ubah Rincian Penjualan"
                              >
                                <Edit2 className="w-3 h-3" /> Edit
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onReprintTransaction(tx)}
                              className="px-2 py-1 text-orange-600 hover:bg-orange-50 border border-orange-200 rounded-lg transition-colors font-bold text-[10px] inline-flex items-center gap-1 cursor-pointer"
                              title="Buka Menu Cetak & Detail Lengkap"
                            >
                              <Printer className="w-3 h-3" /> Struk
                            </button>
                            <button
                              type="button"
                              onClick={() => printSuratJalanThermal(tx, config)}
                              className="px-2 py-1 text-blue-700 bg-blue-50/80 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors font-bold text-[10px] inline-flex items-center gap-1 cursor-pointer shadow-2xs"
                              title="Cetak Surat Jalan di Kertas Struk Thermal (58/80mm)"
                            >
                              <Truck className="w-3 h-3 text-blue-600" /> Surat Jalan (Struk)
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredData.transactions.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-10 text-center text-slate-400">
                        Belum ada catatan transaksi pada filter yang dipilih.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL EDIT TRANSAKSI PENJUALAN */}
      {editingOriginalTx && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden my-auto">
            <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                  Edit & Rekonsiliasi Penjualan
                </div>
                <h3 className="font-black text-base font-mono">{editingOriginalTx.invoiceNumber}</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingOriginalTx(null)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-5 flex-1">
              {editError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{editError}</span>
                </div>
              )}

              {/* Informasi Dasar Faktur */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Tanggal & Waktu</label>
                  <input
                    type="datetime-local"
                    value={editDateStr}
                    onChange={(e) => setEditDateStr(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Pelanggan Terdaftar</label>
                  <select
                    value={editCustomerId}
                    onChange={(e) => {
                      const cid = e.target.value;
                      setEditCustomerId(cid);
                      const found = customers.find((c) => c.id === cid);
                      if (found) {
                        setEditCustomerName(found.name);
                        setEditCustomerPhone(found.phone);
                      }
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  >
                    <option value="">Umum / Non-Member</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Nama Pelanggan (Nota)</label>
                  <input
                    type="text"
                    value={editCustomerName}
                    onChange={(e) => setEditCustomerName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Metode Pembayaran</label>
                  <select
                    value={editPaymentMethod}
                    onChange={(e) => setEditPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  >
                    <option value="Cash">Cash (Tunai)</option>
                    <option value="Transfer">Transfer Bank</option>
                    <option value="Piutang">Piutang (Tempo)</option>
                  </select>
                </div>
              </div>

              {/* Edit Line Items */}
              <div className="space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Package className="w-4 h-4 text-orange-500" /> Rincian Barang ({editItems.length})
                  </span>
                  {materials.length > 0 && (
                    <div className="flex items-center gap-1.5">
                      <select
                        value={addMaterialId}
                        onChange={(e) => setAddMaterialId(e.target.value)}
                        className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold max-w-[200px]"
                      >
                        {materials.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name} ({toRupiah(m.sellingPrice)}/{m.unit})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          const mat = materials.find((m) => m.id === addMaterialId);
                          if (!mat) return;
                          setEditItems((prev) => [
                            ...prev,
                            {
                              materialId: mat.id,
                              name: mat.name,
                              unit: mat.unit,
                              baseUnit: mat.unit,
                              conversionFactor: 1,
                              quantity: 1,
                              baseQuantity: 1,
                              purchasePrice: mat.purchasePrice,
                              sellingPrice: mat.sellingPrice,
                              normalPrice: mat.sellingPrice,
                              discount: 0,
                              total: mat.sellingPrice,
                            },
                          ]);
                          setEditError(null);
                        }}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Tambah Barang
                      </button>
                    </div>
                  )}
                </div>

                <div className="border border-slate-200 rounded-2xl overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 font-bold text-[10px] uppercase border-b border-slate-200">
                      <tr>
                        <th className="p-2.5">Nama Barang</th>
                        <th className="p-2.5 w-24">Qty</th>
                        <th className="p-2.5 w-32">Harga Jual</th>
                        <th className="p-2.5 w-28">Diskon/Unit</th>
                        <th className="p-2.5 text-right">Subtotal</th>
                        <th className="p-2.5 w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {editItems.map((item, idx) => (
                        <tr key={`${item.materialId}_${idx}`}>
                          <td className="p-2.5">
                            <div className="font-bold text-slate-800">{item.name}</div>
                            <div className="text-[10px] text-slate-400">
                              Modal HPP: {toRupiah(item.purchasePrice)}/{item.unit}
                            </div>
                          </td>
                          <td className="p-2.5">
                            <input
                              type="number"
                              min={0.1}
                              step="any"
                              value={item.quantity}
                              onChange={(e) => {
                                const qty = Math.max(0, Number(e.target.value) || 0);
                                setEditItems((prev) =>
                                  prev.map((it, i) =>
                                    i === idx
                                      ? {
                                          ...it,
                                          quantity: qty,
                                          baseQuantity: qty * (it.conversionFactor || 1),
                                          total: Math.max(0, (it.sellingPrice - it.discount) * qty),
                                        }
                                      : it
                                  )
                                );
                              }}
                              className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-bold"
                            />
                          </td>
                          <td className="p-2.5">
                            <input
                              type="number"
                              min={0}
                              value={item.sellingPrice}
                              onChange={(e) => {
                                const sp = Math.max(0, Number(e.target.value) || 0);
                                setEditItems((prev) =>
                                  prev.map((it, i) =>
                                    i === idx
                                      ? {
                                          ...it,
                                          sellingPrice: sp,
                                          total: Math.max(0, (sp - it.discount) * it.quantity),
                                        }
                                      : it
                                  )
                                );
                              }}
                              className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-bold"
                            />
                          </td>
                          <td className="p-2.5">
                            <input
                              type="number"
                              min={0}
                              value={item.discount}
                              onChange={(e) => {
                                const disc = Math.max(0, Number(e.target.value) || 0);
                                setEditItems((prev) =>
                                  prev.map((it, i) =>
                                    i === idx
                                      ? {
                                          ...it,
                                          discount: disc,
                                          total: Math.max(0, (it.sellingPrice - disc) * it.quantity),
                                        }
                                      : it
                                  )
                                );
                              }}
                              className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono"
                            />
                          </td>
                          <td className="p-2.5 text-right font-mono font-black text-slate-900">
                            {toRupiah(item.total)}
                          </td>
                          <td className="p-2.5 text-center">
                            <button
                              type="button"
                              onClick={() => setEditItems((prev) => prev.filter((_, i) => i !== idx))}
                              className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                              title="Hapus Item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Delivery & Payment Details */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editIsDelivered}
                    onChange={(e) => setEditIsDelivered(e.target.checked)}
                    className="rounded text-orange-500"
                  />
                  <span>Transaksi Dikirim Armada / Menggunakan Pengiriman Jarak</span>
                </label>

                {editIsDelivered && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Lokasi / Proyek</label>
                      <input
                        type="text"
                        value={editDeliveryLocationName}
                        onChange={(e) => setEditDeliveryLocationName(e.target.value)}
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Wilayah / Zona</label>
                      <select
                        value={editDeliveryZoneId}
                        onChange={(e) => setEditDeliveryZoneId(e.target.value)}
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs"
                      >
                        <option value="">Pilih Zona</option>
                        {zones.map((z) => (
                          <option key={z.id} value={z.id}>{z.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Jarak (km)</label>
                      <input
                        type="number"
                        min={0}
                        step={0.1}
                        value={editDeliveryDistanceKm}
                        onChange={(e) => setEditDeliveryDistanceKm(Number(e.target.value) || 0)}
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Ongkos Kirim</label>
                      <input
                        type="number"
                        min={0}
                        value={editShippingFee}
                        onChange={(e) => setEditShippingFee(Number(e.target.value) || 0)}
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Biaya Bongkar</label>
                      <input
                        type="number"
                        min={0}
                        value={editUnloadingFee}
                        onChange={(e) => setEditUnloadingFee(Number(e.target.value) || 0)}
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Biaya Tambahan Lain</label>
                      <input
                        type="number"
                        min={0}
                        value={editExtraDeliveryFee}
                        onChange={(e) => setEditExtraDeliveryFee(Number(e.target.value) || 0)}
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-mono"
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Nominal Dibayar (Rp)</label>
                    <input
                      type="number"
                      min={0}
                      value={editAmountPaid}
                      onChange={(e) => setEditAmountPaid(Number(e.target.value) || 0)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Catatan Faktur</label>
                    <input
                      type="text"
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      placeholder="Keterangan perubahan atau catatan..."
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Ringkasan Hitungan Baru */}
              <div className="p-4 rounded-2xl bg-slate-900 text-white grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block">Subtotal Barang</span>
                  <span className="font-mono font-bold">{toRupiah(editComputedTotals.subtotalItems)}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Total Ongkir & Bongkar</span>
                  <span className="font-mono font-bold text-blue-300">{toRupiah(editComputedTotals.deliveryTotal)}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Total Faktur Baru</span>
                  <span className="font-mono font-black text-amber-400 text-sm">{toRupiah(editComputedTotals.totalRevenue)}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Est. Laba Kotor</span>
                  <span className="font-mono font-black text-emerald-400">{toRupiah(editComputedTotals.grossProfit)}</span>
                </div>
              </div>
            </div>

            <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingOriginalTx(null)}
                className="px-4 py-2 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-100 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                id="btn-save-edited-tx"
                onClick={handleSaveEditedTransaction}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl text-xs shadow-sm cursor-pointer"
              >
                Simpan Perubahan Faktur
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
