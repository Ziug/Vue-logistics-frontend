<script setup lang="ts">
import { ref } from 'vue';
import {
  Terminal,
  Play,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Code2,
  Trash2,
  Wifi,
  WifiOff,
  Database
} from 'lucide-vue-next';
import { useApiMockStore } from '../stores/useApiMockStore';
import { useInventoryStore } from '../stores/useInventoryStore';
import { FastApiEndpoint } from '../types/inventory';

const apiMockStore = useApiMockStore();
const inventoryStore = useInventoryStore();

const activeEndpoint = ref<FastApiEndpoint>(apiMockStore.endpoints[0]);
const activeTab = ref<'swagger' | 'logs'>('swagger');
const isExecuting = ref(false);
const lastResponsePayload = ref<any>(null);

async function executeEndpoint(ep: FastApiEndpoint) {
  isExecuting.value = true;
  lastResponsePayload.value = null;

  try {
    const res = await apiMockStore.mockApiCall(
      ep.method,
      ep.path,
      ep.requestBodySample,
      () => {
        if (ep.tag === 'Products' && ep.method === 'GET') {
          return {
            total: inventoryStore.products.length,
            page: 1,
            per_page: 10,
            items: inventoryStore.products.slice(0, 3)
          };
        }
        return ep.responseBodySample;
      }
    );
    lastResponsePayload.value = res;
  } catch (err: any) {
    lastResponsePayload.value = { error: err.message };
  } finally {
    isExecuting.value = false;
  }
}
</script>

<template>
  <div class="space-y-6">
    <!-- Section Header -->
    <div class="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl font-extrabold text-white flex items-center gap-2">
          <Terminal class="w-6 h-6 text-emerald-400" />
          FastAPI REST API Документация & Network Inspector
        </h1>
        <p class="text-xs text-slate-400 mt-1">
          Инспекция OpenAPI Swagger спецификации и тестирования эндпоинтов бэкенда в реальном времени
        </p>
      </div>

      <!-- Settings & Controls -->
      <div class="flex flex-wrap items-center gap-3">
        <!-- Latency Slider -->
        <div class="flex items-center gap-2 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-xl text-xs">
          <Clock class="w-4 h-4 text-slate-400" />
          <span class="text-slate-400">Задержка сети:</span>
          <select v-model.number="apiMockStore.latencyMs" class="bg-transparent text-indigo-400 font-mono font-bold focus:outline-none">
            <option :value="50">50 ms (Быстрая)</option>
            <option :value="150">150 ms (Стандарт)</option>
            <option :value="500">500 ms (Медленная)</option>
            <option :value="1200">1200 ms (3G)</option>
          </select>
        </div>

        <!-- Online / Offline Toggle -->
        <button
          type="button"
          class="px-3 py-1.5 rounded-xl border font-mono font-bold text-xs flex items-center gap-1.5 transition-colors"
          :class="apiMockStore.isOnline ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-rose-500/10 text-rose-400 border-rose-500/30'"
          @click="apiMockStore.isOnline = !apiMockStore.isOnline"
        >
          <Wifi v-if="apiMockStore.isOnline" class="w-4 h-4" />
          <WifiOff v-else class="w-4 h-4" />
          <span>{{ apiMockStore.isOnline ? 'Сеть: Подключено' : 'Сеть: Отключено' }}</span>
        </button>
      </div>
    </div>

    <!-- Main Workspace -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Endpoint Selector Sidebar -->
      <div class="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl space-y-2">
        <div class="text-xs font-bold text-slate-400 uppercase tracking-wider px-2 mb-3">
          Эндпоинты бэкенда FastAPI
        </div>

        <button
          v-for="ep in apiMockStore.endpoints"
          :key="ep.id"
          type="button"
          class="w-full text-left p-3 rounded-xl border transition-all space-y-1.5"
          :class="activeEndpoint.id === ep.id ? 'bg-indigo-600/20 border-indigo-500/40 text-white shadow-md' : 'bg-slate-950/60 border-slate-800/80 text-slate-300 hover:bg-slate-800/50'"
          @click="activeEndpoint = ep"
        >
          <div class="flex items-center gap-2">
            <span
              class="px-2 py-0.5 rounded font-mono font-bold text-[10px]"
              :class="ep.method === 'GET' ? 'bg-emerald-500/20 text-emerald-300' : ep.method === 'POST' ? 'bg-indigo-500/20 text-indigo-300' : ep.method === 'PUT' ? 'bg-amber-500/20 text-amber-300' : 'bg-rose-500/20 text-rose-300'"
            >
              {{ ep.method }}
            </span>
            <span class="font-mono text-xs text-slate-200 truncate">{{ ep.path }}</span>
          </div>
          <p class="text-[11px] text-slate-400 line-clamp-1 pl-1">
            {{ ep.summary }}
          </p>
        </button>
      </div>

      <!-- Selected Endpoint Tester & JSON Inspector -->
      <div class="lg:col-span-2 bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-5">
        <!-- Endpoint Header -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
          <div class="space-y-1">
            <div class="flex items-center gap-2">
              <span
                class="px-2.5 py-1 rounded font-mono font-bold text-xs"
                :class="activeEndpoint.method === 'GET' ? 'bg-emerald-500/20 text-emerald-300' : activeEndpoint.method === 'POST' ? 'bg-indigo-500/20 text-indigo-300' : 'bg-amber-500/20 text-amber-300'"
              >
                {{ activeEndpoint.method }}
              </span>
              <span class="font-mono font-bold text-slate-100 text-sm">{{ activeEndpoint.path }}</span>
            </div>
            <p class="text-xs text-slate-400">{{ activeEndpoint.description }}</p>
          </div>

          <button
            type="button"
            class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all shrink-0"
            :disabled="isExecuting"
            @click="executeEndpoint(activeEndpoint)"
          >
            <Play class="w-4 h-4 fill-white" />
            <span>{{ isExecuting ? 'Выполнение...' : 'Отправить запрос' }}</span>
          </button>
        </div>

        <!-- Request Body Sample if present -->
        <div v-if="activeEndpoint.requestBodySample" class="space-y-2">
          <div class="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <Code2 class="w-4 h-4 text-indigo-400" />
            <span>Request Body (JSON):</span>
          </div>
          <pre class="p-3 bg-slate-950 border border-slate-800 rounded-xl font-mono text-xs text-indigo-300 overflow-x-auto">
{{ JSON.stringify(activeEndpoint.requestBodySample, null, 2) }}
          </pre>
        </div>

        <!-- Live Response Output -->
        <div class="space-y-2">
          <div class="flex items-center justify-between text-xs font-bold text-slate-300">
            <span class="flex items-center gap-1.5">
              <Database class="w-4 h-4 text-emerald-400" />
              Ответ бэкенда (FastAPI JSON Response):
            </span>
            <span v-if="lastResponsePayload" class="text-[11px] font-mono text-emerald-400">
              HTTP 200 OK • {{ apiMockStore.latencyMs }}ms
            </span>
          </div>

          <pre class="p-4 bg-slate-950 border border-slate-800 rounded-xl font-mono text-xs text-slate-200 overflow-x-auto min-h-[180px] max-h-[300px]">
{{ lastResponsePayload ? JSON.stringify(lastResponsePayload, null, 2) : '// Нажмите "Отправить запрос" для тестирования API' }}
          </pre>
        </div>
      </div>
    </div>

    <!-- Network Logs History Table -->
    <div class="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-base font-bold text-white flex items-center gap-2">
          <Clock class="w-5 h-5 text-indigo-400" />
          Журнал сетевых HTTP-запросов (Network Inspector)
        </h2>
        <button
          type="button"
          class="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1"
          @click="apiMockStore.clearLogs"
        >
          <Trash2 class="w-3.5 h-3.5" />
          Очистить лог
        </button>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs font-mono">
          <thead>
            <tr class="border-b border-slate-800 text-slate-400 font-medium uppercase tracking-wider text-[10px]">
              <th class="py-2.5 px-2">Время</th>
              <th class="py-2.5 px-2">Метод</th>
              <th class="py-2.5 px-2">URL / Path</th>
              <th class="py-2.5 px-2 text-center">Статус</th>
              <th class="py-2.5 px-2 text-right">Задержка</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/60 font-sans">
            <tr v-for="log in apiMockStore.networkLogs" :key="log.id" class="hover:bg-slate-800/40">
              <td class="py-2 px-2 text-slate-400 font-mono text-[11px]">{{ log.timestamp }}</td>
              <td class="py-2 px-2 font-mono font-bold" :class="log.method === 'GET' ? 'text-emerald-400' : 'text-indigo-400'">
                {{ log.method }}
              </td>
              <td class="py-2 px-2 font-mono text-slate-200 text-[11px]">{{ log.url }}</td>
              <td class="py-2 px-2 text-center">
                <span
                  class="px-2 py-0.5 rounded font-mono font-bold text-[10px]"
                  :class="log.status >= 200 && log.status < 300 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'"
                >
                  {{ log.status === 0 ? 'FAIL' : log.status }}
                </span>
              </td>
              <td class="py-2 px-2 text-right font-mono text-slate-400">{{ log.durationMs }}ms</td>
            </tr>
            <tr v-if="!apiMockStore.networkLogs.length">
              <td colspan="5" class="py-6 text-center text-slate-500 italic font-sans">
                Журнал запросов пуст.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
