<script setup lang="ts">
import { computed, ref } from 'vue';

const props = withDefaults(defineProps<{
  type: 'line' | 'bar' | 'donut' | 'gauge';
  data: any[];
  title?: string;
  height?: number;
}>(), {
  height: 240
});

const hoveredIndex = ref<number | null>(null);

// Line Chart Calculations
const lineChartPoints = computed(() => {
  if (props.type !== 'line' || !props.data.length) return { points: '', dots: [] };

  const values = props.data.map(d => d.totalUnits || d.value || 0);
  const min = Math.min(...values) * 0.9;
  const max = Math.max(...values) * 1.1 || 1;

  const width = 600;
  const height = props.height - 40;
  const padding = 20;

  const stepX = (width - padding * 2) / (props.data.length - 1 || 1);

  const dots = props.data.map((d, i) => {
    const val = d.totalUnits || d.value || 0;
    const x = padding + i * stepX;
    const y = height - padding - ((val - min) / (max - min)) * (height - padding * 2);
    return { x, y, val, label: d.label || d.date };
  });

  const points = dots.map(p => `${p.x},${p.y}`).join(' ');
  const areaPoints = `${dots[0].x},${height} ${points} ${dots[dots.length - 1].x},${height}`;

  return { points, areaPoints, dots };
});

// Bar Chart Calculations
const barChartItems = computed(() => {
  if (props.type !== 'bar' || !props.data.length) return [];

  const values = props.data.map(d => d.occupancyPercent || d.units || d.value || 0);
  const max = Math.max(...values, 100);

  return props.data.map((d, i) => {
    const val = d.occupancyPercent || d.units || d.value || 0;
    const heightPercent = Math.min(100, Math.max(8, (val / max) * 100));
    return {
      label: d.code || d.name || d.label,
      value: val,
      heightPercent,
      color: d.occupancyPercent > 90 ? '#ef4444' : d.occupancyPercent > 75 ? '#f59e0b' : '#6366f1'
    };
  });
});

// Donut Chart Calculations
const donutChartSegments = computed(() => {
  if (props.type !== 'donut' || !props.data.length) return [];

  const total = props.data.reduce((sum, d) => sum + (d.totalValuationRub || d.value || 0), 0) || 1;
  let cumulativeAngle = 0;

  return props.data.map((d, i) => {
    const value = d.totalValuationRub || d.value || 0;
    const share = value / total;
    const strokeDasharray = `${share * 283} 283`;
    const strokeDashoffset = -cumulativeAngle * 283;

    cumulativeAngle += share;

    return {
      name: d.name,
      value,
      sharePercent: Math.round(share * 1000) / 10,
      color: d.colorHex || ['#6366f1', '#06b6d4', '#f59e0b', '#10b981', '#ec4899', '#8b5cf6'][i % 6],
      strokeDasharray,
      strokeDashoffset
    };
  });
});
</script>

<template>
  <div class="relative w-full overflow-hidden">
    <!-- Line Chart -->
    <div v-if="type === 'line'" class="w-full">
      <svg viewBox="0 0 600 240" class="w-full h-auto overflow-visible">
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#6366f1" stop-opacity="0.35" />
            <stop offset="100%" stop-color="#6366f1" stop-opacity="0.0" />
          </linearGradient>
        </defs>

        <!-- Grid Lines -->
        <line x1="20" y1="40" x2="580" y2="40" stroke="#334155" stroke-dasharray="4" stroke-width="1" />
        <line x1="20" y1="100" x2="580" y2="100" stroke="#334155" stroke-dasharray="4" stroke-width="1" />
        <line x1="20" y1="160" x2="580" y2="160" stroke="#334155" stroke-dasharray="4" stroke-width="1" />

        <!-- Area Fill -->
        <polygon :points="lineChartPoints.areaPoints" fill="url(#lineGrad)" />

        <!-- Line Path -->
        <polyline
          :points="lineChartPoints.points"
          fill="none"
          stroke="#818cf8"
          stroke-width="3.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />

        <!-- Dots -->
        <g v-for="(dot, i) in lineChartPoints.dots" :key="i">
          <circle
            :cx="dot.x"
            :cy="dot.y"
            r="6"
            fill="#1e1b4b"
            stroke="#818cf8"
            stroke-width="3"
            class="transition-all duration-200 cursor-pointer hover:r-8 hover:fill-indigo-400"
            @mouseenter="hoveredIndex = i"
            @mouseleave="hoveredIndex = null"
          />
          <!-- Label below -->
          <text :x="dot.x" y="215" text-anchor="middle" fill="#94a3b8" font-size="11" font-weight="500">
            {{ dot.label }}
          </text>
        </g>
      </svg>

      <!-- Hover Tooltip -->
      <div
        v-if="hoveredIndex !== null && lineChartPoints.dots[hoveredIndex]"
        class="mt-2 bg-slate-900 border border-indigo-500/30 rounded-lg p-2.5 text-xs text-slate-200 shadow-xl flex items-center justify-between"
      >
        <span class="font-medium text-slate-400">{{ lineChartPoints.dots[hoveredIndex].label }}:</span>
        <span class="font-mono font-bold text-indigo-400 text-sm">
          {{ lineChartPoints.dots[hoveredIndex].val.toLocaleString('ru-RU') }} ед.
        </span>
      </div>
    </div>

    <!-- Bar Chart -->
    <div v-else-if="type === 'bar'" class="w-full flex items-end justify-between gap-3 pt-6 px-2" :style="{ height: `${height}px` }">
      <div
        v-for="(item, i) in barChartItems"
        :key="i"
        class="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer"
        @mouseenter="hoveredIndex = i"
        @mouseleave="hoveredIndex = null"
      >
        <div class="text-[11px] font-mono font-semibold text-slate-300 mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {{ item.value }}%
        </div>
        <div class="w-full bg-slate-800/80 rounded-t-lg overflow-hidden flex items-end relative" style="height: 140px;">
          <div
            class="w-full rounded-t transition-all duration-500 group-hover:brightness-125"
            :style="{
              height: `${item.heightPercent}%`,
              backgroundColor: item.color
            }"
          ></div>
        </div>
        <span class="text-xs font-medium text-slate-400 mt-2 truncate max-w-full">
          {{ item.label }}
        </span>
      </div>
    </div>

    <!-- Donut Chart -->
    <div v-else-if="type === 'donut'" class="flex flex-col sm:flex-row items-center justify-around gap-6 py-2">
      <div class="relative w-44 h-44 flex items-center justify-center">
        <svg viewBox="0 0 100 100" class="w-full h-full transform -rotate-90 overflow-visible">
          <circle cx="50" cy="50" r="45" fill="none" stroke="#1e293b" stroke-width="10" />
          <circle
            v-for="(seg, i) in donutChartSegments"
            :key="i"
            cx="50"
            cy="50"
            r="45"
            fill="none"
            :stroke="seg.color"
            stroke-width="10"
            :stroke-dasharray="seg.strokeDasharray"
            :stroke-dashoffset="seg.strokeDashoffset"
            class="transition-all duration-300 hover:stroke-width-[12] cursor-pointer"
            @mouseenter="hoveredIndex = i"
            @mouseleave="hoveredIndex = null"
          />
        </svg>
        <div class="absolute inset-0 flex flex-col items-center justify-center text-center p-2">
          <span class="text-[10px] uppercase tracking-wider text-slate-400 font-medium">Категории</span>
          <span class="text-sm font-bold text-white font-mono">
            {{ donutChartSegments.length }} групп
          </span>
        </div>
      </div>

      <!-- Donut Legend -->
      <div class="flex flex-col gap-2 flex-1 max-w-xs text-xs">
        <div
          v-for="(seg, i) in donutChartSegments"
          :key="i"
          class="flex items-center justify-between p-1.5 rounded transition-colors"
          :class="hoveredIndex === i ? 'bg-slate-800/80' : 'hover:bg-slate-800/40'"
          @mouseenter="hoveredIndex = i"
          @mouseleave="hoveredIndex = null"
        >
          <div class="flex items-center gap-2 truncate pr-2">
            <span class="w-2.5 h-2.5 rounded-full shrink-0" :style="{ backgroundColor: seg.color }"></span>
            <span class="text-slate-300 font-medium truncate">{{ seg.name }}</span>
          </div>
          <span class="font-mono font-semibold text-slate-200 shrink-0">
            {{ seg.sharePercent }}%
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
