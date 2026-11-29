const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

async function request(path, options = {}) {
  const { headers, ...requestOptions } = options
  const response = await fetch(`${API_URL}${path}`, {
    credentials: 'include',
    ...requestOptions,
    headers: { 'Content-Type': 'application/json', ...headers },
  })
  const data = response.status === 204 ? null : await response.json().catch(() => null)
  if (!response.ok) throw new Error(data?.message || 'Não foi possível concluir a solicitação.')
  return data
}

export const api = {
  asset: (path) => (path ? `${API_URL}${path}` : null),
  auth: {
    register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    login: (credentials) =>
      request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
    logout: () => request('/auth/logout', { method: 'POST' }),
    me: () => request('/auth/me'),
  },
  profile: {
    get: () => request('/me'),
    update: (data) => request('/me', { method: 'PATCH', body: JSON.stringify(data) }),
    card: () => request('/me/card'),
    cardPdf: (download = false) => api.asset(`/me/card.pdf${download ? '?download=1' : ''}`),
  },
  tickets: {
    list: () => request('/tickets'),
    create: (data) => request('/tickets', { method: 'POST', body: JSON.stringify(data) }),
    delete: (id) => request(`/tickets/${id}`, { method: 'DELETE' }),
    pdf: (id, download = false) => api.asset(`/tickets/${id}/pdf${download ? '?download=1' : ''}`),
  },
  reservations: {
    list: () => request('/reservations'),
    create: (data) => request('/reservations', { method: 'POST', body: JSON.stringify(data) }),
    availability: (params) => request(`/availability?${new URLSearchParams(params)}`),
  },
  orders: {
    list: () => request('/orders'),
    create: (data, idempotencyKey) =>
      request('/orders', {
        method: 'POST',
        headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined,
        body: JSON.stringify(data),
      }),
    cancel: (id) => request(`/orders/${id}/cancel`, { method: 'POST' }),
  },
  plans: {
    list: () => request('/plans'),
    change: (planId) => request('/me/plan', { method: 'PUT', body: JSON.stringify({ planId }) }),
  },
  notifications: {
    list: () => request('/notifications'),
    markRead: (id) => request(`/notifications/${id}/read`, { method: 'PATCH' }),
  },
  catalog: { products: () => request('/products'), attractions: () => request('/attractions') },
  accessValidation: {
    validate: (code) => request('/access-validations', { method: 'POST', body: JSON.stringify({ code }) }),
  },
  admin: {
    dashboard: () => request('/admin/dashboard'),
    users: () => request('/admin/users'),
    updateUser: (id, data) =>
      request(`/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    orders: () => request('/admin/orders'),
    updateOrderStatus: (id, status) =>
      request(`/admin/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    reservations: () => request('/admin/reservations'),
    updateReservationStatus: (id, status) =>
      request(`/admin/reservations/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    tickets: () => request('/admin/tickets'),
    plans: () => request('/admin/plans'),
    createPlan: (data) => request('/admin/plans', { method: 'POST', body: JSON.stringify(data) }),
    updatePlan: (id, data) => request(`/admin/plans/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    deletePlan: (id) => request(`/admin/plans/${id}`, { method: 'DELETE' }),
    updateRole: (id, role) =>
      request(`/admin/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) }),
    broadcastNotification: (data) =>
      request('/admin/notifications/broadcast', { method: 'POST', body: JSON.stringify(data) }),
    createProduct: (data) =>
      request('/admin/products', { method: 'POST', body: JSON.stringify(data) }),
    createAttraction: (data) =>
      request('/admin/attractions', { method: 'POST', body: JSON.stringify(data) }),
  },
}
