import { useState, useEffect, useCallback, useMemo } from 'react';
import type {
  AppScreen,
  CatalogProduct,
  CuadreRecord,
  CuadreStatus,
  PaymentMethod,
  StoreState,
  Transaction,
  UserRole,
} from '../types';

const STORAGE_KEY = 'emprendex_app_state_v1';

const INITIAL_CATALOG: CatalogProduct[] = [
  {
    id: 'prod-gaseosa',
    name: 'Gaseosa 500ml',
    shortName: 'Gaseosa',
    cat: 'Bebidas',
    price: 3.5,
    cost: 2.3,
    stock: 24,
    icon: 'local_drink',
    isFrequent: true,
  },
  {
    id: 'prod-arroz',
    name: 'Arroz Costeño 1kg',
    shortName: 'Arroz',
    cat: 'Abarrotes',
    price: 4.8,
    cost: 3.9,
    stock: 3,
    icon: 'rice_bowl',
    isFrequent: true,
  },
  {
    id: 'prod-detergente',
    name: 'Detergente 500g',
    shortName: 'Detergente',
    cat: 'Limpieza',
    price: 6.5,
    cost: 4.8,
    stock: 4,
    icon: 'cleaning_services',
    isFrequent: false,
  },
  {
    id: 'prod-pan',
    name: 'Pan francés (bolsa)',
    shortName: 'Pan',
    cat: 'Panadería',
    price: 2.0,
    cost: 1.4,
    stock: 42,
    icon: 'bakery_dining',
    isFrequent: true,
  },
  {
    id: 'prod-leche',
    name: 'Leche Gloria tarro',
    shortName: 'Leche',
    cat: 'Abarrotes',
    price: 4.2,
    cost: 3.3,
    stock: 18,
    icon: 'grocery',
    isFrequent: true,
  },
  {
    id: 'prod-menu',
    name: 'Menú del día',
    shortName: 'Menú',
    cat: 'Comida',
    price: 12.0,
    cost: 8.5,
    stock: 15,
    icon: 'restaurant',
    isFrequent: true,
  },
  {
    id: 'prod-huevos',
    name: 'Huevos x6 unid.',
    shortName: 'Huevos',
    cat: 'Abarrotes',
    price: 4.5,
    cost: 3.4,
    stock: 20,
    icon: 'egg',
    isFrequent: false,
  },
];

const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-1',
    method: 'Yape',
    opCode: 'OP-849201',
    description: 'Abarrotes y Gaseosa',
    amount: 24.5,
    time: '14:42',
    role: 'Cajero',
    estimatedProfit: 5.68,
  },
  {
    id: 'tx-2',
    method: 'Plin',
    opCode: 'OP-512094',
    description: 'Menú + Refresco',
    amount: 18.0,
    time: '14:35',
    role: 'Dueño',
    estimatedProfit: 4.18,
  },
  {
    id: 'tx-3',
    method: 'Efectivo',
    description: 'Pan + Leche Gloria',
    amount: 6.2,
    time: '14:21',
    role: 'Cajero',
    estimatedProfit: 1.44,
  },
  {
    id: 'tx-4',
    method: 'Caja Chica',
    description: 'Compra de hielo y bolsas',
    amount: 15.0,
    time: '13:10',
    role: 'Dueño',
    isExpense: true,
  },
];

// Earlier shift totals before the 4 recent transactions so initial dashboard matches 121 ops & S/ 1,344.50
const SHIFT_BASE_OPS = 117;
const SHIFT_BASE_EFECTIVO = 673.8; // + 6.20 = 680.00
const SHIFT_BASE_YAPE = 408.0; // + 24.50 = 432.50
const SHIFT_BASE_PLIN = 214.0; // + 18.00 = 232.00
const SHIFT_BASE_OTROS = 0.0;
const SHIFT_BASE_EXPENSES = 30.0; // + 15.00 = 45.00
const SHIFT_BASE_PROFIT = 301.1; // + (5.68 + 4.18 + 1.44 = 11.30) = 312.40

const INITIAL_STATE: StoreState = {
  isAuthenticated: false,
  screen: 'login',
  storeName: 'Bodega Don Pepe',
  city: 'Lima',
  role: 'Dueño',
  phone: '987 654 321',
  isOnline: true,
  openingCash: 50.0,
  frequentProductNames: ['Pan', 'Gaseosa', 'Arroz 1kg', 'Leche', 'Menú'],
  transactions: INITIAL_TRANSACTIONS,
  catalog: INITIAL_CATALOG,
  topProducts: [
    { name: 'Menú del día', matchKeys: ['menú', 'menu'], units: 19, amount: 228.0 },
    { name: 'Gaseosa 500ml', matchKeys: ['gaseosa'], units: 32, amount: 112.0 },
    { name: 'Pan francés (bolsa)', matchKeys: ['pan'], units: 48, amount: 96.0 },
    { name: 'Arroz Costeño 1kg', matchKeys: ['arroz'], units: 14, amount: 67.2 },
    { name: 'Leche Gloria tarro', matchKeys: ['leche'], units: 12, amount: 50.4 },
  ],
  hourlySales: [
    { label: '8h', hour: 8, amount: 135.0, baseHeightPct: 38 },
    { label: '10h', hour: 10, amount: 220.5, baseHeightPct: 62 },
    { label: '12h', hour: 12, amount: 328.0, baseHeightPct: 92 },
    { label: '14h', hour: 14, amount: 267.0, baseHeightPct: 75 },
    { label: '16h', hour: 16, amount: 171.0, baseHeightPct: 48 },
    { label: '18h', hour: 18, amount: 223.0, baseHeightPct: 68 },
  ],
  duplicateBannerDismissed: false,
  lastCuadre: null,
  creditConsent: true,
  isProPlan: false,
  showTutorialModal: false,
};

function loadState(): StoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<StoreState>;
    return {
      ...INITIAL_STATE,
      ...parsed,
      // Always start at login if not authenticated, or keep valid screen
      screen: parsed.isAuthenticated ? parsed.screen || 'vender' : 'login',
    };
  } catch {
    return INITIAL_STATE;
  }
}

function getCurrentTimeHHMM(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function playCashBeep(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.26);
  } catch {
    // Ignore audio context errors when blocked
  }
}

export function useEmprendeStore() {
  const [state, setState] = useState<StoreState>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      localStorage.setItem('emprendex_role', state.role);
      localStorage.setItem('emprendex_opening_cash', state.openingCash.toFixed(2));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const navigate = useCallback((screen: AppScreen) => {
    setState((prev) => ({
      ...prev,
      screen,
      isAuthenticated: screen === 'login' ? prev.isAuthenticated : true,
    }));
  }, []);

  const login = useCallback((role?: UserRole) => {
    setState((prev) => ({
      ...prev,
      role: role ?? prev.role,
      isAuthenticated: true,
      screen: 'vender',
    }));
  }, []);

  const setRole = useCallback((role: UserRole) => {
    setState((prev) => ({ ...prev, role }));
  }, []);

  const setPhone = useCallback((phone: string) => {
    setState((prev) => ({ ...prev, phone }));
  }, []);

  const toggleOnline = useCallback(() => {
    setState((prev) => ({ ...prev, isOnline: !prev.isOnline }));
  }, []);

  const completeOnboarding = useCallback(
    (payload: { storeName: string; frequentProducts: string[]; openingCash: number }) => {
      setState((prev) => ({
        ...prev,
        storeName: payload.storeName.trim() || 'Bodega Don Pepe',
        frequentProductNames: payload.frequentProducts.length > 0 ? payload.frequentProducts : prev.frequentProductNames,
        openingCash: Number.isFinite(payload.openingCash) && payload.openingCash >= 0 ? payload.openingCash : 50.0,
        isAuthenticated: true,
        screen: 'vender',
      }));
    },
    []
  );

  const recordSale = useCallback(
    (payload: {
      method: Exclude<PaymentMethod, 'Caja Chica'>;
      amount: number;
      description?: string;
      opCode?: string;
      productName?: string;
      quantity?: number;
    }) => {
      const amount = Math.round(payload.amount * 100) / 100;
      if (amount <= 0) return;

      setState((prev) => {
        const qty = payload.quantity ?? 1;
        const prodLower = (payload.productName || payload.description || '').toLowerCase();
        const matchedProd = prev.catalog.find(
          (p) => p.name.toLowerCase() === prodLower || p.shortName.toLowerCase() === prodLower
        );

        const profit = matchedProd
          ? Math.max(0, (matchedProd.price - matchedProd.cost) * qty)
          : Math.round(amount * 0.232 * 100) / 100;

        const desc =
          payload.description?.trim() ||
          (payload.productName
            ? qty > 1
              ? `${payload.productName} x${qty}`
              : payload.productName
            : `Venta rápida (${payload.method})`);

        const newTx: Transaction = {
          id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          method: payload.method,
          opCode: payload.opCode,
          description: desc,
          amount,
          time: getCurrentTimeHHMM(),
          role: prev.role,
          productName: payload.productName,
          quantity: qty,
          estimatedProfit: profit,
        };

        // Update catalog stock if matched
        const nextCatalog = matchedProd
          ? prev.catalog.map((p) =>
              p.id === matchedProd.id ? { ...p, stock: Math.max(0, p.stock - qty) } : p
            )
          : prev.catalog;

        // Update top products if matched
        const nextTop = prev.topProducts
          .map((tp) => {
            if (prodLower && tp.matchKeys.some((k) => prodLower.includes(k))) {
              return {
                ...tp,
                units: tp.units + qty,
                amount: Math.round((tp.amount + amount) * 100) / 100,
              };
            }
            return tp;
          })
          .sort((a, b) => b.amount - a.amount);

        // Update hourly bucket
        const currentHour = new Date().getHours();
        const targetBucketHour =
          prev.hourlySales.reduce((closest, bucket) =>
            Math.abs(bucket.hour - currentHour) < Math.abs(closest.hour - currentHour)
              ? bucket
              : closest
          ).hour;

        const nextHourly = prev.hourlySales.map((b) =>
          b.hour === targetBucketHour ? { ...b, amount: Math.round((b.amount + amount) * 100) / 100 } : b
        );

        return {
          ...prev,
          transactions: [newTx, ...prev.transactions],
          catalog: nextCatalog,
          topProducts: nextTop,
          hourlySales: nextHourly,
        };
      });
    },
    []
  );

  const recordExpense = useCallback((description: string, amount: number) => {
    const cleanAmt = Math.round(amount * 100) / 100;
    if (cleanAmt <= 0) return;

    setState((prev) => {
      const newTx: Transaction = {
        id: `tx-exp-${Date.now()}`,
        method: 'Caja Chica',
        description: description.trim() || 'Gasto Caja Chica',
        amount: cleanAmt,
        time: getCurrentTimeHHMM(),
        role: prev.role,
        isExpense: true,
      };
      return {
        ...prev,
        transactions: [newTx, ...prev.transactions],
      };
    });
  }, []);

  const voidTransaction = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((tx) => (tx.id === id ? { ...tx, voided: true } : tx)),
    }));
  }, []);

  const dismissDuplicateBanner = useCallback(() => {
    setState((prev) => ({ ...prev, duplicateBannerDismissed: true }));
  }, []);

  const saveCuadre = useCallback((countedCash: number, tolerance: number, expectedCash: number) => {
    const diff = Math.round((countedCash - expectedCash) * 100) / 100;
    const absDiff = Math.abs(diff);
    let status: CuadreStatus = 'CUADRADO';
    if (absDiff < 0.01) status = 'CUADRADO';
    else if (absDiff <= tolerance) status = 'EN TOLERANCIA';
    else if (diff > 0) status = 'SOBRANTE';
    else status = 'FALTANTE';

    const record: CuadreRecord = {
      countedCash,
      tolerance,
      expectedCash,
      diff,
      status,
      timestamp: getCurrentTimeHHMM(),
    };
    setState((prev) => ({ ...prev, lastCuadre: record }));
    return record;
  }, []);

  const upsertCatalogProduct = useCallback(
    (product: Omit<CatalogProduct, 'id' | 'icon' | 'isFrequent' | 'shortName'> & { id?: string }) => {
      setState((prev) => {
        if (product.id) {
          return {
            ...prev,
            catalog: prev.catalog.map((item) =>
              item.id === product.id
                ? {
                    ...item,
                    name: product.name,
                    cat: product.cat,
                    price: product.price,
                    cost: product.cost,
                    stock: product.stock,
                  }
                : item
            ),
          };
        }
        const iconByCat: Record<CatalogProduct['cat'], string> = {
          Bebidas: 'local_drink',
          Abarrotes: 'grocery',
          Panadería: 'bakery_dining',
          Limpieza: 'cleaning_services',
          Comida: 'restaurant',
        };
        const newItem: CatalogProduct = {
          id: `prod-${Date.now()}`,
          name: product.name,
          shortName: product.name.split(' ')[0] || product.name,
          cat: product.cat,
          price: product.price,
          cost: product.cost,
          stock: product.stock,
          icon: iconByCat[product.cat] || 'inventory_2',
          isFrequent: false,
        };
        return {
          ...prev,
          catalog: [newItem, ...prev.catalog],
        };
      });
    },
    []
  );

  const deleteCatalogProduct = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      catalog: prev.catalog.filter((p) => p.id !== id),
    }));
  }, []);

  const toggleCreditConsent = useCallback(() => {
    setState((prev) => ({ ...prev, creditConsent: !prev.creditConsent }));
  }, []);

  const setShowTutorialModal = useCallback((show: boolean) => {
    setState((prev) => ({ ...prev, showTutorialModal: show }));
  }, []);

  const hasOpCode = useCallback(
    (opCode: string) => {
      return state.transactions.some(
        (tx) => !tx.voided && tx.opCode && tx.opCode.toUpperCase() === opCode.toUpperCase()
      );
    },
    [state.transactions]
  );

  const findOpCodeTx = useCallback(
    (opCode: string) => {
      return state.transactions.find(
        (tx) => !tx.voided && tx.opCode && tx.opCode.toUpperCase() === opCode.toUpperCase()
      );
    },
    [state.transactions]
  );

  const metrics = useMemo(() => {
    let efectivo = SHIFT_BASE_EFECTIVO;
    let yape = SHIFT_BASE_YAPE;
    let plin = SHIFT_BASE_PLIN;
    let otros = SHIFT_BASE_OTROS;
    let expenses = SHIFT_BASE_EXPENSES;
    let profit = SHIFT_BASE_PROFIT;
    let activeRecentCount = 0;

    for (const tx of state.transactions) {
      if (tx.voided) continue;
      activeRecentCount += 1;
      if (tx.isExpense || tx.method === 'Caja Chica') {
        expenses += tx.amount;
      } else {
        if (tx.method === 'Efectivo') efectivo += tx.amount;
        else if (tx.method === 'Yape') yape += tx.amount;
        else if (tx.method === 'Plin') plin += tx.amount;
        else otros += tx.amount;
        profit += tx.estimatedProfit ?? tx.amount * 0.232;
      }
    }

    const totalSales = Math.round((efectivo + yape + plin + otros) * 100) / 100;
    const digitalTotal = Math.round((yape + plin) * 100) / 100;
    const expectedCash = Math.round((state.openingCash + efectivo - expenses) * 100) / 100;
    const totalOps = SHIFT_BASE_OPS + activeRecentCount;
    const estimatedMarginPct = totalSales > 0 ? Math.round((profit / totalSales) * 1000) / 10 : 23.2;

    return {
      efectivo: Math.round(efectivo * 100) / 100,
      yape: Math.round(yape * 100) / 100,
      plin: Math.round(plin * 100) / 100,
      otros: Math.round(otros * 100) / 100,
      expenses: Math.round(expenses * 100) / 100,
      profit: Math.round(profit * 100) / 100,
      totalSales,
      digitalTotal,
      expectedCash,
      totalOps,
      estimatedMarginPct,
    };
  }, [state.transactions, state.openingCash]);

  return {
    state,
    metrics,
    navigate,
    login,
    setRole,
    setPhone,
    toggleOnline,
    completeOnboarding,
    recordSale,
    recordExpense,
    voidTransaction,
    dismissDuplicateBanner,
    saveCuadre,
    upsertCatalogProduct,
    deleteCatalogProduct,
    toggleCreditConsent,
    setShowTutorialModal,
    hasOpCode,
    findOpCodeTx,
  };
}
