export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock' | 'overstocked';

export type CategorySlug = 'electronics' | 'auto' | 'construction' | 'clothing' | 'food' | 'chemicals';

export interface WarehouseStock {
  warehouseId: string;
  warehouseName: string;
  quantity: number;
  reserved: number;
  maxCapacity: number;
  locationRack: string; // e.g. "A-12-04"
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: CategorySlug;
  categoryName: string;
  supplier: string;
  barcode: string;
  unit: 'шт' | 'кг' | 'м' | 'уп' | 'л';
  costPrice: number;       // Закупочная цена (₽)
  sellingPrice: number;    // Цена реализации (₽)
  marginPercent: number;   // Авто-расчет маржинальности (%)
  totalStock: number;      // Суммарный остаток по всем складам
  reservedStock: number;   // Зарезервировано под заказы
  minStockLevel: number;   // Порог минимального остатка для алерта
  status: StockStatus;
  warehouseStocks: WarehouseStock[];
  updatedAt: string;
  description?: string;
  imageUrl?: string;
}

export interface Warehouse {
  id: string;
  name: string;
  code: string;
  city: string;
  address: string;
  totalCapacityUnits: number;
  currentStockUnits: number;
  occupancyPercent: number;
  lowStockItemsCount: number;
  status: 'active' | 'maintenance' | 'full';
  manager: string;
}

export interface Category {
  id: string;
  slug: CategorySlug;
  name: string;
  productCount: number;
  totalValueRub: number;
  colorHex: string;
}

export interface ProductFilterState {
  search: string;
  category: CategorySlug | 'all';
  warehouseId: string | 'all';
  status: StockStatus | 'all';
  minPrice: number | null;
  maxPrice: number | null;
  sortBy: 'name' | 'sku' | 'totalStock' | 'costPrice' | 'sellingPrice' | 'marginPercent' | 'updatedAt';
  sortOrder: 'asc' | 'desc';
  page: number;
  perPage: number;
}

export type BatchActionType = 'delete' | 'change_status' | 'reorder' | 'change_category' | 'export_csv';

export interface BatchOperation {
  type: BatchActionType;
  targetProductIds: string[];
  newStatus?: StockStatus;
  newCategory?: CategorySlug;
  title: string;
  description: string;
}

export interface StockHistoryPoint {
  date: string;
  label: string;
  totalUnits: number;
  totalValueMillionRub: number;
  moscowUnits: number;
  spbUnits: number;
  almatyUnits: number;
  expressUnits: number;
  reordersCount: number;
}

export interface AbcItem {
  category: string;
  group: 'A' | 'B' | 'C';
  revenueSharePercent: number;
  skuCount: number;
  cumulativePercent: number;
  recommendation: string;
}

export interface FastApiEndpoint {
  id: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  path: string;
  summary: string;
  tag: 'Analytics' | 'Products' | 'Warehouses' | 'Batch';
  requestBodySample?: object;
  responseBodySample: object;
  statusCodes: number[];
  description: string;
}

export interface NetworkLog {
  id: string;
  timestamp: string;
  method: string;
  url: string;
  status: number;
  durationMs: number;
  requestPayload?: any;
  responsePayload?: any;
}

export interface VitestCase {
  id: string;
  suite: string;
  name: string;
  status: 'passed' | 'failed' | 'running' | 'pending';
  durationMs: number;
  assertion: string;
  errorMessage?: string;
}

export interface VitestSuiteResult {
  suiteName: string;
  totalTests: number;
  passedCount: number;
  failedCount: number;
  durationMs: number;
  coveragePercent: number;
  tests: VitestCase[];
}
