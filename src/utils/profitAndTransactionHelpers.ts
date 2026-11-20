import { Customer, Deposit, Material, Transaction, TransactionItem } from '../types';

export interface PerNotaProfitRow {
  tx: Transaction;
  revenue: number;
  cost: number;
  grossProfit: number;
  grossMarginPct: number;
  allocatedOverhead: number;
  netProfit: number;
  netMarginPct: number;
}

export interface PerProductProfitRow {
  productKey: string;
  materialId: string;
  name: string;
  unit: string;
  quantitySold: number;
  txCount: number;
  revenue: number;
  cost: number;
  grossProfit: number;
  grossMarginPct: number;
  allocatedOverhead: number;
  netProfit: number;
  netMarginPct: number;
  avgNetProfitPerUnit: number;
}

export interface ProfitSummaryMetrics {
  invoiceCount: number;
  activeDaysCount: number;
  productCount: number;
  totalRevenue: number;
  totalCost: number;
  grossProfit: number;
  grossMarginPct: number;
  totalOperationalCost: number;
  netProfit: number;
  netMarginPct: number;
  avgGrossProfitPerNota: number;
  avgNetProfitPerNota: number;
  avgGrossProfitPerDay: number;
  avgNetProfitPerDay: number;
  avgGrossProfitPerProduct: number;
  avgNetProfitPerProduct: number;
  perNotaRows: PerNotaProfitRow[];
  perProductRows: PerProductProfitRow[];
}

/**
 * Menghitung Laba Kotor, Alokasi Beban Usaha, dan Laba Bersih secara detail per Nota, per Produk,
 * serta Rata-Rata Laba Kotor & Laba Bersih untuk periode berjalan.
 */
export function calculateDetailedProfitMetrics(
  transactions: Transaction[],
  totalOperationalCost: number
): ProfitSummaryMetrics {
  const totalRevenue = transactions.reduce((s, t) => s + t.totalRevenue, 0);
  const totalCost = transactions.reduce((s, t) => s + t.totalCost, 0);
  const grossProfit = totalRevenue - totalCost;
  const grossMarginPct = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;
  const netProfit = grossProfit - totalOperationalCost;
  const netMarginPct = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

  // 1. Per Nota Breakdown (Alokasi beban operasional proporsional terhadap pangsa omzet nota)
  const perNotaRows: PerNotaProfitRow[] = transactions.map((tx) => {
    const rev = tx.totalRevenue;
    const cost = tx.totalCost;
    const gp = rev - cost;
    const gpMargin = rev > 0 ? (gp / rev) * 100 : 0;
    const allocatedOverhead =
      totalRevenue > 0 ? totalOperationalCost * (rev / totalRevenue) : 0;
    const np = gp - allocatedOverhead;
    const npMargin = rev > 0 ? (np / rev) * 100 : 0;

    return {
      tx,
      revenue: rev,
      cost,
      grossProfit: gp,
      grossMarginPct: gpMargin,
      allocatedOverhead,
      netProfit: np,
      netMarginPct: npMargin,
    };
  });

  // 2. Per Product Breakdown
  const productMap = new Map<
    string,
    {
      productKey: string;
      materialId: string;
      name: string;
      unit: string;
      quantitySold: number;
      txIds: Set<string>;
      revenue: number;
      cost: number;
    }
  >();

  let totalProductRevenue = 0;
  transactions.forEach((tx) => {
    tx.items.forEach((item) => {
      if (item.materialId === 'PAYMENT_CREDIT') return;
      const key = item.materialId || item.name;
      const existing = productMap.get(key) || {
        productKey: key,
        materialId: item.materialId,
        name: item.name,
        unit: item.baseUnit || item.unit,
        quantitySold: 0,
        txIds: new Set<string>(),
        revenue: 0,
        cost: 0,
      };
      const baseQty = item.baseQuantity ?? item.quantity * (item.conversionFactor || 1);
      existing.quantitySold += baseQty;
      existing.txIds.add(tx.id);
      existing.revenue += item.total;
      existing.cost += item.purchasePrice * item.quantity;
      totalProductRevenue += item.total;
      productMap.set(key, existing);
    });
  });

  const perProductRows: PerProductProfitRow[] = Array.from(productMap.values())
    .map((entry) => {
      const gp = entry.revenue - entry.cost;
      const gpMargin = entry.revenue > 0 ? (gp / entry.revenue) * 100 : 0;
      const allocatedOverhead =
        totalProductRevenue > 0
          ? totalOperationalCost * (entry.revenue / totalProductRevenue)
          : 0;
      const np = gp - allocatedOverhead;
      const npMargin = entry.revenue > 0 ? (np / entry.revenue) * 100 : 0;
      const avgNetPerUnit = entry.quantitySold > 0 ? np / entry.quantitySold : 0;

      return {
        productKey: entry.productKey,
        materialId: entry.materialId,
        name: entry.name,
        unit: entry.unit,
        quantitySold: Number(entry.quantitySold.toFixed(2)),
        txCount: entry.txIds.size,
        revenue: entry.revenue,
        cost: entry.cost,
        grossProfit: gp,
        grossMarginPct: gpMargin,
        allocatedOverhead,
        netProfit: np,
        netMarginPct: npMargin,
        avgNetProfitPerUnit: avgNetPerUnit,
      };
    })
    .sort((a, b) => b.netProfit - a.netProfit);

  // 3. Rata-rata (Averages)
  const invoiceCount = transactions.length;
  const activeDaysSet = new Set(
    transactions.map((t) => new Date(t.date).toISOString().slice(0, 10))
  );
  const activeDaysCount = activeDaysSet.size;
  const productCount = perProductRows.length;

  const avgGrossProfitPerNota = invoiceCount > 0 ? grossProfit / invoiceCount : 0;
  const avgNetProfitPerNota = invoiceCount > 0 ? netProfit / invoiceCount : 0;
  const avgGrossProfitPerDay = activeDaysCount > 0 ? grossProfit / activeDaysCount : 0;
  const avgNetProfitPerDay = activeDaysCount > 0 ? netProfit / activeDaysCount : 0;
  const totalProductGross = perProductRows.reduce((s, p) => s + p.grossProfit, 0);
  const totalProductNet = perProductRows.reduce((s, p) => s + p.netProfit, 0);
  const avgGrossProfitPerProduct = productCount > 0 ? totalProductGross / productCount : 0;
  const avgNetProfitPerProduct = productCount > 0 ? totalProductNet / productCount : 0;

  return {
    invoiceCount,
    activeDaysCount,
    productCount,
    totalRevenue,
    totalCost,
    grossProfit,
    grossMarginPct,
    totalOperationalCost,
    netProfit,
    netMarginPct,
    avgGrossProfitPerNota,
    avgNetProfitPerNota,
    avgGrossProfitPerDay,
    avgNetProfitPerDay,
    avgGrossProfitPerProduct,
    avgNetProfitPerProduct,
    perNotaRows,
    perProductRows,
  };
}

/**
 * Reconcile inventory stock & customer debt when editing a historical sales transaction.
 * Respects Beli Titip transactions whose stock stays in the store until withdrawn.
 */
export function applyEditedTransactionEffects(params: {
  originalTx: Transaction;
  updatedTx: Transaction;
  materials: Material[];
  customers: Customer[];
  deposits: Deposit[];
}): {
  nextMaterials: Material[];
  nextCustomers: Customer[];
  nextDeposits: Deposit[];
} {
  const { originalTx, updatedTx, materials, customers, deposits } = params;

  const linkedDeposit = deposits.find(
    (d) => d.invoiceNumber === originalTx.invoiceNumber
  );

  // Helper to collect base qty per materialId
  const collectBaseQty = (items: TransactionItem[]): Record<string, number> => {
    const map: Record<string, number> = {};
    items.forEach((it) => {
      if (!it.materialId || it.materialId === 'PAYMENT_CREDIT') return;
      const baseQty =
        it.baseQuantity ?? it.quantity * (it.conversionFactor || 1);
      map[it.materialId] = (map[it.materialId] || 0) + baseQty;
    });
    return map;
  };

  let nextMaterials = materials;
  let nextDeposits = deposits;

  if (linkedDeposit) {
    // Jika transaksi merupakan Beli Titip, sinkronkan jumlah item di record Deposit
    nextDeposits = deposits.map((dep) => {
      if (dep.id !== linkedDeposit.id) return dep;
      const existingByMat = new Map(dep.items.map((di) => [di.materialId, di]));
      const mergedItems = updatedTx.items
        .filter((it) => it.materialId && it.materialId !== 'PAYMENT_CREDIT')
        .map((it) => {
          const prev = existingByMat.get(it.materialId);
          return {
            materialId: it.materialId,
            name: it.name,
            unit: it.unit,
            baseUnit: it.baseUnit,
            conversionFactor: it.conversionFactor || 1,
            totalQty: it.quantity,
            withdrawnQty: Math.min(prev?.withdrawnQty || 0, it.quantity),
          };
        });
      const isFinished = mergedItems.every((i) => i.withdrawnQty >= i.totalQty);
      return {
        ...dep,
        customerId: updatedTx.customerId,
        customerName: updatedTx.customerName,
        customerPhone: updatedTx.customerPhone,
        items: mergedItems,
        status: (isFinished ? 'Selesai' : 'Aktif') as 'Aktif' | 'Selesai',
      };
    });
  } else {
    // Penjualan normal: hitung selisih stok fisik gudang (oldBase - newBase)
    const oldMap = collectBaseQty(originalTx.items);
    const newMap = collectBaseQty(updatedTx.items);
    const allMatIds = new Set([...Object.keys(oldMap), ...Object.keys(newMap)]);

    nextMaterials = materials.map((mat) => {
      if (!allMatIds.has(mat.id)) return mat;
      const oldQty = oldMap[mat.id] || 0;
      const newQty = newMap[mat.id] || 0;
      const deltaRestore = oldQty - newQty; // + jika qty berkurang (stok balik), - jika qty bertambah
      return {
        ...mat,
        stock: Math.max(0, Number((mat.stock + deltaRestore).toFixed(4))),
      };
    });
  }

  // Reconcile Customer Debt (piutang delta)
  const getDebtContribution = (tx: Transaction): number => {
    if (!tx.customerId) return 0;
    if (tx.paymentMethod === 'Piutang' || tx.amountPaid < tx.totalRevenue) {
      return Math.max(0, tx.totalRevenue - tx.amountPaid);
    }
    return 0;
  };

  const oldDebt = getDebtContribution(originalTx);
  const newDebt = getDebtContribution(updatedTx);

  const nextCustomers = customers.map((c) => {
    let adjustedDebt = c.debt;
    if (originalTx.customerId && c.id === originalTx.customerId) {
      adjustedDebt = Math.max(0, adjustedDebt - oldDebt);
    }
    if (updatedTx.customerId && c.id === updatedTx.customerId) {
      adjustedDebt = Math.max(0, adjustedDebt + newDebt);
    }
    return adjustedDebt !== c.debt ? { ...c, debt: adjustedDebt } : c;
  });

  return {
    nextMaterials,
    nextCustomers,
    nextDeposits,
  };
}
