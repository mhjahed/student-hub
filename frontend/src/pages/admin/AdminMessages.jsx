import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { FiSend, FiMessageCircle, FiCheck, FiFilter } from 'react-icons/fi';
import toast from 'react-hot-toast';
import chatService from '../../services/chatService';
import adminService from '../../services/adminService';
import useAuthStore from '../../store/authStore';
import Loader from '../../components/common/Loader';
import './AdminMessages.scss';

const AdminMessages = () => {
  const { user } = useAuthStore();
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchConversations();
  }, [statusFilter]);

  useEffect(() => {
    if (activeConversation) {
      fetchMessages(activeConversation._id);
    }
  }, [activeConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConversations = async () => {
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      const response = await adminService.getMessages(params);
      setConversations(response.data);
      if (response.data.length > 0 && !activeConversation) {
        setActiveConversation(response.data[0]);
      }
    } catch (error) {
      console.error('Failed to fetch conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (conversationId) => {
    try {
      const response = await chatService.getMessages(conversationId);
      setMessages(response.data.messages);
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConversation) return;

    setSending(true);
    try {
      const response = await chatService.sendMessage(activeConversation._id, newMessage.trim());
      setMessages([...messages, response.data.message]);
      setNewMessage('');
      fetchConversations(); // Refresh to update last message
    } catch (error) {
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const handleResolve = async () => {
    if (!activeConversation) return;
    
    try {
      await chatService.resolveConversation(activeConversation._id);
      toast.success('Conversation marked as resolved');
      fetchConversations();
      setActiveConversation(null);
    } catch (error) {
      toast.error('Failed to resolve conversation');
    }
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div className="admin-messages-page">
      <div className="admin-messages-page__header">
        <h1>Message Center</h1>
        <div className="filter">
          <FiFilter />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Conversations</option>
            <option value="active">Active</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
      </div>

      <div className="admin-messages-page__content">
        {/* Conversation List */}
        <div className="conversations-panel">
          {conversations.length === 0 ? (
            <div className="empty">
              <FiMessageCircle />
              <p>No conversations yet</p>
            </div>
          ) : (
            conversations.map((conv) => (
              <div
                key={conv._id}
                className={`conversation-item ${activeConversation?._id === conv._id ? 'active' : ''} ${conv.status}`}
                onClick={() => setActiveConversation(conv)}
              >
                <div className="avatar">
                  {conv.student?.firstName?.[0]}{conv.student?.lastName?.[0]}
                </div>
                <div className="info">
                  <div className="header">
                    <span className="name">
                      {conv.student?.firstName} {conv.student?.lastName}
                    </span>
                    <span className="time">{formatDate(conv.updatedAt)}</span>
                  </div>
                  <p className="preview">
                    {conv.lastMessage?.content || conv.subject}
                  </p>
                  <div className="footer">
                    <span className={`status-badge ${conv.status}`}>{conv.status}</span>
                    {conv.unreadCount?.admin > 0 && (
                      <span className="unread-badge">{conv.unreadCount.admin}</span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Chat Panel */}
        <div className="chat-panel">
          {activeConversation ? (
            <>
              <div className="chat-panel__header">
                <div className="user-info">
                  <div className="avatar">
                    {activeConversation.student?.firstName?.[0]}
                    {activeConversation.student?.lastName?.[0]}
                  </div>
                  <div>
                    <span className="name">
                      {activeConversation.student?.firstName} {activeConversation.student?.lastName}
                    </span>
                    <span className="email">{activeConversation.student?.email}</span>
                  </div>
                </div>
                {activeConversation.status === 'active' && (
                  <button className="resolve-btn" onClick={handleResolve}>
                    <FiCheck /> Mark Resolved
                  </button>
                )}
              </div>

              <div className="chat-panel__messages">
                {messages.map((msg) => (
                  <motion.div
                    key={msg._id}
                    className={`message ${msg.sender._id === user.id ? 'sent' : 'received'}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div className="message-content">
                      <p>{msg.content}</p>
                      <span className="time">{formatTime(msg.createdAt)}</span>
                    </div>
                  </motion.div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {activeConversation.status === 'active' && (
                <form className="chat-panel__input" onSubmit={handleSendMessage}>
                  <input
                    type="text"
                    placeholder="Type your reply..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                  />
                  <button type="submit" disabled={!newMessage.trim() || sending}>
                    <FiSend />
                  </button>
                </form>
              )}
            </>
          ) : (
            <div className="no-chat">
              <FiMessageCircle />
              <p>Select a conversation to view messages</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminMessages;