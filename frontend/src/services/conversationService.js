import api from './api';

export async function fetchConversations() {
  const { data } = await api.get('/conversations');
  return data.conversations || [];
}

export async function createOrGetConversation(payload) {
  const { data } = await api.post('/conversations', payload);
  return data.conversation;
}

export async function fetchMessages(conversationId) {
  const { data } = await api.get(`/conversations/${conversationId}/messages`);
  return data;
}

export async function sendMessage(conversationId, body) {
  const { data } = await api.post(`/conversations/${conversationId}/messages`, { body });
  return data.message;
}
