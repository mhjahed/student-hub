import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiUsers, FiFileText, FiBook, FiAward, FiBriefcase,
  FiMessageSquare, FiTrendingUp, FiTrendingDown, FiArrowRight,
  FiDollarSign, FiEye, FiPlus
} from 'react-icons/fi';
import useAuthStore from '../../store/authStore';
import adminService from '../../services/adminService';
import { LineChart, BarChart } from '../../components/charts';
import Loader from '../../components/common/Loader';
import Button from '../../components/common/Button';
import './AdminDashboard.scss';

const AdminDashboard = () => {
  const { user } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await adminService.getDashboardStats();
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader fullScreen />;

  const statCards = [
    {
      title: 'Total Students',
      value: stats?.overview?.totalStudents || 0,
      icon: FiUsers,
      color: '#3b82f6',
      change: stats?.overview?.studentGrowth,
      link: '/admin/students'
    },
    {
      title: 'Published Blogs',
      value: `${stats?.overview?.publishedBlogs || 0}/${stats?.overview?.totalBlogs || 0}`,
      icon: FiFileText,
      color: '#22c55e',
      link: '/admin/blogs'
    },
    {
      title: 'Universities',
      value: stats?.overview?.totalUniversities || 0,
      icon: FiBook,
      color: '#8b5cf6',
      link: '/admin/universities'
    },
    {
      title: 'Open Scholarships',
      value: `${stats?.overview?.openScholarships || 0}/${stats?.overview?.totalScholarships || 0}`,
      icon: FiAward,
      color: '#f59e0b',
      link: '/admin/scholarships'
    },
    {
      title: 'Active Jobs',
      value: `${stats?.overview?.activeJobs || 0}/${stats?.overview?.totalJobs || 0}`,
      icon: FiBriefcase,
      color: '#06b6d4',
      link: '/admin/jobs'
    },
    {
      title: 'Unread Messages',
      value: stats?.overview?.unreadMessages || 0,
      icon: FiMessageSquare,
      color: '#ef4444',
      link: '/admin/messages'
    }
  ];

  return (
    <div className="admin-dashboard">
      {/* Header */}
      <div className="admin-dashboard__header">
        <div className="header-info">
          <h1>Welcome back, {user?.firstName}! 👋</h1>
          <p>
            {user?.assignedCountry?.flag} {user?.assignedCountry?.name} Dashboard
          </p>
        </div>
        <div className="header-actions">
          <Link to="/admin/blogs/new">
            <Button variant="primary" icon={FiPlus}>
              New Blog
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="admin-dashboard__stats">
        {statCards.map((stat, index) => (
          <motion.div
            key={index}
            className="stat-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -4 }}
          >
            <Link to={stat.link}>
              <div className="stat-card__icon" style={{ background: `${stat.color}15`, color: stat.color }}>
                <stat.icon />
              </div>
              <div className="stat-card__content">
                <span className="title">{stat.title}</span>
                <span className="value">{stat.value}</span>
                {stat.change !== undefined && (
                  <span className={`change ${stat.change >= 0 ? 'positive' : 'negative'}`}>
                    {stat.change >= 0 ? <FiTrendingUp /> : <FiTrendingDown />}
                    {Math.abs(stat.change)}% vs last month
                  </span>
                )}
              </div>
              <FiArrowRight className="stat-card__arrow" />
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Content Grid */}
      <div className="admin-dashboard__content">
        {/* Recent Students */}
        <motion.div
          className="dashboard-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="dashboard-card__header">
            <h3>Recent Students</h3>
            <Link to="/admin/students">View All</Link>
          </div>
          <div className="dashboard-card__body">
            {stats?.recentStudents?.length === 0 ? (
              <div className="empty-state">
                <FiUsers />
                <p>No students yet</p>
              </div>
            ) : (
              <div className="student-list">
                {stats?.recentStudents?.map((student) => (
                  <div key={student._id} className="student-item">
                    <div className="avatar">
                      {student.firstName?.[0]}{student.lastName?.[0]}
                    </div>
                    <div className="info">
                      <span className="name">{student.firstName} {student.lastName}</span>
                      <span className="email">{student.email}</span>
                    </div>
                    <span className="date">
                      {new Date(student.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Recent Blogs */}
        <motion.div
          className="dashboard-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="dashboard-card__header">
            <h3>Recent Blogs</h3>
            <Link to="/admin/blogs">View All</Link>
          </div>
          <div className="dashboard-card__body">
            {stats?.recentBlogs?.length === 0 ? (
              <div className="empty-state">
                <FiFileText />
                <p>No blogs yet</p>
              </div>
            ) : (
              <div className="blog-list">
                {stats?.recentBlogs?.map((blog) => (
                  <div key={blog._id} className="blog-item">
                    <div className="info">
                      <span className="title">{blog.title}</span>
                      <div className="meta">
                        <span className={`status ${blog.status}`}>{blog.status}</span>
                        <span className="views"><FiEye /> {blog.views}</span>
                      </div>
                    </div>
                    <span className="date">
                      {new Date(blog.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Average Expense Card */}
        <motion.div
          className="dashboard-card highlight"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div className="dashboard-card__icon">
            <FiDollarSign />
          </div>
          <div className="dashboard-card__content">
            <span className="label">Avg Monthly Expense</span>
            <span className="value">${stats?.overview?.avgMonthlyExpense?.toLocaleString() || 0}</span>
            <span className="subtitle">Per student in your country</span>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          className="dashboard-card actions-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h3>Quick Actions</h3>
          <div className="action-buttons">
            <Link to="/admin/blogs/new">
              <button><FiFileText /> New Blog Post</button>
            </Link>
            <Link to="/admin/universities/new">
              <button><FiBook /> Add University</button>
            </Link>
            <Link to="/admin/scholarships/new">
              <button><FiAward /> Add Scholarship</button>
            </Link>
            <Link to="/admin/jobs/new">
              <button><FiBriefcase /> Post Job</button>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminDashboard;