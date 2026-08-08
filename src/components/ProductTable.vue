<script setup lang="ts">
import { ref, computed } from 'vue';
import {
  Search,
  Filter,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Edit,
  Trash2,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Download,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Package,
  Layers,
  Plus,
  Minus,
  X,
  Warehouse
} from 'lucide-vue-next';
import { useInventoryStore } from '../stores/useInventoryStore';
import { Product, BatchActionType, StockStatus, CategorySlug } from '../types/inventory';

const inventoryStore = useInventoryStore();

const emit = defineEmits<{
  (e: 'editProduct', product: Product): void;
  (e: 'triggerBatchConfirm', action: BatchActionType, payload?: any): void;
  (e: 'triggerDeleteConfirm', product: Product): void;
}>();

const showQuickStockPopover = ref<string | null>(null);
const quickAddQty = ref<number>(10);

function formatCurrency(val: number) {
  return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(val);
}

function handleBatchStatusChange(e: Event) {
  const target = e.target as HTMLSelectElement;
  if (!target.value) return;
  emit('triggerBatchConfirm', 'change_status', { newStatus: target.value as StockStatus });
  target.value = '';
}

function handleBatchCategoryChange(e: Event) {
  const target = e.target as HTMLSelectElement;
  if (!target.value) return;
  emit('triggerBatchConfirm', 'change_category', { newCategory: target.value as CategorySlug });
  target.value = '';
}

function exportSelectedToCsv() {
  const selectedProducts = inventoryStore.products.filter(p => inventoryStore.selectedProductIds.includes(p.id));
  if (!selectedProducts.length) return;

  const headers = ['SKU', 'Наименование', 'Категория', 'Штрихкод', 'Ед', 'Закупка (руб)', 'Продажа (руб)', 'Маржа %', 'Остаток', 'Статус'];
  const rows = selectedProducts.map(p => [
    p.sku,
    `"${p.name.replace(/"/g, '""')}"`,
    p.categoryName,
    p.barcode,
    p.unit,
    p.costPrice,
    p.sellingPrice,
    p.marginPercent,
    p.totalStock,
    p.status
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `logistock_export_${new Date().toISOString().substring(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
</script>

<template>
  <div class="space-y-4">
    <!-- Filter Toolbar -->
    <div class="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl space-y-3">
      <!-- Search and Quick Category Tabs -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <!-- Search Input -->
        <div class="relative flex-1">
          <Search class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            v-model="inventoryStore.filters.search"
            type="text"
            placeholder="Поиск по SKU, названию, штрихкоду или поставщику..."
            class="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
          />
          <button
            v-if="inventoryStore.filters.search"
            type="button"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
            @click="inventoryStore.filters.search = ''"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Filter Dropdowns -->
        <div class="flex flex-wrap items-center gap-2 text-xs">
          <!-- Category Select -->
          <div class="flex items-center gap-1.5 bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl text-slate-300">
            <Filter class="w-3.5 h-3.5 text-slate-400" />
            <select
              v-model="inventoryStore.filters.category"
              class="bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="all" class="bg-slate-900 text-slate-200">Все категории ({{ inventoryStore.categories.length }})</option>
              <option
                v-for="cat in inventoryStore.categories"
                :key="cat.id"
                :value="cat.slug"
                class="bg-slate-900 text-slate-200"
              >
                {{ cat.name }}
              </option>
            </select>
          </div>

          <!-- Warehouse Select -->
          <div class="flex items-center gap-1.5 bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl text-slate-300">
            <Warehouse class="w-3.5 h-3.5 text-slate-400" />
            <select
              v-model="inventoryStore.filters.warehouseId"
              class="bg-transparent focus:outline-none cursor-pointer"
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

          <!-- Reset Button -->
          <button
            type="button"
            class="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
            @click="inventoryStore.resetFilters"
          >
            Сбросить
          </button>
        </div>
      </div>

      <!-- Stock Status Chips -->
      <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1 text-xs">
        <button
          type="button"
          class="px-3 py-1.5 rounded-lg font-medium transition-all shrink-0"
          :class="inventoryStore.filters.status === 'all' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'"
          @click="inventoryStore.filters.status = 'all'"
        >
          Все позиции
        </button>
        <button
          type="button"
          class="px-3 py-1.5 rounded-lg font-medium transition-all shrink-0 flex items-center gap-1.5"
          :class="inventoryStore.filters.status === 'in_stock' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'"
          @click="inventoryStore.filters.status = 'in_stock'"
        >
          <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>В наличии</span>
        </button>
        <button
          type="button"
          class="px-3 py-1.5 rounded-lg font-medium transition-all shrink-0 flex items-center gap-1.5"
          :class="inventoryStore.filters.status === 'low_stock' ? 'bg-amber-600 text-white shadow-sm' : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'"
          @click="inventoryStore.filters.status = 'low_stock'"
        >
          <span class="w-2 h-2 rounded-full bg-amber-400"></span>
          <span>Мало (Закупить)</span>
        </button>
        <button
          type="button"
          class="px-3 py-1.5 rounded-lg font-medium transition-all shrink-0 flex items-center gap-1.5"
          :class="inventoryStore.filters.status === 'out_of_stock' ? 'bg-rose-600 text-white shadow-sm' : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'"
          @click="inventoryStore.filters.status = 'out_of_stock'"
        >
          <span class="w-2 h-2 rounded-full bg-rose-400"></span>
          <span>Нет в наличии</span>
        </button>
        <button
          type="button"
          class="px-3 py-1.5 rounded-lg font-medium transition-all shrink-0 flex items-center gap-1.5"
          :class="inventoryStore.filters.status === 'overstocked' ? 'bg-purple-600 text-white shadow-sm' : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'"
          @click="inventoryStore.filters.status = 'overstocked'"
        >
          <span class="w-2 h-2 rounded-full bg-purple-400"></span>
          <span>Избыток</span>
        </button>
      </div>
    </div>

    <!-- Batch Selection Toolbar (appears when products are selected) -->
    <div
      v-if="inventoryStore.selectedProductIds.length > 0"
      class="bg-indigo-950/80 border border-indigo-500/40 p-3 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs text-indigo-200 shadow-xl"
    >
      <div class="flex items-center gap-3">
        <span class="font-bold px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-mono">
          Выбрано: {{ inventoryStore.selectedProductIds.length }}
        </span>
        <button
          type="button"
          class="text-indigo-300 hover:text-white underline font-medium"
          @click="inventoryStore.clearSelection"
        >
          Снять выделение
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <!-- Mass Status -->
        <select
          class="bg-slate-900 border border-indigo-500/30 px-3 py-1.5 rounded-xl text-slate-200 focus:outline-none cursor-pointer"
          @change="handleBatchStatusChange"
        >
          <option value="">Сменить статус...</option>
          <option value="in_stock">В наличии</option>
          <option value="low_stock">Малый остаток</option>
          <option value="out_of_stock">Нет на складах</option>
          <option value="overstocked">Избыток</option>
        </select>

        <!-- Mass Category -->
        <select
          class="bg-slate-900 border border-indigo-500/30 px-3 py-1.5 rounded-xl text-slate-200 focus:outline-none cursor-pointer"
          @change="handleBatchCategoryChange"
        >
          <option value="">Перенести в категорию...</option>
          <option v-for="cat in inventoryStore.categories" :key="cat.id" :value="cat.slug">
            {{ cat.name }}
          </option>
        </select>

        <!-- Export CSV -->
        <button
          type="button"
          class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1.5 font-medium border border-indigo-500/30"
          @click="exportSelectedToCsv"
        >
          <Download class="w-3.5 h-3.5 text-indigo-400" />
          <span>Экспорт CSV</span>
        </button>

        <!-- Mass Delete -->
        <button
          type="button"
          class="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold flex items-center gap-1.5 shadow-sm"
          @click="emit('triggerBatchConfirm', 'delete')"
        >
          <Trash2 class="w-3.5 h-3.5" />
          <span>Удалить выбранные</span>
        </button>
      </div>
    </div>

    <!-- Products Data Table -->
    <div class="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs sm:text-sm">
          <thead>
            <tr class="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-medium uppercase tracking-wider text-[11px]">
              <th class="p-3 w-10 text-center">
                <input
                  type="checkbox"
                  :checked="inventoryStore.isAllSelected"
                  class="rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                  @change="inventoryStore.toggleSelectAllCurrentPage"
                />
              </th>
              <th class="p-3 cursor-pointer hover:text-white transition-colors" @click="inventoryStore.setSort('sku')">
                <div class="flex items-center gap-1">
                  <span>SKU / Артикул</span>
                  <ArrowUpDown class="w-3 h-3 text-slate-500" />
                </div>
              </th>
              <th class="p-3 cursor-pointer hover:text-white transition-colors" @click="inventoryStore.setSort('name')">
                <div class="flex items-center gap-1">
                  <span>Наименование товара</span>
                  <ArrowUpDown class="w-3 h-3 text-slate-500" />
                </div>
              </th>
              <th class="p-3">Категория</th>
              <th class="p-3 cursor-pointer text-right hover:text-white transition-colors" @click="inventoryStore.setSort('totalStock')">
                <div class="flex items-center justify-end gap-1">
                  <span>Остаток</span>
                  <ArrowUpDown class="w-3 h-3 text-slate-500" />
                </div>
              </th>
              <th class="p-3 cursor-pointer text-right hover:text-white transition-colors" @click="inventoryStore.setSort('costPrice')">
                <div class="flex items-center justify-end gap-1">
                  <span>Закупка ₽</span>
                  <ArrowUpDown class="w-3 h-3 text-slate-500" />
                </div>
              </th>
              <th class="p-3 cursor-pointer text-right hover:text-white transition-colors" @click="inventoryStore.setSort('sellingPrice')">
                <div class="flex items-center justify-end gap-1">
                  <span>Продажа ₽</span>
                  <ArrowUpDown class="w-3 h-3 text-slate-500" />
                </div>
              </th>
              <th class="p-3 cursor-pointer text-right hover:text-white transition-colors" @click="inventoryStore.setSort('marginPercent')">
                <div class="flex items-center justify-end gap-1">
                  <span>Маржа %</span>
                  <ArrowUpDown class="w-3 h-3 text-slate-500" />
                </div>
              </th>
              <th class="p-3 text-center">Статус</th>
              <th class="p-3 text-center w-24">Действия</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/60 font-sans">
            <tr
              v-for="product in inventoryStore.paginatedProducts"
              :key="product.id"
              class="hover:bg-slate-800/40 transition-colors group"
            >
              <!-- Checkbox -->
              <td class="p-3 text-center">
                <input
                  type="checkbox"
                  :checked="inventoryStore.selectedProductIds.includes(product.id)"
                  class="rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                  @change="inventoryStore.toggleProductSelection(product.id)"
                />
              </td>

              <!-- SKU -->
              <td class="p-3 font-mono text-indigo-300 font-bold text-xs whitespace-nowrap">
                {{ product.sku }}
                <div class="text-[10px] text-slate-500 font-normal font-sans">{{ product.barcode || 'Б/Ш' }}</div>
              </td>

              <!-- Name & Image -->
              <td class="p-3">
                <div class="flex items-center gap-3">
                  <div class="w-9 h-9 rounded-lg bg-slate-800 overflow-hidden shrink-0 border border-slate-700/80 flex items-center justify-center">
                    <img
                      v-if="product.imageUrl"
                      :src="product.imageUrl"
                      :alt="product.name"
                      class="w-full h-full object-cover"
                    />
                    <Package v-else class="w-4 h-4 text-slate-500" />
                  </div>
                  <div>
                    <div class="font-bold text-slate-100 line-clamp-1 hover:text-indigo-300 cursor-pointer" @click="emit('editProduct', product)">
                      {{ product.name }}
                    </div>
                    <div class="text-xs text-slate-400 line-clamp-1">
                      Поставщик: {{ product.supplier }}
                    </div>
                  </div>
                </div>
              </td>

              <!-- Category Badge -->
              <td class="p-3 whitespace-nowrap">
                <span class="px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-800 text-slate-300 border border-slate-700/80">
                  {{ product.categoryName }}
                </span>
              </td>

              <!-- Total Stock with Hover Breakdown -->
              <td class="p-3 text-right font-mono whitespace-nowrap relative">
                <div class="inline-flex flex-col items-end group/wh text-right cursor-help">
                  <span
                    class="font-extrabold text-sm"
                    :class="product.totalStock === 0 ? 'text-rose-400' : product.totalStock <= product.minStockLevel ? 'text-amber-400' : 'text-slate-100'"
                  >
                    {{ product.totalStock.toLocaleString('ru-RU') }} {{ product.unit }}
                  </span>
                  <span class="text-[10px] text-slate-400 font-sans">мин: {{ product.minStockLevel }}</span>

                  <!-- Hover Tooltip per Warehouse -->
                  <div class="hidden group-hover/wh:block absolute right-0 bottom-full mb-2 z-30 bg-slate-900 border border-slate-700 rounded-xl p-3 shadow-2xl w-64 text-left font-sans">
                    <div class="text-xs font-bold text-white mb-2 border-b border-slate-800 pb-1">
                      Распределение по складам:
                    </div>
                    <div v-for="ws in product.warehouseStocks" :key="ws.warehouseId" class="flex justify-between text-xs py-1 border-b border-slate-800/40 last:border-0">
                      <span class="text-slate-400 truncate pr-2">{{ ws.warehouseName }}:</span>
                      <span class="font-mono font-bold text-indigo-300">{{ ws.quantity }} {{ product.unit }}</span>
                    </div>
                  </div>
                </div>
              </td>

              <!-- Cost Price -->
              <td class="p-3 text-right font-mono text-slate-300 whitespace-nowrap">
                {{ formatCurrency(product.costPrice) }}
              </td>

              <!-- Selling Price -->
              <td class="p-3 text-right font-mono font-bold text-slate-100 whitespace-nowrap">
                {{ formatCurrency(product.sellingPrice) }}
              </td>

              <!-- Margin % -->
              <td class="p-3 text-right font-mono whitespace-nowrap">
                <span
                  class="font-bold px-2 py-0.5 rounded text-[11px]"
                  :class="product.marginPercent < 20 ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'"
                >
                  {{ product.marginPercent }}%
                </span>
              </td>

              <!-- Status Chip -->
              <td class="p-3 text-center whitespace-nowrap">
                <span
                  v-if="product.status === 'in_stock'"
                  class="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 inline-flex items-center gap-1"
                >
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  В наличии
                </span>
                <span
                  v-else-if="product.status === 'low_stock'"
                  class="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 inline-flex items-center gap-1"
                >
                  <AlertTriangle class="w-3 h-3 text-amber-400" />
                  Мало
                </span>
                <span
                  v-else-if="product.status === 'out_of_stock'"
                  class="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20 inline-flex items-center gap-1"
                >
                  <XCircle class="w-3 h-3 text-rose-400" />
                  Закончился
                </span>
                <span
                  v-else-if="product.status === 'overstocked'"
                  class="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-purple-500/10 text-purple-300 border border-purple-500/20 inline-flex items-center gap-1"
                >
                  Избыток
                </span>
              </td>

              <!-- Action Buttons -->
              <td class="p-3 text-center whitespace-nowrap">
                <div class="flex items-center justify-center gap-1">
                  <!-- Quick Stock Adjust button -->
                  <button
                    type="button"
                    class="p-1.5 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-slate-800 transition-colors"
                    title="Быстрая приемка товара"
                    @click="inventoryStore.adjustWarehouseStock(product.id, 'wh-msk-1', product.totalStock + 10)"
                  >
                    <Plus class="w-4 h-4" />
                  </button>

                  <!-- Edit -->
                  <button
                    type="button"
                    class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                    title="Редактировать товар"
                    @click="emit('editProduct', product)"
                  >
                    <Edit class="w-4 h-4" />
                  </button>

                  <!-- Delete -->
                  <button
                    type="button"
                    class="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                    title="Удалить позицию"
                    @click="emit('triggerDeleteConfirm', product)"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>

            <!-- Empty State -->
            <tr v-if="inventoryStore.paginatedProducts.length === 0">
              <td colspan="10" class="py-12 text-center text-slate-400 font-sans">
                <Package class="w-10 h-10 mx-auto text-slate-600 mb-3" />
                <p class="font-bold text-base text-slate-300">Товары не найдены</p>
                <p class="text-xs text-slate-500 mt-1">Попробуйте изменить поисковый запрос или сбросить фильтры.</p>
                <button
                  type="button"
                  class="mt-4 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs"
                  @click="inventoryStore.resetFilters"
                >
                  Сбросить фильтры
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination Bar -->
      <div class="bg-slate-950/80 border-t border-slate-800 p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
        <div class="flex items-center gap-3">
          <span>Найдено: <strong class="text-slate-200 font-mono">{{ inventoryStore.totalFilteredCount }}</strong> позиций</span>

          <!-- Per Page Select -->
          <div class="flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-lg">
            <span class="text-[11px] text-slate-500">Показывать:</span>
            <select
              v-model="inventoryStore.filters.perPage"
              class="bg-transparent text-slate-200 font-medium focus:outline-none cursor-pointer font-mono"
            >
              <option :value="5">5</option>
              <option :value="10">10</option>
              <option :value="20">20</option>
              <option :value="50">50</option>
            </select>
          </div>
        </div>

        <!-- Page Numbers -->
        <div class="flex items-center gap-1">
          <button
            type="button"
            class="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            :disabled="inventoryStore.filters.page === 1"
            @click="inventoryStore.setPage(inventoryStore.filters.page - 1)"
          >
            <ChevronLeft class="w-4 h-4" />
          </button>

          <button
            v-for="p in inventoryStore.totalPages"
            :key="p"
            type="button"
            class="w-8 h-8 rounded-lg font-mono font-bold transition-all"
            :class="p === inventoryStore.filters.page ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'"
            @click="inventoryStore.setPage(p)"
          >
            {{ p }}
          </button>

          <button
            type="button"
            class="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            :disabled="inventoryStore.filters.page === inventoryStore.totalPages"
            @click="inventoryStore.setPage(inventoryStore.filters.page + 1)"
          >
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
