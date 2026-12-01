import api from './api';

export async function createClaim(payload) {
  const { data } = await api.post('/claims', payload);
  return data;
}

export async function fetchMyClaims() {
  const { data } = await api.get('/claims/my');
  return data.claims || [];
}

export async function fetchReceivedClaims() {
  const { data } = await api.get('/claims/received');
  return data.claims || [];
}

export async function fetchClaimsForItem(itemId) {
  const { data } = await api.get(`/claims/item/${itemId}`);
  return data.claims || [];
}

export async function reviewClaim(claimId, payload) {
  const { data } = await api.patch(`/claims/${claimId}/review`, payload);
  return data;
}
