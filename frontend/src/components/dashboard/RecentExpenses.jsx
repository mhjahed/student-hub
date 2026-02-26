import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight } from 'react-icons/fi';
import './RecentExpenses.scss';

const RecentExpenses = ({ expenses = [], loading = false }) => {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  const formatAmount = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="recent-expenses recent-expenses--loading">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="skeleton-item"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="recent-expenses">
      <div className="recent-expenses__header">
        <h3>Recent Expenses</h3>
        <Link to="/dashboard/expenses" className="view-all">
          View All <FiArrowRight />
        </Link>
      </div>

      <div className="recent-expenses__list">
        {expenses.length === 0 ? (
          <div className="empty-state">
            <span>💰</span>
            <p>No expenses yet</p>
          </div>
        ) : (
          expenses.map((expense, index) => (
            <motion.div
              key={expense._id}
              className="expense-item"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div
                className="expense-item__icon"
                style={{ 
                  background: `${expense.category?.color}20`,
                  color: expense.category?.color 
                }}
              >
                {getCategoryEmoji(expense.category?.icon)}
              </div>

              <div className="expense-item__info">
                <span className="title">{expense.title}</span>
                <span className="category">{expense.category?.name}</span>
              </div>

              <div className="expense-item__details">
                <span className="amount">{formatAmount(expense.amount, expense.currency)}</span>
                <span className="date">{formatDate(expense.date)}</span>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

// Helper function to get emoji for category
const getCategoryEmoji = (icon) => {
  const emojiMap = {
    'home': '🏠',
    'utensils': '🍽️',
    'car': '🚗',
    'graduation-cap': '🎓',
    'heartbeat': '❤️',
    'film': '🎬',
    'shopping-bag': '🛍️',
    'phone': '📱',
    'plane': '✈️',
    'user': '👤',
    'piggy-bank': '🐷',
    'ellipsis-h': '📦'
  };
  return emojiMap[icon] || '💰';
};

export default RecentExpenses;