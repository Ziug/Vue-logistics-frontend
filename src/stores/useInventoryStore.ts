import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import {
  Product,
  Warehouse,
  Category,
  ProductFilterState,
  BatchOperation,
  StockStatus,
  CategorySlug
} from '../types/inventory';
import { INITIAL_PRODUCTS, INITIAL_WAREHOUSES, INITIAL_CATEGORIES } from '../data/mockData';
import { validateProductForm } from '../utils/validation';

export const useInventoryStore = defineStore('inventory', () => {
  // State
  const products = ref<Product[]>(JSON.parse(localStorage.getItem('logistock_products') || 'null') || INITIAL_PRODUCTS);
  const warehouses = ref<Warehouse[]>(INITIAL_WAREHOUSES);
  const categories = ref<Category[]>(INITIAL_CATEGORIES);
  const selectedProductIds = ref<string[]>([]);
  const isLoading = ref<boolean>(false);

  // Filter State
  const filters = ref<ProductFilterState>({
    search: '',
    category: 'all',
    warehouseId: 'all',
    status: 'all',
    minPrice: null,
    maxPrice: null,
    sortBy: 'updatedAt',
    sortOrder: 'desc',
    page: 1,
    perPage: 6
  });

  // Save to local storage on changes
  const persistProducts = () => {
    localStorage.setItem('logistock_products', JSON.stringify(products.value));
  };

  // Helper to re-calculate status based on total stock and min level
  const deriveStockStatus = (totalStock: number, minLevel: number): StockStatus => {
    if (totalStock === 0) return 'out_of_stock';
    if (totalStock <= minLevel) return 'low_stock';
    if (totalStock >= minLevel * 5) return 'overstocked';
    return 'in_stock';
  };

  // Computed: Filtered & Sorted Products List
  const filteredProducts = computed(() => {
    return products.value.filter(p => {
      // 1. Search Query (SKU, Name, Supplier, Barcode)
      if (filters.value.search.trim()) {
        const query = filters.value.search.trim().toLowerCase();
        const matchesSku = p.sku.toLowerCase().includes(query);
        const matchesName = p.name.toLowerCase().includes(query);
        const matchesSupplier = p.supplier.toLowerCase().includes(query);
        const matchesBarcode = p.barcode.includes(query);
        if (!matchesSku && !matchesName && !matchesSupplier && !matchesBarcode) {
          return false;
        }
      }

      // 2. Category Filter
      if (filters.value.category !== 'all' && p.category !== filters.value.category) {
        return false;
      }

      // 3. Warehouse Filter
      if (filters.value.warehouseId !== 'all') {
        const whStock = p.warehouseStocks.find(w => w.warehouseId === filters.value.warehouseId);
        if (!whStock || whStock.quantity <= 0) {
          return false;
        }
      }

      // 4. Stock Status Filter
      if (filters.value.status !== 'all' && p.status !== filters.value.status) {
        return false;
      }

      // 5. Price Bounds
      if (filters.value.minPrice !== null && p.sellingPrice < filters.value.minPrice) {
        return false;
      }
      if (filters.value.maxPrice !== null && p.sellingPrice > filters.value.maxPrice) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      const field = filters.value.sortBy;
      const order = filters.value.sortOrder === 'asc' ? 1 : -1;

      if (field === 'name') return a.name.localeCompare(b.name, 'ru') * order;
      if (field === 'sku') return a.sku.localeCompare(b.sku) * order;
      if (field === 'totalStock') return (a.totalStock - b.totalStock) * order;
      if (field === 'costPrice') return (a.costPrice - b.costPrice) * order;
      if (field === 'sellingPrice') return (a.sellingPrice - b.sellingPrice) * order;
      if (field === 'marginPercent') return (a.marginPercent - b.marginPercent) * order;
      if (field === 'updatedAt') return (new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()) * order;

      return 0;
    });
  });

  // Computed: Paginated Results
  const totalFilteredCount = computed(() => filteredProducts.value.length);
  const totalPages = computed(() => Math.ceil(totalFilteredCount.value / filters.value.perPage) || 1);

  const paginatedProducts = computed(() => {
    const start = (filters.value.page - 1) * filters.value.perPage;
    return filteredProducts.value.slice(start, start + filters.value.perPage);
  });

  // Computed KPI Summary
  const kpiSummary = computed(() => {
    const totalItemsCount = products.value.length;
    const totalUnitsCount = products.value.reduce((sum, p) => sum + p.totalStock, 0);
    const totalValuationRub = products.value.reduce((sum, p) => sum + (p.totalStock * p.sellingPrice), 0);
    const lowStockCount = products.value.filter(p => p.status === 'low_stock').length;
    const outOfStockCount = products.value.filter(p => p.status === 'out_of_stock').length;
    const avgMarginPercent = Math.round(
      products.value.reduce((sum, p) => sum + p.marginPercent, 0) / (products.value.length || 1)
    );

    return {
      totalItemsCount,
      totalUnitsCount,
      totalValuationRub,
      lowStockCount,
      outOfStockCount,
      avgMarginPercent
    };
  });

  // Selection computed helpers
  const isAllSelected = computed(() => {
    if (paginatedProducts.value.length === 0) return false;
    return paginatedProducts.value.every(p => selectedProductIds.value.includes(p.id));
  });

  // Actions
  function toggleProductSelection(id: string) {
    const index = selectedProductIds.value.indexOf(id);
    if (index > -1) {
      selectedProductIds.value.splice(index, 1);
    } else {
      selectedProductIds.value.push(id);
    }
  }

  function toggleSelectAllCurrentPage() {
    if (isAllSelected.value) {
      const pageIds = paginatedProducts.value.map(p => p.id);
      selectedProductIds.value = selectedProductIds.value.filter(id => !pageIds.includes(id));
    } else {
      paginatedProducts.value.forEach(p => {
        if (!selectedProductIds.value.includes(p.id)) {
          selectedProductIds.value.push(p.id);
        }
      });
    }
  }

  function clearSelection() {
    selectedProductIds.value = [];
  }

  function setSort(field: ProductFilterState['sortBy']) {
    if (filters.value.sortBy === field) {
      filters.value.sortOrder = filters.value.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      filters.value.sortBy = field;
      filters.value.sortOrder = 'desc';
    }
    filters.value.page = 1;
  }

  function setPage(p: number) {
    if (p >= 1 && p <= totalPages.value) {
      filters.value.page = p;
    }
  }

  function resetFilters() {
    filters.value = {
      search: '',
      category: 'all',
      warehouseId: 'all',
      status: 'all',
      minPrice: null,
      maxPrice: null,
      sortBy: 'updatedAt',
      sortOrder: 'desc',
      page: 1,
      perPage: 6
    };
  }

  // CRUD Actions
  function addProduct(payload: Omit<Product, 'id' | 'updatedAt' | 'totalStock' | 'marginPercent' | 'status'> & { id?: string }) {
    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const newId = payload.id || `prd-${Date.now().toString().slice(-4)}`;

    const totalStock = payload.warehouseStocks.reduce((sum, ws) => sum + ws.quantity, 0);
    const marginPercent = payload.sellingPrice > 0
      ? Math.round(((payload.sellingPrice - payload.costPrice) / payload.sellingPrice) * 1000) / 10
      : 0;
    const status = deriveStockStatus(totalStock, payload.minStockLevel);

    const categoryObj = categories.value.find(c => c.slug === payload.category);

    const newProduct: Product = {
      ...payload,
      id: newId,
      categoryName: categoryObj ? categoryObj.name : payload.category,
      totalStock,
      marginPercent,
      status,
      updatedAt: now
    };

    products.value.unshift(newProduct);
    persistProducts();
    return newProduct;
  }

  function updateProduct(id: string, payload: Partial<Product>) {
    const index = products.value.findIndex(p => p.id === id);
    if (index === -1) return null;

    const existing = products.value[index];
    const updatedWarehouseStocks = payload.warehouseStocks || existing.warehouseStocks;
    const totalStock = updatedWarehouseStocks.reduce((sum, ws) => sum + ws.quantity, 0);
    const costPrice = payload.costPrice !== undefined ? payload.costPrice : existing.costPrice;
    const sellingPrice = payload.sellingPrice !== undefined ? payload.sellingPrice : existing.sellingPrice;
    const minStockLevel = payload.minStockLevel !== undefined ? payload.minStockLevel : existing.minStockLevel;

    const marginPercent = sellingPrice > 0
      ? Math.round(((sellingPrice - costPrice) / sellingPrice) * 1000) / 10
      : 0;
    const status = deriveStockStatus(totalStock, minStockLevel);

    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);

    const categorySlug = payload.category || existing.category;
    const categoryObj = categories.value.find(c => c.slug === categorySlug);

    const updatedProduct: Product = {
      ...existing,
      ...payload,
      categoryName: categoryObj ? categoryObj.name : existing.categoryName,
      totalStock,
      marginPercent,
      status,
      updatedAt: now
    };

    products.value[index] = updatedProduct;
    persistProducts();
    return updatedProduct;
  }

  function deleteProduct(id: string) {
    products.value = products.value.filter(p => p.id !== id);
    selectedProductIds.value = selectedProductIds.value.filter(selectedId => selectedId !== id);
    persistProducts();
  }

  function executeBatchAction(op: BatchOperation) {
    if (op.type === 'delete') {
      products.value = products.value.filter(p => !op.targetProductIds.includes(p.id));
      selectedProductIds.value = [];
    } else if (op.type === 'change_status' && op.newStatus) {
      products.value.forEach(p => {
        if (op.targetProductIds.includes(p.id)) {
          p.status = op.newStatus!;
          p.updatedAt = new Date().toISOString().replace('T', ' ').substring(0, 16);
        }
      });
      selectedProductIds.value = [];
    } else if (op.type === 'change_category' && op.newCategory) {
      const categoryObj = categories.value.find(c => c.slug === op.newCategory);
      products.value.forEach(p => {
        if (op.targetProductIds.includes(p.id)) {
          p.category = op.newCategory!;
          if (categoryObj) p.categoryName = categoryObj.name;
          p.updatedAt = new Date().toISOString().replace('T', ' ').substring(0, 16);
        }
      });
      selectedProductIds.value = [];
    }
    persistProducts();
  }

  function adjustWarehouseStock(productId: string, warehouseId: string, newQty: number) {
    const product = products.value.find(p => p.id === productId);
    if (!product) return;

    const whStock = product.warehouseStocks.find(w => w.warehouseId === warehouseId);
    if (whStock) {
      whStock.quantity = Math.max(0, newQty);
    } else {
      const wh = warehouses.value.find(w => w.id === warehouseId);
      product.warehouseStocks.push({
        warehouseId,
        warehouseName: wh ? wh.name : warehouseId,
        quantity: Math.max(0, newQty),
        reserved: 0,
        maxCapacity: 100,
        locationRack: 'A-01-01'
      });
    }

    product.totalStock = product.warehouseStocks.reduce((s, w) => s + w.quantity, 0);
    product.status = deriveStockStatus(product.totalStock, product.minStockLevel);
    product.updatedAt = new Date().toISOString().replace('T', ' ').substring(0, 16);
    persistProducts();
  }

  function restoreInitialData() {
    products.value = [...INITIAL_PRODUCTS];
    localStorage.removeItem('logistock_products');
    resetFilters();
    clearSelection();
  }

  return {
    products,
    warehouses,
    categories,
    selectedProductIds,
    isLoading,
    filters,
    filteredProducts,
    paginatedProducts,
    totalFilteredCount,
    totalPages,
    kpiSummary,
    isAllSelected,
    toggleProductSelection,
    toggleSelectAllCurrentPage,
    clearSelection,
    setSort,
    setPage,
    resetFilters,
    addProduct,
    updateProduct,
    deleteProduct,
    executeBatchAction,
    adjustWarehouseStock,
    restoreInitialData
  };
});
