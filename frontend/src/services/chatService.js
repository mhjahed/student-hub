import api from '../config/axios';

const chatService = {
  getConversations: async () => {
    return await api.get('/chat/conversations');
  },

  createConversation: async (subject) => {
    return await api.post('/chat/conversations', { subject });
  },

  getMessages: async (conversationId) => {
    return await api.get(`/chat/conversations/${conversationId}/messages`);
  },

  sendMessage: async (conversationId, content) => {
    return await api.post(`/chat/conversations/${conversationId}/messages`, { content });
  },

  resolveConversation: async (conversationId) => {
    return await api.put(`/chat/conversations/${conversationId}/resolve`);
  },

  getUnreadCount: async () => {
    return await api.get('/chat/unread-count');
  }
};

export default chatService;