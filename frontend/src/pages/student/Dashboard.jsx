import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiDollarSign, FiTrendingUp, FiCalendar, FiPieChart, FiPlus } from 'react-icons/fi';
import useAuthStore from '../../store/authStore';
import useExpenseStore from '../../store/expenseStore';
import StatsCard from '../../components/dashboard/StatsCard';
import RecentExpenses from '../../components/dashboard/RecentExpenses';
import { LineChart, PieChart } from '../../components/charts';
import Button from '../../components/common/Button';
import './Dashboard.scss';

const Dashboard = () => {
  const { user } = useAuthStore();
  const { analytics, fetchAnalytics, isLoading } = useExpenseStore();

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  // Prepare chart data
  const monthlyChartData = {
    labels: analytics?.monthlyTrend?.map(item => item.monthName) || [],
    datasets: [
      {
        label: 'Expenses',
        data: analytics?.monthlyTrend?.map(item => item.total) || [],
        fill: true,
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        pointBackgroundColor: '#3b82f6',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 4
      }
    ]
  };

  const categoryChartData = {
    labels: analytics?.categoryBreakdown?.map(item => item.name) || [],
    datasets: [
      {
        data: analytics?.categoryBreakdown?.map(item => item.total) || [],
        backgroundColor: analytics?.categoryBreakdown?.map(item => item.color) || [],
        borderWidth: 0
      }
    ]
  };

  const stats = [
    {
      title: 'Total This Month',
      value: analytics?.overview?.currentMonth?.total || 0,
      icon: FiDollarSign,
      color: '#3b82f6',
      change: analytics?.overview?.monthChange,
      changeType: (analytics?.overview?.monthChange || 0) >= 0 ? 'increase' : 'decrease'
    },
    {
      title: 'This Week',
      value: analytics?.overview?.currentWeek?.total || 0,
      icon: FiCalendar,
      color: '#22c55e'
    },
    {
      title: 'Last Month',
      value: analytics?.overview?.lastMonth?.total || 0,
      icon: FiTrendingUp,
      color: '#f59e0b'
    },
    {
      title: 'Total Expenses',
      value: analytics?.overview?.totalTransactions || 0,
      icon: FiPieChart,
      color: '#8b5cf6',
      prefix: '',
      suffix: ' items'
    }
  ];

  return (
    <div className="student-dashboard">
      {/* Welcome Section */}
      <div className="dashboard__welcome">
        <div className="welcome-content">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1>Welcome back, {user?.firstName}! 👋</h1>
            <p>Here's what's happening with your expenses today.</p>
          </motion.div>
          <Link to="/dashboard/expenses/add">
            <Button variant="primary" icon={FiPlus}>
              Add Expense
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="dashboard__stats">
        {stats.map((stat, index) => (
          <StatsCard
            key={index}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            color={stat.color}
            change={stat.change}
            changeType={stat.changeType}
            prefix={stat.prefix}
            suffix={stat.suffix}
            loading={isLoading}
          />
        ))}
      </div>

      {/* Charts Section */}
      <div className="dashboard__charts">
        <motion.div
          className="chart-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3>Monthly Trend</h3>
          {analytics?.monthlyTrend?.length > 0 ? (
            <LineChart data={monthlyChartData} height={280} />
          ) : (
            <div className="chart-empty">
              <span>📊</span>
              <p>No data available yet</p>
            </div>
          )}
        </motion.div>

        <motion.div
          className="chart-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3>By Category</h3>
          {analytics?.categoryBreakdown?.length > 0 ? (
            <PieChart data={categoryChartData} height={280} />
          ) : (
            <div className="chart-empty">
              <span>🥧</span>
              <p>No categories yet</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Recent Expenses */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <RecentExpenses 
          expenses={analytics?.recentExpenses || []} 
          loading={isLoading}
        />
      </motion.div>
    </div>
  );
};

export default Dashboard;