import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiArrowRight } from 'react-icons/fi';
import useAuthStore from '../../store/authStore';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import './Auth.scss';

const schema = yup.object({
  email: yup
    .string()
    .email('Please enter a valid email')
    .required('Email is required'),
  password: yup
    .string()
    .required('Password is required'),
});

const Login = () => {
  const [loading, setLoading] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const result = await login(data.email, data.password);
      if (result.success) {
        toast.success('Welcome back! 🎉');
        
        // Navigate based on role
        if (result.user.role === 'superadmin') {
          navigate('/superadmin');
        } else if (result.user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate(from);
        }
      } else {
        toast.error(result.error || 'Login failed');
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <motion.div
        className="auth-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="auth-card__header">
          <h1>Welcome back! 👋</h1>
          <p>Please enter your credentials to continue</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="auth-card__form">
          <Input
            label="Email Address"
            type="email"
            placeholder="Enter your email"
            icon={FiMail}
            error={errors.email?.message}
            {...register('email')}
          />

          <Input
            label="Password"
            type="password"
            placeholder="Enter your password"
            icon={FiLock}
            error={errors.password?.message}
            {...register('password')}
          />

          <div className="auth-card__options">
            <label className="checkbox">
              <input type="checkbox" />
              <span>Remember me</span>
            </label>
            <Link to="/forgot-password" className="forgot-link">
              Forgot password?
            </Link>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="large"
            fullWidth
            loading={loading}
            icon={FiArrowRight}
            iconPosition="right"
          >
            Sign In
          </Button>
        </form>

        <div className="auth-card__footer">
          <p>
            Don't have an account?{' '}
            <Link to="/register">Create one</Link>
          </p>
        </div>

        {/* Demo Credentials */}
        <div className="auth-card__demo">
          <p>Demo Credentials:</p>
          <code>superadmin@globalstudent.com</code>
          <code>Admin@123456</code>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;