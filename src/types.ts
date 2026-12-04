export type AppScreen = 'login' | 'vender' | 'movimientos' | 'cuadre' | 'mas' | 'ocr';

export type UserRole = 'Dueño' | 'Cajero';

export type PaymentMethod = 'Efectivo' | 'Yape' | 'Plin' | 'Otros' | 'Caja Chica';

export interface Transaction {
  id: string;
  method: PaymentMethod;
  opCode?: string;
  description: string;
  amount: number;
  time: string;
  role: UserRole;
  voided?: boolean;
  isExpense?: boolean;
  productName?: string;
  quantity?: number;
  estimatedProfit?: number;
}

export interface CatalogProduct {
  id: string;
  name: string;
  shortName: string;
  cat: 'Bebidas' | 'Abarrotes' | 'Panadería' | 'Limpieza' | 'Comida';
  price: number;
  cost: number;
  stock: number;
  icon: string;
  isFrequent: boolean;
}

export interface TopProductStat {
  name: string;
  matchKeys: string[];
  units: number;
  amount: number;
}

export interface HourlyBucket {
  label: string;
  hour: number;
  amount: number;
  baseHeightPct: number;
}

export type CuadreStatus = 'CUADRADO' | 'EN TOLERANCIA' | 'SOBRANTE' | 'FALTANTE';

export interface CuadreRecord {
  countedCash: number;
  tolerance: number;
  expectedCash: number;
  diff: number;
  status: CuadreStatus;
  timestamp: string;
}

export interface StoreState {
  isAuthenticated: boolean;
  screen: AppScreen;
  storeName: string;
  city: string;
  role: UserRole;
  phone: string;
  isOnline: boolean;
  openingCash: number;
  frequentProductNames: string[];
  transactions: Transaction[];
  catalog: CatalogProduct[];
  topProducts: TopProductStat[];
  hourlySales: HourlyBucket[];
  duplicateBannerDismissed: boolean;
  lastCuadre: CuadreRecord | null;
  creditConsent: boolean;
  isProPlan: boolean;
  showTutorialModal: boolean;
}
