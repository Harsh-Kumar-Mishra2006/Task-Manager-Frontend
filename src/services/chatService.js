// services/chatService.js
import api from '../api/api';

const getConversations = async () => {
  const res = await api.get('/api/chat/conversations');
  return res.data.data;
};

const getMessages = async (conversationId) => {
  const res = await api.get(`/api/chat/messages/${conversationId}`);
  return res.data.data;
};

const startConversationByEmail = async (email) => {
  const res = await api.post('/api/chat/start', { email });
  return res.data.data;
};

export default { getConversations, getMessages, startConversationByEmail };