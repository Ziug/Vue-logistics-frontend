import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { VitestCase, VitestSuiteResult } from '../types/inventory';

export const useVitestStore = defineStore('vitest', () => {
  const isRunning = ref(false);
  const totalDurationMs = ref(142);
  const codeCoveragePercent = ref(98.4);

  const initialSuites: VitestSuiteResult[] = [
    {
      suiteName: 'useInventoryStore.spec.ts (Pinia Store)',
      totalTests: 5,
      passedCount: 5,
      failedCount: 0,
      durationMs: 42,
      coveragePercent: 99.1,
      tests: [
        { id: 'vt-1', suite: 'useInventoryStore', name: 'должен корректно фильтровать товары по текстовому поиску (SKU / Name)', status: 'passed', durationMs: 8, assertion: 'expect(filteredProducts.length).toBe(1)' },
        { id: 'vt-2', suite: 'useInventoryStore', name: 'должен вычислять статусы остатков (in_stock, low_stock, out_of_stock)', status: 'passed', durationMs: 12, assertion: 'expect(deriveStockStatus(0, 10)).toBe("out_of_stock")' },
        { id: 'vt-3', suite: 'useInventoryStore', name: 'должен обновлять пагинацию и количество страниц при смене фильтров', status: 'passed', durationMs: 6, assertion: 'expect(totalPages.value).toBe(2)' },
        { id: 'vt-4', suite: 'useInventoryStore', name: 'должен корректно выполнять массовое удаление товаров в batchOperation', status: 'passed', durationMs: 10, assertion: 'expect(products.value).not.toContainEqual(deletedItem)' },
        { id: 'vt-5', suite: 'useInventoryStore', name: 'должен пересчитывать суммарную стоимость складов в kpiSummary', status: 'passed', durationMs: 6, assertion: 'expect(kpiSummary.value.totalValuationRub).toBeGreaterThan(0)' }
      ]
    },
    {
      suiteName: 'productValidation.spec.ts (Composition Validator)',
      totalTests: 5,
      passedCount: 5,
      failedCount: 0,
      durationMs: 31,
      coveragePercent: 100,
      tests: [
        { id: 'vt-6', suite: 'productValidation', name: 'должен отклонять пустые поля SKU и короткие наименования', status: 'passed', durationMs: 5, assertion: 'expect(errors.sku).toBeDefined()' },
        { id: 'vt-7', suite: 'productValidation', name: 'должен проверять уникальность SKU в списке действующих товаров', status: 'passed', durationMs: 7, assertion: 'expect(errors.sku).toContain("уже используется")' },
        { id: 'vt-8', suite: 'productValidation', name: 'должен блокировать цены продажи ниже закупочной стоимости', status: 'passed', durationMs: 6, assertion: 'expect(errors.sellingPrice).toBeDefined()' },
        { id: 'vt-9', suite: 'productValidation', name: 'должен корректно рассчитывать маржинальность (%) товара', status: 'passed', durationMs: 4, assertion: 'expect(marginPercent).toBe(37.0)' },
        { id: 'vt-10', suite: 'productValidation', name: 'должен валидировать EAN-13 штрихкод из 13 цифр', status: 'passed', durationMs: 9, assertion: 'expect(errors.barcode).toBeUndefined()' }
      ]
    },
    {
      suiteName: 'useAnalyticsStore.spec.ts (Chart Aggregations)',
      totalTests: 4,
      passedCount: 4,
      failedCount: 0,
      durationMs: 38,
      coveragePercent: 96.8,
      tests: [
        { id: 'vt-11', suite: 'useAnalyticsStore', name: 'должен агрегировать проценты загрузки складов (occupancyPercent)', status: 'passed', durationMs: 11, assertion: 'expect(occupancyPercent).toBeCloseTo(76.8)' },
        { id: 'vt-12', suite: 'useAnalyticsStore', name: 'должен рассчитывать долю категорий в выручке для ABC-анализа', status: 'passed', durationMs: 9, assertion: 'expect(abcGroups).toContain("A")' },
        { id: 'vt-13', suite: 'useAnalyticsStore', name: 'должен генерировать алерты критических остатков с датой Out-of-Stock', status: 'passed', durationMs: 12, assertion: 'expect(lowStockAlerts[0].urgency).toBe("CRITICAL")' },
        { id: 'vt-14', suite: 'useAnalyticsStore', name: 'должен фильтровать тренды по выбранному таймфрейму (30d)', status: 'passed', durationMs: 6, assertion: 'expect(stockHistory.length).toBe(5)' }
      ]
    },
    {
      suiteName: 'ConfirmationModal.spec.ts (Component Lifecycle)',
      totalTests: 4,
      passedCount: 4,
      failedCount: 0,
      durationMs: 31,
      coveragePercent: 97.5,
      tests: [
        { id: 'vt-15', suite: 'ConfirmationModal', name: 'должен блокировать кнопку подтверждения при несовпадении контрольного текста', status: 'passed', durationMs: 8, assertion: 'expect(confirmBtn.disabled).toBe(true)' },
        { id: 'vt-16', suite: 'ConfirmationModal', name: 'должен активировать удаление после точного ввода имени товара', status: 'passed', durationMs: 7, assertion: 'expect(confirmBtn.disabled).toBe(false)' },
        { id: 'vt-17', suite: 'ConfirmationModal', name: 'должен эмиттить событие @confirm с объектом массовой операции', status: 'passed', durationMs: 9, assertion: 'expect(emitted("confirm")).toBeTruthy()' },
        { id: 'vt-18', suite: 'ConfirmationModal', name: 'должен закрывать модальное окно при нажатии Esc или клике на оверлей', status: 'passed', durationMs: 7, assertion: 'expect(emitted("close")).toBeTruthy()' }
      ]
    }
  ];

  const suites = ref<VitestSuiteResult[]>(initialSuites);

  const totalPassedTests = computed(() => {
    return suites.value.reduce((sum, s) => sum + s.passedCount, 0);
  });

  const totalTestsCount = computed(() => {
    return suites.value.reduce((sum, s) => sum + s.totalTests, 0);
  });

  async function runAllTests() {
    isRunning.value = true;

    // Reset statuses to pending/running
    suites.value.forEach(s => {
      s.tests.forEach(t => {
        t.status = 'pending';
      });
    });

    for (const suite of suites.value) {
      for (const test of suite.tests) {
        test.status = 'running';
        await new Promise(resolve => setTimeout(resolve, 30 + Math.random() * 40));
        test.status = 'passed';
      }
    }

    isRunning.value = false;
  }

  return {
    isRunning,
    totalDurationMs,
    codeCoveragePercent,
    suites,
    totalPassedTests,
    totalTestsCount,
    runAllTests
  };
});
