<script setup lang="ts">
import { ref } from 'vue';
import {
  Smartphone,
  BarChart3,
  Package,
  Plus,
  Search,
  Filter,
  Warehouse,
  AlertTriangle,
  TrendingUp,
  X,
  ChevronRight,
  Boxes
} from 'lucide-vue-next';
import { useInventoryStore } from '../stores/useInventoryStore';
import { useAnalyticsStore } from '../stores/useAnalyticsStore';
import { Product } from '../types/inventory';

const inventoryStore = useInventoryStore();
const analyticsStore = useAnalyticsStore();

const activeMobileScreen = ref<'analytics' | 'catalog' | 'detail'>('catalog');
const selectedMobileProduct = ref<Product | null>(inventoryStore.products[0] || null);
const mobileSearch = ref('');

function formatCurrency(num: number) {
  return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(num);
}
</script>

<template>
  <div class="flex flex-col items-center justify-center p-4 sm:p-8 space-y-6">
    <!-- Header info -->
    <div class="text-center max-w-xl">
      <span class="px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 text-xs font-mono border border-indigo-500/20">
        Задача #5 — Мобильный Веб-Интерфейс
      </span>
      <h2 class="text-xl font-extrabold text-white mt-2">
        Адаптированные Экраны для Мобильных Смартфонов
      </h2>
      <p class="text-xs text-slate-400 mt-1">
        Симулятор мобильного устройства (Touch Target &gt; 44px, карточный адаптивный вид, удобный свайп и быстрый ввод остатков)
      </p>

      <!-- Screen Switcher Tabs -->
      <div class="flex items-center justify-center gap-2 mt-4">
        <button
          type="button"
          class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all"
          :class="activeMobileScreen === 'catalog' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-800 text-slate-400 hover:text-slate-200'"
          @click="activeMobileScreen = 'catalog'"
        >
          1. Мобильный Каталог
        </button>
        <button
          type="button"
          class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all"
          :class="activeMobileScreen === 'analytics' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-800 text-slate-400 hover:text-slate-200'"
          @click="activeMobileScreen = 'analytics'"
        >
          2. Аналитика & KPI
        </button>
        <button
          type="button"
          class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all"
          :class="activeMobileScreen === 'detail' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-800 text-slate-400 hover:text-slate-200'"
          @click="activeMobileScreen = 'detail'"
        >
          3. Карточка Товара
        </button>
      </div>
    </div>

    <!-- Smartphone Device Frame Mockup -->
    <div class="w-[380px] h-[720px] bg-slate-950 rounded-[48px] border-[10px] border-slate-800 shadow-2xl relative overflow-hidden flex flex-col justify-between ring-1 ring-slate-700/50">
      <!-- Phone Notch / Camera Pill -->
      <div class="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-900 rounded-b-2xl z-30 flex items-center justify-center">
        <div class="w-3 h-3 rounded-full bg-slate-950 border border-slate-800"></div>
      </div>

      <!-- App Header Bar inside Phone -->
      <div class="pt-8 px-4 pb-3 bg-slate-900 border-b border-slate-800/80 flex items-center justify-between z-20 shrink-0">
        <div class="flex items-center gap-2">
          <div class="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Boxes class="w-4 h-4 text-white" />
          </div>
          <span class="font-extrabold text-sm text-white tracking-tight">LogiStock Mobile</span>
        </div>
        <span class="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
          FastAPI Online
        </span>
      </div>

      <!-- Mobile Content Viewport -->
      <div class="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar text-xs">
        <!-- Screen 1: Mobile Catalog -->
        <div v-if="activeMobileScreen === 'catalog'" class="space-y-3">
          <!-- Mobile Search -->
          <div class="relative">
            <Search class="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              v-model="mobileSearch"
              type="text"
              placeholder="Поиск товара или SKU..."
              class="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-xs"
            />
          </div>

          <!-- Mobile Product Cards List -->
          <div class="space-y-2.5">
            <div
              v-for="p in inventoryStore.products"
              :key="p.id"
              class="p-3 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col gap-2 active:scale-[0.99] transition-transform cursor-pointer"
              @click="selectedMobileProduct = p; activeMobileScreen = 'detail'"
            >
              <div class="flex items-start justify-between gap-2">
                <div>
                  <div class="font-mono text-[10px] text-indigo-400 font-bold">{{ p.sku }}</div>
                  <div class="font-bold text-slate-100 text-xs line-clamp-1 mt-0.5">{{ p.name }}</div>
                </div>
                <span
                  class="px-2 py-0.5 rounded text-[9px] font-bold shrink-0"
                  :class="p.status === 'in_stock' ? 'bg-emerald-500/20 text-emerald-300' : p.status === 'low_stock' ? 'bg-amber-500/20 text-amber-300' : 'bg-rose-500/20 text-rose-300'"
                >
                  {{ p.totalStock }} {{ p.unit }}
                </span>
              </div>

              <div class="flex items-center justify-between text-[11px] pt-1 border-t border-slate-800/60">
                <span class="text-slate-400">{{ p.categoryName }}</span>
                <div class="flex items-center gap-2">
                  <span class="font-mono font-bold text-white">{{ formatCurrency(p.sellingPrice) }}</span>
                  <!-- Mobile Quick Increment Button -->
                  <button
                    type="button"
                    class="p-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white shrink-0 active:scale-95"
                    title="Принять +10 ед"
                    @click.stop="inventoryStore.adjustWarehouseStock(p.id, 'wh-msk-1', p.totalStock + 10)"
                  >
                    <Plus class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Screen 2: Mobile Analytics -->
        <div v-else-if="activeMobileScreen === 'analytics'" class="space-y-3">
          <div class="p-4 bg-slate-900 border border-slate-800 rounded-2xl">
            <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Складские Остатки</div>
            <div class="text-xl font-mono font-extrabold text-white">
              {{ formatCurrency(inventoryStore.kpiSummary.totalValuationRub) }}
            </div>
            <div class="text-[10px] text-emerald-400 font-bold mt-1">
              +6.8% к прошлому месяцу
            </div>
          </div>

          <!-- Warehouses occupancy progress bars -->
          <div class="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
            <div class="font-bold text-slate-200">Загрузка складов:</div>
            <div v-for="wh in analyticsStore.warehouseOccupancyList" :key="wh.id" class="space-y-1">
              <div class="flex justify-between text-[11px]">
                <span class="text-slate-300 font-medium">{{ wh.code }} ({{ wh.city }})</span>
                <span class="font-mono font-bold text-indigo-300">{{ wh.occupancyPercent }}%</span>
              </div>
              <div class="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                <div
                  class="h-full rounded-full transition-all duration-500"
                  :class="wh.occupancyPercent > 90 ? 'bg-rose-500' : 'bg-indigo-500'"
                  :style="{ width: `${wh.occupancyPercent}%` }"
                ></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Screen 3: Mobile Detail Screen -->
        <div v-else-if="activeMobileScreen === 'detail' && selectedMobileProduct" class="space-y-3">
          <button
            type="button"
            class="text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1 text-[11px]"
            @click="activeMobileScreen = 'catalog'"
          >
            ← Назад в каталог
          </button>

          <div class="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
            <div>
              <div class="font-mono text-xs font-bold text-indigo-400">{{ selectedMobileProduct.sku }}</div>
              <h3 class="text-sm font-extrabold text-white mt-1">{{ selectedMobileProduct.name }}</h3>
              <p class="text-[11px] text-slate-400 mt-1">Поставщик: {{ selectedMobileProduct.supplier }}</p>
            </div>

            <div class="p-3 bg-slate-950 rounded-xl flex items-center justify-between font-mono">
              <div>
                <div class="text-[10px] text-slate-500">Цена Продажи</div>
                <div class="text-sm font-bold text-emerald-400">{{ formatCurrency(selectedMobileProduct.sellingPrice) }}</div>
              </div>
              <div class="text-right">
                <div class="text-[10px] text-slate-500">Суммарный Остаток</div>
                <div class="text-sm font-bold text-white">{{ selectedMobileProduct.totalStock }} {{ selectedMobileProduct.unit }}</div>
              </div>
            </div>

            <!-- Per-warehouse breakdown -->
            <div class="space-y-2 pt-2 border-t border-slate-800">
              <div class="font-bold text-slate-300 text-[11px]">Остатки по складам:</div>
              <div
                v-for="ws in selectedMobileProduct.warehouseStocks"
                :key="ws.warehouseId"
                class="flex justify-between items-center text-[11px] py-1 border-b border-slate-800/40 last:border-0"
              >
                <span class="text-slate-400">{{ ws.warehouseName }}:</span>
                <span class="font-mono font-bold text-indigo-300">{{ ws.quantity }} {{ selectedMobileProduct.unit }}</span>
              </div>
            </div>

            <button
              type="button"
              class="w-full py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-transform"
              @click="inventoryStore.adjustWarehouseStock(selectedMobileProduct.id, 'wh-msk-1', selectedMobileProduct.totalStock + 20)"
            >
              <Plus class="w-4 h-4" />
              <span>Пополнить остаток +20 ед</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Phone Bottom Mobile Navigation Bar -->
      <div class="p-2 bg-slate-900 border-t border-slate-800/80 flex items-center justify-around z-20 shrink-0">
        <button
          type="button"
          class="flex flex-col items-center gap-1 text-[10px] font-medium"
          :class="activeMobileScreen === 'catalog' ? 'text-indigo-400' : 'text-slate-500'"
          @click="activeMobileScreen = 'catalog'"
        >
          <Package class="w-4 h-4" />
          <span>Каталог</span>
        </button>
        <button
          type="button"
          class="flex flex-col items-center gap-1 text-[10px] font-medium"
          :class="activeMobileScreen === 'analytics' ? 'text-indigo-400' : 'text-slate-500'"
          @click="activeMobileScreen = 'analytics'"
        >
          <BarChart3 class="w-4 h-4" />
          <span>Аналитика</span>
        </button>
        <button
          type="button"
          class="flex flex-col items-center gap-1 text-[10px] font-medium"
          :class="activeMobileScreen === 'detail' ? 'text-indigo-400' : 'text-slate-500'"
          @click="activeMobileScreen = 'detail'"
        >
          <Warehouse class="w-4 h-4" />
          <span>Склады</span>
        </button>
      </div>
    </div>
  </div>
</template>
