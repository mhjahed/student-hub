import { Outlet, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import useAuthStore from '../store/authStore';
import './AuthLayout.scss';

const AuthLayout = () => {
  const { isAuthenticated, user } = useAuthStore();

  // Redirect if already logged in
  if (isAuthenticated && user) {
    if (user.role === 'superadmin') {
      return <Navigate to="/superadmin" replace />;
    } else if (user.role === 'admin') {
      return <Navigate to="/admin" replace />;
    } else {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return (
    <div className="auth-layout">
      {/* Left side - Branding */}
      <motion.div 
        className="auth-layout__brand"
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="auth-layout__brand-content">
          <motion.div 
            className="logo"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: 'spring' }}
          >
            🌍
          </motion.div>
          <h1>Global Student Platform</h1>
          <p>Your gateway to international education</p>

          <div className="features">
            <motion.div 
              className="feature"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <span className="icon">💰</span>
              <div>
                <h3>Track Expenses</h3>
                <p>Monitor your spending across categories</p>
              </div>
            </motion.div>

            <motion.div 
              className="feature"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <span className="icon">🎓</span>
              <div>
                <h3>Find Universities</h3>
                <p>Explore top universities worldwide</p>
              </div>
            </motion.div>

            <motion.div 
              className="feature"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              <span className="icon">💼</span>
              <div>
                <h3>Job Opportunities</h3>
                <p>Discover part-time jobs and internships</p>
              </div>
            </motion.div>
          </div>

          <div className="countries">
            <span>🇺🇸</span>
            <span>🇨🇦</span>
            <span>🇬🇧</span>
            <span>🇮🇪</span>
            <span>🇦🇺</span>
            <span>🇩🇰</span>
            <span>🇸🇪</span>
          </div>
        </div>
      </motion.div>

      {/* Right side - Form */}
      <motion.div 
        className="auth-layout__form"
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Outlet />
      </motion.div>
    </div>
  );
};

export default AuthLayout;