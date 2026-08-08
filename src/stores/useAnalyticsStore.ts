import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { MOCK_STOCK_HISTORY, MOCK_ABC_ANALYSIS } from '../data/mockData';
import { useInventoryStore } from './useInventoryStore';

export const useAnalyticsStore = defineStore('analytics', () => {
  const timeframe = ref<'7d' | '30d' | '90d' | '1y'>('30d');
  const selectedWarehouseId = ref<string>('all');

  const inventoryStore = useInventoryStore();

  const stockHistory = ref(MOCK_STOCK_HISTORY);
  const abcAnalysis = ref(MOCK_ABC_ANALYSIS);

  // Warehouse Capacity Breakdown
  const warehouseOccupancyList = computed(() => {
    return inventoryStore.warehouses.map(wh => {
      // Calculate real stock units for this warehouse from products
      let realUnits = 0;
      inventoryStore.products.forEach(p => {
        const ws = p.warehouseStocks.find(w => w.warehouseId === wh.id);
        if (ws) realUnits += ws.quantity;
      });

      const occupancyPercent = Math.round((realUnits / wh.totalCapacityUnits) * 1000) / 10;
      return {
        ...wh,
        currentStockUnits: realUnits,
        occupancyPercent
      };
    });
  });

  // Category Stock Valuation
  const categoryValuation = computed(() => {
    const map = new Map<string, { name: string; slug: string; totalValuationRub: number; totalUnits: number; colorHex: string }>();

    inventoryStore.categories.forEach(cat => {
      map.set(cat.slug, {
        name: cat.name,
        slug: cat.slug,
        totalValuationRub: 0,
        totalUnits: 0,
        colorHex: cat.colorHex
      });
    });

    inventoryStore.products.forEach(p => {
      const entry = map.get(p.category);
      if (entry) {
        entry.totalValuationRub += p.totalStock * p.sellingPrice;
        entry.totalUnits += p.totalStock;
      }
    });

    const list = Array.from(map.values());
    const grandTotalValuation = list.reduce((sum, item) => sum + item.totalValuationRub, 0) || 1;

    return list.map(item => ({
      ...item,
      sharePercent: Math.round((item.totalValuationRub / grandTotalValuation) * 1000) / 10
    })).sort((a, b) => b.totalValuationRub - a.totalValuationRub);
  });

  // Low stock forecast & re-stock priority alerts
  const lowStockAlerts = computed(() => {
    return inventoryStore.products
      .filter(p => p.status === 'low_stock' || p.status === 'out_of_stock')
      .map(p => {
        // Estimate run rate and days until stock out
        const estimatedDailyConsumption = Math.max(1, Math.round(p.minStockLevel / 7));
        const daysRemaining = p.totalStock > 0 ? Math.floor(p.totalStock / estimatedDailyConsumption) : 0;
        const recommendedReorderQty = Math.max(50, p.minStockLevel * 3 - p.totalStock);

        return {
          product: p,
          daysRemaining,
          recommendedReorderQty,
          urgency: p.status === 'out_of_stock' ? 'CRITICAL' : daysRemaining < 3 ? 'HIGH' : 'MEDIUM'
        };
      })
      .sort((a, b) => a.daysRemaining - b.daysRemaining);
  });

  return {
    timeframe,
    selectedWarehouseId,
    stockHistory,
    abcAnalysis,
    warehouseOccupancyList,
    categoryValuation,
    lowStockAlerts
  };
});
