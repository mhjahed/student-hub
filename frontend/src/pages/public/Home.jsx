import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight, FiDollarSign, FiBookOpen, FiBriefcase, FiMessageCircle } from 'react-icons/fi';
import Button from '../../components/common/Button';
import './Home.scss';

const Home = () => {
  const features = [
    {
      icon: <FiDollarSign />,
      title: 'Expense Tracking',
      description: 'Track your spending with detailed analytics and insights',
      color: '#22c55e'
    },
    {
      icon: <FiBookOpen />,
      title: 'Find Universities',
      description: 'Explore top universities across 7 countries',
      color: '#3b82f6'
    },
    {
      icon: <FiBriefcase />,
      title: 'Job Opportunities',
      description: 'Discover part-time jobs and internships',
      color: '#f59e0b'
    },
    {
      icon: <FiMessageCircle />,
      title: 'Community Support',
      description: 'Connect with admins and fellow students',
      color: '#8b5cf6'
    }
  ];

  const countries = [
    { flag: '🇺🇸', name: 'USA', students: '2.5K+' },
    { flag: '🇨🇦', name: 'Canada', students: '1.8K+' },
    { flag: '🇬🇧', name: 'UK', students: '2.1K+' },
    { flag: '🇮🇪', name: 'Ireland', students: '900+' },
    { flag: '🇦🇺', name: 'Australia', students: '1.5K+' },
    { flag: '🇩🇰', name: 'Denmark', students: '600+' },
    { flag: '🇸🇪', name: 'Sweden', students: '750+' },
  ];

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="home__hero">
        <div className="home__hero-content">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="home__hero-badge">🎓 For International Students</span>
            <h1>
              Your Complete Platform for
              <span className="gradient-text"> Student Life Abroad</span>
            </h1>
            <p>
              Track expenses, find universities, discover scholarships, and connect 
              with a global community of international students.
            </p>
            <div className="home__hero-actions">
              <Link to="/register">
                <Button variant="primary" size="large" icon={FiArrowRight} iconPosition="right">
                  Get Started Free
                </Button>
              </Link>
              <Link to="/countries">
                <Button variant="outline" size="large">
                  Explore Countries
                </Button>
              </Link>
            </div>
          </motion.div>

          <motion.div 
            className="home__hero-stats"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="stat">
              <span className="number">10K+</span>
              <span className="label">Active Students</span>
            </div>
            <div className="stat">
              <span className="number">7</span>
              <span className="label">Countries</span>
            </div>
            <div className="stat">
              <span className="number">500+</span>
              <span className="label">Universities</span>
            </div>
          </motion.div>
        </div>

        <div className="home__hero-visual">
          <motion.div 
            className="hero-image"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
          >
            🌍
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="home__features">
        <div className="container">
          <div className="section-header">
            <h2>Everything You Need</h2>
            <p>Powerful tools to help you succeed as an international student</p>
          </div>

          <div className="features-grid">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                className="feature-card"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <div className="feature-card__icon" style={{ background: `${feature.color}20`, color: feature.color }}>
                  {feature.icon}
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Countries Section */}
      <section className="home__countries">
        <div className="container">
          <div className="section-header">
            <h2>Supported Countries</h2>
            <p>Join students from these amazing destinations</p>
          </div>

          <div className="countries-grid">
            {countries.map((country, index) => (
              <motion.div
                key={index}
                className="country-card"
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.05 }}
              >
                <span className="flag">{country.flag}</span>
                <h3>{country.name}</h3>
                <p>{country.students} students</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="home__cta">
        <motion.div
          className="cta-content"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2>Ready to Start Your Journey?</h2>
          <p>Join thousands of international students managing their life abroad</p>
          <Link to="/register">
            <Button variant="primary" size="large" icon={FiArrowRight} iconPosition="right">
              Create Free Account
            </Button>
          </Link>
        </motion.div>
      </section>
    </div>
  );
};

export default Home;