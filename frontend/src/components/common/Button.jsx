import { motion } from 'framer-motion';
import { Spinner } from 'react-bootstrap';
import './Button.scss';

const Button = ({
  children,
  variant = 'primary',
  size = 'medium',
  type = 'button',
  loading = false,
  disabled = false,
  fullWidth = false,
  icon: Icon,
  iconPosition = 'left',
  onClick,
  className = '',
  ...props
}) => {
  const classes = [
    'custom-btn',
    `custom-btn--${variant}`,
    `custom-btn--${size}`,
    fullWidth && 'custom-btn--full',
    disabled && 'custom-btn--disabled',
    className,
  ].filter(Boolean).join(' ');

  return (
    <motion.button
      type={type}
      className={classes}
      disabled={disabled || loading}
      onClick={onClick}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      {...props}
    >
      {loading ? (
        <>
          <Spinner animation="border" size="sm" />
          <span>Loading...</span>
        </>
      ) : (
        <>
          {Icon && iconPosition === 'left' && <Icon className="btn-icon" />}
          {children}
          {Icon && iconPosition === 'right' && <Icon className="btn-icon" />}
        </>
      )}
    </motion.button>
  );
};

export default Button;