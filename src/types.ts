export type Language = 'pt' | 'en' | 'fr' | 'tsw';
export type Currency = 'MZN' | 'USD' | 'EUR' | 'ZAR';

export type ProductCategory = 'raw' | 'kernel' | 'roasted' | 'byproduct';

export interface Product {
  id: string;
  code: string;
  namePt: string;
  nameEn: string;
  nameFr: string;
  category: ProductCategory;
  descPt: string;
  descEn: string;
  descFr: string;
  origin: string;
  gradeSpec: string;
  buyPriceMzn: number;
  sellPriceMzn: number;
  sellPriceUsd: number;
  unit: string;
  minOrderKg: number;
  stockKg: number;
  imageUrl: string;
  active: boolean;
}

export interface MarketPrice {
  id: string;
  marketName: string;
  scope: 'national' | 'international';
  country: string;
  grade: string;
  buyPriceUsdPerKg: number;
  sellPriceUsdPerKg: number;
  changePct24h: number;
  incoterm: string;
  active: boolean;
}

export type AlertSeverity = 'info' | 'warning' | 'urgent';

export interface FarmerAlert {
  id: string;
  titlePt: string;
  titleEn: string;
  titleFr: string;
  bodyPt: string;
  bodyEn: string;
  bodyFr: string;
  severity: AlertSeverity;
  zone: string;
  seasonPhase: string;
  active: boolean;
  createdAt?: string;
}

export interface SiteSettings {
  companyName: string;
  projectLead: string;
  location: string;
  whatsapp: string;
  email: string;
  copyright: string;
  storyPt: string;
  storyEn: string;
  storyFr: string;
  fxUsdToMzn: number;
  fxEurToMzn: number;
  fxZarToMzn: number;
}

export type OrderStatus = 'pending' | 'reviewing' | 'confirmed' | 'shipped' | 'completed' | 'cancelled';

export interface OrderRecord {
  id: string;
  orderNumber: string;
  ownerId: string;
  orderType: 'buy_from_gib' | 'sell_to_gib';
  customerName: string;
  customerCompany: string;
  customerPhone: string;
  customerEmail: string;
  destinationMarket: string;
  productCode: string;
  productName: string;
  quantityKg: number;
  unitPriceMzn: number;
  totalMzn: number;
  currency: Currency;
  status: OrderStatus;
  notes: string;
  createdAt?: string;
}

export type QuoteStatus = 'pending' | 'quoted' | 'accepted' | 'rejected';

export interface QuoteRecord {
  id: string;
  quoteNumber: string;
  ownerId: string;
  requesterName: string;
  requesterEmail: string;
  requesterPhone: string;
  market: string;
  grade: string;
  quantityKg: number;
  incoterm: 'EXW Funhalouro' | 'EXW Massinga' | 'FOB Maputo' | 'FOB Nacala' | 'CIF' | 'Local';
  offeredPriceUsd: number;
  status: QuoteStatus;
  notes: string;
  createdAt?: string;
}

export interface ContactMessage {
  id: string;
  ownerId: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'replied';
  createdAt?: string;
}

export type FinancialTxType =
  | 'sale_export'
  | 'sale_national'
  | 'purchase_farmer'
  | 'processing_cost'
  | 'logistics_cost';

export interface FinancialRecord {
  id: string;
  reference: string;
  periodMonth: string; // YYYY-MM
  txType: FinancialTxType;
  partner: string;
  market: string;
  grade: string;
  volumeKg: number;
  revenueMzn: number;
  costMzn: number;
  marginMzn: number;
  fxRateUsd: number;
  status: 'settled' | 'pending';
  createdAt?: string;
}

export interface WeatherForecast {
  currentTemp: number;
  humidity: number;
  windSpeed: number;
  precipitation: number;
  weatherCode: number;
  isLive: boolean;
  daily: {
    date: string;
    tempMax: number;
    tempMin: number;
    rainMm: number;
    rainProb: number;
    weatherCode: number;
  }[];
}
