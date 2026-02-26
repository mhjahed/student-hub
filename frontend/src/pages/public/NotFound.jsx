import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiHome, FiArrowLeft } from 'react-icons/fi';
import Button from '../../components/common/Button';
import './NotFound.scss';

const NotFound = () => {
  return (
    <div className="not-found">
      <motion.div
        className="not-found__content"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <span className="not-found__icon">🔍</span>
        <h1>404</h1>
        <h2>Page Not Found</h2>
        <p>
          Oops! The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="not-found__actions">
          <Link to="/">
            <Button variant="primary" icon={FiHome}>
              Go Home
            </Button>
          </Link>
          <Button variant="outline" icon={FiArrowLeft} onClick={() => window.history.back()}>
            Go Back
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

export default NotFound;