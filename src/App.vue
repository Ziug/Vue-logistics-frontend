<script setup lang="ts">
import { ref } from 'vue';
import Header from './components/Header.vue';
import AnalyticsDashboard from './components/AnalyticsDashboard.vue';
import ProductTable from './components/ProductTable.vue';
import ProductFormModal from './components/ProductFormModal.vue';
import ConfirmationModal from './components/ConfirmationModal.vue';
import MobileResponsivePreview from './components/MobileResponsivePreview.vue';
import ApiDocumentationViewer from './components/ApiDocumentationViewer.vue';
import VitestRunnerDashboard from './components/VitestRunnerDashboard.vue';
import FreelanceProposalDrawer from './components/FreelanceProposalDrawer.vue';

import { useInventoryStore } from './stores/useInventoryStore';
import { Product, BatchActionType, BatchOperation } from './types/inventory';

const inventoryStore = useInventoryStore();

// Navigation Tabs State
const activeTab = ref<'analytics' | 'products' | 'form' | 'api' | 'tests'>('analytics');

// Modals State
const isAddEditModalOpen = ref(false);
const productToEdit = ref<Product | null>(null);

const isConfirmModalOpen = ref(false);
const confirmModalType = ref<'single_delete' | 'batch_action' | 'reorder'>('single_delete');
const targetDeleteProduct = ref<Product | null>(null);
const pendingBatchOperation = ref<BatchOperation | null>(null);

const isProposalDrawerOpen = ref(false);
const isMobileMockupMode = ref(false);

// Toast Notification State
const toastMessage = ref<string | null>(null);

function showToast(msg: string) {
  toastMessage.value = msg;
  setTimeout(() => {
    toastMessage.value = null;
  }, 4000);
}

// Handlers
function openAddModal() {
  productToEdit.value = null;
  isAddEditModalOpen.value = true;
}

function handleEditProduct(product: Product) {
  productToEdit.value = product;
  isAddEditModalOpen.value = true;
}

function handleTriggerDeleteConfirm(product: Product) {
  targetDeleteProduct.value = product;
  confirmModalType.value = 'single_delete';
  isConfirmModalOpen.value = true;
}

function handleTriggerBatchConfirm(action: BatchActionType, payload?: any) {
  if (inventoryStore.selectedProductIds.length === 0) return;

  confirmModalType.value = 'batch_action';

  if (action === 'delete') {
    pendingBatchOperation.value = {
      type: 'delete',
      targetProductIds: [...inventoryStore.selectedProductIds],
      title: 'Удаление выделенных товаров',
      description: `Вы действительно хотите удалить ${inventoryStore.selectedProductIds.length} позиций из базы?`
    };
  } else if (action === 'change_status' && payload?.newStatus) {
    pendingBatchOperation.value = {
      type: 'change_status',
      targetProductIds: [...inventoryStore.selectedProductIds],
      newStatus: payload.newStatus,
      title: 'Массовая смена статуса',
      description: `Установить статус "${payload.newStatus}" для ${inventoryStore.selectedProductIds.length} товаров.`
    };
  } else if (action === 'change_category' && payload?.newCategory) {
    pendingBatchOperation.value = {
      type: 'change_category',
      targetProductIds: [...inventoryStore.selectedProductIds],
      newCategory: payload.newCategory,
      title: 'Перенос в другую категорию',
      description: `Перенести ${inventoryStore.selectedProductIds.length} товаров в категорию "${payload.newCategory}".`
    };
  }

  isConfirmModalOpen.value = true;
}

function handleConfirmAction() {
  if (confirmModalType.value === 'single_delete' && targetDeleteProduct.value) {
    const name = targetDeleteProduct.value.name;
    inventoryStore.deleteProduct(targetDeleteProduct.value.id);
    showToast(`Товар "${name}" успешно удален.`);
  } else if (confirmModalType.value === 'batch_action' && pendingBatchOperation.value) {
    inventoryStore.executeBatchAction(pendingBatchOperation.value);
    showToast(`Массовая операция успешно выполнена.`);
  }

  targetDeleteProduct.value = null;
  pendingBatchOperation.value = null;
}

function handleProductSaved(product: Product) {
  showToast(`Товар "${product.name}" успешно сохранен!`);
}
</script>

<template>
  <div class="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
    <!-- Main Header & Nav -->
    <Header
      v-model:active-tab="activeTab"
      :is-mobile-mockup="isMobileMockupMode"
      @toggle-mobile-mockup="isMobileMockupMode = !isMobileMockupMode"
      @open-add-modal="openAddModal"
      @open-proposal-drawer="isProposalDrawerOpen = true"
    />

    <!-- Main Content Container -->
    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <!-- Mobile Mockup Simulator View if toggled -->
      <MobileResponsivePreview v-if="isMobileMockupMode" />

      <!-- Regular SaaS Views -->
      <template v-else>
        <AnalyticsDashboard v-if="activeTab === 'analytics'" />

        <ProductTable
          v-else-if="activeTab === 'products'"
          @edit-product="handleEditProduct"
          @trigger-delete-confirm="handleTriggerDeleteConfirm"
          @trigger-batch-confirm="handleTriggerBatchConfirm"
        />

        <div v-else-if="activeTab === 'form'" class="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl">
          <div class="max-w-2xl mx-auto space-y-4">
            <h2 class="text-lg font-bold text-white">Демонстрационный режим Формы & Валидатора</h2>
            <p class="text-xs text-slate-400">
              Вы можете протестировать создание товара с валидацией реквизитов прямо в этой вкладке или во всплывающем слайд-овере.
            </p>
            <button
              type="button"
              class="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs"
              @click="openAddModal"
            >
              Открыть форму добавления товара
            </button>
          </div>
        </div>

        <ApiDocumentationViewer v-else-if="activeTab === 'api'" />

        <VitestRunnerDashboard v-else-if="activeTab === 'tests'" />
      </template>
    </main>

    <!-- Slide-over / Modal Form -->
    <ProductFormModal
      :is-open="isAddEditModalOpen"
      :product-to-edit="productToEdit"
      @close="isAddEditModalOpen = false"
      @saved="handleProductSaved"
    />

    <!-- Action Confirmation Modal -->
    <ConfirmationModal
      :is-open="isConfirmModalOpen"
      :type="confirmModalType"
      :target-product="targetDeleteProduct"
      :batch-operation="pendingBatchOperation"
      @close="isConfirmModalOpen = false"
      @confirm="handleConfirmAction"
    />

    <!-- Freelance Proposal & PR Drawer -->
    <FreelanceProposalDrawer
      :is-open="isProposalDrawerOpen"
      @close="isProposalDrawerOpen = false"
    />

    <!-- Toast Notification Overlay -->
    <div
      v-if="toastMessage"
      class="fixed bottom-6 right-6 z-50 bg-slate-900 border border-emerald-500/40 text-emerald-300 px-4 py-3 rounded-2xl shadow-2xl font-semibold text-xs flex items-center gap-2 animate-in fade-in slide-in-from-bottom-5"
    >
      <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
      <span>{{ toastMessage }}</span>
    </div>
  </div>
</template>
