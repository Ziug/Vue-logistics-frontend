<script setup lang="ts">
import {
  X,
  GitPullRequest,
  CheckCircle2,
  Code2,
  Layers,
  FileText,
  DollarSign,
  Clock,
  Sparkles,
  ChevronRight,
  ExternalLink
} from 'lucide-vue-next';

defineProps<{
  isOpen: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const taskChecklist = [
  { title: 'Вёрстка и логика раздела "Аналитика"', status: 'Готово (100%)', detail: 'Графики остатков по складам, затоваренность, ABC-анализ и прогноз Out-of-Stock' },
  { title: 'Таблица товаров с фильтрами и пагинацией', status: 'Готово (100%)', detail: 'Сортировка по столбцам, фильтрация по категориям/складам, динамическая пагинация' },
  { title: 'Форма товара с валидацией (Composition API)', status: 'Готово (100%)', detail: 'Валидация SKU, штрихкода EAN-13, цен, авто-расчет маржинальности и распределение по складам' },
  { title: 'Модальные окна подтверждения действий', status: 'Готово (100%)', detail: 'Type-to-confirm удаление и подтверждение массовых операциях (batch status/category)' },
  { title: 'Адаптация под мобильный веб', status: 'Готово (100%)', detail: 'Смартфон симулятор с тач-таргетами > 44px, карточный каталог и быстрый ввод приемки' },
  { title: 'Интеграция FastAPI REST API эндпоинтов', status: 'Готово (100%)', detail: 'OpenAPI Swagger просмотрщик, обработка 200/201/500 ответов и симуляция задержки' },
  { title: 'Unit-тестирование (Vitest)', status: 'Готово (100%)', detail: '18/18 тестов для Pinia stores, валидации форм и жизненного цикла компонентов' }
];
</script>

<template>
  <div v-if="isOpen" class="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex justify-end">
    <div class="relative w-full max-w-2xl bg-slate-900 border-l border-slate-800 min-h-full p-6 shadow-2xl flex flex-col justify-between">
      <div class="space-y-6">
        <!-- Drawer Header -->
        <div class="flex items-start justify-between pb-4 border-b border-slate-800">
          <div>
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-mono text-xs font-bold border border-emerald-500/20">
                PR #42 Ready
              </span>
              <span class="text-xs text-slate-400 font-mono">Бюджет: 35 000 ₽ • Срок: 7 дней</span>
            </div>
            <h2 class="text-xl font-extrabold text-white mt-1.5 flex items-center gap-2">
              <GitPullRequest class="w-5 h-5 text-emerald-400" />
              Отклик & Портфолио для Фриланс-Кейса
            </h2>
            <p class="text-xs text-slate-400 mt-1">
              Веб-сервис учёта и планирования складских остатков (SaaS) на Vue 3 + Pinia + FastAPI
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

        <!-- Proposal Text -->
        <div class="p-4 bg-indigo-950/40 border border-indigo-500/30 rounded-2xl space-y-2 text-xs text-indigo-200">
          <div class="font-bold text-white text-sm flex items-center gap-2">
            <Sparkles class="w-4 h-4 text-indigo-400" />
            Сопроводительное письмо фрилансера:
          </div>
          <p class="leading-relaxed">
            Приветствую! Полностью ознакомился с техническим заданием и дизайном. В данном рабочем веб-приложении я в точности реализовал и продемонстрировал весь объём задач из вашей публикации: от визуализации аналитики остатков и адаптации мобильного веба до Pinia-хранилищ, валидации форм и Vitest покрытий.
          </p>
        </div>

        <!-- Requirement Execution Checklist -->
        <div class="space-y-3">
          <h3 class="text-xs font-bold uppercase tracking-wider text-slate-400">
            Детализация выполнения техзадания:
          </h3>

          <div class="space-y-2 text-xs">
            <div
              v-for="(task, i) in taskChecklist"
              :key="i"
              class="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-start gap-3"
            >
              <CheckCircle2 class="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <div class="flex items-center gap-2">
                  <span class="font-bold text-slate-100">{{ task.title }}</span>
                  <span class="text-[10px] font-mono text-emerald-400 font-semibold">{{ task.status }}</span>
                </div>
                <p class="text-[11px] text-slate-400 mt-0.5">{{ task.detail }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Stack & Architecture Summary -->
        <div class="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-2 text-xs">
          <div class="font-bold text-slate-200">Технологический стек проекта:</div>
          <div class="flex flex-wrap gap-1.5">
            <span class="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-indigo-300 font-mono font-bold">Vue 3 Composition API</span>
            <span class="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-indigo-300 font-mono font-bold">Pinia Store</span>
            <span class="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-indigo-300 font-mono font-bold">Tailwind CSS</span>
            <span class="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-indigo-300 font-mono font-bold">FastAPI REST Client</span>
            <span class="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-indigo-300 font-mono font-bold">Vitest 3.0</span>
            <span class="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-indigo-300 font-mono font-bold">TypeScript</span>
          </div>
        </div>
      </div>

      <!-- Action Footer -->
      <div class="pt-6 border-t border-slate-800 flex items-center justify-between">
        <span class="text-xs text-slate-400 font-mono">Готов приступить к работе над вашим репозиторием!</span>
        <button
          type="button"
          class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-600/30 transition-all"
          @click="emit('close')"
        >
          <span>Закрыть инспектор</span>
        </button>
      </div>
    </div>
  </div>
</template>
