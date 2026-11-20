import React, { useState, useMemo, useDeferredValue, useRef, useEffect } from 'react';
import { 
  Search, ShoppingCart, UserPlus, Trash2, Tag, Truck, Check, 
  AlertCircle, Plus, Minus, UserCheck, PackageCheck, Boxes, Layers, ChevronDown, ArrowDown,
  MapPin, Navigation, ShieldAlert, Lock, RotateCcw
} from 'lucide-react';
import {
  Material, Customer, CartItem, PaymentMethod, Transaction, Deposit, ItemCategory,
  DeliveryZone, AreaPricingRule, DistancePricingConfig, UserAccount, CustomerLocation,
  Quotation, StoreConfig, SavedFleetVehicle
} from '../types';
import {
  INITIAL_CATEGORIES, INITIAL_DELIVERY_ZONES, INITIAL_AREA_RULES,
  INITIAL_DISTANCE_PRICING_CONFIG, INITIAL_USERS
} from '../data/initialData';
import { toRupiah } from './ReceiptModal';
import { getCategoryBadgeStyle } from './CategoryModal';
import {
  findZoneByDistance,
  findAreaRule,
  resolveItemDistancePrice,
  calculateOrderDeliveryFees
} from '../utils/pricingEngine';
import {
  loadSavedVehicles,
  getDefaultVehicle,
  upsertSavedVehicle
} from '../utils/fleetStorage';

interface CashierViewProps {
  materials: Material[];
  setMaterials: React.Dispatch<React.SetStateAction<Material[]>>;
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  transactions: Transaction[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  onCheckoutSuccess: (tx: Transaction) => void;
  setDeposits: React.Dispatch<React.SetStateAction<Deposit[]>>;
  deposits?: Deposit[];
  categories?: ItemCategory[];
  zones?: DeliveryZone[];
  areaRules?: AreaPricingRule[];
  pricingConfig?: DistancePricingConfig;
  currentUser?: UserAccount;
  users?: UserAccount[];
  prefillQuotation?: Quotation | null;
  onClearPrefillQuotation?: () => void;
  config?: StoreConfig;
  onSaveVehicles?: (vehicles: SavedFleetVehicle[]) => void;
}

export default function CashierView({
  materials,
  setMaterials,
  customers,
  setCustomers,
  transactions,
  setTransactions,
  onCheckoutSuccess,
  setDeposits,
  deposits = [],
  categories = INITIAL_CATEGORIES,
  zones = INITIAL_DELIVERY_ZONES,
  areaRules = INITIAL_AREA_RULES,
  pricingConfig = INITIAL_DISTANCE_PRICING_CONFIG,
  currentUser = INITIAL_USERS[0],
  users = INITIAL_USERS,
  prefillQuotation = null,
  onClearPrefillQuotation,
  config,
  onSaveVehicles
}: CashierViewProps) {
  // POS States
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearch = useDeferredValue(searchQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [amountPaid, setAmountPaid] = useState<string>('');
  const cartSectionRef = useRef<HTMLDivElement>(null);
  
  // Delivery & Distance Pricing States
  const [isDelivered, setIsDelivered] = useState(false);
  const [selectedLocationId, setSelectedLocationId] = useState<string>('');
  const [deliveryArea, setDeliveryArea] = useState<string>('');
  const [deliveryAddressText, setDeliveryAddressText] = useState<string>('');
  const [distanceKmInput, setDistanceKmInput] = useState<string>('0');
  const [manualZoneId, setManualZoneId] = useState<string>(''); // '' = otomatis dari jarak
  const [manualShippingOverride, setManualShippingOverride] = useState<string>(''); // '' = otomatis
  const [manualUnloadingOverride, setManualUnloadingOverride] = useState<string>(''); // '' = otomatis
  const [extraDeliveryFeeInput, setExtraDeliveryFeeInput] = useState<string>('0');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [driverName, setDriverName] = useState('');
  const [txNotes, setTxNotes] = useState('');
  const [isDeposited, setIsDeposited] = useState(false);

  // Quick Add Delivery Location for Selected Customer
  const [isAddingLocation, setIsAddingLocation] = useState(false);
  const [newLocLabel, setNewLocLabel] = useState('Proyek Baru');
  const [newLocAddress, setNewLocAddress] = useState('');
  const [newLocArea, setNewLocArea] = useState('');
  const [newLocDistanceKm, setNewLocDistanceKm] = useState('5');
  const [newLocNotes, setNewLocNotes] = useState('');
  const [newLocCoords, setNewLocCoords] = useState('');

  // Quick Customer Registration States
  const [isAddingCustomer, setIsAddingCustomer] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustAddress, setNewCustAddress] = useState('');

  // Owner PIN Authorization Modal for Below-Margin Override / Out-of-Zone Negotiation
  const [isOwnerPinModalOpen, setIsOwnerPinModalOpen] = useState(false);
  const [ownerPinInput, setOwnerPinInput] = useState('');
  const [ownerPinError, setOwnerPinError] = useState(false);
  const [ownerAuthorizedBy, setOwnerAuthorizedBy] = useState<string | null>(null);
  const savedVehicles = useMemo(() => loadSavedVehicles(config), [config]);

  // Auto-fill default saved truck plate & driver whenever delivery is enabled and fields are empty
  useEffect(() => {
    if (isDelivered && !vehicleNumber.trim()) {
      const def = getDefaultVehicle(savedVehicles);
      if (def) {
        setVehicleNumber(def.vehicleNumber);
        if (!driverName.trim()) setDriverName(def.driverName);
      }
    }
  }, [isDelivered, savedVehicles]);

  const selectedCustomer = useMemo(
    () => customers.find(c => c.id === selectedCustomerId) || null,
    [customers, selectedCustomerId]
  );

  const selectedLocation: CustomerLocation | null = useMemo(() => {
    if (!selectedCustomer || !selectedLocationId) return null;
    return selectedCustomer.locations?.find(l => l.id === selectedLocationId) || null;
  }, [selectedCustomer, selectedLocationId]);

  const numericDistanceKm = Math.max(0, parseFloat(distanceKmInput) || 0);

  const zoneResolution = useMemo(() => {
    if (manualZoneId) {
      const manualZ = zones.find(z => z.id === manualZoneId) || null;
      return {
        zone: manualZ,
        isOutOfZone: manualZ ? Boolean(manualZ.isNegotiation) : numericDistanceKm > 0
      };
    }
    return findZoneByDistance(numericDistanceKm, zones);
  }, [manualZoneId, numericDistanceKm, zones]);

  const activeZone = zoneResolution.zone;
  const isOutOfZone = isDelivered && zoneResolution.isOutOfZone;

  const activeAreaRule = useMemo(
    () => findAreaRule(deliveryArea, areaRules),
    [deliveryArea, areaRules]
  );

  // Auto-select first saved location when changing customer
  useEffect(() => {
    if (!selectedCustomer) {
      setSelectedLocationId('');
      setDeliveryArea('');
      setDeliveryAddressText('');
      return;
    }
    const firstLoc = selectedCustomer.locations?.[0];
    if (firstLoc) {
      setSelectedLocationId(firstLoc.id);
      setDeliveryArea(firstLoc.area || '');
      setDeliveryAddressText(firstLoc.address || selectedCustomer.address);
      setDistanceKmInput(String(firstLoc.distanceKm || 0));
      setManualZoneId(firstLoc.zoneId || '');
      if (firstLoc.distanceKm > 0) {
        setIsDelivered(true);
      }
    } else {
      setSelectedLocationId('');
      setDeliveryAddressText(selectedCustomer.address || '');
    }
  }, [selectedCustomerId]);

  // Reserved stock from active Beli Titip deposits (physically still in store, not yet picked up)
  const reservedDepositByMaterial = useMemo(() => {
    const map: Record<string, number> = {};
    deposits.forEach((dep) => {
      if (dep.status !== 'Aktif') return;
      dep.items.forEach((di) => {
        const rem = Math.max(0, di.totalQty - di.withdrawnQty);
        if (rem > 0) {
          const mat = materials.find((m) => m.id === di.materialId);
          const conv =
            di.conversionFactor ||
            mat?.conversions?.find((c) => c.unitName === di.unit)?.conversionFactor ||
            1;
          map[di.materialId] = (map[di.materialId] || 0) + rem * conv;
        }
      });
    });
    return map;
  }, [deposits, materials]);

  const getAvailableFreeStock = (mat: Material) => {
    const reserved = reservedDepositByMaterial[mat.id] || 0;
    return Math.max(0, mat.stock - reserved);
  };

  // Load prefilled quotation into POS cart & delivery panel when triggered from Penawaran Client
  useEffect(() => {
    if (!prefillQuotation) return;
    if (prefillQuotation.customerId) {
      setSelectedCustomerId(prefillQuotation.customerId);
    }
    setSelectedLocationId(prefillQuotation.deliveryLocationId || '');
    setDeliveryArea(prefillQuotation.deliveryArea || '');
    setDeliveryAddressText(prefillQuotation.customerAddress || '');
    setDistanceKmInput(String(prefillQuotation.deliveryDistanceKm ?? 0));
    setManualZoneId(prefillQuotation.deliveryZoneId || '');
    setIsDelivered(Boolean(prefillQuotation.isDelivered));
    if (prefillQuotation.shippingFee > 0) setManualShippingOverride(String(prefillQuotation.shippingFee));
    if (prefillQuotation.unloadingFee > 0) setManualUnloadingOverride(String(prefillQuotation.unloadingFee));
    setTxNotes(prefillQuotation.notes || `Dari Penawaran ${prefillQuotation.quotationNumber}`);

    const loadedCart: CartItem[] = [];
    prefillQuotation.items.forEach((qi) => {
      const mat = materials.find((m) => m.id === qi.materialId);
      if (!mat) return;
      loadedCart.push({
        id: `${mat.id}_${qi.unit}`,
        material: mat,
        quantity: qi.quantity,
        selectedUnit: qi.unit,
        conversionFactor: qi.conversionFactor || 1,
        unitPrice: qi.normalPrice,
        customPrice: qi.sellingPrice !== qi.normalPrice ? qi.sellingPrice : undefined,
        discount: qi.discount || 0,
      });
    });
    if (loadedCart.length > 0) {
      setCart(loadedCart);
    }
    onClearPrefillQuotation?.();
  }, [prefillQuotation]);

  // Filtered materials using deferred search for 60fps mobile responsiveness
  const filteredMaterials = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return materials.filter(item => {
      const matchesSearch = !q || item.name.toLowerCase().includes(q) || 
                            item.code.toLowerCase().includes(q);
      const matchesCategory = selectedCategory === 'Semua' || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [materials, deferredSearch, selectedCategory]);

  // Cart actions with Multi-Satuan / Jenis Quantiti
  const addToCart = (material: Material, unitName?: string, conversionFactor?: number, customUnitPrice?: number) => {
    const selectedUnit = unitName || material.unit;
    const factor = conversionFactor !== undefined ? conversionFactor : 1;
    const cartItemId = `${material.id}_${selectedUnit}`;

    let unitPrice = customUnitPrice;
    if (unitPrice === undefined) {
      if (factor === 1) {
        unitPrice = material.sellingPrice;
      } else {
        const conv = material.conversions?.find(c => c.unitName === selectedUnit);
        unitPrice = conv?.sellingPrice || (material.sellingPrice * factor);
      }
    }

    // Check available free stock (physical warehouse stock minus Beli Titip still stored in warehouse)
    const freeStock = getAvailableFreeStock(material);
    const reservedTitip = reservedDepositByMaterial[material.id] || 0;
    const currentBaseInCart = cart
      .filter(item => item.material.id === material.id)
      .reduce((sum, item) => sum + (item.quantity * (item.conversionFactor || 1)), 0);

    const neededBase = factor;
    if (currentBaseInCart + neededBase > freeStock) {
      alert(
        `Stok bebas tidak mencukupi!\nStok fisik di gudang: ${material.stock} ${material.unit}` +
        (reservedTitip > 0 ? ` (Titipan belum diambil: ${reservedTitip} ${material.unit}, bebas jual: ${freeStock} ${material.unit})` : '') +
        `.\nSudah di keranjang: ${currentBaseInCart} ${material.unit}.\nPenambahan 1 ${selectedUnit} membutuhkan ${factor} ${material.unit}.`
      );
      return;
    }

    setCart(prev => {
      const existing = prev.find(item => item.id === cartItemId);
      if (existing) {
        return prev.map(item => 
          item.id === cartItemId 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      } else {
        return [...prev, {
          id: cartItemId,
          material,
          quantity: 1,
          selectedUnit,
          conversionFactor: factor,
          unitPrice,
          discount: 0
        }];
      }
    });
  };

  const updateQuantity = (id: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(id);
      return;
    }
    const targetItem = cart.find(i => i.id === id);
    if (!targetItem) return;

    const factor = targetItem.conversionFactor || 1;
    const otherBaseQty = cart
      .filter(i => i.material.id === targetItem.material.id && i.id !== id)
      .reduce((sum, i) => sum + (i.quantity * (i.conversionFactor || 1)), 0);

    const freeStock = getAvailableFreeStock(targetItem.material);
    const neededTotalBase = otherBaseQty + (qty * factor);
    if (neededTotalBase > freeStock) {
      alert(`Stok bebas tidak mencukupi!\nTersedia bebas: ${freeStock} ${targetItem.material.unit} (Fisik: ${targetItem.material.stock} ${targetItem.material.unit}).\nJumlah ${qty} ${targetItem.selectedUnit || targetItem.material.unit} membutuhkan ${qty * factor} ${targetItem.material.unit}.`);
      return;
    }

    setCart(prev => prev.map(item => 
      item.id === id ? { ...item, quantity: qty } : item
    ));
  };

  const updateItemUnit = (cartItemId: string, newUnitName: string, newFactor: number) => {
    const item = cart.find(i => i.id === cartItemId);
    if (!item) return;

    let newUnitPrice = item.material.sellingPrice * newFactor;
    if (newFactor !== 1) {
      const conv = item.material.conversions?.find(c => c.unitName === newUnitName);
      if (conv?.sellingPrice) newUnitPrice = conv.sellingPrice;
    }

    // Check stock
    const otherBaseQty = cart
      .filter(i => i.material.id === item.material.id && i.id !== cartItemId)
      .reduce((sum, i) => sum + (i.quantity * (i.conversionFactor || 1)), 0);

    const freeStock = getAvailableFreeStock(item.material);
    const neededTotalBase = otherBaseQty + (item.quantity * newFactor);
    if (neededTotalBase > freeStock) {
      alert(`Stok bebas tidak cukup untuk beralih ke satuan ${newUnitName}!\nMembutuhkan ${item.quantity * newFactor} ${item.material.unit}, sedangkan sisa bebas hanya ${Math.max(0, freeStock - otherBaseQty)} ${item.material.unit}.`);
      return;
    }

    const newCartId = `${item.material.id}_${newUnitName}`;
    setCart(prev => prev.map(ci => {
      if (ci.id !== cartItemId) return ci;
      return {
        ...ci,
        id: newCartId,
        selectedUnit: newUnitName,
        conversionFactor: newFactor,
        unitPrice: newUnitPrice,
        customPrice: undefined
      };
    }));
  };

  const updateCustomPrice = (id: string, price: number) => {
    setCart(prev => prev.map(item => 
      item.id === id ? { ...item, customPrice: price } : item
    ));
  };

  const updateDiscount = (id: string, discountVal: number) => {
    setCart(prev => prev.map(item => 
      item.id === id ? { ...item, discount: Math.max(0, discountVal) } : item
    ));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const clearCart = () => {
    setCart([]);
    setSelectedCustomerId('');
    setSelectedLocationId('');
    setDeliveryArea('');
    setDeliveryAddressText('');
    setDistanceKmInput('0');
    setManualZoneId('');
    setManualShippingOverride('');
    setManualUnloadingOverride('');
    setExtraDeliveryFeeInput('0');
    setPaymentMethod('Cash');
    setAmountPaid('');
    setIsDelivered(false);
    setVehicleNumber('');
    setDriverName('');
    setTxNotes('');
    setIsDeposited(false);
    setOwnerAuthorizedBy(null);
  };

  // Live Item Pricing Breakdowns for every item in cart
  const cartBreakdowns = useMemo(() => {
    return cart.map((item) => {
      const factor = item.conversionFactor || 1;
      const resolved = resolveItemDistancePrice({
        material: item.material,
        selectedUnit: item.selectedUnit || item.material.unit,
        conversionFactor: factor,
        baseUnitNormalPriceOverride: item.unitPrice,
        quantity: item.quantity,
        discount: item.discount,
        manualPrice: item.customPrice,
        customer: selectedCustomer,
        location: selectedLocation,
        distanceKm: numericDistanceKm,
        zone: activeZone,
        areaRule: activeAreaRule,
        pricingConfig,
        isDelivered,
      });
      return { item, resolved };
    });
  }, [cart, selectedCustomer, selectedLocation, numericDistanceKm, activeZone, activeAreaRule, pricingConfig, isDelivered]);

  // Cart & Delivery Calculations (No double-counting shipping!)
  const totals = useMemo(() => {
    let subtotalNormal = 0;
    let subtotalAdjusted = 0;
    let totalDiscount = 0;
    let totalCost = 0;
    let hasBelowCost = false;
    let hasBelowMinMargin = false;

    const itemResults = cartBreakdowns.map(b => b.resolved);

    cartBreakdowns.forEach(({ item, resolved }) => {
      subtotalNormal += resolved.lineSubtotalNormal;
      subtotalAdjusted += resolved.lineSubtotalAdjusted;
      totalDiscount += item.discount;
      totalCost += resolved.unitCost * item.quantity;
      if (resolved.isBelowCost) hasBelowCost = true;
      if (resolved.isBelowMinMargin) hasBelowMinMargin = true;
    });

    const priceAdjustmentTotal = subtotalAdjusted - subtotalNormal;

    const autoFees = calculateOrderDeliveryFees({
      isDelivered,
      distanceKm: numericDistanceKm,
      zone: activeZone,
      areaRule: activeAreaRule,
      pricingConfig,
      itemResults,
      itemsSubtotalAdjusted: subtotalAdjusted,
    });

    const shippingFee = isDelivered
      ? manualShippingOverride !== ''
        ? Math.max(0, parseFloat(manualShippingOverride) || 0)
        : autoFees.autoShippingFee
      : 0;

    const unloadingFee = isDelivered
      ? manualUnloadingOverride !== ''
        ? Math.max(0, parseFloat(manualUnloadingOverride) || 0)
        : autoFees.autoUnloadingFee
      : 0;

    const extraDeliveryFee = isDelivered
      ? Math.max(0, parseFloat(extraDeliveryFeeInput) || 0)
      : 0;

    const goodsNetTotal = Math.max(0, subtotalAdjusted - totalDiscount);
    const totalRevenue = goodsNetTotal + shippingFee + unloadingFee + extraDeliveryFee;
    const estimatedGoodsProfit = goodsNetTotal - totalCost;
    const marginPercent = goodsNetTotal > 0 ? (estimatedGoodsProfit / goodsNetTotal) * 100 : 0;

    return {
      subtotal: subtotalAdjusted,
      subtotalNormal,
      subtotalAdjusted,
      priceAdjustmentTotal,
      totalDiscount,
      shippingFee,
      unloadingFee,
      extraDeliveryFee,
      autoShippingFee: autoFees.autoShippingFee,
      autoUnloadingFee: autoFees.autoUnloadingFee,
      deliveryFeeNote: autoFees.note,
      totalRevenue,
      totalCost,
      estimatedGoodsProfit,
      marginPercent,
      hasBelowCost,
      hasBelowMinMargin,
    };
  }, [
    cartBreakdowns,
    isDelivered,
    numericDistanceKm,
    activeZone,
    activeAreaRule,
    pricingConfig,
    manualShippingOverride,
    manualUnloadingOverride,
    extraDeliveryFeeInput,
  ]);

  const changeDue = useMemo(() => {
    const paid = parseFloat(amountPaid) || 0;
    return Math.max(0, paid - totals.totalRevenue);
  }, [amountPaid, totals.totalRevenue]);

  const unpaidBalance = useMemo(() => {
    const paid = parseFloat(amountPaid) || 0;
    return Math.max(0, totals.totalRevenue - paid);
  }, [amountPaid, totals.totalRevenue]);

  // Register quick Customer
  const handleRegisterCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName.trim()) return;

    const newCust: Customer = {
      id: `cust_${Date.now()}`,
      name: newCustName,
      phone: newCustPhone || '',
      address: newCustAddress || '',
      debt: 0
    };

    setCustomers(prev => [...prev, newCust]);
    setSelectedCustomerId(newCust.id);
    setIsAddingCustomer(false);
    setNewCustName('');
    setNewCustPhone('');
    setNewCustAddress('');
  };

  // Quick save new delivery location for currently selected customer
  const handleSaveNewLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer || !newLocLabel.trim() || !newLocAddress.trim()) return;

    const dist = Math.max(0, parseFloat(newLocDistanceKm) || 0);
    const matchedZone = findZoneByDistance(dist, zones).zone;
    const newLoc: CustomerLocation = {
      id: `loc_${Date.now()}`,
      label: newLocLabel.trim(),
      address: newLocAddress.trim(),
      area: newLocArea.trim(),
      distanceKm: dist,
      zoneId: matchedZone?.id,
      deliveryNotes: newLocNotes.trim() || undefined,
      coordinates: newLocCoords.trim() || undefined,
    };

    setCustomers(prev => prev.map(c =>
      c.id === selectedCustomer.id
        ? { ...c, locations: [...(c.locations || []), newLoc] }
        : c
    ));

    setSelectedLocationId(newLoc.id);
    setDeliveryAddressText(newLoc.address);
    setDeliveryArea(newLoc.area);
    setDistanceKmInput(String(newLoc.distanceKm));
    setManualZoneId(newLoc.zoneId || '');
    if (dist > 0) setIsDelivered(true);

    setIsAddingLocation(false);
    setNewLocLabel('Proyek Baru');
    setNewLocAddress('');
    setNewLocArea('');
    setNewLocDistanceKm('5');
    setNewLocNotes('');
    setNewLocCoords('');
  };

  // Final Checkout
  const handleCheckout = () => {
    if (cart.length === 0) {
      alert('Keranjang belanja kosong!');
      return;
    }

    // Margin Safety Guard: require Owner PIN if any item is below HPP or minMarginPercent
    if (
      pricingConfig.requireOwnerPinBelowMinMargin &&
      totals.hasBelowMinMargin &&
      currentUser.role !== 'owner' &&
      !ownerAuthorizedBy
    ) {
      setOwnerPinInput('');
      setOwnerPinError(false);
      setIsOwnerPinModalOpen(true);
      return;
    }

    const paidVal = parseFloat(amountPaid) || 0;

    // Validation for unpaid balances
    if (paymentMethod === 'Piutang' && !selectedCustomerId) {
      alert('Metode Piutang membutuhkan pemilihan Konsumen! Daftarkan atau pilih konsumen terlebih dahulu.');
      return;
    }

    if (paymentMethod === 'Cash' && paidVal < totals.totalRevenue) {
      const confirmCredit = window.confirm(
        `Pembayaran tunai kurang ${toRupiah(totals.totalRevenue - paidVal)}.\nApakah sisa tagihan ingin dimasukkan ke Piutang Konsumen?`
      );
      if (confirmCredit) {
        if (!selectedCustomerId) {
          alert('Sisa tagihan tidak bisa masuk Piutang tanpa memilih Konsumen.');
          return;
        }
        setPaymentMethod('Piutang');
      } else {
        return;
      }
    }

    const customer = customers.find(c => c.id === selectedCustomerId);
    const dateStr = new Date().toISOString();
    
    // Generate simple invoice number: INV-YYYYMMDD-Random
    const todayStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomSuffix = Math.floor(100 + Math.random() * 900);
    const invoiceNumber = `INV-${todayStr}-${randomSuffix}`;

    const newTx: Transaction = {
      id: `tx_${Date.now()}`,
      invoiceNumber,
      date: dateStr,
      customerId: selectedCustomerId || null,
      customerName: customer ? customer.name : 'Konsumen Umum (Tunai)',
      customerPhone: customer?.phone,
      customerAddress: deliveryAddressText || selectedLocation?.address || customer?.address,
      items: cartBreakdowns.map(({ item, resolved }) => {
        const factor = item.conversionFactor || 1;
        return {
          materialId: item.material.id,
          name: item.material.name,
          unit: item.selectedUnit || item.material.unit,
          baseUnit: item.material.unit,
          conversionFactor: factor,
          baseQuantity: item.quantity * factor,
          quantity: item.quantity,
          purchasePrice: resolved.unitCost,
          normalPrice: resolved.normalPrice,
          sellingPrice: resolved.finalUnitPrice,
          priceAdjustment: resolved.priceAdjustment,
          adjustmentMethod: resolved.method,
          adjustmentValueLabel: resolved.adjustmentValueLabel,
          priceSource: resolved.priceSource,
          priceSourceLabel: resolved.priceSourceLabel,
          discount: item.discount,
          total: resolved.lineTotalAfterDiscount
        };
      }),
      totalRevenue: totals.totalRevenue,
      totalCost: totals.totalCost,
      paymentMethod,
      amountPaid: paidVal,
      change: changeDue,
      isDelivered,
      vehicleNumber: isDelivered ? vehicleNumber : undefined,
      driverName: isDelivered ? driverName : undefined,
      notes: txNotes || selectedLocation?.deliveryNotes || undefined,
      // Snapshot Lokasi, Jarak, Zona, & Biaya Pengiriman (Immutable!)
      deliveryLocationId: selectedLocation?.id,
      deliveryLocationName: selectedLocation?.label || (isDelivered ? 'Alamat Manual' : 'Ambil di Toko'),
      deliveryArea: deliveryArea || selectedLocation?.area || undefined,
      deliveryDistanceKm: isDelivered || numericDistanceKm > 0 ? numericDistanceKm : 0,
      deliveryZoneId: activeZone?.id,
      deliveryZoneName: isDelivered ? (activeZone?.name || 'Di Luar Zona Standar') : 'Ambil di Toko',
      isOutOfZone: isOutOfZone,
      shippingFee: totals.shippingFee,
      unloadingFee: totals.unloadingFee,
      extraDeliveryFee: totals.extraDeliveryFee,
      itemsSubtotalNormal: totals.subtotalNormal,
      itemsSubtotalAdjusted: totals.subtotalAdjusted,
      priceAdjustmentTotal: totals.priceAdjustmentTotal,
      ownerOverrideApproved: Boolean(ownerAuthorizedBy || currentUser.role === 'owner')
    };

    // 1. Subtract Inventory Stock ONLY if NOT Beli Titip (barang belum diambil/diantar -> stok tetap tersimpan di toko!)
    if (!isDeposited) {
      setMaterials(prev => prev.map(m => {
        const cartItemsForMaterial = cart.filter(ci => ci.material.id === m.id);
        if (cartItemsForMaterial.length > 0) {
          const totalDeductedBase = cartItemsForMaterial.reduce(
            (sum, ci) => sum + (ci.quantity * (ci.conversionFactor || 1)), 0
          );
          return {
            ...m,
            stock: Math.max(0, m.stock - totalDeductedBase)
          };
        }
        return m;
      }));
    }

    // 2. Update Customer Debt if any
    if (selectedCustomerId && (paymentMethod === 'Piutang' || paidVal < totals.totalRevenue)) {
      const debtAmount = totals.totalRevenue - paidVal;
      if (debtAmount > 0) {
        setCustomers(prev => prev.map(c => 
          c.id === selectedCustomerId 
            ? { ...c, debt: c.debt + debtAmount } 
            : c
        ));
      }
    }

    // 3. Save Transaction
    setTransactions(prev => [newTx, ...prev]);

    // 3.5 Create Deposit record if isDeposited is checked (stock deducts incrementally upon pickup/delivery)
    if (isDeposited) {
      const newDeposit: Deposit = {
        id: `dep_${Date.now()}`,
        customerId: selectedCustomerId || null,
        customerName: customer ? customer.name : 'Konsumen Umum (Tunai)',
        customerPhone: customer?.phone,
        invoiceNumber,
        date: dateStr,
        items: cart.map(item => ({
          materialId: item.material.id,
          name: item.material.name,
          unit: item.selectedUnit || item.material.unit,
          baseUnit: item.material.unit,
          conversionFactor: item.conversionFactor || 1,
          totalQty: item.quantity,
          withdrawnQty: 0
        })),
        withdrawals: [],
        status: 'Aktif',
        notes: txNotes || 'Dititipkan di toko pada saat checkout (stok tetap tersimpan hingga diambil).'
      };
      setDeposits(prev => [newDeposit, ...prev]);
    }

    // Auto-save new vehicle plate & driver if delivery was used so cashier doesn't retype next time
    if (isDelivered && vehicleNumber.trim()) {
      const nextVehicles = upsertSavedVehicle(savedVehicles, {
        vehicleNumber: vehicleNumber.trim().toUpperCase(),
        driverName: driverName.trim(),
      });
      onSaveVehicles?.(nextVehicles);
    }

    // 4. Trigger Modal Success
    onCheckoutSuccess(newTx);

    // 5. Clear POS
    clearCart();
  };

  // Quick helper to fill exact payment amount
  const handleQuickPay = (amount: number) => {
    setAmountPaid(amount.toString());
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 min-h-[calc(100vh-5rem)]">
      {/* LEFT COLUMN: MATERIAL BROWSER (7 cols) */}
      <div className="xl:col-span-7 flex flex-col gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-xs border border-gray-100 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-sans font-bold text-lg text-gray-900 flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-amber-500" /> Pilih Material Bangunan
            </h2>
            <span className="text-xs text-slate-500 font-medium hidden sm:inline-block">
              {filteredMaterials.length} material ditemukan
            </span>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              id="pos-search-material"
              type="text"
              placeholder="Cari nama material, kode barang, atau deskripsi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
            />
          </div>

          {/* Category Filter Pills (Pengelompokkan Jenis Barang) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
            <button
              type="button"
              onClick={() => setSelectedCategory('Semua')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 border
                ${selectedCategory === 'Semua' 
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs' 
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                }
              `}
            >
              <span>Semua Jenis</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${selectedCategory === 'Semua' ? 'bg-slate-700 text-white' : 'bg-slate-200 text-slate-700'}`}>
                {materials.length}
              </span>
            </button>

            {categories.map((cat) => {
              const count = materials.filter(m => m.category === cat.name).length;
              const isSelected = selectedCategory === cat.name;

              return (
                <button
                  key={cat.id || cat.name}
                  type="button"
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 border
                    ${isSelected 
                      ? 'bg-orange-500 text-white border-orange-600 shadow-xs' 
                      : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                    }
                  `}
                >
                  <span>{cat.name}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${isSelected ? 'bg-orange-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Materials List Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 overflow-y-auto max-h-[580px] pr-1">
          {filteredMaterials.map((item) => {
            const isLow = item.stock <= item.minStock;
            const isOut = item.stock <= 0;
            const catObj = categories.find(c => c.name === item.category);

            return (
              <div
                key={item.id}
                onClick={() => !isOut && addToCart(item)}
                className={`p-4 rounded-2xl border transition-all duration-200 flex flex-col justify-between cursor-pointer group
                  ${isOut 
                    ? 'bg-gray-50 border-gray-200 opacity-60 pointer-events-none' 
                    : isLow
                      ? 'bg-red-50/30 border-red-200 hover:border-red-400 hover:bg-red-50/50 hover:shadow-md'
                      : 'bg-white border-slate-200 hover:border-amber-500 hover:shadow-md hover:shadow-amber-500/5'
                  }
                `}
              >
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-mono text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-bold">
                      {item.code}
                    </span>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider border ${
                      isOut 
                        ? 'bg-gray-200 text-gray-500 border-gray-300' 
                        : isLow 
                          ? 'bg-red-100 text-red-800 border-red-200' 
                          : getCategoryBadgeStyle(catObj?.color)
                    }`}>
                      {isOut ? 'Habis' : isLow ? 'Stok Rendah' : item.category}
                    </span>
                  </div>

                  <h3 className="font-sans font-bold text-slate-900 group-hover:text-amber-600 transition-colors text-sm line-clamp-2">
                    {item.name}
                  </h3>
                  
                  {item.description && (
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">{item.description}</p>
                  )}
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-100">
                  <div className="flex items-end justify-between">
                    <div>
                      {(() => {
                        const preview = resolveItemDistancePrice({
                          material: item,
                          customer: selectedCustomer,
                          location: selectedLocation,
                          distanceKm: numericDistanceKm,
                          zone: activeZone,
                          areaRule: activeAreaRule,
                          pricingConfig,
                          isDelivered
                        });
                        const changed = preview.finalUnitPrice !== preview.normalPrice;
                        return (
                          <>
                            <span className="text-[9px] text-slate-400 block font-bold uppercase">
                              {changed ? preview.priceSourceLabel : 'Harga Jual Dasar'}
                            </span>
                            {changed && (
                              <span className="text-[10px] font-mono text-slate-400 line-through mr-1.5">
                                {toRupiah(preview.normalPrice)}
                              </span>
                            )}
                            <span className={`font-mono font-black text-sm ${changed ? 'text-orange-600' : 'text-slate-900'}`}>
                              {toRupiah(preview.finalUnitPrice)}
                              <span className="text-[10px] font-normal text-slate-500"> / {item.unit}</span>
                            </span>
                          </>
                        );
                      })()}
                    </div>
                    
                    <div className="text-right">
                      {(() => {
                        const reservedTitip = reservedDepositByMaterial[item.id] || 0;
                        const freeStock = getAvailableFreeStock(item);
                        return (
                          <>
                            <span className="text-[9px] text-slate-400 block font-bold uppercase">
                              {reservedTitip > 0 ? 'Stok Bebas / Fisik' : 'Sisa Stok Fisik'}
                            </span>
                            <span className={`font-mono font-bold text-xs ${isOut ? 'text-red-600' : isLow ? 'text-orange-600 font-bold' : 'text-slate-700'}`}>
                              {reservedTitip > 0 ? `${freeStock} / ${item.stock} ${item.unit}` : `${item.stock} ${item.unit}`}
                            </span>
                            {reservedTitip > 0 && (
                              <span className="block text-[9px] font-bold text-amber-700">
                                Titipan: {reservedTitip} {item.unit}
                              </span>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  </div>

                  {/* Multi-Satuan (Jenis Quantiti) Action Chips */}
                  {item.conversions && item.conversions.length > 0 && !isOut && (
                    <div className="mt-2.5 pt-2 border-t border-slate-100 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-bold text-amber-950 flex items-center gap-1">
                          <Boxes className="w-2.5 h-2.5 text-amber-600" /> Pilihan Jenis Satuan:
                        </span>
                        <span className="text-[9px] text-slate-400">Klik untuk langsung pilih</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {item.conversions.map((conv) => {
                          const convPrice = conv.sellingPrice || (item.sellingPrice * conv.conversionFactor);
                          return (
                            <button
                              key={conv.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                addToCart(item, conv.unitName, conv.conversionFactor, conv.sellingPrice);
                              }}
                              className="px-2 py-0.5 bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300/80 rounded-lg text-[9.5px] font-bold flex items-center gap-1 active:scale-95 transition-all shadow-2xs"
                              title={`Jual 1 ${conv.unitName} (Isi ${conv.conversionFactor} ${item.unit})`}
                            >
                              <Plus className="w-2.5 h-2.5 text-amber-600" />
                              <span>{conv.unitName}</span>
                              <span className="text-amber-900 font-mono">({toRupiah(convPrice)})</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {filteredMaterials.length === 0 && (
            <div className="col-span-full bg-white p-12 rounded-2xl border border-gray-100 text-center flex flex-col items-center justify-center">
              <AlertCircle className="w-8 h-8 text-gray-400 mb-2" />
              <p className="text-sm font-semibold text-gray-600">Material Tidak Ditemukan</p>
              <p className="text-xs text-gray-400 mt-1">Coba masukkan pencarian lain atau pilih kategori lain.</p>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: CASHIER CART & CHECKOUT (5 cols) */}
      <div ref={cartSectionRef} className="xl:col-span-5 flex flex-col gap-6">
        <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-xl border border-gray-100 flex flex-col justify-between min-h-[540px] lg:min-h-[620px]">
          <div>
            {/* Cart Header */}
            <div className="flex justify-between items-center pb-4 border-b border-gray-100 mb-4">
              <h3 className="font-sans font-bold text-gray-900 flex items-center gap-2 text-md">
                <ShoppingCart className="w-5 h-5 text-amber-500" /> Daftar Belanja ({cart.reduce((sum, i) => sum + i.quantity, 0)})
              </h3>
              {cart.length > 0 && (
                <button
                  id="btn-clear-cart"
                  onClick={clearCart}
                  className="text-xs text-red-500 hover:text-red-600 font-medium hover:underline"
                >
                  Hapus Semua
                </button>
              )}
            </div>

            {/* Cart Items List */}
            {cart.length === 0 ? (
              <div className="py-16 text-center flex flex-col items-center justify-center">
                <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center text-amber-500 mb-4">
                  <ShoppingCart className="w-8 h-8" />
                </div>
                <p className="text-sm font-semibold text-gray-700">Keranjang Kosong</p>
                <p className="text-xs text-gray-400 mt-1 max-w-[200px]">Silakan klik material atau jenis satuan di sebelah kiri untuk ditambahkan.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 mb-4">
                {cartBreakdowns.map(({ item, resolved }) => {
                  const factor = item.conversionFactor || 1;
                  const itemPrice = resolved.finalUnitPrice;
                  const itemTotal = resolved.lineTotalAfterDiscount;
                  const hasConversions = item.material.conversions && item.material.conversions.length > 0;
                  const priceChanged = resolved.finalUnitPrice !== resolved.normalPrice;

                  return (
                    <div key={item.id} className={`p-3 rounded-xl border flex flex-col gap-2 ${resolved.isBelowCost ? 'bg-red-50 border-red-300' : 'bg-slate-50/80 border-slate-200/80'}`}>
                      <div className="flex justify-between items-start">
                        <div className="max-w-[78%]">
                          <h4 className="font-bold text-xs text-slate-900 line-clamp-1">{item.material.name}</h4>
                          
                          {/* Price Source & Distance Adjustment Badge */}
                          <div className="flex flex-wrap items-center gap-1 mt-1">
                            <span className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded border ${
                              resolved.priceSource === 'contract_project'
                                ? 'bg-purple-100 text-purple-800 border-purple-200'
                                : resolved.priceSource === 'customer_special'
                                ? 'bg-blue-100 text-blue-800 border-blue-200'
                                : resolved.priceSource === 'manual'
                                ? 'bg-amber-100 text-amber-800 border-amber-200'
                                : priceChanged
                                ? 'bg-orange-100 text-orange-800 border-orange-200'
                                : 'bg-white text-slate-600 border-slate-200'
                            }`}>
                              {resolved.priceSourceLabel}
                            </span>

                            {priceChanged && (
                              <span className="text-[9.5px] font-mono text-slate-400">
                                Normal: <span className="line-through">{toRupiah(resolved.normalPrice)}</span> → <strong className="text-orange-700">{toRupiah(itemPrice)}</strong>
                              </span>
                            )}
                          </div>

                          {/* Unit Selector (Jenis Quantiti Switcher) */}
                          <div className="flex flex-wrap items-center gap-1.5 mt-1">
                            {hasConversions ? (
                              <div className="flex items-center gap-1">
                                <span className="text-[10px] text-slate-500 font-bold">Satuan:</span>
                                <select
                                  value={item.selectedUnit || item.material.unit}
                                  onChange={(e) => {
                                    const unitName = e.target.value;
                                    if (unitName === item.material.unit) {
                                      updateItemUnit(item.id, item.material.unit, 1);
                                    } else {
                                      const conv = item.material.conversions?.find(c => c.unitName === unitName);
                                      if (conv) {
                                        updateItemUnit(item.id, conv.unitName, conv.conversionFactor);
                                      }
                                    }
                                  }}
                                  className="px-1.5 py-0.5 border border-slate-300 rounded text-[10px] font-bold bg-white text-slate-800"
                                >
                                  <option value={item.material.unit}>{item.material.unit} (Satuan Dasar)</option>
                                  {item.material.conversions?.map(c => (
                                    <option key={c.id} value={c.unitName}>{c.unitName}</option>
                                  ))}
                                </select>
                              </div>
                            ) : (
                              <span className="text-[10px] font-bold text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                                {item.material.unit}
                              </span>
                            )}

                            {factor > 1 && (
                              <span className="text-[9.5px] font-mono text-amber-800 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200">
                                Setara: {(item.quantity * factor).toFixed(1).replace('.0', '')} {item.material.unit}
                              </span>
                            )}
                          </div>

                          {/* Profit / Margin Guard Line */}
                          <div className="flex flex-wrap items-center gap-2 mt-1 text-[9.5px] text-slate-500 font-mono">
                            <span>HPP: {toRupiah(resolved.unitCost)}</span>
                            <span className={resolved.totalProfit >= 0 ? 'text-emerald-700 font-bold' : 'text-red-700 font-bold'}>
                              Laba: {toRupiah(resolved.totalProfit)} ({resolved.marginPercent.toFixed(1)}%)
                            </span>
                          </div>
                          {resolved.isBelowCost && (
                            <div className="text-[10px] font-black text-red-700 flex items-center gap-1 mt-1">
                              <ShieldAlert className="w-3 h-3" /> PERINGATAN: Harga di bawah Modal (HPP)!
                            </div>
                          )}
                        </div>

                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-slate-400 hover:text-red-500 transition-colors p-1"
                          title="Hapus dari keranjang"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/60">
                        {/* Qty controller */}
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="w-5 h-5 bg-white border border-gray-200 hover:border-gray-300 rounded-sm flex items-center justify-center text-gray-600 text-xs font-bold"
                          >
                            <Minus className="w-2.5 h-2.5" />
                          </button>
                          <input
                            type="number"
                            value={item.quantity}
                            onChange={(e) => updateQuantity(item.id, parseInt(e.target.value) || 0)}
                            className="w-10 text-center border-b border-gray-200 focus:outline-none text-xs font-bold font-mono py-0.5"
                          />
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-5 h-5 bg-white border border-gray-200 hover:border-gray-300 rounded-sm flex items-center justify-center text-gray-600 text-xs font-bold"
                          >
                            <Plus className="w-2.5 h-2.5" />
                          </button>
                        </div>

                        {/* Price override input (if manual price enabled) */}
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-gray-400">Manual:</span>
                          <input
                            type="number"
                            disabled={!pricingConfig.enableManualPrice}
                            placeholder={itemPrice.toString()}
                            value={item.customPrice !== undefined ? item.customPrice : ''}
                            onChange={(e) => {
                              const raw = e.target.value;
                              if (raw === '') {
                                setCart(prev => prev.map(ci => ci.id === item.id ? { ...ci, customPrice: undefined } : ci));
                              } else {
                                updateCustomPrice(item.id, parseFloat(raw) || 0);
                              }
                            }}
                            className="w-20 px-1 border border-gray-200 rounded-xs text-[10px] font-mono font-semibold disabled:bg-slate-100"
                          />
                        </div>

                        {/* Discount input */}
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-gray-400">Disc:</span>
                          <input
                            type="number"
                            value={item.discount || ''}
                            placeholder="Rp"
                            onChange={(e) => updateDiscount(item.id, parseFloat(e.target.value) || 0)}
                            className="w-16 px-1 border border-gray-200 rounded-xs text-[10px] font-mono text-red-600"
                          />
                        </div>

                        <span className="text-xs font-bold text-gray-900 font-mono">
                          {toRupiah(itemTotal)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Choose Customer (Data Konsumen) */}
            <div className="border-t border-gray-100 pt-4 mb-4">
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block">
                  Pilih Konsumen / Pelanggan
                </label>
                <button
                  id="btn-quick-add-customer"
                  onClick={() => setIsAddingCustomer(!isAddingCustomer)}
                  className="text-xs text-amber-600 hover:text-amber-700 font-bold flex items-center gap-1"
                >
                  <UserPlus className="w-3.5 h-3.5" /> + Konsumen Baru
                </button>
              </div>

              {isAddingCustomer ? (
                <form onSubmit={handleRegisterCustomer} className="p-3 bg-amber-50/50 border border-amber-200/50 rounded-xl space-y-2 mb-2">
                  <div className="text-[11px] font-bold text-amber-800 uppercase">Tambah Konsumen Baru Instan</div>
                  <input
                    id="new-customer-name"
                    type="text"
                    placeholder="Nama Lengkap Konsumen"
                    required
                    value={newCustName}
                    onChange={(e) => setNewCustName(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs"
                  />
                  <input
                    id="new-customer-phone"
                    type="text"
                    placeholder="No. Telepon / WhatsApp"
                    value={newCustPhone}
                    onChange={(e) => setNewCustPhone(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs"
                  />
                  <input
                    id="new-customer-address"
                    type="text"
                    placeholder="Alamat Pengiriman Lengkap"
                    value={newCustAddress}
                    onChange={(e) => setNewCustAddress(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs"
                  />
                  <div className="flex gap-2 justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => setIsAddingCustomer(false)}
                      className="px-2 py-1 border border-gray-200 text-gray-500 rounded-md text-[10px]"
                    >
                      Batal
                    </button>
                    <button
                      id="btn-save-new-customer"
                      type="submit"
                      className="px-3 py-1 bg-amber-500 text-zinc-950 font-bold rounded-md text-[10px]"
                    >
                      Simpan
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex gap-2">
                  <select
                    id="pos-select-customer"
                    value={selectedCustomerId}
                    onChange={(e) => setSelectedCustomerId(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-xs bg-white text-gray-700 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  >
                    <option value="">Konsumen Umum (Tunai / Tanpa Nama)</option>
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.name} {c.debt > 0 ? `(Piutang: ${toRupiah(c.debt)})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Delivery Location, Distance & Zone Pricing Panel */}
            <div className="border-t border-gray-100 pt-4 mb-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    id="pos-checkbox-delivered"
                    type="checkbox"
                    checked={isDelivered}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setIsDelivered(checked);
                      if (!checked) {
                        setDistanceKmInput('0');
                        setManualZoneId('');
                      }
                    }}
                    className="rounded-sm text-amber-500 focus:ring-amber-500 w-4 h-4"
                  />
                  <span className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-blue-600" /> Pengiriman & Harga Berdasarkan Jarak
                  </span>
                </label>

                {selectedCustomer && (
                  <button
                    type="button"
                    onClick={() => setIsAddingLocation(!isAddingLocation)}
                    className="text-[11px] font-bold text-blue-600 hover:underline flex items-center gap-1"
                  >
                    <MapPin className="w-3 h-3" /> + Alamat Baru
                  </button>
                )}
              </div>

              {/* Saved Customer Locations Selector */}
              {selectedCustomer && (selectedCustomer.locations?.length || 0) > 0 && (
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                    Alamat Pelanggan Tersimpan ({selectedCustomer.locations?.length})
                  </label>
                  <select
                    value={selectedLocationId}
                    onChange={(e) => {
                      const lId = e.target.value;
                      setSelectedLocationId(lId);
                      const loc = selectedCustomer.locations?.find(l => l.id === lId);
                      if (loc) {
                        setDeliveryArea(loc.area || '');
                        setDeliveryAddressText(loc.address);
                        setDistanceKmInput(String(loc.distanceKm));
                        setManualZoneId(loc.zoneId || '');
                        if (loc.distanceKm > 0) setIsDelivered(true);
                      }
                    }}
                    className="w-full px-3 py-2 border border-blue-200 bg-blue-50/40 rounded-xl text-xs font-bold text-slate-800"
                  >
                    <option value="">-- Pilih Alamat / Input Manual --</option>
                    {(selectedCustomer.locations || []).map(loc => (
                      <option key={loc.id} value={loc.id}>
                        {loc.label} • {loc.area || 'Umum'} ({loc.distanceKm} km)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Quick Add New Location Form for Selected Customer */}
              {isAddingLocation && selectedCustomer && (
                <form onSubmit={handleSaveNewLocation} className="p-3 bg-blue-50 border border-blue-200 rounded-xl space-y-2 text-xs">
                  <div className="text-[11px] font-bold text-blue-900 uppercase">Tambah Alamat Baru untuk {selectedCustomer.name}</div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      placeholder="Nama Lokasi (Proyek C / Rumah)"
                      value={newLocLabel}
                      onChange={(e) => setNewLocLabel(e.target.value)}
                      className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg font-bold"
                    />
                    <input
                      type="text"
                      placeholder="Wilayah / Kecamatan"
                      value={newLocArea}
                      onChange={(e) => setNewLocArea(e.target.value)}
                      className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Alamat lengkap pengiriman"
                    value={newLocAddress}
                    onChange={(e) => setNewLocAddress(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      placeholder="Jarak (km)"
                      value={newLocDistanceKm}
                      onChange={(e) => setNewLocDistanceKm(e.target.value)}
                      className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg font-mono font-bold"
                    />
                    <input
                      type="text"
                      placeholder="Koordinat (opsional)"
                      value={newLocCoords}
                      onChange={(e) => setNewLocCoords(e.target.value)}
                      className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg font-mono"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Catatan pengiriman lokasi"
                    value={newLocNotes}
                    onChange={(e) => setNewLocNotes(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg"
                  />
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => setIsAddingLocation(false)} className="px-2.5 py-1 border border-slate-200 bg-white rounded-lg text-[10px]">Batal</button>
                    <button type="submit" className="px-3 py-1 bg-blue-600 text-white font-bold rounded-lg text-[10px]">Simpan Alamat</button>
                  </div>
                </form>
              )}

              {/* Distance, Area, Zone & Shipping Fee Controls */}
              <div className="p-3 bg-blue-50/50 border border-blue-200/70 rounded-xl space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Wilayah / Kecamatan</label>
                    <input
                      type="text"
                      list="pos-area-suggestions"
                      placeholder="Pilih / ketik wilayah"
                      value={deliveryArea}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDeliveryArea(val);
                        const match = findAreaRule(val, areaRules);
                        if (match) {
                          setDistanceKmInput(String(match.defaultDistanceKm));
                          if (match.zoneId) setManualZoneId(match.zoneId);
                          if (match.defaultDistanceKm > 0) setIsDelivered(true);
                        }
                      }}
                      className="w-full px-2.5 py-1.5 border border-gray-200 bg-white rounded-lg text-xs"
                    />
                    <datalist id="pos-area-suggestions">
                      {areaRules.filter(a => a.isActive).map(a => (
                        <option key={a.id} value={a.areaName} />
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Jarak Tempuh (km)</label>
                    <input
                      id="pos-distance-km"
                      type="number"
                      step="0.1"
                      min="0"
                      value={distanceKmInput}
                      onChange={(e) => {
                        setDistanceKmInput(e.target.value);
                        setManualZoneId(''); // reset manual zone override so zone auto-updates from distance
                        if (parseFloat(e.target.value) > 0) setIsDelivered(true);
                      }}
                      className="w-full px-2.5 py-1.5 border border-gray-200 bg-white rounded-lg text-xs font-mono font-bold text-blue-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-0.5">
                    Zona Pengiriman {manualZoneId ? '(Dipilih Manual)' : '(Otomatis dari Jarak)'}
                  </label>
                  <select
                    id="pos-select-zone"
                    value={manualZoneId || (activeZone?.id || '')}
                    onChange={(e) => {
                      setManualZoneId(e.target.value);
                      if (e.target.value) setIsDelivered(true);
                    }}
                    className="w-full px-2.5 py-1.5 border border-gray-200 bg-white rounded-lg text-xs font-bold text-slate-800"
                  >
                    <option value="">-- Otomatis Deteksi Zona --</option>
                    {zones.filter(z => z.isActive).map(z => (
                      <option key={z.id} value={z.id}>
                        {z.name} (+{z.percentageIncrease}% • Ongkir {toRupiah(z.fixedShippingFee)})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Out-of-zone / Negotiation Warning */}
                {isOutOfZone && (
                  <div className="p-2.5 bg-amber-100 border border-amber-300 rounded-lg text-[11px] text-amber-950 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <strong>Perhatian: Lokasi di Luar Zona Standar / Harga Negosiasi!</strong>
                      <div className="text-[10px] mt-0.5">
                        Harap koordinasikan dengan Owner untuk menentukan harga barang atau ongkos kirim negosiasi secara manual.
                      </div>
                    </div>
                  </div>
                )}

                {isDelivered && (
                  <>
                    <div className="grid grid-cols-3 gap-2 pt-1 border-t border-blue-200/60">
                      <div>
                        <div className="flex items-center justify-between">
                          <label className="text-[9px] font-bold text-slate-600">Ongkir (Rp)</label>
                          {manualShippingOverride !== '' && (
                            <button type="button" onClick={() => setManualShippingOverride('')} className="text-[9px] text-blue-600 underline">Auto</button>
                          )}
                        </div>
                        <input
                          id="pos-shipping-fee"
                          type="number"
                          min="0"
                          placeholder={String(totals.autoShippingFee)}
                          value={manualShippingOverride !== '' ? manualShippingOverride : totals.autoShippingFee}
                          onChange={(e) => setManualShippingOverride(e.target.value)}
                          className="w-full px-2 py-1 border border-gray-200 bg-white rounded-lg text-[11px] font-mono font-bold text-blue-700"
                        />
                      </div>
                      <div>
                        <div className="flex items-center justify-between">
                          <label className="text-[9px] font-bold text-slate-600">Bongkar (Rp)</label>
                          {manualUnloadingOverride !== '' && (
                            <button type="button" onClick={() => setManualUnloadingOverride('')} className="text-[9px] text-blue-600 underline">Auto</button>
                          )}
                        </div>
                        <input
                          id="pos-unloading-fee"
                          type="number"
                          min="0"
                          placeholder={String(totals.autoUnloadingFee)}
                          value={manualUnloadingOverride !== '' ? manualUnloadingOverride : totals.autoUnloadingFee}
                          onChange={(e) => setManualUnloadingOverride(e.target.value)}
                          className="w-full px-2 py-1 border border-gray-200 bg-white rounded-lg text-[11px] font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] font-bold text-slate-600 block">Tambahan Lain</label>
                        <input
                          type="number"
                          min="0"
                          value={extraDeliveryFeeInput}
                          onChange={(e) => setExtraDeliveryFeeInput(e.target.value)}
                          className="w-full px-2 py-1 border border-gray-200 bg-white rounded-lg text-[11px] font-mono font-bold"
                        />
                      </div>
                    </div>

                    {/* Saved Fleet Quick Selector */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-600 uppercase">Armada Tersimpan (Ketuk Pilih):</span>
                        {vehicleNumber.trim() && (
                          <button
                            type="button"
                            onClick={() => {
                              const next = upsertSavedVehicle(savedVehicles, {
                                vehicleNumber: vehicleNumber.trim().toUpperCase(),
                                driverName: driverName.trim(),
                                makeDefault: true,
                              });
                              onSaveVehicles?.(next);
                            }}
                            className="text-[10px] font-bold text-blue-600 hover:underline cursor-pointer"
                          >
                            + Simpan Plat Default
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {savedVehicles.map((v) => {
                          const isSelected =
                            vehicleNumber.trim().toUpperCase() === v.vehicleNumber.trim().toUpperCase();
                          return (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() => {
                                setVehicleNumber(v.vehicleNumber);
                                setDriverName(v.driverName);
                              }}
                              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-blue-600 text-white border-blue-600'
                                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              <span className="font-mono">{v.vehicleNumber}</span> · {v.driverName}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-gray-500 block mb-0.5">No. Polisi Armada</label>
                        <input
                          id="pos-vehicle-number"
                          type="text"
                          placeholder="AB 1234 EX"
                          value={vehicleNumber}
                          onChange={(e) => setVehicleNumber(e.target.value)}
                          className="w-full px-2.5 py-1 border border-gray-200 bg-white rounded-lg text-xs font-mono font-bold uppercase"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-gray-500 block mb-0.5">Nama Sopir / Driver</label>
                        <input
                          id="pos-driver-name"
                          type="text"
                          placeholder="Slamet / Adi"
                          value={driverName}
                          onChange={(e) => setDriverName(e.target.value)}
                          className="w-full px-2.5 py-1 border border-gray-200 bg-white rounded-lg text-xs"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="text-[10px] text-gray-500 block mb-0.5">Alamat Lengkap Tujuan</label>
                        <input
                          type="text"
                          placeholder="Alamat proyek / pengiriman"
                          value={deliveryAddressText}
                          onChange={(e) => setDeliveryAddressText(e.target.value)}
                          className="w-full px-2.5 py-1 border border-gray-200 bg-white rounded-lg text-xs"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="text-[10px] text-gray-500 block mb-0.5">Catatan Pengiriman</label>
                        <input
                          id="pos-tx-notes"
                          type="text"
                          placeholder="Kirim sore, letakkan di teras depan."
                          value={txNotes}
                          onChange={(e) => setTxNotes(e.target.value)}
                          className="w-full px-2.5 py-1 border border-gray-200 bg-white rounded-lg text-xs"
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Beli Titip / Deposit Settings */}
            <div className="border-t border-gray-100 pt-4 mb-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  id="pos-checkbox-deposited"
                  type="checkbox"
                  checked={isDeposited}
                  onChange={(e) => {
                    if (e.target.checked && !selectedCustomerId) {
                      alert('Untuk menitipkan barang, silakan pilih atau daftarkan konsumen terlebih dahulu!');
                      return;
                    }
                    setIsDeposited(e.target.checked);
                  }}
                  className="rounded-sm text-orange-500 focus:ring-orange-500 w-4 h-4"
                />
                <span className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                  <PackageCheck className="w-4 h-4 text-orange-500" /> Titipkan Barang (Beli Titip / Ambil Bertahap)
                </span>
              </label>
              {isDeposited && (
                <div className="mt-2.5 p-3 bg-orange-50 border border-orange-200/50 rounded-xl text-[11px] text-orange-800 leading-relaxed font-sans">
                  <strong>Layanan Beli Titip Aktif:</strong> Karena barang belum diambil / belum diantar, <strong>stok fisik di gudang toko tetap tersimpan</strong> dan hanya akan berkurang otomatis di Inventaris setiap kali barang diambil/dicicil di menu <strong>"Beli Titip"</strong>.
                </div>
              )}
            </div>
          </div>

          {/* Checkout section */}
          <div className="border-t border-gray-100 pt-4 bg-white space-y-4">
            {/* Calculation details */}
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal Harga Normal Barang:</span>
                <span className="font-mono">{toRupiah(totals.subtotalNormal)}</span>
              </div>
              {totals.priceAdjustmentTotal !== 0 && (
                <div className="flex justify-between text-orange-600 font-semibold">
                  <span>Penyesuaian Jarak ({activeZone?.name || `${numericDistanceKm} km`}):</span>
                  <span className="font-mono">
                    {totals.priceAdjustmentTotal >= 0 ? '+' : ''}
                    {toRupiah(totals.priceAdjustmentTotal)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-red-500">
                <span>Total Potongan:</span>
                <span className="font-mono">-{toRupiah(totals.totalDiscount)}</span>
              </div>
              {totals.shippingFee > 0 && (
                <div className="flex justify-between text-blue-700 font-semibold">
                  <span>Ongkos Kirim ({numericDistanceKm} km):</span>
                  <span className="font-mono">+{toRupiah(totals.shippingFee)}</span>
                </div>
              )}
              {totals.unloadingFee > 0 && (
                <div className="flex justify-between text-slate-700 font-semibold">
                  <span>Biaya Bongkar:</span>
                  <span className="font-mono">+{toRupiah(totals.unloadingFee)}</span>
                </div>
              )}
              {totals.extraDeliveryFee > 0 && (
                <div className="flex justify-between text-slate-700 font-semibold">
                  <span>Biaya Tambahan Lain:</span>
                  <span className="font-mono">+{toRupiah(totals.extraDeliveryFee)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-gray-900 text-sm pt-1 border-t border-gray-100">
                <span>Total Akhir Transaksi:</span>
                <span className="text-amber-600 font-mono font-black">{toRupiah(totals.totalRevenue)}</span>
              </div>

              {/* Margin & Profit Guard Strip */}
              {cart.length > 0 && (
                <div className={`mt-2 p-2 rounded-xl border text-[10px] flex items-center justify-between ${
                  totals.hasBelowCost || totals.hasBelowMinMargin
                    ? 'bg-red-50 border-red-200 text-red-800'
                    : 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                }`}>
                  <span>Modal: <strong className="font-mono">{toRupiah(totals.totalCost)}</strong></span>
                  <span className="font-bold">
                    Est. Laba: <strong className="font-mono">{toRupiah(totals.estimatedGoodsProfit)}</strong> ({totals.marginPercent.toFixed(1)}%)
                  </span>
                </div>
              )}
            </div>

            {/* Payment Method Choice */}
            <div className="grid grid-cols-3 gap-2">
              {(['Cash', 'Transfer', 'Piutang'] as PaymentMethod[]).map((method) => {
                const isSelected = paymentMethod === method;
                return (
                  <button
                    key={method}
                    id={`btn-pay-method-${method.toLowerCase()}`}
                    type="button"
                    onClick={() => {
                      setPaymentMethod(method);
                      if (method === 'Cash' || method === 'Transfer') {
                        setAmountPaid(totals.totalRevenue.toString());
                      } else {
                        setAmountPaid('0');
                      }
                    }}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all text-center flex flex-col items-center justify-center gap-0.5
                      ${isSelected
                        ? 'bg-amber-500 text-zinc-950 border-amber-500 shadow-sm'
                        : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                      }
                    `}
                  >
                    <span>{method === 'Piutang' ? 'Piutang (Kredit)' : method}</span>
                  </button>
                );
              })}
            </div>

            {/* Input amount paid */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-gray-700">Jumlah Dibayar (Rp)</label>
                {paymentMethod !== 'Piutang' && (
                  <button
                    id="btn-pay-exact"
                    type="button"
                    onClick={() => handleQuickPay(totals.totalRevenue)}
                    className="text-[10px] text-amber-600 hover:text-amber-700 font-bold"
                  >
                    Uang Pas
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  id="pos-amount-paid"
                  type="number"
                  placeholder="0"
                  value={amountPaid}
                  onChange={(e) => setAmountPaid(e.target.value)}
                  disabled={paymentMethod === 'Piutang'}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-mono font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {/* Quick Money buttons */}
              {paymentMethod !== 'Piutang' && (
                <div className="flex gap-1.5 overflow-x-auto py-1">
                  {[20000, 50000, 100000, 200000, 500000].map(amount => (
                    <button
                      key={amount}
                      type="button"
                      onClick={() => handleQuickPay(amount)}
                      className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-[10px] font-mono shrink-0"
                    >
                      {toRupiah(amount).replace(',00', '').replace('Rp', '')}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Change or debt display */}
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-200/50 flex justify-between items-center text-xs">
              {paymentMethod === 'Piutang' || unpaidBalance > 0 ? (
                <>
                  <span className="text-red-600 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> Masuk Piutang Pelanggan:
                  </span>
                  <span className="font-mono font-bold text-red-600">{toRupiah(unpaidBalance)}</span>
                </>
              ) : (
                <>
                  <span className="text-emerald-700 font-semibold flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Kembalian Tunai:
                  </span>
                  <span className="font-mono font-bold text-emerald-700">{toRupiah(changeDue)}</span>
                </>
              )}
            </div>

            {/* Checkout / Print trigger button */}
            <button
              id="btn-checkout"
              type="button"
              onClick={handleCheckout}
              disabled={cart.length === 0}
              className="w-full bg-amber-500 hover:bg-amber-600 disabled:bg-gray-100 disabled:text-gray-400 text-zinc-950 font-sans font-black py-3.5 rounded-2xl transition-all active:scale-[0.98] shadow-md shadow-amber-500/10 flex items-center justify-center gap-2"
            >
              <ShoppingCart className="w-5 h-5" /> SIMPAN TRANSAKSI & CETAK
            </button>
          </div>
        </div>
      </div>

      {/* Floating Mobile Quick Cart Summary Bar */}
      {cart.length > 0 && (
        <div className="xl:hidden fixed bottom-[64px] md:bottom-4 left-3 right-3 z-20 pointer-events-none">
          <button
            type="button"
            onClick={() => cartSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className="pointer-events-auto w-full bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-700/80 flex items-center justify-between active:scale-[0.98] transition-transform"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-orange-500 text-white font-black text-xs flex items-center justify-center shadow-sm">
                {cart.reduce((sum, i) => sum + i.quantity, 0)}
              </div>
              <div className="text-left">
                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Keranjang</div>
                <div className="font-mono font-black text-sm text-amber-400">{toRupiah(totals.totalRevenue)}</div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 bg-orange-500 text-slate-950 px-3 py-2 rounded-xl text-xs font-black">
              <span>Bayar</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </div>
          </button>
        </div>
      )}

      {/* Owner PIN Approval Modal for Below-Margin Sales */}
      {isOwnerPinModalOpen && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-xs w-full shadow-2xl border border-red-200 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-black text-base text-slate-900">Persetujuan PIN Owner</h4>
              <p className="text-xs text-slate-500 mt-1">
                Harga jual barang berada di bawah Modal (HPP) atau batas margin minimum ({pricingConfig.minMarginPercent}%). Masukkan PIN Owner untuk melanjutkan.
              </p>
            </div>
            <input
              type="password"
              maxLength={6}
              autoFocus
              placeholder="PIN Owner (misal: 1234)"
              value={ownerPinInput}
              onChange={(e) => {
                setOwnerPinInput(e.target.value);
                setOwnerPinError(false);
              }}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-center font-mono text-lg font-black tracking-widest focus:ring-2 focus:ring-red-500 focus:outline-none"
            />
            {ownerPinError && (
              <div className="text-xs font-bold text-red-600">PIN Owner tidak valid!</div>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsOwnerPinModalOpen(false)}
                className="flex-1 py-2.5 border border-slate-200 rounded-xl text-xs font-bold text-slate-600"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  const matchedOwner = users.find(u => u.role === 'owner' && u.pin === ownerPinInput);
                  if (matchedOwner) {
                    setOwnerAuthorizedBy(matchedOwner.username);
                    setIsOwnerPinModalOpen(false);
                    setOwnerPinInput('');
                  } else {
                    setOwnerPinError(true);
                  }
                }}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-black"
              >
                Izinkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
