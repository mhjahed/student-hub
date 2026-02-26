import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiUsers, FiGlobe, FiShield, FiActivity,
  FiTrendingUp, FiServer, FiSettings
} from 'react-icons/fi';
import superAdminService from '../../services/superAdminService';
import Loader from '../../components/common/Loader';
import { LineChart, BarChart } from '../../components/charts';
import './Dashboard.scss';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await superAdminService.getDashboardStats();
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader fullScreen />;

  const chartData = {
    labels: stats?.userGrowth?.map(d => d.month) || [],
    datasets: [
      {
        label: 'New Users',
        data: stats?.userGrowth?.map(d => d.count) || [],
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        fill: true,
        tension: 0.4
      }
    ]
  };

  const countryData = {
    labels: stats?.countryDistribution?.map(c => c.name) || [],
    datasets: [
      {
        label: 'Students',
        data: stats?.countryDistribution?.map(c => c.count) || [],
        backgroundColor: [
          '#3b82f6', '#22c55e', '#f59e0b', '#ef4444',
          '#8b5cf6', '#06b6d4', '#ec4899'
        ],
        borderRadius: 4
      }
    ]
  };

  return (
    <div className="super-dashboard">
      <div className="super-dashboard__header">
        <h1>Global Overview</h1>
        <p>System status and global metrics</p>
      </div>

      <div className="super-dashboard__stats">
        <div className="stat-card">
          <div className="icon users"><FiUsers /></div>
          <div className="info">
            <span className="label">Total Students</span>
            <span className="value">{stats?.overview?.totalUsers}</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="icon admins"><FiShield /></div>
          <div className="info">
            <span className="label">Admins</span>
            <span className="value">{stats?.overview?.totalAdmins}</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="icon countries"><FiGlobe /></div>
          <div className="info">
            <span className="label">Active Countries</span>
            <span className="value">{stats?.overview?.activeCountries}</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="icon system"><FiServer /></div>
          <div className="info">
            <span className="label">System Status</span>
            <span className="value status-ok">Operational</span>
          </div>
        </div>
      </div>

      <div className="super-dashboard__charts">
        <div className="chart-card">
          <h3>User Growth</h3>
          <LineChart data={chartData} height={300} />
        </div>
        <div className="chart-card">
          <h3>Students by Country</h3>
          <BarChart data={countryData} height={300} />
        </div>
      </div>

      <div className="super-dashboard__actions">
        <h3>Quick Management</h3>
        <div className="action-grid">
          <Link to="/superadmin/admins" className="action-btn">
            <FiShield /> Manage Admins
          </Link>
          <Link to="/superadmin/countries" className="action-btn">
            <FiGlobe /> Manage Countries
          </Link>
          <Link to="/superadmin/logs" className="action-btn">
            <FiActivity /> System Logs
          </Link>
          <Link to="/superadmin/settings" className="action-btn">
            <FiSettings /> Platform Settings
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;