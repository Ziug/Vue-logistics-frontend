<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import {
  AlertTriangle,
  Trash2,
  X,
  CheckCircle2,
  ShieldAlert,
  Layers
} from 'lucide-vue-next';
import { Product, BatchOperation } from '../types/inventory';

const props = defineProps<{
  isOpen: boolean;
  type: 'single_delete' | 'batch_action' | 'reorder';
  targetProduct?: Product | null;
  batchOperation?: BatchOperation | null;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'confirm'): void;
}>();

const confirmInputText = ref('');

// Safety requirement text
const requiredConfirmationText = computed(() => {
  if (props.type === 'single_delete' && props.targetProduct) {
    return props.targetProduct.sku;
  }
  return 'УДАЛИТЬ';
});

const isConfirmDisabled = computed(() => {
  if (props.type === 'single_delete') {
    return confirmInputText.value.trim().toUpperCase() !== requiredConfirmationText.value.trim().toUpperCase();
  }
  return false;
});

watch(() => props.isOpen, (newVal) => {
  if (newVal) confirmInputText.value = '';
});

function handleConfirm() {
  if (isConfirmDisabled.value) return;
  emit('confirm');
  emit('close');
}
</script>

<template>
  <div v-if="isOpen" class="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
      <!-- Modal Header Icon -->
      <div class="flex items-start justify-between">
        <div
          class="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
          :class="type === 'single_delete' || (batchOperation && batchOperation.type === 'delete') ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'"
        >
          <Trash2 v-if="type === 'single_delete' || (batchOperation && batchOperation.type === 'delete')" class="w-6 h-6" />
          <Layers v-else class="w-6 h-6" />
        </div>

        <button
          type="button"
          class="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          @click="emit('close')"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Title & Details -->
      <div>
        <h3 class="text-lg font-extrabold text-white">
          <template v-if="type === 'single_delete'">
            Подтвердите удаление товара из системы
          </template>
          <template v-else-if="type === 'batch_action'">
            Массовая операция: {{ batchOperation?.title || 'Групповое действие' }}
          </template>
        </h3>

        <p class="text-xs text-slate-400 mt-1.5 leading-relaxed">
          <template v-if="type === 'single_delete' && targetProduct">
            Вы собираетесь списать и удалить из базы SaaS товар <strong class="text-slate-200 font-bold">"{{ targetProduct.name }}"</strong> (SKU: <span class="font-mono text-indigo-400">{{ targetProduct.sku }}</span>). Данное действие необратимо.
          </template>
          <template v-else-if="type === 'batch_action' && batchOperation">
            Будет изменено позиций: <strong class="text-indigo-400 font-mono">{{ batchOperation.targetProductIds.length }}</strong>.
            {{ batchOperation.description }}
          </template>
        </p>
      </div>

      <!-- Safety Confirmation Input for Delete -->
      <div v-if="type === 'single_delete'" class="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-2">
        <label class="block text-xs text-slate-400 font-medium">
          Для защиты от случайного удаления введите артикул <span class="font-mono font-bold text-rose-400 select-all">{{ requiredConfirmationText }}</span> ниже:
        </label>
        <input
          v-model="confirmInputText"
          type="text"
          :placeholder="requiredConfirmationText"
          class="w-full px-3.5 py-2 bg-slate-900 border border-slate-800 rounded-xl font-mono text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-rose-500"
          @keyup.enter="handleConfirm"
        />
      </div>

      <!-- Action Buttons -->
      <div class="flex items-center justify-end gap-3 pt-2">
        <button
          type="button"
          class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors"
          @click="emit('close')"
        >
          Отмена
        </button>

        <button
          type="button"
          class="px-5 py-2.5 rounded-xl font-bold text-xs text-white shadow-lg flex items-center gap-2 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          :class="type === 'single_delete' || (batchOperation && batchOperation.type === 'delete') ? 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/30' : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/30'"
          :disabled="isConfirmDisabled"
          @click="handleConfirm"
        >
          <Trash2 class="w-4 h-4" />
          <span>Подтвердить действие</span>
        </button>
      </div>
    </div>
  </div>
</template>
