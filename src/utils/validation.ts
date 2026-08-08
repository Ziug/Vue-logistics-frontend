import { Product } from '../types/inventory';

export interface FormErrors {
  sku?: string;
  name?: string;
  category?: string;
  supplier?: string;
  barcode?: string;
  costPrice?: string;
  sellingPrice?: string;
  minStockLevel?: string;
  warehouseStocks?: Record<string, string>;
  general?: string;
}

export function validateProductForm(
  formData: {
    sku: string;
    name: string;
    category: string;
    supplier: string;
    barcode: string;
    costPrice: number;
    sellingPrice: number;
    minStockLevel: number;
    warehouseStocks: Array<{ warehouseId: string; quantity: number }>;
  },
  existingProducts: Product[],
  currentProductId?: string
): { isValid: boolean; errors: FormErrors; marginPercent: number } {
  const errors: FormErrors = {};

  // SKU validation
  const cleanSku = formData.sku.trim();
  if (!cleanSku) {
    errors.sku = 'АРТИКУЛ (SKU) обязателен для заполнения';
  } else if (!/^[A-Z0-9_\-\.]{3,30}$/i.test(cleanSku)) {
    errors.sku = 'Допустимы только латинские буквы, цифры, дефис и подчеркивание (3-30 символов)';
  } else {
    // Check uniqueness
    const duplicate = existingProducts.find(
      p => p.sku.toLowerCase() === cleanSku.toLowerCase() && p.id !== currentProductId
    );
    if (duplicate) {
      errors.sku = `Артикул "${cleanSku}" уже используется у товара: "${duplicate.name}"`;
    }
  }

  // Name validation
  const cleanName = formData.name.trim();
  if (!cleanName) {
    errors.name = 'Наименование товара обязательно';
  } else if (cleanName.length < 3) {
    errors.name = 'Наименование должно содержать не менее 3 символов';
  }

  // Category & Supplier
  if (!formData.category) {
    errors.category = 'Выберите категорию товара';
  }
  if (!formData.supplier.trim()) {
    errors.supplier = 'Укажите поставщика/производителя';
  }

  // Barcode validation (EAN-13 / UPC check)
  if (formData.barcode.trim()) {
    if (!/^\d{8,14}$/.test(formData.barcode.trim())) {
      errors.barcode = 'Штрихкод должен состоять из 8-14 цифр';
    }
  }

  // Cost Price & Selling Price
  if (formData.costPrice === undefined || formData.costPrice === null || formData.costPrice < 0) {
    errors.costPrice = 'Закупочная цена не может быть отрицательной';
  }
  if (formData.sellingPrice === undefined || formData.sellingPrice === null || formData.sellingPrice <= 0) {
    errors.sellingPrice = 'Цена продажи должна быть больше 0';
  } else if (formData.costPrice && formData.sellingPrice < formData.costPrice) {
    errors.sellingPrice = 'Цена продажи не может быть ниже закупочной стоимости';
  }

  // Minimum Stock Level
  if (formData.minStockLevel < 0) {
    errors.minStockLevel = 'Порог остатка не может быть отрицательным';
  }

  // Per-warehouse quantity checks
  const warehouseErrors: Record<string, string> = {};
  formData.warehouseStocks.forEach(ws => {
    if (ws.quantity < 0) {
      warehouseErrors[ws.warehouseId] = 'Количество не может быть меньше 0';
    }
  });
  if (Object.keys(warehouseErrors).length > 0) {
    errors.warehouseStocks = warehouseErrors;
  }

  // Margin calculation
  let marginPercent = 0;
  if (formData.sellingPrice > 0) {
    marginPercent = ((formData.sellingPrice - formData.costPrice) / formData.sellingPrice) * 100;
  }

  const isValid = Object.keys(errors).length === 0;

  return {
    isValid,
    errors,
    marginPercent: Math.max(0, Math.round(marginPercent * 10) / 10)
  };
}
