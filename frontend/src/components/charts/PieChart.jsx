import { Pie, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const PieChart = ({ data, options = {}, type = 'doughnut', height = 300 }) => {
  const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          padding: 20,
          usePointStyle: true,
          pointStyle: 'circle',
          font: { size: 12 }
        }
      },
      tooltip: {
        backgroundColor: '#1e293b',
        titleFont: { size: 14, weight: '600' },
        bodyFont: { size: 13 },
        padding: 12,
        cornerRadius: 8
      }
    },
    cutout: type === 'doughnut' ? '65%' : 0,
    ...options
  };

  const ChartComponent = type === 'doughnut' ? Doughnut : Pie;

  return (
    <div style={{ height }}>
      <ChartComponent data={data} options={defaultOptions} />
    </div>
  );
};

export default PieChart;