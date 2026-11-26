const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3333'

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  if (!response.ok) throw new Error('Não foi possível concluir a solicitação.')
  return response.status === 204 ? null : response.json()
}


export const api = {
  auth: {
    login: (credentials) =>
      request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  },
  profile: {
    get: () => request('/me'),
    update: (data) => request('/me', { method: 'PATCH', body: JSON.stringify(data) }),
  },
  tickets: {
    list: () => request('/tickets'),
    create: (data) => request('/tickets', { method: 'POST', body: JSON.stringify(data) }),
  },
  reservations: {
    list: () => request('/reservations'),
    create: (data) => request('/reservations', { method: 'POST', body: JSON.stringify(data) }),
  },
  orders: {
    list: () => request('/orders'),
    create: (data) => request('/orders', { method: 'POST', body: JSON.stringify(data) }),
  },
  catalog: { products: () => request('/products'), attractions: () => request('/attractions') },
}
