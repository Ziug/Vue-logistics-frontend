<script setup lang="ts">
import { ref } from 'vue';
import {
  BarChart3,
  Package,
  FileEdit,
  Terminal,
  CheckCircle2,
  GitPullRequest,
  Plus,
  Smartphone,
  RotateCcw,
  Boxes
} from 'lucide-vue-next';
import { useInventoryStore } from '../stores/useInventoryStore';
import { useApiMockStore } from '../stores/useApiMockStore';

const props = defineProps<{
  activeTab: string;
  isMobileMockup: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:activeTab', tab: string): void;
  (e: 'toggleMobileMockup'): void;
  (e: 'openAddModal'): void;
  (e: 'openProposalDrawer'): void;
}>();

const inventoryStore = useInventoryStore();
const apiMockStore = useApiMockStore();

const showResetConfirm = ref(false);

function handleRestore() {
  inventoryStore.restoreInitialData();
  showResetConfirm.value = false;
}
</script>

<template>
  <header class="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 text-slate-100">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Top Bar -->
      <div class="flex items-center justify-between h-16 gap-4">
        <!-- Logo & Title -->
        <div class="flex items-center gap-3 cursor-pointer" @click="emit('update:activeTab', 'analytics')">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Boxes class="w-6 h-6 text-white" />
          </div>
          <div>
            <div class="flex items-center gap-2">
              <span class="font-extrabold text-lg tracking-tight text-white">LogiStock</span>
              <span class="text-[10px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full">
                SaaS Demo
              </span>
            </div>
            <p class="text-xs text-slate-400 hidden sm:block">
              Учёт и планирование складских остатков • Vue 3 + Pinia + FastAPI
            </p>
          </div>
        </div>

        <!-- Right Controls & Actions -->
        <div class="flex items-center gap-2 sm:gap-3">
          <!-- API Connection Badge -->
          <div
            class="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-slate-800/80 border text-xs font-mono"
            :class="apiMockStore.isOnline ? 'border-emerald-500/30 text-emerald-400' : 'border-rose-500/30 text-rose-400'"
          >
            <span class="w-2 h-2 rounded-full animate-pulse" :class="apiMockStore.isOnline ? 'bg-emerald-400' : 'bg-rose-400'"></span>
            <span>FastAPI: {{ apiMockStore.isOnline ? '200 OK' : 'OFFLINE' }} ({{ apiMockStore.latencyMs }}ms)</span>
          </div>

          <!-- Mobile Viewport Mockup Toggle -->
          <button
            type="button"
            class="p-2 rounded-lg border text-xs font-medium transition-colors flex items-center gap-1.5"
            :class="isMobileMockup ? 'bg-indigo-600 text-white border-indigo-500 shadow-md' : 'bg-slate-800/60 text-slate-300 border-slate-700 hover:bg-slate-800'"
            title="Переключить адаптивный вид мобильного смартфона"
            @click="emit('toggleMobileMockup')"
          >
            <Smartphone class="w-4 h-4" />
            <span class="hidden lg:inline">{{ isMobileMockup ? 'Режим: Мобильный' : 'Мобильный симулятор' }}</span>
          </button>

          <!-- Reset Data -->
          <button
            type="button"
            class="p-2 rounded-lg bg-slate-800/60 text-slate-400 border border-slate-700 hover:text-white hover:bg-slate-800 transition-colors"
            title="Сбросить к исходным данным"
            @click="showResetConfirm = true"
          >
            <RotateCcw class="w-4 h-4" />
          </button>

          <!-- Add Product Action -->
          <button
            type="button"
            class="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold text-xs sm:text-sm flex items-center gap-1.5 shadow-lg shadow-indigo-600/25 transition-all"
            @click="emit('openAddModal')"
          >
            <Plus class="w-4 h-4" />
            <span>Добавить товар</span>
          </button>

          <!-- Freelance Candidate PR Showcase Button -->
          <button
            type="button"
            class="px-3 py-2 rounded-lg bg-emerald-600/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-600/30 font-medium text-xs flex items-center gap-1.5 transition-colors"
            @click="emit('openProposalDrawer')"
          >
            <GitPullRequest class="w-4 h-4 text-emerald-400" />
            <span class="hidden sm:inline">PR #42 (Кейс 35к ₽)</span>
          </button>
        </div>
      </div>

      <!-- Main Navigation Tabs -->
      <nav class="flex items-center gap-1 overflow-x-auto no-scrollbar py-2 border-t border-slate-800/60 text-xs sm:text-sm">
        <button
          type="button"
          class="px-3.5 py-2 rounded-lg font-medium flex items-center gap-2 transition-all shrink-0"
          :class="activeTab === 'analytics' ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'"
          @click="emit('update:activeTab', 'analytics')"
        >
          <BarChart3 class="w-4 h-4" />
          <span>Аналитика остатков</span>
        </button>

        <button
          type="button"
          class="px-3.5 py-2 rounded-lg font-medium flex items-center gap-2 transition-all shrink-0"
          :class="activeTab === 'products' ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'"
          @click="emit('update:activeTab', 'products')"
        >
          <Package class="w-4 h-4" />
          <span>Таблица товаров</span>
          <span class="px-1.5 py-0.5 rounded-full bg-slate-800 text-[10px] font-mono text-indigo-400 border border-slate-700">
            {{ inventoryStore.products.length }}
          </span>
        </button>

        <button
          type="button"
          class="px-3.5 py-2 rounded-lg font-medium flex items-center gap-2 transition-all shrink-0"
          :class="activeTab === 'form' ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'"
          @click="emit('update:activeTab', 'form')"
        >
          <FileEdit class="w-4 h-4" />
          <span>Форма и Валидация</span>
        </button>

        <button
          type="button"
          class="px-3.5 py-2 rounded-lg font-medium flex items-center gap-2 transition-all shrink-0"
          :class="activeTab === 'api' ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'"
          @click="emit('update:activeTab', 'api')"
        >
          <Terminal class="w-4 h-4" />
          <span>FastAPI REST Docs</span>
        </button>

        <button
          type="button"
          class="px-3.5 py-2 rounded-lg font-medium flex items-center gap-2 transition-all shrink-0"
          :class="activeTab === 'tests' ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'"
          @click="emit('update:activeTab', 'tests')"
        >
          <CheckCircle2 class="w-4 h-4 text-emerald-400" />
          <span>Vitest Unit-тесты</span>
        </button>
      </nav>
    </div>

    <!-- Data Reset Confirmation Popover -->
    <div v-if="showResetConfirm" class="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl">
        <h3 class="text-base font-bold text-white mb-2">Восстановить демо-данные?</h3>
        <p class="text-sm text-slate-400 mb-6">
          Все ваши добавленные или измененные товары будут сброшены к начальным значениям из тестового датасета.
        </p>
        <div class="flex justify-end gap-3">
          <button
            type="button"
            class="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700"
            @click="showResetConfirm = false"
          >
            Отмена
          </button>
          <button
            type="button"
            class="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500"
            @click="handleRestore"
          >
            Да, сбросить
          </button>
        </div>
      </div>
    </div>
  </header>
</template>
