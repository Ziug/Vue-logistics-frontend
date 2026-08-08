<script setup lang="ts">
import { ref, reactive, watch, computed } from 'vue';
import {
  X,
  Package,
  Layers,
  Barcode,
  DollarSign,
  TrendingUp,
  Warehouse,
  AlertCircle,
  Check,
  Building2,
  Sparkles
} from 'lucide-vue-next';
import { useInventoryStore } from '../stores/useInventoryStore';
import { Product, CategorySlug } from '../types/inventory';
import { validateProductForm, FormErrors } from '../utils/validation';

const props = defineProps<{
  isOpen: boolean;
  productToEdit?: Product | null;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'saved', product: Product): void;
}>();

const inventoryStore = useInventoryStore();

// Form Reactive State
const formData = reactive({
  sku: '',
  name: '',
  category: 'electronics' as CategorySlug,
  supplier: '',
  barcode: '',
  unit: 'шт' as 'шт' | 'кг' | 'м' | 'уп' | 'л',
  costPrice: 0,
  sellingPrice: 0,
  minStockLevel: 10,
  description: '',
  imageUrl: '',
  warehouseStocks: [
    { warehouseId: 'wh-msk-1', warehouseName: 'Центральный хаб "Москва-Север"', quantity: 20, locationRack: 'A-01-01' },
    { warehouseId: 'wh-spb-1', warehouseName: 'Северо-Западный терминал "СПб-Парнас"', quantity: 10, locationRack: 'B-02-01' },
    { warehouseId: 'wh-ala-1', warehouseName: 'Логистический центр "Алматы-Казахстан"', quantity: 0, locationRack: 'C-01-01' },
    { warehouseId: 'wh-exp-1', warehouseName: 'Экспресс-склад "Екатеринбург-Восток"', quantity: 0, locationRack: 'D-01-01' }
  ]
});

const errors = ref<FormErrors>({});
const isTouched = ref(false);

// Auto Margin Calculation
const calculatedMarginPercent = computed(() => {
  if (!formData.sellingPrice || formData.sellingPrice <= 0) return 0;
  const margin = ((formData.sellingPrice - formData.costPrice) / formData.sellingPrice) * 100;
  return Math.max(0, Math.round(margin * 10) / 10);
});

// Sum of stock
const calculatedTotalStock = computed(() => {
  return formData.warehouseStocks.reduce((sum, ws) => sum + (Number(ws.quantity) || 0), 0);
});

// Watch productToEdit to populate form
watch(
  () => props.productToEdit,
  newVal => {
    if (newVal) {
      formData.sku = newVal.sku;
      formData.name = newVal.name;
      formData.category = newVal.category;
      formData.supplier = newVal.supplier;
      formData.barcode = newVal.barcode || '';
      formData.unit = newVal.unit;
      formData.costPrice = newVal.costPrice;
      formData.sellingPrice = newVal.sellingPrice;
      formData.minStockLevel = newVal.minStockLevel;
      formData.description = newVal.description || '';
      formData.imageUrl = newVal.imageUrl || '';

      formData.warehouseStocks = inventoryStore.warehouses.map(wh => {
        const existingWhStock = newVal.warehouseStocks.find(w => w.warehouseId === wh.id);
        return {
          warehouseId: wh.id,
          warehouseName: wh.name,
          quantity: existingWhStock ? existingWhStock.quantity : 0,
          locationRack: existingWhStock ? existingWhStock.locationRack : 'A-01-01'
        };
      });
    } else {
      resetForm();
    }
  },
  { immediate: true }
);

function resetForm() {
  formData.sku = `SKU-${Math.floor(1000 + Math.random() * 9000)}`;
  formData.name = '';
  formData.category = 'electronics';
  formData.supplier = 'ООО "ПромКомплект"';
  formData.barcode = '460' + Math.floor(1000000000 + Math.random() * 9000000000).toString();
  formData.unit = 'шт';
  formData.costPrice = 1500;
  formData.sellingPrice = 2800;
  formData.minStockLevel = 15;
  formData.description = '';
  formData.imageUrl = 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=400&q=80';

  formData.warehouseStocks = inventoryStore.warehouses.map(wh => ({
    warehouseId: wh.id,
    warehouseName: wh.name,
    quantity: wh.id === 'wh-msk-1' ? 30 : 0,
    locationRack: 'A-01-01'
  }));

  errors.value = {};
  isTouched.value = false;
}

function handleValidate() {
  isTouched.value = true;
  const res = validateProductForm(
    formData,
    inventoryStore.products,
    props.productToEdit ? props.productToEdit.id : undefined
  );
  errors.value = res.errors;
  return res.isValid;
}

function handleSubmit() {
  if (!handleValidate()) return;

  const preparedWarehouseStocks = formData.warehouseStocks.map(ws => {
    const wh = inventoryStore.warehouses.find(w => w.id === ws.warehouseId);
    return {
      warehouseId: ws.warehouseId,
      warehouseName: wh ? wh.name : ws.warehouseName,
      quantity: Number(ws.quantity) || 0,
      reserved: 0,
      maxCapacity: 500,
      locationRack: ws.locationRack || 'A-01-01'
    };
  });

  if (props.productToEdit) {
    const updated = inventoryStore.updateProduct(props.productToEdit.id, {
      sku: formData.sku.trim(),
      name: formData.name.trim(),
      category: formData.category,
      supplier: formData.supplier.trim(),
      barcode: formData.barcode.trim(),
      unit: formData.unit,
      costPrice: Number(formData.costPrice),
      sellingPrice: Number(formData.sellingPrice),
      minStockLevel: Number(formData.minStockLevel),
      description: formData.description,
      imageUrl: formData.imageUrl,
      warehouseStocks: preparedWarehouseStocks
    });
    if (updated) emit('saved', updated);
  } else {
    const created = inventoryStore.addProduct({
      sku: formData.sku.trim(),
      name: formData.name.trim(),
      category: formData.category,
      supplier: formData.supplier.trim(),
      barcode: formData.barcode.trim(),
      unit: formData.unit,
      costPrice: Number(formData.costPrice),
      sellingPrice: Number(formData.sellingPrice),
      minStockLevel: Number(formData.minStockLevel),
      reservedStock: 0,
      description: formData.description,
      imageUrl: formData.imageUrl,
      warehouseStocks: preparedWarehouseStocks
    });
    emit('saved', created);
  }

  emit('close');
}
</script>

<template>
  <div v-if="isOpen" class="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex justify-end">
    <!-- Slide-Over Drawer Container -->
    <div class="relative w-full max-w-2xl bg-slate-900 border-l border-slate-800 min-h-full p-6 shadow-2xl flex flex-col justify-between">
      <div>
        <!-- Modal Header -->
        <div class="flex items-center justify-between pb-4 mb-6 border-b border-slate-800">
          <div>
            <h2 class="text-lg font-extrabold text-white flex items-center gap-2">
              <Package class="w-5 h-5 text-indigo-400" />
              {{ props.productToEdit ? 'Редактирование товара' : 'Добавление нового товара в SaaS' }}
            </h2>
            <p class="text-xs text-slate-400 mt-0.5">
              Заполните спецификацию, цены и остатки по складам с проверенной Composition API валидацией
            </p>
          </div>
          <button
            type="button"
            class="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            @click="emit('close')"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Form Fields -->
        <form class="space-y-5 text-xs" @submit.prevent="handleSubmit">
          <!-- SKU & Barcode -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block font-bold text-slate-300 mb-1">
                Артикул / SKU <span class="text-rose-400">*</span>
              </label>
              <div class="relative">
                <input
                  v-model="formData.sku"
                  type="text"
                  placeholder="например, EL-FREQ-550"
                  class="w-full px-3.5 py-2.5 bg-slate-950 border rounded-xl font-mono text-slate-100 placeholder-slate-600 focus:outline-none transition-all"
                  :class="errors.sku ? 'border-rose-500 focus:border-rose-500' : 'border-slate-800 focus:border-indigo-500'"
                  @input="handleValidate"
                />
              </div>
              <p v-if="errors.sku" class="text-rose-400 text-[11px] mt-1 flex items-center gap-1 font-medium">
                <AlertCircle class="w-3.5 h-3.5 shrink-0" />
                {{ errors.sku }}
              </p>
            </div>

            <div>
              <label class="block font-bold text-slate-300 mb-1">
                Штрихкод EAN-13
              </label>
              <input
                v-model="formData.barcode"
                type="text"
                placeholder="4607012345012"
                class="w-full px-3.5 py-2.5 bg-slate-950 border rounded-xl font-mono text-slate-100 placeholder-slate-600 focus:outline-none transition-all"
                :class="errors.barcode ? 'border-rose-500' : 'border-slate-800 focus:border-indigo-500'"
                @input="handleValidate"
              />
              <p v-if="errors.barcode" class="text-rose-400 text-[11px] mt-1 font-medium">{{ errors.barcode }}</p>
            </div>
          </div>

          <!-- Product Name -->
          <div>
            <label class="block font-bold text-slate-300 mb-1">
              Наименование товара <span class="text-rose-400">*</span>
            </label>
            <input
              v-model="formData.name"
              type="text"
              placeholder="Полное наименование оборудования или запчасти"
              class="w-full px-3.5 py-2.5 bg-slate-950 border rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none transition-all"
              :class="errors.name ? 'border-rose-500' : 'border-slate-800 focus:border-indigo-500'"
              @input="handleValidate"
            />
            <p v-if="errors.name" class="text-rose-400 text-[11px] mt-1 flex items-center gap-1 font-medium">
              <AlertCircle class="w-3.5 h-3.5 shrink-0" />
              {{ errors.name }}
            </p>
          </div>

          <!-- Category & Supplier & Unit -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label class="block font-bold text-slate-300 mb-1">
                Категория <span class="text-rose-400">*</span>
              </label>
              <select
                v-model="formData.category"
                class="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option v-for="cat in inventoryStore.categories" :key="cat.id" :value="cat.slug">
                  {{ cat.name }}
                </option>
              </select>
            </div>

            <div>
              <label class="block font-bold text-slate-300 mb-1">
                Поставщик / Бренд
              </label>
              <input
                v-model="formData.supplier"
                type="text"
                placeholder="Название компании"
                class="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label class="block font-bold text-slate-300 mb-1">
                Ед. измерения
              </label>
              <select
                v-model="formData.unit"
                class="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-indigo-500 cursor-pointer font-mono"
              >
                <option value="шт">шт (штуки)</option>
                <option value="уп">уп (упаковки)</option>
                <option value="кг">кг (килограммы)</option>
                <option value="м">м (метры)</option>
                <option value="л">л (литры)</option>
              </select>
            </div>
          </div>

          <!-- Pricing & Auto Margin Calculator Card -->
          <div class="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
            <div class="flex items-center justify-between text-xs font-bold text-slate-300">
              <span class="flex items-center gap-1.5">
                <DollarSign class="w-4 h-4 text-emerald-400" />
                Ценообразование & Авто-Расчет Маржи
              </span>
              <span
                class="px-2.5 py-0.5 rounded font-mono font-bold"
                :class="calculatedMarginPercent < 20 ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'"
              >
                Маржинальность: {{ calculatedMarginPercent }}%
              </span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-[11px] font-medium text-slate-400 mb-1">
                  Закупочная стоимость (₽) <span class="text-rose-400">*</span>
                </label>
                <input
                  v-model.number="formData.costPrice"
                  type="number"
                  min="0"
                  class="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl font-mono text-slate-100 focus:outline-none focus:border-indigo-500"
                  @input="handleValidate"
                />
                <p v-if="errors.costPrice" class="text-rose-400 text-[11px] mt-1">{{ errors.costPrice }}</p>
              </div>

              <div>
                <label class="block text-[11px] font-medium text-slate-400 mb-1">
                  Цена продажи клиенту (₽) <span class="text-rose-400">*</span>
                </label>
                <input
                  v-model.number="formData.sellingPrice"
                  type="number"
                  min="0"
                  class="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl font-mono text-slate-100 focus:outline-none focus:border-indigo-500"
                  @input="handleValidate"
                />
                <p v-if="errors.sellingPrice" class="text-rose-400 text-[11px] mt-1">{{ errors.sellingPrice }}</p>
              </div>
            </div>
          </div>

          <!-- Per-Warehouse Stock Allocation Breakdown -->
          <div class="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
            <div class="flex items-center justify-between text-xs font-bold text-slate-300">
              <span class="flex items-center gap-1.5">
                <Warehouse class="w-4 h-4 text-indigo-400" />
                Распределение остатков по региональным складам
              </span>
              <span class="font-mono font-extrabold text-indigo-400 text-sm">
                Итого: {{ calculatedTotalStock }} {{ formData.unit }}
              </span>
            </div>

            <div class="space-y-2">
              <div
                v-for="ws in formData.warehouseStocks"
                :key="ws.warehouseId"
                class="flex items-center justify-between gap-3 p-2.5 bg-slate-900 rounded-xl border border-slate-800/80"
              >
                <span class="text-slate-300 font-medium truncate max-w-[220px]">{{ ws.warehouseName }}</span>
                <div class="flex items-center gap-2">
                  <input
                    v-model.number="ws.quantity"
                    type="number"
                    min="0"
                    class="w-24 px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg font-mono text-right text-slate-100 focus:outline-none focus:border-indigo-500"
                    @input="handleValidate"
                  />
                  <span class="text-slate-500 font-mono">{{ formData.unit }}</span>
                </div>
              </div>
            </div>

            <div class="pt-2 flex items-center justify-between">
              <label class="block text-[11px] font-medium text-slate-400">
                Порог минимального запаса (для уведомления Out-of-Stock):
              </label>
              <input
                v-model.number="formData.minStockLevel"
                type="number"
                min="0"
                class="w-24 px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-lg font-mono text-right text-slate-200"
              />
            </div>
          </div>

          <!-- Description -->
          <div>
            <label class="block font-bold text-slate-300 mb-1">
              Краткое описание товара / Примечание
            </label>
            <textarea
              v-model="formData.description"
              rows="2"
              placeholder="Технические характеристики, особенности транспортировки или хранения..."
              class="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
            ></textarea>
          </div>
        </form>
      </div>

      <!-- Drawer Actions Footer -->
      <div class="pt-6 border-t border-slate-800 flex items-center justify-between gap-3">
        <button
          type="button"
          class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors"
          @click="emit('close')"
        >
          Отмена
        </button>

        <button
          type="button"
          class="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all"
          @click="handleSubmit"
        >
          <Check class="w-4 h-4" />
          <span>{{ props.productToEdit ? 'Сохранить изменения' : 'Внести товар в SaaS' }}</span>
        </button>
      </div>
    </div>
  </div>
</template>
