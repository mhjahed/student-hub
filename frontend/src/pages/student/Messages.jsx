import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { FiSend, FiPlus, FiMessageCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import chatService from '../../services/chatService';
import useAuthStore from '../../store/authStore';
import Loader from '../../components/common/Loader';
import './Messages.scss';

const Messages = () => {
  const { user } = useAuthStore();
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchConversations();
  }, []);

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
      const response = await chatService.getConversations();
      setConversations(response.data.conversations);
      if (response.data.conversations.length > 0 && !activeConversation) {
        setActiveConversation(response.data.conversations[0]);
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
    } catch (error) {
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const handleStartConversation = async () => {
    try {
      const response = await chatService.createConversation('General Inquiry');
      setConversations([response.data.conversation, ...conversations]);
      setActiveConversation(response.data.conversation);
      toast.success('Conversation started!');
    } catch (error) {
      toast.error(error.message || 'Failed to start conversation');
    }
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) return <Loader />;

  return (
    <div className="messages-page">
      <div className="messages-page__header">
        <h1>Messages</h1>
        <button className="new-chat-btn" onClick={handleStartConversation}>
          <FiPlus /> New Chat
        </button>
      </div>

      <div className="messages-page__content">
        {/* Conversation List */}
        <div className="conversations-list">
          {conversations.length === 0 ? (
            <div className="empty">
              <FiMessageCircle />
              <p>No conversations yet</p>
              <button onClick={handleStartConversation}>Start a chat</button>
            </div>
          ) : (
            conversations.map((conv) => (
              <div
                key={conv._id}
                className={`conversation-item ${activeConversation?._id === conv._id ? 'active' : ''}`}
                onClick={() => setActiveConversation(conv)}
              >
                <div className="avatar">
                  {user.role === 'student' 
                    ? conv.admin?.firstName?.[0] 
                    : conv.student?.firstName?.[0]}
                </div>
                <div className="info">
                  <span className="name">
                    {user.role === 'student'
                      ? `${conv.admin?.firstName} ${conv.admin?.lastName}`
                      : `${conv.student?.firstName} ${conv.student?.lastName}`}
                  </span>
                  <span className="preview">
                    {conv.lastMessage?.content || conv.subject}
                  </span>
                </div>
                {conv.unreadCount?.[user.role] > 0 && (
                  <span className="badge">{conv.unreadCount[user.role]}</span>
                )}
              </div>
            ))
          )}
        </div>

        {/* Messages Area */}
        <div className="messages-area">
          {activeConversation ? (
            <>
              <div className="messages-area__header">
                <div className="user-info">
                  <div className="avatar">
                    {user.role === 'student'
                      ? activeConversation.admin?.firstName?.[0]
                      : activeConversation.student?.firstName?.[0]}
                  </div>
                  <div>
                    <span className="name">
                      {user.role === 'student'
                        ? `${activeConversation.admin?.firstName} ${activeConversation.admin?.lastName}`
                        : `${activeConversation.student?.firstName} ${activeConversation.student?.lastName}`}
                    </span>
                    <span className="country">
                      {activeConversation.country?.flag} {activeConversation.country?.name} Admin
                    </span>
                  </div>
                </div>
              </div>

              <div className="messages-area__body">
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

              <form className="messages-area__input" onSubmit={handleSendMessage}>
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                />
                <button type="submit" disabled={!newMessage.trim() || sending}>
                  <FiSend />
                </button>
              </form>
            </>
          ) : (
            <div className="no-chat">
              <FiMessageCircle />
              <p>Select a conversation or start a new one</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Messages;