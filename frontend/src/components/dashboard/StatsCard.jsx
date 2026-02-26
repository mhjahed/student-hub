import { motion } from 'framer-motion';
import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi';
import './StatsCard.scss';

const StatsCard = ({
  title,
  value,
  icon: Icon,
  change,
  changeType = 'increase',
  color = '#3b82f6',
  prefix = '$',
  suffix = '',
  loading = false
}) => {
  const formatValue = (val) => {
    if (typeof val === 'number') {
      return val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    return val;
  };

  if (loading) {
    return (
      <div className="stats-card stats-card--loading">
        <div className="stats-card__skeleton"></div>
      </div>
    );
  }

  return (
    <motion.div
      className="stats-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
    >
      <div className="stats-card__icon" style={{ background: `${color}15`, color }}>
        {Icon && <Icon />}
      </div>

      <div className="stats-card__content">
        <span className="stats-card__title">{title}</span>
        <div className="stats-card__value">
          {prefix}{formatValue(value)}{suffix}
        </div>

        {change !== undefined && (
          <div className={`stats-card__change ${changeType}`}>
            {changeType === 'increase' ? <FiTrendingUp /> : <FiTrendingDown />}
            <span>{Math.abs(change)}% vs last month</span>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default StatsCard;