/**
 * CADRE API Service Layer
 * Handles all REST API calls to the backend
 */

const API_BASE = '/api';

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('cadre_token');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });

  if (res.status === 401) {
    localStorage.removeItem('cadre_token');
    localStorage.removeItem('cadre_user');
    window.location.href = '/';
    throw new Error('Unauthorized');
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }

  return res.json();
}

// ─── Auth ───
export const authAPI = {
  login: (username: string, password: string) =>
    request<{ accessToken: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }).then(res => ({ token: res.accessToken, user: res.user })),
  register: (data: any) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
};

// ─── Personnel ───
export const personnelAPI = {
  list: (params: Record<string, string> = {}) => {
    const query = new URLSearchParams(params).toString();
    return request<any>(`/personnel${query ? `?${query}` : ''}`);
  },
  get: (id: number) => request<any>(`/personnel/${id}`),
  create: (data: any) =>
    request('/personnel', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: any) =>
    request(`/personnel/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
};

// ─── Dashboard ───
export const dashboardAPI = {
  stats: () => request<any>('/dashboard/stats'),
  readiness: () => request<any>('/dashboard/readiness'),
};

// ─── AI ───
export const aiAPI = {
  predictAttrition: (data: any) =>
    request<any>('/ai/predict/attrition', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  predictAttritionBatch: (data: any[]) =>
    request<any>('/ai/predict/attrition/batch', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  skillGaps: () => request<any>('/ai/skills/gaps'),
  readiness: () => request<any>('/ai/readiness'),
  optimize: (config: any) =>
    request<any>('/ai/optimize', {
      method: 'POST',
      body: JSON.stringify(config),
    }),
};

// ─── Reports ───
export const reportsAPI = {
  attrition: () => request<any>('/dashboard/attrition'),
  workforce: () => request<any>('/reports/workforce'),
  training: () => request<any>('/reports/training'),
  performance: () => request<any>('/reports/performance'),
};
