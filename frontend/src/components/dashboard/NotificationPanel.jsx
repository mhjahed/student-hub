import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiBell, FiCheck } from 'react-icons/fi';
import api from '../../config/axios';
import './StatsCard.scss'; // Reuse styles

const NotificationPanel = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.notifications);
      setUnread(res.data.unreadCount);
    } catch (err) {}
  };

  const markRead = async (id) => {
    await api.put(`/notifications/${id}/read`);
    fetchNotifications();
  };

  return (
    <div style={{position: 'relative'}}>
      <button className="header__icon-btn" onClick={() => setIsOpen(!isOpen)}>
        <FiBell />
        {unread > 0 && <span className="badge">{unread}</span>}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            style={{
              position: 'absolute',
              top: '120%',
              right: 0,
              width: '300px',
              background: 'white',
              borderRadius: '1rem',
              boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
              zIndex: 1000,
              overflow: 'hidden'
            }}
          >
            <div style={{padding: '1rem', borderBottom: '1px solid #f1f5f9', fontWeight: 'bold'}}>
              Notifications
            </div>
            <div style={{maxHeight: '300px', overflowY: 'auto'}}>
              {notifications.length === 0 ? (
                <div style={{padding: '2rem', textAlign: 'center', color: '#94a3b8'}}>No notifications</div>
              ) : notifications.map(n => (
                <div 
                  key={n._id} 
                  style={{
                    padding: '1rem', 
                    borderBottom: '1px solid #f1f5f9',
                    background: n.isRead ? 'white' : '#f8fafc',
                    cursor: 'pointer'
                  }}
                  onClick={() => markRead(n._id)}
                >
                  <p style={{margin: '0 0 0.25rem', fontSize: '0.9rem', fontWeight: n.isRead ? 'normal' : 'bold'}}>
                    {n.title}
                  </p>
                  <p style={{margin: 0, fontSize: '0.8rem', color: '#64748b'}}>{n.message}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationPanel;