import { Product, Warehouse, Category, StockHistoryPoint, AbcItem, FastApiEndpoint } from '../types/inventory';

export const INITIAL_WAREHOUSES: Warehouse[] = [
  {
    id: 'wh-msk-1',
    name: 'Центральный хаб "Москва-Север"',
    code: 'MSK-01',
    city: 'Москва',
    address: 'г. Москва, Дмитровское ш., д. 157, стр. 2',
    totalCapacityUnits: 50000,
    currentStockUnits: 38420,
    occupancyPercent: 76.8,
    lowStockItemsCount: 3,
    status: 'active',
    manager: 'Иван Сергеевич Воронов'
  },
  {
    id: 'wh-spb-1',
    name: 'Северо-Западный терминал "СПб-Парнас"',
    code: 'SPB-02',
    city: 'Санкт-Петербург',
    address: 'г. Санкт-Петербург, 3-й Верхний пер., д. 9',
    totalCapacityUnits: 35000,
    currentStockUnits: 28900,
    occupancyPercent: 82.5,
    lowStockItemsCount: 5,
    status: 'active',
    manager: 'Елена Михайловна Орлова'
  },
  {
    id: 'wh-ala-1',
    name: 'Логистический центр "Алматы-Казахстан"',
    code: 'ALA-03',
    city: 'Алматы',
    address: 'г. Алматы, пр. Рыскулова, д. 143/1',
    totalCapacityUnits: 25000,
    currentStockUnits: 14200,
    occupancyPercent: 56.8,
    lowStockItemsCount: 2,
    status: 'active',
    manager: 'Аскар Нурланович Смагулов'
  },
  {
    id: 'wh-exp-1',
    name: 'Экспресс-склад "Екатеринбург-Восток"',
    code: 'EKB-04',
    city: 'Екатеринбург',
    address: 'г. Екатеринбург, ул. Сибирский тракт, д. 12',
    totalCapacityUnits: 15000,
    currentStockUnits: 13950,
    occupancyPercent: 93.0,
    lowStockItemsCount: 6,
    status: 'full',
    manager: 'Дмитрий Анатольевич Кравцов'
  }
];

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-1', slug: 'electronics', name: 'Промышленная электроника', productCount: 14, totalValueRub: 18450000, colorHex: '#6366f1' },
  { id: 'cat-2', slug: 'auto', name: 'Автозапчасти & Комплектующие', productCount: 22, totalValueRub: 12100000, colorHex: '#06b6d4' },
  { id: 'cat-3', slug: 'construction', name: 'Строительные материалы', productCount: 18, totalValueRub: 9800000, colorHex: '#f59e0b' },
  { id: 'cat-4', slug: 'clothing', name: 'Спецодежда & СИЗ', productCount: 11, totalValueRub: 4300000, colorHex: '#10b981' },
  { id: 'cat-5', slug: 'food', name: 'Упаковка & Контейнеры', productCount: 9, totalValueRub: 3200000, colorHex: '#ec4899' },
  { id: 'cat-6', slug: 'chemicals', name: 'Промышленная химия & ГСМ', productCount: 8, totalValueRub: 6500000, colorHex: '#8b5cf6' }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prd-101',
    sku: 'EL-FREQ-550',
    name: 'Преобразователь частоты 5.5кВт 380В IP20',
    category: 'electronics',
    categoryName: 'Промышленная электроника',
    supplier: 'ООО "ПромПривод Технологии"',
    barcode: '4607012345012',
    unit: 'шт',
    costPrice: 24500,
    sellingPrice: 38900,
    marginPercent: 37.0,
    totalStock: 142,
    reservedStock: 18,
    minStockLevel: 25,
    status: 'in_stock',
    warehouseStocks: [
      { warehouseId: 'wh-msk-1', warehouseName: 'Центральный хаб "Москва-Север"', quantity: 80, reserved: 10, maxCapacity: 200, locationRack: 'A-04-12' },
      { warehouseId: 'wh-spb-1', warehouseName: 'Северо-Западный терминал "СПб-Парнас"', quantity: 42, reserved: 5, maxCapacity: 100, locationRack: 'B-02-08' },
      { warehouseId: 'wh-ala-1', warehouseName: 'Логистический центр "Алматы-Казахстан"', quantity: 20, reserved: 3, maxCapacity: 50, locationRack: 'C-01-04' },
      { warehouseId: 'wh-exp-1', warehouseName: 'Экспресс-склад "Екатеринбург-Восток"', quantity: 0, reserved: 0, maxCapacity: 30, locationRack: 'D-03-01' }
    ],
    updatedAt: '2026-08-08 09:30',
    description: 'Универсальный частотный преобразователь для асинхронных электродвигателей с встроенным Modbus RTU.',
    imageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'prd-102',
    sku: 'AUTO-FILT-90',
    name: 'Фильтр масляный грузовой HD-900 Heavy Duty',
    category: 'auto',
    categoryName: 'Автозапчасти & Комплектующие',
    supplier: 'АО "АвтоФильтр Комплект"',
    barcode: '4607012345029',
    unit: 'шт',
    costPrice: 650,
    sellingPrice: 1250,
    marginPercent: 48.0,
    totalStock: 12,
    reservedStock: 8,
    minStockLevel: 50,
    status: 'low_stock',
    warehouseStocks: [
      { warehouseId: 'wh-msk-1', warehouseName: 'Центральный хаб "Москва-Север"', quantity: 8, reserved: 5, maxCapacity: 500, locationRack: 'R-11-02' },
      { warehouseId: 'wh-spb-1', warehouseName: 'Северо-Западный терминал "СПб-Парнас"', quantity: 4, reserved: 3, maxCapacity: 300, locationRack: 'R-05-01' },
      { warehouseId: 'wh-ala-1', warehouseName: 'Логистический центр "Алматы-Казахстан"', quantity: 0, reserved: 0, maxCapacity: 200, locationRack: 'R-02-09' },
      { warehouseId: 'wh-exp-1', warehouseName: 'Экспресс-склад "Екатеринбург-Восток"', quantity: 0, reserved: 0, maxCapacity: 150, locationRack: 'R-01-03' }
    ],
    updatedAt: '2026-08-08 08:15',
    description: 'Масляный фильтр глубокой очистки для дизельных двигателей спецтехники и магистральных тягачей.',
    imageUrl: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'prd-103',
    sku: 'CONST-CEM-500',
    name: 'Портландцемент ЦЕМ I 42,5Н (мешок 50 кг)',
    category: 'construction',
    categoryName: 'Строительные материалы',
    supplier: 'ООО "ЦементСтройРесурс"',
    barcode: '4607012345036',
    unit: 'уп',
    costPrice: 380,
    sellingPrice: 590,
    marginPercent: 35.6,
    totalStock: 1850,
    reservedStock: 400,
    minStockLevel: 200,
    status: 'in_stock',
    warehouseStocks: [
      { warehouseId: 'wh-msk-1', warehouseName: 'Центральный хаб "Москва-Север"', quantity: 900, reserved: 200, maxCapacity: 3000, locationRack: 'PAL-01' },
      { warehouseId: 'wh-spb-1', warehouseName: 'Северо-Западный терминал "СПб-Парнас"', quantity: 600, reserved: 150, maxCapacity: 2000, locationRack: 'PAL-04' },
      { warehouseId: 'wh-ala-1', warehouseName: 'Логистический центр "Алматы-Казахстан"', quantity: 350, reserved: 50, maxCapacity: 1500, locationRack: 'PAL-02' },
      { warehouseId: 'wh-exp-1', warehouseName: 'Экспресс-склад "Екатеринбург-Восток"', quantity: 0, reserved: 0, maxCapacity: 1000, locationRack: 'PAL-09' }
    ],
    updatedAt: '2026-08-07 17:40',
    description: 'Высокопрочный портландцемент без минеральных добавок для ответственных бетонных конструкций.'
  },
  {
    id: 'prd-104',
    sku: 'PPE-SUIT-PRO',
    name: 'Костюм защитный утепленный "Арктика-Про" (Размер 52-54)',
    category: 'clothing',
    categoryName: 'Спецодежда & СИЗ',
    supplier: 'ООО "СпецОдежда Плюс"',
    barcode: '4607012345043',
    unit: 'шт',
    costPrice: 4200,
    sellingPrice: 7800,
    marginPercent: 46.1,
    totalStock: 0,
    reservedStock: 0,
    minStockLevel: 15,
    status: 'out_of_stock',
    warehouseStocks: [
      { warehouseId: 'wh-msk-1', warehouseName: 'Центральный хаб "Москва-Север"', quantity: 0, reserved: 0, maxCapacity: 100, locationRack: 'W-01-01' },
      { warehouseId: 'wh-spb-1', warehouseName: 'Северо-Западный терминал "СПб-Парнас"', quantity: 0, reserved: 0, maxCapacity: 100, locationRack: 'W-01-02' },
      { warehouseId: 'wh-ala-1', warehouseName: 'Логистический центр "Алматы-Казахстан"', quantity: 0, reserved: 0, maxCapacity: 50, locationRack: 'W-02-01' },
      { warehouseId: 'wh-exp-1', warehouseName: 'Экспресс-склад "Екатеринбург-Восток"', quantity: 0, reserved: 0, maxCapacity: 50, locationRack: 'W-03-04' }
    ],
    updatedAt: '2026-08-06 14:10',
    description: 'Зимний защитный костюм 4 климатического пояса с ветрозащитной мембраной и светоотражающими полосами.'
  },
  {
    id: 'prd-105',
    sku: 'CHEM-OIL-4T',
    name: 'Масло моторное синтетическое Synth Pro 5W-40 (бочка 208 л)',
    category: 'chemicals',
    categoryName: 'Промышленная химия & ГСМ',
    supplier: 'НПК "НефтеХимСинтез"',
    barcode: '4607012345050',
    unit: 'шт',
    costPrice: 48000,
    sellingPrice: 72000,
    marginPercent: 33.3,
    totalStock: 34,
    reservedStock: 4,
    minStockLevel: 10,
    status: 'in_stock',
    warehouseStocks: [
      { warehouseId: 'wh-msk-1', warehouseName: 'Центральный хаб "Москва-Север"', quantity: 18, reserved: 2, maxCapacity: 50, locationRack: 'DRUM-01' },
      { warehouseId: 'wh-spb-1', warehouseName: 'Северо-Западный терминал "СПб-Парнас"', quantity: 10, reserved: 1, maxCapacity: 40, locationRack: 'DRUM-03' },
      { warehouseId: 'wh-ala-1', warehouseName: 'Логистический центр "Алматы-Казахстан"', quantity: 6, reserved: 1, maxCapacity: 30, locationRack: 'DRUM-02' },
      { warehouseId: 'wh-exp-1', warehouseName: 'Экспресс-склад "Екатеринбург-Восток"', quantity: 0, reserved: 0, maxCapacity: 20, locationRack: 'DRUM-04' }
    ],
    updatedAt: '2026-08-08 10:05',
    description: 'Всесезонное полностью синтетическое моторное масло премиум-класса для коммерческого автопарка.'
  },
  {
    id: 'prd-106',
    sku: 'EL-CONT-220',
    name: 'Контактор электромагнитный КТ-6023 160А 220В',
    category: 'electronics',
    categoryName: 'Промышленная электроника',
    supplier: 'ООО "ЭлектроЩитПрибор"',
    barcode: '4607012345067',
    unit: 'шт',
    costPrice: 8900,
    sellingPrice: 14200,
    marginPercent: 37.3,
    totalStock: 580,
    reservedStock: 20,
    minStockLevel: 80,
    status: 'overstocked',
    warehouseStocks: [
      { warehouseId: 'wh-msk-1', warehouseName: 'Центральный хаб "Москва-Север"', quantity: 300, reserved: 10, maxCapacity: 250, locationRack: 'E-03-04' },
      { warehouseId: 'wh-spb-1', warehouseName: 'Северо-Западный терминал "СПб-Парнас"', quantity: 180, reserved: 5, maxCapacity: 150, locationRack: 'E-02-01' },
      { warehouseId: 'wh-ala-1', warehouseName: 'Логистический центр "Алматы-Казахстан"', quantity: 100, reserved: 5, maxCapacity: 100, locationRack: 'E-01-09' },
      { warehouseId: 'wh-exp-1', warehouseName: 'Экспресс-склад "Екатеринбург-Восток"', quantity: 0, reserved: 0, maxCapacity: 50, locationRack: 'E-04-02' }
    ],
    updatedAt: '2026-08-08 07:50',
    description: 'Контактор переменного тока трехполюсный открытого исполнения для частых коммутаций силовых цепей.'
  },
  {
    id: 'prd-107',
    sku: 'BOX-CORR-50',
    name: 'Короб картонный 4-клапанный 600x400x400 Т-24 (упаковка 25 шт)',
    category: 'food',
    categoryName: 'Упаковка & Контейнеры',
    supplier: 'АО "ТараПакинг Групп"',
    barcode: '4607012345074',
    unit: 'уп',
    costPrice: 1100,
    sellingPrice: 1850,
    marginPercent: 40.5,
    totalStock: 420,
    reservedStock: 60,
    minStockLevel: 100,
    status: 'in_stock',
    warehouseStocks: [
      { warehouseId: 'wh-msk-1', warehouseName: 'Центральный хаб "Москва-Север"', quantity: 200, reserved: 30, maxCapacity: 500, locationRack: 'BOX-10' },
      { warehouseId: 'wh-spb-1', warehouseName: 'Северо-Западный терминал "СПб-Парнас"', quantity: 150, reserved: 20, maxCapacity: 300, locationRack: 'BOX-05' },
      { warehouseId: 'wh-ala-1', warehouseName: 'Логистический центр "Алматы-Казахстан"', quantity: 70, reserved: 10, maxCapacity: 200, locationRack: 'BOX-02' },
      { warehouseId: 'wh-exp-1', warehouseName: 'Экспресс-склад "Екатеринбург-Восток"', quantity: 0, reserved: 0, maxCapacity: 100, locationRack: 'BOX-01' }
    ],
    updatedAt: '2026-08-07 12:20',
    description: 'Усиленный гофрокороб из пятислойного картона для транспортировки и хранения товаров складской логистики.'
  },
  {
    id: 'prd-108',
    sku: 'AUTO-BRAKE-S',
    name: 'Колодки тормозные дисковые передние TruckBrake DAF/MAN',
    category: 'auto',
    categoryName: 'Автозапчасти & Комплектующие',
    supplier: 'ООО "ЕвроАвтоДеталь"',
    barcode: '4607012345081',
    unit: 'компл',
    costPrice: 3400,
    sellingPrice: 5800,
    marginPercent: 41.3,
    totalStock: 9,
    reservedStock: 4,
    minStockLevel: 20,
    status: 'low_stock',
    warehouseStocks: [
      { warehouseId: 'wh-msk-1', warehouseName: 'Центральный хаб "Москва-Север"', quantity: 5, reserved: 2, maxCapacity: 100, locationRack: 'AUTO-22' },
      { warehouseId: 'wh-spb-1', warehouseName: 'Северо-Западный терминал "СПб-Парнас"', quantity: 4, reserved: 2, maxCapacity: 80, locationRack: 'AUTO-15' },
      { warehouseId: 'wh-ala-1', warehouseName: 'Логистический центр "Алматы-Казахстан"', quantity: 0, reserved: 0, maxCapacity: 50, locationRack: 'AUTO-02' },
      { warehouseId: 'wh-exp-1', warehouseName: 'Экспресс-склад "Екатеринбург-Восток"', quantity: 0, reserved: 0, maxCapacity: 30, locationRack: 'AUTO-01' }
    ],
    updatedAt: '2026-08-08 10:20',
    description: 'Тормозные колодки с фрикционным составом высокой термостойкости для тяжелых коммерческих грузовиков.'
  }
];

export const MOCK_STOCK_HISTORY: StockHistoryPoint[] = [
  { date: '2026-07-12', label: '12 Июл', totalUnits: 72100, totalValueMillionRub: 52.4, moscowUnits: 32000, spbUnits: 24000, almatyUnits: 10100, expressUnits: 6000, reordersCount: 4 },
  { date: '2026-07-19', label: '19 Июл', totalUnits: 74800, totalValueMillionRub: 54.1, moscowUnits: 33500, spbUnits: 25200, almatyUnits: 10800, expressUnits: 5300, reordersCount: 6 },
  { date: '2026-07-26', label: '26 Июл', totalUnits: 78900, totalValueMillionRub: 57.8, moscowUnits: 35100, spbUnits: 26800, almatyUnits: 11900, expressUnits: 5100, reordersCount: 3 },
  { date: '2026-08-02', label: '02 Авг', totalUnits: 81200, totalValueMillionRub: 60.2, moscowUnits: 36800, spbUnits: 27500, almatyUnits: 12900, expressUnits: 4000, reordersCount: 8 },
  { date: '2026-08-08', label: 'Сегодня', totalUnits: 95470, totalValueMillionRub: 64.3, moscowUnits: 38420, spbUnits: 28900, almatyUnits: 14200, expressUnits: 13950, reordersCount: 11 }
];

export const MOCK_ABC_ANALYSIS: AbcItem[] = [
  { category: 'Промышленная электроника', group: 'A', revenueSharePercent: 42.5, skuCount: 14, cumulativePercent: 42.5, recommendation: 'Приоритетный контроль остатков, не допускать Out-of-Stock' },
  { category: 'Автозапчасти & Комплектующие', group: 'A', revenueSharePercent: 28.2, skuCount: 22, cumulativePercent: 70.7, recommendation: 'Жесткое планирование страховых запасов' },
  { category: 'Промышленная химия & ГСМ', group: 'B', revenueSharePercent: 14.8, skuCount: 8, cumulativePercent: 85.5, recommendation: 'Стандартный закуп по точке перезаказа (ROP)' },
  { category: 'Строительные материалы', group: 'B', revenueSharePercent: 8.6, skuCount: 18, cumulativePercent: 94.1, recommendation: 'Периодический пересмотр лимитов хранения' },
  { category: 'Спецодежда & СИЗ', group: 'C', revenueSharePercent: 3.8, skuCount: 11, cumulativePercent: 97.9, recommendation: 'Закуп под конкретные заказы клиентов' },
  { category: 'Упаковка & Контейнеры', group: 'C', revenueSharePercent: 2.1, skuCount: 9, cumulativePercent: 100.0, recommendation: 'Минимизировать объем при нехватке площадей' }
];

export const FASTAPI_ENDPOINTS: FastApiEndpoint[] = [
  {
    id: 'ep-1',
    method: 'GET',
    path: '/api/v1/analytics/stock-overview',
    summary: 'Получить сводные графики остатков по складам и динамику',
    tag: 'Analytics',
    statusCodes: [200, 401, 500],
    description: 'Возвращает объемы остатков в разрезе складов, категорий, динаку за период и KPI показатели складской логистики.',
    responseBodySample: {
      timestamp: '2026-08-08T10:45:00Z',
      total_valuation_rub: 64350000,
      total_units: 95470,
      active_warehouses: 4,
      warehouses: [
        { code: 'MSK-01', name: 'Москва-Север', units: 38420, capacity_percent: 76.8 },
        { code: 'SPB-02', name: 'СПб-Парнас', units: 28900, capacity_percent: 82.5 }
      ],
      stock_trends: MOCK_STOCK_HISTORY
    }
  },
  {
    id: 'ep-2',
    method: 'GET',
    path: '/api/v1/products',
    summary: 'Список товаров с фильтрацией, пагинацией и сортировкой',
    tag: 'Products',
    statusCodes: [200, 400, 422],
    description: 'Принимает query-параметры `search`, `category`, `warehouse_id`, `status`, `sort_by`, `page`, `per_page`.',
    responseBodySample: {
      total: 8,
      page: 1,
      per_page: 10,
      total_pages: 1,
      items: INITIAL_PRODUCTS.slice(0, 2)
    }
  },
  {
    id: 'ep-3',
    method: 'POST',
    path: '/api/v1/products',
    summary: 'Создать новый товар с распределением по складам',
    tag: 'Products',
    requestBodySample: {
      sku: 'EL-PWR-100',
      name: 'Блок питания 24В 10А DIN-рейка',
      category: 'electronics',
      supplier: 'ООO ПромЭлектро',
      cost_price: 3200,
      selling_price: 5400,
      barcode: '4607012349999',
      unit: 'шт',
      min_stock_level: 10,
      warehouse_allocations: [
        { warehouse_id: 'wh-msk-1', quantity: 25, location_rack: 'A-01-01' }
      ]
    },
    responseBodySample: {
      id: 'prd-109',
      status: 'created',
      message: 'Товар успешно внесен в базу и зачислен на остатки складов.'
    },
    statusCodes: [201, 400, 422]
  },
  {
    id: 'ep-4',
    method: 'PUT',
    path: '/api/v1/products/{product_id}',
    summary: 'Обновить параметры и цены товара',
    tag: 'Products',
    statusCodes: [200, 404, 422],
    responseBodySample: {
      id: 'prd-101',
      status: 'updated',
      updated_fields: ['selling_price', 'margin_percent']
    }
  },
  {
    id: 'ep-5',
    method: 'POST',
    path: '/api/v1/products/batch-action',
    summary: 'Массовые операции над товарами (удаление, смена статуса)',
    tag: 'Batch',
    requestBodySample: {
      action: 'change_status',
      target_ids: ['prd-102', 'prd-108'],
      payload: { new_status: 'low_stock' }
    },
    responseBodySample: {
      affected_count: 2,
      status: 'success'
    },
    statusCodes: [200, 400]
  }
];
