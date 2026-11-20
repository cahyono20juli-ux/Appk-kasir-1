import {
  AreaPricingRule,
  Customer,
  CustomerLocation,
  CustomerSpecialPrice,
  DeliveryZone,
  DistancePricingConfig,
  DistancePricingMethod,
  Material,
  PriceSource,
  Transaction,
} from '../types';

export const METHOD_LABELS: Record<DistancePricingMethod, { code: string; name: string; short: string; desc: string }> = {
  percentage: {
    code: 'A',
    name: 'A. Persentase Kenaikan dari Harga Normal',
    short: 'Persentase (%)',
    desc: 'Harga normal + (harga normal × persentase zona atau produk).',
  },
  nominal: {
    code: 'B',
    name: 'B. Tambahan Nominal Rupiah per Unit',
    short: 'Nominal (+Rp/unit)',
    desc: 'Harga normal + tambahan rupiah tetap per satuan barang.',
  },
  per_km: {
    code: 'C',
    name: 'C. Tarif Tambahan Berdasarkan Kilometer',
    short: 'Per Kilometer (Rp/km)',
    desc: 'Harga normal + (jarak km × tarif per km per satuan barang).',
  },
  separate_shipping: {
    code: 'D',
    name: 'D. Ongkos Kirim Terpisah (Harga Barang Tetap)',
    short: 'Ongkir Terpisah',
    desc: 'Harga barang tetap normal; ongkir & biaya bongkar dihitung terpisah di total nota.',
  },
  combined: {
    code: 'E',
    name: 'E. Kombinasi Kenaikan Harga + Ongkos Kirim',
    short: 'Kombinasi (+Harga & Ongkir)',
    desc: 'Harga barang disesuaikan jarak DAN ditambah ongkos kirim & bongkar terpisah.',
  },
  fixed_normal: {
    code: 'F',
    name: 'F. Harga Tetap / Tidak Mengikuti Aturan Zona',
    short: 'Harga Tetap',
    desc: 'Harga selalu mengikuti harga normal toko tanpa penyesuaian jarak/zona.',
  },
};

export const PRIORITY_LABELS: Record<string, string> = {
  contract_project: 'Harga Kontrak Proyek',
  customer_special: 'Harga Khusus Pelanggan / Lokasi',
  zone_distance: 'Harga Berdasarkan Zona & Jarak',
  normal_store: 'Harga Normal Toko',
};

/**
 * Determine matching active zone by distance (km).
 * Rule boundaries:
 * - Zone with minKm === 0 covers [0, maxKm]
 * - Subsequent zones cover (minKm, maxKm] so 3 km hits Zona 1 (0-3), 3.1 km hits Zona 2 (>3-7), etc.
 * - If maxKm is null, covers > minKm (or >= minKm if minKm === 0).
 */
export function findZoneByDistance(
  distanceKm: number,
  zones: DeliveryZone[]
): { zone: DeliveryZone | null; isOutOfZone: boolean } {
  const activeZones = zones
    .filter((z) => z.isActive)
    .sort((a, b) => a.minKm - b.minKm);

  if (activeZones.length === 0) {
    return { zone: null, isOutOfZone: distanceKm > 0 };
  }

  const d = Math.max(0, Number(distanceKm) || 0);

  for (const z of activeZones) {
    const lowerOk = z.minKm === 0 ? d >= 0 : d > z.minKm;
    const upperOk = z.maxKm === null || z.maxKm === undefined ? true : d <= z.maxKm;
    if (lowerOk && upperOk) {
      return { zone: z, isOutOfZone: Boolean(z.isNegotiation) };
    }
  }

  // Fallback check if gap exists at exact minKm boundary
  for (const z of activeZones) {
    const lowerOk = d >= z.minKm;
    const upperOk = z.maxKm === null || z.maxKm === undefined ? true : d <= z.maxKm;
    if (lowerOk && upperOk) {
      return { zone: z, isOutOfZone: Boolean(z.isNegotiation) };
    }
  }

  return { zone: null, isOutOfZone: true };
}

export function findAreaRule(areaName: string | undefined, areaRules: AreaPricingRule[]): AreaPricingRule | null {
  if (!areaName || !areaName.trim()) return null;
  const q = areaName.trim().toLowerCase();
  return (
    areaRules.find((r) => r.isActive && r.areaName.trim().toLowerCase() === q) ||
    areaRules.find((r) => r.isActive && q.includes(r.areaName.trim().toLowerCase())) ||
    null
  );
}

export interface ResolveItemPriceParams {
  material: Material;
  selectedUnit?: string;
  conversionFactor?: number;
  baseUnitNormalPriceOverride?: number; // e.g., wholesale unit price from conversion
  quantity?: number;
  discount?: number;
  manualPrice?: number;
  customer?: Customer | null;
  location?: CustomerLocation | null;
  distanceKm: number;
  zone: DeliveryZone | null;
  areaRule?: AreaPricingRule | null;
  pricingConfig: DistancePricingConfig;
  isDelivered?: boolean;
}

export interface ItemPricingResult {
  normalPrice: number;
  finalUnitPrice: number;
  unitCost: number; // HPP for selected unit (never altered by distance)
  priceAdjustment: number; // finalUnitPrice - normalPrice
  method: DistancePricingMethod | 'manual' | 'contract_project' | 'customer_special';
  adjustmentValueLabel: string;
  priceSource: PriceSource;
  priceSourceLabel: string;
  unitProfit: number;
  totalProfit: number;
  marginPercent: number;
  isBelowCost: boolean;
  isBelowMinMargin: boolean;
  lineSubtotalNormal: number;
  lineSubtotalAdjusted: number;
  lineTotalAfterDiscount: number;
  suggestsSeparateShipping: boolean;
  productShippingFeeContribution: number;
}

function findApplicableSpecialPrice(
  customer: Customer | null | undefined,
  location: CustomerLocation | null | undefined,
  materialId: string,
  unitName: string | undefined,
  targetType: 'contract_project' | 'customer_special'
): CustomerSpecialPrice | null {
  if (!customer?.specialPrices || customer.specialPrices.length === 0) return null;

  const candidates = customer.specialPrices.filter(
    (sp) =>
      sp.isActive &&
      sp.type === targetType &&
      sp.materialId === materialId &&
      (!sp.unitName || !unitName || sp.unitName === unitName)
  );

  if (candidates.length === 0) return null;

  // Prefer location-specific rule if location is selected
  if (location) {
    const locSpecific = candidates.find((c) => c.locationId === location.id);
    if (locSpecific) return locSpecific;
  }

  return candidates.find((c) => !c.locationId) || candidates[0] || null;
}

export function resolveItemDistancePrice(params: ResolveItemPriceParams): ItemPricingResult {
  const {
    material,
    selectedUnit,
    conversionFactor = 1,
    baseUnitNormalPriceOverride,
    quantity = 1,
    discount = 0,
    manualPrice,
    customer,
    location,
    distanceKm,
    zone,
    areaRule,
    pricingConfig,
    isDelivered = true,
  } = params;

  const unitCost = Math.round(material.purchasePrice * conversionFactor);
  const convPrice =
    baseUnitNormalPriceOverride !== undefined
      ? baseUnitNormalPriceOverride
      : selectedUnit && selectedUnit !== material.unit
      ? material.conversions?.find((c) => c.unitName === selectedUnit)?.sellingPrice
      : undefined;

  const normalPrice = Math.round(
    convPrice !== undefined ? convPrice : material.sellingPrice * conversionFactor
  );

  let finalUnitPrice = normalPrice;
  let method: ItemPricingResult['method'] = material.distancePricingMethod || 'percentage';
  let adjustmentValueLabel = 'Harga Normal';
  let priceSource: PriceSource = 'normal_store';
  let priceSourceLabel = 'Harga Normal Toko';
  let suggestsSeparateShipping = false;
  let productShippingFeeContribution = 0;

  // 0. Manual price override always takes immediate effect if enabled and supplied
  if (manualPrice !== undefined && !Number.isNaN(manualPrice) && pricingConfig.enableManualPrice) {
    finalUnitPrice = Math.max(0, Math.round(manualPrice));
    method = 'manual';
    const diff = finalUnitPrice - normalPrice;
    adjustmentValueLabel = diff === 0 ? 'Manual (Sama Normal)' : `Manual (${diff > 0 ? '+' : ''}${diff.toLocaleString('id-ID')})`;
    priceSource = 'manual';
    priceSourceLabel = 'Harga Manual Kasir';
  } else if (!pricingConfig.enableDistancePricing) {
    // Master distance pricing disabled -> normal store price
    finalUnitPrice = normalPrice;
    method = 'fixed_normal';
    adjustmentValueLabel = 'Harga Normal';
    priceSource = 'normal_store';
    priceSourceLabel = 'Harga Normal Toko';
  } else {
    // Follow owner-configured priority order!
    const order = pricingConfig.priorityOrder?.length
      ? pricingConfig.priorityOrder
      : (['contract_project', 'customer_special', 'zone_distance', 'normal_store'] as const);

    let resolved = false;

    for (const key of order) {
      if (resolved) break;

      if (key === 'contract_project' && pricingConfig.enableProjectContractPrice) {
        const contractRule = findApplicableSpecialPrice(
          customer,
          location,
          material.id,
          selectedUnit,
          'contract_project'
        );
        if (contractRule) {
          finalUnitPrice = Math.round(contractRule.price);
          method = 'contract_project';
          const diff = finalUnitPrice - normalPrice;
          adjustmentValueLabel = `Kontrak (${diff >= 0 ? '+' : ''}${diff.toLocaleString('id-ID')})`;
          priceSource = 'contract_project';
          priceSourceLabel = location?.isProject
            ? `Kontrak Proyek (${location.label})`
            : 'Harga Kontrak Proyek';
          resolved = true;
        }
      } else if (key === 'customer_special' && pricingConfig.enableCustomerSpecialPrice) {
        const specialRule = findApplicableSpecialPrice(
          customer,
          location,
          material.id,
          selectedUnit,
          'customer_special'
        );
        if (specialRule) {
          finalUnitPrice = Math.round(specialRule.price);
          method = 'customer_special';
          const diff = finalUnitPrice - normalPrice;
          adjustmentValueLabel = `Khusus (${diff >= 0 ? '+' : ''}${diff.toLocaleString('id-ID')})`;
          priceSource = 'customer_special';
          priceSourceLabel = location ? `Harga Khusus (${location.label})` : 'Harga Khusus Pelanggan';
          resolved = true;
        }
      } else if (key === 'zone_distance') {
        const productMethod: DistancePricingMethod = material.distancePricingMethod || 'percentage';

        // If store pickup (not delivered and distance 0), or product explicitly fixed_normal
        if (productMethod === 'fixed_normal') {
          finalUnitPrice = normalPrice;
          method = 'fixed_normal';
          adjustmentValueLabel = 'Harga Tetap (F)';
          priceSource = 'normal_store';
          priceSourceLabel = 'Harga Tetap Produk';
          resolved = true;
        } else if (!isDelivered && distanceKm <= 0) {
          finalUnitPrice = normalPrice;
          method = productMethod;
          adjustmentValueLabel = 'Ambil di Toko (0%)';
          priceSource = 'normal_store';
          priceSourceLabel = 'Harga Normal Toko';
          resolved = true;
        } else {
          const zoneOverride = zone ? material.distanceZoneOverrides?.[zone.id] : undefined;
          const areaExtraPct =
            pricingConfig.enableAreaPricing && areaRule?.isActive ? areaRule.extraPercentage : 0;

          if (productMethod === 'percentage' && pricingConfig.enableZonePricing) {
            const basePct =
              zoneOverride?.percentage !== undefined
                ? zoneOverride.percentage
                : material.distanceCustomPercentage !== undefined
                ? material.distanceCustomPercentage
                : zone?.percentageIncrease ?? 0;
            const totalPct = basePct + areaExtraPct;
            finalUnitPrice = Math.round(normalPrice + (normalPrice * totalPct) / 100);
            method = 'percentage';
            adjustmentValueLabel = totalPct === 0 ? 'Zona 0%' : `+${totalPct}%`;
            priceSource = totalPct > 0 || zone ? 'zone_distance' : 'normal_store';
            priceSourceLabel = zone
              ? `${zone.name} (${totalPct >= 0 ? '+' : ''}${totalPct}%)`
              : areaExtraPct > 0 && areaRule
              ? `Wilayah ${areaRule.areaName} (+${areaExtraPct}%)`
              : 'Harga Normal Toko';
            resolved = true;
          } else if (productMethod === 'nominal' && pricingConfig.enableZonePricing) {
            const nom =
              zoneOverride?.nominal !== undefined
                ? zoneOverride.nominal
                : material.distanceNominalPerUnit !== undefined
                ? material.distanceNominalPerUnit
                : zone?.extraPerItemNominal ?? 0;
            finalUnitPrice = Math.round(normalPrice + nom);
            method = 'nominal';
            adjustmentValueLabel = nom === 0 ? '+Rp 0' : `+Rp ${nom.toLocaleString('id-ID')}/${selectedUnit || material.unit}`;
            priceSource = nom > 0 || zone ? 'zone_distance' : 'normal_store';
            priceSourceLabel = zone
              ? `${zone.name} (+Rp ${nom.toLocaleString('id-ID')})`
              : 'Tambahan Nominal Jarak';
            resolved = true;
          } else if (productMethod === 'per_km' && pricingConfig.enablePerKmPricing) {
            const rate =
              zoneOverride?.ratePerKm !== undefined
                ? zoneOverride.ratePerKm
                : material.distanceRatePerKm !== undefined
                ? material.distanceRatePerKm
                : zone?.ratePerKm && zone.ratePerKm > 0
                ? zone.ratePerKm
                : pricingConfig.defaultRatePerKmPerUnit;
            const extra = Math.round(Math.max(0, distanceKm) * rate);
            finalUnitPrice = Math.round(normalPrice + extra);
            method = 'per_km';
            adjustmentValueLabel = `${distanceKm} km × Rp ${rate.toLocaleString('id-ID')}`;
            priceSource = distanceKm > 0 ? 'zone_distance' : 'normal_store';
            priceSourceLabel = `Tarif Km (${distanceKm} km × Rp ${rate.toLocaleString('id-ID')})`;
            resolved = true;
          } else if (productMethod === 'separate_shipping') {
            // Method D: Product unit price stays normal; shipping charged separately at order level
            finalUnitPrice = normalPrice;
            method = 'separate_shipping';
            suggestsSeparateShipping = true;
            productShippingFeeContribution = material.distanceShippingFeeOverride || 0;
            adjustmentValueLabel = 'Ongkir Terpisah (D)';
            priceSource = 'normal_store';
            priceSourceLabel = 'Harga Normal + Ongkir Terpisah';
            resolved = true;
          } else if (productMethod === 'combined') {
            // Method E: Adjusts unit price AND supports separate shipping/unloading at order level
            const pct =
              zoneOverride?.percentage !== undefined
                ? zoneOverride.percentage
                : material.distanceCustomPercentage !== undefined
                ? material.distanceCustomPercentage
                : zone?.percentageIncrease ?? 0;
            const nom =
              zoneOverride?.nominal !== undefined
                ? zoneOverride.nominal
                : material.distanceNominalPerUnit ?? 0;
            const totalPct = pct + areaExtraPct;
            const pctAmount = Math.round((normalPrice * totalPct) / 100);
            finalUnitPrice = Math.round(normalPrice + pctAmount + nom);
            method = 'combined';
            suggestsSeparateShipping = true;
            productShippingFeeContribution = material.distanceShippingFeeOverride || 0;
            const parts: string[] = [];
            if (totalPct > 0) parts.push(`+${totalPct}%`);
            if (nom > 0) parts.push(`+Rp ${nom.toLocaleString('id-ID')}`);
            parts.push('+Ongkir');
            adjustmentValueLabel = `Kombinasi (${parts.join(' ')})`;
            priceSource = 'zone_distance';
            priceSourceLabel = zone ? `${zone.name} (Kombinasi)` : 'Kombinasi Harga & Ongkir';
            resolved = true;
          }
        }
      } else if (key === 'normal_store' && pricingConfig.enableNormalStorePrice) {
        finalUnitPrice = normalPrice;
        method = 'fixed_normal';
        adjustmentValueLabel = 'Harga Normal';
        priceSource = 'normal_store';
        priceSourceLabel = 'Harga Normal Toko';
        resolved = true;
      }
    }
  }

  const safeQty = Math.max(0, quantity);
  const lineSubtotalNormal = normalPrice * safeQty;
  const lineSubtotalAdjusted = finalUnitPrice * safeQty;
  const lineTotalAfterDiscount = Math.max(0, lineSubtotalAdjusted - discount);

  const effectiveUnitNet = safeQty > 0 ? lineTotalAfterDiscount / safeQty : finalUnitPrice;
  const unitProfit = finalUnitPrice - unitCost;
  const totalCostLine = unitCost * safeQty;
  const totalProfit = lineTotalAfterDiscount - totalCostLine;
  const marginPercent =
    lineTotalAfterDiscount > 0
      ? (totalProfit / lineTotalAfterDiscount) * 100
      : finalUnitPrice > 0
      ? (unitProfit / finalUnitPrice) * 100
      : 0;

  const isBelowCost = effectiveUnitNet < unitCost;
  const isBelowMinMargin =
    isBelowCost ||
    (pricingConfig.minMarginPercent > 0 && marginPercent < pricingConfig.minMarginPercent);

  return {
    normalPrice,
    finalUnitPrice,
    unitCost,
    priceAdjustment: finalUnitPrice - normalPrice,
    method,
    adjustmentValueLabel,
    priceSource,
    priceSourceLabel,
    unitProfit,
    totalProfit,
    marginPercent,
    isBelowCost,
    isBelowMinMargin,
    lineSubtotalNormal,
    lineSubtotalAdjusted,
    lineTotalAfterDiscount,
    suggestsSeparateShipping,
    productShippingFeeContribution,
  };
}

export interface OrderShippingCalculation {
  autoShippingFee: number;
  autoUnloadingFee: number;
  note: string;
}

/**
 * Calculate order-level shipping & unloading fee ONCE (never double-counted per item).
 */
export function calculateOrderDeliveryFees(params: {
  isDelivered: boolean;
  distanceKm: number;
  zone: DeliveryZone | null;
  areaRule: AreaPricingRule | null;
  pricingConfig: DistancePricingConfig;
  itemResults: ItemPricingResult[];
  itemsSubtotalAdjusted: number;
}): OrderShippingCalculation {
  const {
    isDelivered,
    distanceKm,
    zone,
    areaRule,
    pricingConfig,
    itemResults,
    itemsSubtotalAdjusted,
  } = params;

  if (!isDelivered) {
    return { autoShippingFee: 0, autoUnloadingFee: 0, note: 'Ambil di toko' };
  }

  if (!pricingConfig.enableDistancePricing) {
    return { autoShippingFee: 0, autoUnloadingFee: 0, note: 'Pengaturan jarak nonaktif' };
  }

  let autoShippingFee = 0;
  let autoUnloadingFee = 0;
  const notes: string[] = [];

  if (pricingConfig.enableShippingFee) {
    // Zone fixed shipping fee (charged ONCE per delivery order)
    const zoneFixed = zone?.fixedShippingFee || 0;
    // Zone ratePerKm for delivery shipping ONLY if items themselves aren't already charging per_km per unit,
    // OR if product uses separate_shipping/combined
    const hasPerKmItemPricing = itemResults.some((r) => r.method === 'per_km');
    const maxProductShippingOverride = itemResults.reduce(
      (max, r) => Math.max(max, r.productShippingFeeContribution || 0),
      0
    );
    const areaExtraShipping =
      pricingConfig.enableAreaPricing && areaRule?.isActive ? areaRule.extraShippingFee : 0;

    if (maxProductShippingOverride > 0) {
      autoShippingFee = maxProductShippingOverride + areaExtraShipping;
      notes.push('Tarif ongkir produk + wilayah');
    } else if (zoneFixed > 0) {
      autoShippingFee = zoneFixed + areaExtraShipping;
      notes.push(`Ongkir tetap ${zone?.name}`);
    } else if (!hasPerKmItemPricing && distanceKm > 0 && pricingConfig.defaultShippingRatePerKm > 0) {
      autoShippingFee = Math.round(distanceKm * pricingConfig.defaultShippingRatePerKm) + areaExtraShipping;
      notes.push(`${distanceKm} km × Rp ${pricingConfig.defaultShippingRatePerKm.toLocaleString('id-ID')}`);
    } else if (areaExtraShipping > 0) {
      autoShippingFee = areaExtraShipping;
      notes.push(`Biaya wilayah ${areaRule?.areaName}`);
    }
  }

  if (pricingConfig.enableUnloadingFee) {
    const zoneUnload = zone?.unloadingFee || 0;
    const areaUnload =
      pricingConfig.enableAreaPricing && areaRule?.isActive ? areaRule.extraUnloadingFee : 0;
    autoUnloadingFee = zoneUnload + areaUnload;
    if (autoUnloadingFee > 0) notes.push('Termasuk biaya bongkar');
  }

  if (zone && zone.minOrder > 0 && itemsSubtotalAdjusted < zone.minOrder) {
    notes.push(`Catatan: Belum mencapai min. order zona (${zone.minOrder.toLocaleString('id-ID')})`);
  }

  return {
    autoShippingFee: Math.max(0, Math.round(autoShippingFee)),
    autoUnloadingFee: Math.max(0, Math.round(autoUnloadingFee)),
    note: notes.join(' • ') || 'Sesuai zona',
  };
}

export interface SimulatorInput {
  itemName: string;
  normalPrice: number;
  costPrice: number;
  zone: DeliveryZone | null;
  distanceKm: number;
  quantity: number;
  method: DistancePricingMethod;
  percentageValue: number;
  nominalValue: number;
  ratePerKmValue: number;
  shippingFee: number;
  unloadingFee: number;
}

export interface SimulatorOutput {
  itemName: string;
  normalPrice: number;
  unitPriceIncrease: number;
  finalUnitPrice: number;
  totalItemsNormal: number;
  totalItemsAdjusted: number;
  totalShippingAndUnloading: number;
  totalPayment: number;
  totalCost: number;
  estimatedProfit: number;
  marginPercent: number;
  isBelowCost: boolean;
}

export function simulateDistancePricing(input: SimulatorInput): SimulatorOutput {
  const qty = Math.max(1, input.quantity || 1);
  const normal = Math.max(0, input.normalPrice || 0);
  const cost = Math.max(0, input.costPrice || 0);
  const dist = Math.max(0, input.distanceKm || 0);

  let finalUnitPrice = normal;
  if (input.method === 'percentage') {
    finalUnitPrice = Math.round(normal + (normal * (input.percentageValue || 0)) / 100);
  } else if (input.method === 'nominal') {
    finalUnitPrice = Math.round(normal + (input.nominalValue || 0));
  } else if (input.method === 'per_km') {
    finalUnitPrice = Math.round(normal + dist * (input.ratePerKmValue || 0));
  } else if (input.method === 'separate_shipping') {
    finalUnitPrice = normal;
  } else if (input.method === 'combined') {
    finalUnitPrice = Math.round(
      normal + (normal * (input.percentageValue || 0)) / 100 + (input.nominalValue || 0)
    );
  } else if (input.method === 'fixed_normal') {
    finalUnitPrice = normal;
  }

  const unitPriceIncrease = finalUnitPrice - normal;
  const totalItemsNormal = normal * qty;
  const totalItemsAdjusted = finalUnitPrice * qty;
  const totalShippingAndUnloading = Math.max(0, (input.shippingFee || 0) + (input.unloadingFee || 0));
  const totalPayment = totalItemsAdjusted + totalShippingAndUnloading;
  const totalCost = cost * qty;
  const estimatedProfit = totalItemsAdjusted - totalCost; // Profit from goods (shipping passes through or separate)
  const marginPercent = totalItemsAdjusted > 0 ? (estimatedProfit / totalItemsAdjusted) * 100 : 0;

  return {
    itemName: input.itemName || 'Simulasi Barang',
    normalPrice: normal,
    unitPriceIncrease,
    finalUnitPrice,
    totalItemsNormal,
    totalItemsAdjusted,
    totalShippingAndUnloading,
    totalPayment,
    totalCost,
    estimatedProfit,
    marginPercent,
    isBelowCost: finalUnitPrice < cost,
  };
}

export interface ZoneSalesSummaryRow {
  zoneKey: string;
  zoneName: string;
  txCount: number;
  revenue: number;
  shippingTotal: number;
  unloadingTotal: number;
  priceAdjustmentTotal: number;
  costTotal: number;
  estimatedProfit: number;
  avgDistanceKm: number;
  topProductName: string;
  topProductQty: number;
  customers: string[];
}

export function aggregateZoneSalesReport(transactions: Transaction[]): {
  zones: ZoneSalesSummaryRow[];
  totalShipping: number;
  totalUnloading: number;
  totalAdjustment: number;
  overallAvgDistanceKm: number;
} {
  const map: Record<
    string,
    {
      zoneKey: string;
      zoneName: string;
      txCount: number;
      revenue: number;
      shippingTotal: number;
      unloadingTotal: number;
      priceAdjustmentTotal: number;
      costTotal: number;
      distanceSum: number;
      distanceCount: number;
      productCounts: Record<string, { name: string; qty: number }>;
      customers: Set<string>;
    }
  > = {};

  let totalShipping = 0;
  let totalUnloading = 0;
  let totalAdjustment = 0;
  let globalDistSum = 0;
  let globalDistCount = 0;

  for (const tx of transactions) {
    const zName = tx.deliveryZoneName || (tx.isDelivered ? 'Pengiriman Tanpa Zona' : 'Ambil di Toko');
    const zKey = tx.deliveryZoneId || zName;

    if (!map[zKey]) {
      map[zKey] = {
        zoneKey: zKey,
        zoneName: zName,
        txCount: 0,
        revenue: 0,
        shippingTotal: 0,
        unloadingTotal: 0,
        priceAdjustmentTotal: 0,
        costTotal: 0,
        distanceSum: 0,
        distanceCount: 0,
        productCounts: {},
        customers: new Set(),
      };
    }

    const row = map[zKey];
    row.txCount += 1;
    row.revenue += tx.totalRevenue;
    const ship = tx.shippingFee || 0;
    const unload = tx.unloadingFee || 0;
    const adj =
      tx.priceAdjustmentTotal !== undefined
        ? tx.priceAdjustmentTotal
        : tx.items.reduce((s, it) => s + (it.priceAdjustment || 0) * it.quantity, 0);

    row.shippingTotal += ship;
    row.unloadingTotal += unload;
    row.priceAdjustmentTotal += adj;
    row.costTotal += tx.totalCost;
    row.customers.add(tx.customerName);

    totalShipping += ship;
    totalUnloading += unload;
    totalAdjustment += adj;

    if (typeof tx.deliveryDistanceKm === 'number' && tx.deliveryDistanceKm >= 0) {
      row.distanceSum += tx.deliveryDistanceKm;
      row.distanceCount += 1;
      globalDistSum += tx.deliveryDistanceKm;
      globalDistCount += 1;
    }

    for (const item of tx.items) {
      if (item.materialId === 'PAYMENT_CREDIT') continue;
      if (!row.productCounts[item.name]) {
        row.productCounts[item.name] = { name: item.name, qty: 0 };
      }
      row.productCounts[item.name].qty += item.quantity;
    }
  }

  const zones: ZoneSalesSummaryRow[] = Object.values(map)
    .map((r) => {
      const sortedProds = Object.values(r.productCounts).sort((a, b) => b.qty - a.qty);
      const top = sortedProds[0];
      return {
        zoneKey: r.zoneKey,
        zoneName: r.zoneName,
        txCount: r.txCount,
        revenue: r.revenue,
        shippingTotal: r.shippingTotal,
        unloadingTotal: r.unloadingTotal,
        priceAdjustmentTotal: r.priceAdjustmentTotal,
        costTotal: r.costTotal,
        estimatedProfit: r.revenue - r.costTotal,
        avgDistanceKm: r.distanceCount > 0 ? Number((r.distanceSum / r.distanceCount).toFixed(1)) : 0,
        topProductName: top ? top.name : '-',
        topProductQty: top ? top.qty : 0,
        customers: Array.from(r.customers),
      };
    })
    .sort((a, b) => b.revenue - a.revenue);

  return {
    zones,
    totalShipping,
    totalUnloading,
    totalAdjustment,
    overallAvgDistanceKm: globalDistCount > 0 ? Number((globalDistSum / globalDistCount).toFixed(1)) : 0,
  };
}
