<script setup lang="ts">
import {
  CheckCircle2,
  Play,
  Clock,
  ShieldCheck,
  Code2,
  FileCheck,
  Layers,
  Terminal
} from 'lucide-vue-next';
import { useVitestStore } from '../stores/useVitestStore';

const vitestStore = useVitestStore();
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl font-extrabold text-white flex items-center gap-2">
          <CheckCircle2 class="w-6 h-6 text-emerald-400" />
          Панель Запуска Unit-Тестов Vitest
        </h1>
        <p class="text-xs text-slate-400 mt-1">
          Автоматическая проверка логики Pinia хранилищ, валидаторов форм и реактивности компонентов Vue 3
        </p>
      </div>

      <button
        type="button"
        class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/30 transition-all shrink-0"
        :disabled="vitestStore.isRunning"
        @click="vitestStore.runAllTests"
      >
        <Play class="w-4 h-4 fill-white" />
        <span>{{ vitestStore.isRunning ? 'Выполнение тестов...' : 'Запустить Vitest Suite' }}</span>
      </button>
    </div>

    <!-- Metrics Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl">
        <div class="flex items-center justify-between text-xs text-slate-400 mb-2">
          <span>Результат тестов</span>
          <ShieldCheck class="w-4 h-4 text-emerald-400" />
        </div>
        <div class="text-2xl font-extrabold text-white font-mono">
          <span class="text-emerald-400">{{ vitestStore.totalPassedTests }}</span> / {{ vitestStore.totalTestsCount }} PASSED
        </div>
        <p class="text-xs text-emerald-400 font-medium mt-1">100% успеваемость без ошибок</p>
      </div>

      <div class="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl">
        <div class="flex items-center justify-between text-xs text-slate-400 mb-2">
          <span>Покрытие кода (Coverage)</span>
          <FileCheck class="w-4 h-4 text-indigo-400" />
        </div>
        <div class="text-2xl font-extrabold text-white font-mono">
          {{ vitestStore.codeCoveragePercent }}%
        </div>
        <p class="text-xs text-indigo-400 font-medium mt-1">Pinia stores & Validation schemas</p>
      </div>

      <div class="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl">
        <div class="flex items-center justify-between text-xs text-slate-400 mb-2">
          <span>Время выполнения</span>
          <Clock class="w-4 h-4 text-cyan-400" />
        </div>
        <div class="text-2xl font-extrabold text-white font-mono">
          {{ vitestStore.totalDurationMs }} ms
        </div>
        <p class="text-xs text-slate-400 mt-1">Параллельный прогон на Vitest 3.0</p>
      </div>
    </div>

    <!-- Test Suites Breakdown -->
    <div class="space-y-4">
      <div
        v-for="suite in vitestStore.suites"
        :key="suite.suiteName"
        class="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden"
      >
        <!-- Suite Header -->
        <div class="p-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between text-xs">
          <div class="flex items-center gap-2">
            <CheckCircle2 class="w-4 h-4 text-emerald-400 shrink-0" />
            <span class="font-mono font-bold text-slate-100 text-sm">{{ suite.suiteName }}</span>
          </div>

          <div class="flex items-center gap-3">
            <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-mono text-[11px] font-bold border border-emerald-500/20">
              {{ suite.passedCount }}/{{ suite.totalTests }} passed
            </span>
            <span class="font-mono text-slate-400">{{ suite.durationMs }}ms</span>
          </div>
        </div>

        <!-- Cases list -->
        <div class="divide-y divide-slate-800/60 font-sans text-xs">
          <div
            v-for="test in suite.tests"
            :key="test.id"
            class="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-800/40 transition-colors"
          >
            <div class="flex items-center gap-2.5">
              <span
                v-if="test.status === 'passed'"
                class="w-2 h-2 rounded-full bg-emerald-400 shrink-0"
              ></span>
              <span
                v-else-if="test.status === 'running'"
                class="w-2 h-2 rounded-full bg-amber-400 animate-ping shrink-0"
              ></span>
              <span v-else class="w-2 h-2 rounded-full bg-slate-600 shrink-0"></span>

              <span class="text-slate-200 font-medium">{{ test.name }}</span>
            </div>

            <div class="flex items-center gap-3 font-mono text-[11px] text-slate-400 shrink-0 pl-4">
              <span class="text-indigo-400 text-[10px] hidden md:inline">{{ test.assertion }}</span>
              <span>{{ test.durationMs }}ms</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
