import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import useExpenseStore from '../../store/expenseStore';
import { LineChart, BarChart, PieChart } from '../../components/charts';
import './ExpenseAnalytics.scss';

const ExpenseAnalytics = () => {
  const { weeklyData, monthlyData, fetchWeeklyData, fetchMonthlyData, isLoading } = useExpenseStore();
  const [weekOffset, setWeekOffset] = useState(0);
  const [activeTab, setActiveTab] = useState('weekly');

  useEffect(() => {
    if (activeTab === 'weekly') {
      fetchWeeklyData(weekOffset);
    } else {
      fetchMonthlyData();
    }
  }, [activeTab, weekOffset, fetchWeeklyData, fetchMonthlyData]);

  const weeklyChartData = {
    labels: weeklyData?.dailyTotals?.map(d => d.dayName) || [],
    datasets: [{
      label: 'Daily Spending',
      data: weeklyData?.dailyTotals?.map(d => d.total) || [],
      backgroundColor: '#3b82f6',
      borderRadius: 8
    }]
  };

  const categoryChartData = {
    labels: (activeTab === 'weekly' ? weeklyData : monthlyData)?.categoryTotals?.map(c => c.category) || [],
    datasets: [{
      data: (activeTab === 'weekly' ? weeklyData : monthlyData)?.categoryTotals?.map(c => c.total) || [],
      backgroundColor: (activeTab === 'weekly' ? weeklyData : monthlyData)?.categoryTotals?.map(c => c.color) || []
    }]
  };

  return (
    <div className="analytics-page">
      <div className="analytics-page__header">
        <h1>Expense Analytics</h1>
        <div className="tab-buttons">
          <button
            className={activeTab === 'weekly' ? 'active' : ''}
            onClick={() => setActiveTab('weekly')}
          >
            Weekly
          </button>
          <button
            className={activeTab === 'monthly' ? 'active' : ''}
            onClick={() => setActiveTab('monthly')}
          >
            Monthly
          </button>
        </div>
      </div>

      {activeTab === 'weekly' && (
        <div className="period-navigator">
          <button onClick={() => setWeekOffset(weekOffset + 1)}>
            <FiChevronLeft /> Previous Week
          </button>
          <span>
            {weeklyData?.period?.start && new Date(weeklyData.period.start).toLocaleDateString()} - 
            {weeklyData?.period?.end && new Date(weeklyData.period.end).toLocaleDateString()}
          </span>
          <button onClick={() => setWeekOffset(Math.max(0, weekOffset - 1))} disabled={weekOffset === 0}>
            Next Week <FiChevronRight />
          </button>
        </div>
      )}

      <div className="analytics-page__summary">
        <div className="summary-card">
          <span className="label">Total Spent</span>
          <span className="value">
            ${(activeTab === 'weekly' ? weeklyData : monthlyData)?.summary?.total?.toFixed(2) || '0.00'}
          </span>
        </div>
        <div className="summary-card">
          <span className="label">Transactions</span>
          <span className="value">
            {(activeTab === 'weekly' ? weeklyData : monthlyData)?.summary?.count || 0}
          </span>
        </div>
        <div className="summary-card">
          <span className="label">Average</span>
          <span className="value">
            ${(activeTab === 'weekly' ? weeklyData : monthlyData)?.summary?.average?.toFixed(2) || '0.00'}
          </span>
        </div>
      </div>

      <div className="analytics-page__charts">
        <motion.div className="chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h3>{activeTab === 'weekly' ? 'Daily Breakdown' : 'Weekly Breakdown'}</h3>
          <BarChart data={weeklyChartData} height={300} />
        </motion.div>

        <motion.div className="chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h3>By Category</h3>
          <PieChart data={categoryChartData} height={300} />
        </motion.div>
      </div>
    </div>
  );
};

export default ExpenseAnalytics;