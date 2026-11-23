// Thin wrapper around fetch for the Clothery REST API.
const BASE = import.meta.env.VITE_API_URL || ''

export const imgUrl = (path) => (path ? BASE + path : null)

async function request(path, { json, body, method = 'GET' } = {}) {
  const token = localStorage.getItem('token')
  const headers = {}
  if (token) headers.Authorization = `Bearer ${token}`
  if (json) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(json)
  }
  const res = await fetch(BASE + path, { method, headers, body })
  if (res.status === 401 && token) {
    // token expired or invalid -> back to login
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    location.reload()
  }
  const text = await res.text()
  const data = text ? JSON.parse(text) : null
  if (!res.ok) throw new Error(data?.message || `Request failed (${res.status})`)
  return data
}

export const api = {
  register: (email, password) => request('/api/auth/register', { method: 'POST', json: { email, password } }),
  login: (email, password) => request('/api/auth/login', { method: 'POST', json: { email, password } }),
  clothes: () => request('/api/clothes'),
  addClothing: (formData) => request('/api/clothes', { method: 'POST', body: formData }),
  updateClothing: (id, formData) => request(`/api/clothes/${id}`, { method: 'PUT', body: formData }),
  deleteClothing: (id) => request(`/api/clothes/${id}`, { method: 'DELETE' }),
  outfits: () => request('/api/outfits'),
  addOutfit: (name, itemIds, season = 'ANY') => request('/api/outfits', { method: 'POST', json: { name, itemIds, season } }),
  deleteOutfit: (id) => request(`/api/outfits/${id}`, { method: 'DELETE' }),
  shareOutfit: (id) => request(`/api/outfits/${id}/share`, { method: 'POST' }),
  unshareOutfit: (id) => request(`/api/outfits/${id}/share`, { method: 'DELETE' }),
  community: () => request('/api/community'),
  report: (id, reason) => request(`/api/community/${id}/report`, { method: 'POST', json: { reason } }),
  // moderator only
  adminReports: () => request('/api/admin/reports'),
  dismissReport: (id) => request(`/api/admin/reports/${id}/dismiss`, { method: 'POST' }),
  hideOutfit: (id) => request(`/api/admin/outfits/${id}/hide`, { method: 'POST' }),
  adminUsers: () => request('/api/admin/users'),
  blockUser: (id) => request(`/api/admin/users/${id}/block`, { method: 'POST' }),
  unblockUser: (id) => request(`/api/admin/users/${id}/unblock`, { method: 'POST' }),
}
