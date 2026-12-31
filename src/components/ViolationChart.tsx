import React from 'react';
import { motion } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

interface ViolationChartProps {
  violations: Array<{ type: string; count: number }>;
}

const ViolationChart: React.FC<ViolationChartProps> = ({ violations }) => {
  if (violations.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200/80 dark:border-slate-800">
        <div className="text-center py-8">
          <p className="text-slate-500 dark:text-slate-400">No violation data available yet.</p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            Charts will populate once violations are detected.
          </p>
        </div>
      </div>
    );
  }

  const palette = [
    '#6366F1', // Indigo
    '#F43F5E', // Rose
    '#F59E0B', // Amber
    '#06B6D4', // Cyan
    '#8B5CF6', // Violet
  ];

  const labels = violations.map((v) => v.type.toUpperCase().replace(/_/g, ' '));

  const barData = {
    labels,
    datasets: [
      {
        label: 'Violations',
        data: violations.map((v) => v.count),
        backgroundColor: violations.map((_, idx) => `${palette[idx % palette.length]}CC`),
        borderColor: violations.map((_, idx) => palette[idx % palette.length]),
        borderWidth: 1,
        borderRadius: 6,
      },
    ],
  };

  const doughnutData = {
    labels,
    datasets: [
      {
        data: violations.map((v) => v.count),
        backgroundColor: violations.map((_, idx) => palette[idx % palette.length]),
        borderWidth: 2,
        borderColor: '#ffffff',
      },
    ],
  };

  const barOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: 'Violations by Category',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1 },
      },
    },
  };

  const doughnutOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'bottom' as const },
      title: {
        display: true,
        text: 'Violation Share',
      },
    },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200/80 dark:border-slate-800"
      >
        <Bar data={barData} options={barOptions} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200/80 dark:border-slate-800"
      >
        <Doughnut data={doughnutData} options={doughnutOptions} />
      </motion.div>
    </div>
  );
};

export default ViolationChart;
