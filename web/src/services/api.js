const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3333'

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  const data = response.status === 204 ? null : await response.json().catch(() => null)
  if (!response.ok) throw new Error(data?.message || 'Não foi possível concluir a solicitação.')
  return data
}


export const api = {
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
  },
  tickets: {
    list: () => request('/tickets'),
    create: (data) => request('/tickets', { method: 'POST', body: JSON.stringify(data) }),
    delete: (id) => request(`/tickets/${id}`, { method: 'DELETE' }),
  },
  reservations: {
    list: () => request('/reservations'),
    create: (data) => request('/reservations', { method: 'POST', body: JSON.stringify(data) }),
  },
  orders: {
    list: () => request('/orders'),
    create: (data) => request('/orders', { method: 'POST', body: JSON.stringify(data) }),
    cancel: (id) => request(`/orders/${id}/cancel`, { method: 'POST' }),
  },
  plans: {
    list: () => request('/plans'),
    change: (planId) => request('/me/plan', { method: 'PUT', body: JSON.stringify({ planId }) }),
  },
  catalog: { products: () => request('/products'), attractions: () => request('/attractions') },
}
