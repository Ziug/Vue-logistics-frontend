<script setup lang="ts">
import {
  TrendingUp,
  Warehouse as WarehouseIcon,
  AlertTriangle,
  Boxes,
  PieChart,
  Calendar,
  Layers,
  ArrowUpRight,
  ShieldAlert,
  ArrowDownRight
} from 'lucide-vue-next';
import { useAnalyticsStore } from '../stores/useAnalyticsStore';
import { useInventoryStore } from '../stores/useInventoryStore';
import StockChartSvg from './StockChartSvg.vue';

const analyticsStore = useAnalyticsStore();
const inventoryStore = useInventoryStore();

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(amount);
}
</script>

<template>
  <div class="space-y-6">
    <!-- Section Header & Filters -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 p-5 rounded-2xl border border-slate-800">
      <div>
        <h1 class="text-xl font-extrabold text-white flex items-center gap-2">
          <TrendingUp class="w-6 h-6 text-indigo-400" />
          Складская Аналитика & Планирование Остатков
        </h1>
        <p class="text-xs text-slate-400 mt-1">
          Мониторинг затоваренности складов, ABC-анализ товарных категорий и прогноз точек перезаказа (ROP)
        </p>
      </div>

      <!-- Controls -->
      <div class="flex flex-wrap items-center gap-3">
        <!-- Warehouse Filter -->
        <div class="flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700 text-xs">
          <WarehouseIcon class="w-4 h-4 text-slate-400" />
          <select
            v-model="analyticsStore.selectedWarehouseId"
            class="bg-transparent text-slate-200 font-medium focus:outline-none cursor-pointer"
          >
            <option value="all" class="bg-slate-900 text-slate-200">Все склады (4)</option>
            <option
              v-for="wh in inventoryStore.warehouses"
              :key="wh.id"
              :value="wh.id"
              class="bg-slate-900 text-slate-200"
            >
              {{ wh.name }}
            </option>
          </select>
        </div>

        <!-- Timeframe Selector -->
        <div class="flex items-center p-1 bg-slate-800/80 rounded-xl border border-slate-700 text-xs">
          <button
            v-for="tf in (['7d', '30d', '90d', '1y'] as const)"
            :key="tf"
            type="button"
            class="px-2.5 py-1 rounded-lg font-medium transition-all"
            :class="analyticsStore.timeframe === tf ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'"
            @click="analyticsStore.timeframe = tf"
          >
            {{ tf === '7d' ? '7 дней' : tf === '30d' ? '30 дней' : tf === '90d' ? 'Квартал' : 'Год' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Top KPI Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- KPI 1 -->
      <div class="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl relative overflow-hidden">
        <div class="flex items-center justify-between mb-3">
          <span class="text-xs font-medium text-slate-400 uppercase tracking-wider">Стоимость остатков</span>
          <div class="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
            <Boxes class="w-5 h-5 text-indigo-400" />
          </div>
        </div>
        <div class="text-2xl font-extrabold text-white font-mono tracking-tight">
          {{ formatCurrency(inventoryStore.kpiSummary.totalValuationRub) }}
        </div>
        <div class="flex items-center gap-1.5 mt-2 text-xs font-semibold text-emerald-400">
          <ArrowUpRight class="w-4 h-4" />
          <span>+6.8% за последний месяц</span>
        </div>
      </div>

      <!-- KPI 2 -->
      <div class="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl relative overflow-hidden">
        <div class="flex items-center justify-between mb-3">
          <span class="text-xs font-medium text-slate-400 uppercase tracking-wider">Суммарный объем</span>
          <div class="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
            <WarehouseIcon class="w-5 h-5 text-cyan-400" />
          </div>
        </div>
        <div class="text-2xl font-extrabold text-white font-mono tracking-tight">
          {{ inventoryStore.kpiSummary.totalUnitsCount.toLocaleString('ru-RU') }} <span class="text-sm font-sans text-slate-400 font-normal">ед.</span>
        </div>
        <div class="flex items-center gap-1.5 mt-2 text-xs text-slate-400">
          <span>На 4 региональных складах</span>
        </div>
      </div>

      <!-- KPI 3 -->
      <div class="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl relative overflow-hidden">
        <div class="flex items-center justify-between mb-3">
          <span class="text-xs font-medium text-slate-400 uppercase tracking-wider">Дефицит & Риски</span>
          <div class="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
            <AlertTriangle class="w-5 h-5 text-amber-400" />
          </div>
        </div>
        <div class="text-2xl font-extrabold text-white font-mono tracking-tight">
          {{ inventoryStore.kpiSummary.lowStockCount + inventoryStore.kpiSummary.outOfStockCount }}
          <span class="text-sm font-sans text-slate-400 font-normal">SKU требую закуп</span>
        </div>
        <div class="flex items-center gap-1.5 mt-2 text-xs font-semibold text-amber-400">
          <span>{{ inventoryStore.kpiSummary.outOfStockCount }} позиций полностью Out-of-Stock</span>
        </div>
      </div>

      <!-- KPI 4 -->
      <div class="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl relative overflow-hidden">
        <div class="flex items-center justify-between mb-3">
          <span class="text-xs font-medium text-slate-400 uppercase tracking-wider">Средняя Маржа</span>
          <div class="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            <TrendingUp class="w-5 h-5 text-emerald-400" />
          </div>
        </div>
        <div class="text-2xl font-extrabold text-white font-mono tracking-tight">
          {{ inventoryStore.kpiSummary.avgMarginPercent }}%
        </div>
        <div class="flex items-center gap-1.5 mt-2 text-xs font-semibold text-emerald-400">
          <span>Рентабельность товарного запаса</span>
        </div>
      </div>
    </div>

    <!-- Charts Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Main Trend Line Chart -->
      <div class="lg:col-span-2 bg-slate-900/80 border border-slate-800 p-6 rounded-2xl">
        <div class="flex items-center justify-between mb-6">
          <div>
            <h2 class="text-base font-bold text-white flex items-center gap-2">
              <Calendar class="w-4 h-4 text-indigo-400" />
              Динамика суммарных остатков (ед.)
            </h2>
            <p class="text-xs text-slate-400 mt-0.5">Данные с FastAPI REST API /api/v1/analytics/stock-overview</p>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-300 text-xs font-mono border border-indigo-500/20">
            Live Stream
          </span>
        </div>

        <StockChartSvg type="line" :data="analyticsStore.stockHistory" :height="220" />
      </div>

      <!-- Category Share Donut -->
      <div class="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-base font-bold text-white flex items-center gap-2">
            <PieChart class="w-4 h-4 text-cyan-400" />
            Доля категорий (₽)
          </h2>
          <span class="text-xs text-slate-400">По стоимости</span>
        </div>

        <StockChartSvg type="donut" :data="analyticsStore.categoryValuation" />
      </div>
    </div>

    <!-- Warehouse Occupancy Bars & ABC Analysis -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Warehouse Capacity Bars -->
      <div class="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h2 class="text-base font-bold text-white flex items-center gap-2">
              <WarehouseIcon class="w-4 h-4 text-indigo-400" />
              Загруженность складов (%)
            </h2>
            <p class="text-xs text-slate-400">Лимиты вместимости и затоваренность</p>
          </div>
        </div>

        <StockChartSvg type="bar" :data="analyticsStore.warehouseOccupancyList" :height="190" />

        <div class="mt-6 space-y-3 pt-4 border-t border-slate-800">
          <div
            v-for="wh in analyticsStore.warehouseOccupancyList"
            :key="wh.id"
            class="flex items-center justify-between text-xs"
          >
            <div class="flex items-center gap-2">
              <span class="font-mono text-slate-400 font-bold w-14">{{ wh.code }}</span>
              <span class="text-slate-200 font-medium truncate max-w-[180px]">{{ wh.name }}</span>
            </div>
            <div class="flex items-center gap-3">
              <span class="font-mono text-slate-400">{{ wh.currentStockUnits.toLocaleString() }} / {{ wh.totalCapacityUnits.toLocaleString() }} ед.</span>
              <span
                class="font-mono font-bold px-2 py-0.5 rounded text-[11px]"
                :class="wh.occupancyPercent > 90 ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'bg-slate-800 text-indigo-300'"
              >
                {{ wh.occupancyPercent }}%
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- ABC Analysis Matrix -->
      <div class="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between mb-4">
            <div>
              <h2 class="text-base font-bold text-white flex items-center gap-2">
                <Layers class="w-4 h-4 text-amber-400" />
                ABC-анализ номенклатуры
              </h2>
              <p class="text-xs text-slate-400">Классификация по вкладу в оборот</p>
            </div>
            <span class="text-xs font-mono text-slate-400">Правило Парето 80/20</span>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="border-b border-slate-800 text-slate-400 font-medium uppercase tracking-wider">
                  <th class="py-2.5 px-2">Группа</th>
                  <th class="py-2.5 px-2">Категория</th>
                  <th class="py-2.5 px-2 text-right">Доля %</th>
                  <th class="py-2.5 px-2 text-right">SKU</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60 font-sans">
                <tr v-for="item in analyticsStore.abcAnalysis" :key="item.category" class="hover:bg-slate-800/40">
                  <td class="py-2.5 px-2">
                    <span
                      class="px-2 py-0.5 rounded font-mono font-bold text-[10px]"
                      :class="item.group === 'A' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' : item.group === 'B' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-slate-800 text-slate-400'"
                    >
                      Группа {{ item.group }}
                    </span>
                  </td>
                  <td class="py-2.5 px-2 text-slate-200 font-medium truncate max-w-[160px]">
                    {{ item.category }}
                  </td>
                  <td class="py-2.5 px-2 text-right font-mono font-bold text-indigo-400">
                    {{ item.revenueSharePercent }}%
                  </td>
                  <td class="py-2.5 px-2 text-right font-mono text-slate-300">
                    {{ item.skuCount }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="mt-4 p-3 bg-indigo-950/40 border border-indigo-800/40 rounded-xl text-xs text-indigo-300">
          💡 <strong>Вывод алгоритма:</strong> Товары Группы А генерируют 70.7% стоимости складов. Рекомендуется включить авто-закупку при достижении ROP порога.
        </div>
      </div>
    </div>

    <!-- Critical Low Stock Alerts Table -->
    <div class="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl">
      <div class="flex items-center justify-between mb-4">
        <div>
          <h2 class="text-base font-bold text-white flex items-center gap-2">
            <ShieldAlert class="w-5 h-5 text-rose-400" />
            Прогноз Out-of-Stock & Рекомендации Закупок
          </h2>
          <p class="text-xs text-slate-400">Товары с критически низким остатком относительно порога минимального запаса</p>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead>
            <tr class="border-b border-slate-800 text-slate-400 font-medium uppercase tracking-wider">
              <th class="py-3 px-3">Товар & SKU</th>
              <th class="py-3 px-3">Категория</th>
              <th class="py-3 px-3 text-right">Текущий остаток</th>
              <th class="py-3 px-3 text-right">Мин. Порог</th>
              <th class="py-3 px-3 text-center">Дней до нуля</th>
              <th class="py-3 px-3 text-right">Рекомендуемый закуп</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/60 font-sans">
            <tr
              v-for="alert in analyticsStore.lowStockAlerts"
              :key="alert.product.id"
              class="hover:bg-slate-800/40"
            >
              <td class="py-3 px-3">
                <div class="font-bold text-slate-200">{{ alert.product.name }}</div>
                <div class="font-mono text-[11px] text-indigo-400">{{ alert.product.sku }}</div>
              </td>
              <td class="py-3 px-3 text-slate-400">
                {{ alert.product.categoryName }}
              </td>
              <td class="py-3 px-3 text-right font-mono font-bold" :class="alert.product.totalStock === 0 ? 'text-rose-400' : 'text-amber-400'">
                {{ alert.product.totalStock }} {{ alert.product.unit }}
              </td>
              <td class="py-3 px-3 text-right font-mono text-slate-400">
                {{ alert.product.minStockLevel }} {{ alert.product.unit }}
              </td>
              <td class="py-3 px-3 text-center">
                <span
                  class="px-2.5 py-1 rounded-full font-mono font-bold text-[10px]"
                  :class="alert.urgency === 'CRITICAL' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'"
                >
                  {{ alert.daysRemaining === 0 ? 'УЖЕ 0 ДНЕЙ' : `~${alert.daysRemaining} дней` }}
                </span>
              </td>
              <td class="py-3 px-3 text-right">
                <button
                  type="button"
                  class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs font-mono transition-colors"
                  @click="inventoryStore.adjustWarehouseStock(alert.product.id, 'wh-msk-1', alert.product.totalStock + alert.recommendedReorderQty)"
                >
                  Заказать +{{ alert.recommendedReorderQty }} {{ alert.product.unit }}
                </button>
              </td>
            </tr>
            <tr v-if="!analyticsStore.lowStockAlerts.length">
              <td colspan="6" class="py-8 text-center text-slate-500 italic">
                Все товары находятся в пределах безопасной нормы запасов.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
