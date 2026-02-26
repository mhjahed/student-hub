import { motion } from 'framer-motion';
import './Loader.scss';

const Loader = ({ fullScreen = false, size = 'medium', text = '' }) => {
  const sizeClasses = {
    small: 'loader--small',
    medium: 'loader--medium',
    large: 'loader--large',
  };

  const content = (
    <div className={`loader ${sizeClasses[size]}`}>
      <motion.div
        className="loader__spinner"
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      >
        <div className="loader__circle"></div>
      </motion.div>
      {text && <p className="loader__text">{text}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="loader__fullscreen">
        {content}
      </div>
    );
  }

  return content;
};

export default Loader;