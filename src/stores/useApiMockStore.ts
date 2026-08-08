import { defineStore } from 'pinia';
import { ref } from 'vue';
import { FastApiEndpoint, NetworkLog } from '../types/inventory';
import { FASTAPI_ENDPOINTS } from '../data/mockData';

export const useApiMockStore = defineStore('apiMock', () => {
  const endpoints = ref<FastApiEndpoint[]>(FASTAPI_ENDPOINTS);
  const networkLogs = ref<NetworkLog[]>([]);
  const latencyMs = ref<number>(150);
  const simulateErrorMode = ref<boolean>(false);
  const isOnline = ref<boolean>(true);

  function logRequest(
    method: string,
    url: string,
    status: number,
    durationMs: number,
    reqData?: any,
    resData?: any
  ) {
    const newLog: NetworkLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toLocaleTimeString('ru-RU'),
      method,
      url,
      status,
      durationMs,
      requestPayload: reqData,
      responsePayload: resData
    };

    networkLogs.value.unshift(newLog);
    if (networkLogs.value.length > 30) {
      networkLogs.value.pop();
    }
  }

  function clearLogs() {
    networkLogs.value = [];
  }

  async function mockApiCall<T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    path: string,
    reqPayload?: any,
    resDataGenerator?: () => T
  ): Promise<T> {
    const startTime = performance.now();

    await new Promise(resolve => setTimeout(resolve, latencyMs.value));

    const duration = Math.round(performance.now() - startTime);

    if (!isOnline.value) {
      logRequest(method, path, 0, duration, reqPayload, { error: 'NetworkError: Failed to fetch' });
      throw new Error('Сеть недоступна. Проверьте соединение с FastAPI бэкендом.');
    }

    if (simulateErrorMode.value && Math.random() > 0.4) {
      const errRes = { status: 500, detail: 'Internal Server Error: Database Connection Timeout' };
      logRequest(method, path, 500, duration, reqPayload, errRes);
      throw new Error('500 Internal Server Error (Симуляция ошибки бэкенда)');
    }

    const data = resDataGenerator ? resDataGenerator() : ({} as T);
    const status = method === 'POST' ? 201 : 200;

    logRequest(method, path, status, duration, reqPayload, data);
    return data;
  }

  return {
    endpoints,
    networkLogs,
    latencyMs,
    simulateErrorMode,
    isOnline,
    logRequest,
    clearLogs,
    mockApiCall
  };
});
