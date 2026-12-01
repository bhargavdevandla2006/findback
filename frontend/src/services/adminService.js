import api from './api';

export async function fetchAdminAnalytics() {
  const { data } = await api.get('/admin/analytics');
  return data.analytics;
}

export async function fetchAdminUsers(q = '') {
  const { data } = await api.get('/admin/users', { params: q ? { q } : {} });
  return data.users || [];
}

export async function updateAdminUserStatus(userId, is_active) {
  const { data } = await api.patch(`/admin/users/${userId}/status`, { is_active });
  return data;
}

export async function updateAdminUserRole(userId, role) {
  const { data } = await api.patch(`/admin/users/${userId}/role`, { role });
  return data;
}

export async function fetchAdminClaims(status = '') {
  const { data } = await api.get('/admin/claims', { params: status ? { status } : {} });
  return data.claims || [];
}

export async function createCategory(payload) {
  const { data } = await api.post('/categories', payload);
  return data.category;
}

export async function updateCategory(id, payload) {
  const { data } = await api.put(`/categories/${id}`, payload);
  return data.category;
}

export async function deleteCategory(id) {
  const { data } = await api.delete(`/categories/${id}`);
  return data;
}
