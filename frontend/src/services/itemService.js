import api from './api';

export async function fetchCategories() {
  const { data } = await api.get('/categories');
  return data.categories || [];
}

export async function fetchItems(params = {}) {
  const { data } = await api.get('/items', { params });
  return data;
}

export async function fetchMyItems() {
  const { data } = await api.get('/items/my');
  return data.items || [];
}

export async function fetchItemById(id) {
  const { data } = await api.get(`/items/${id}`);
  return data;
}

export async function fetchItemMatches(id) {
  const { data } = await api.get(`/items/${id}/matches`);
  return data.matches || [];
}

export async function createItem(formData) {
  const { data } = await api.post('/items', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function updateItem(id, formData) {
  const { data } = await api.put(`/items/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function updateItemStatus(id, status) {
  const { data } = await api.patch(`/items/${id}/status`, { status });
  return data;
}

export async function deleteItem(id) {
  const { data } = await api.delete(`/items/${id}`);
  return data;
}
