import React from 'react';
import { Trash2 } from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const WasteWidget = ({ data }) => {
  if (!data || data.error || !Array.isArray(data)) {
    return (
      <div className="widget glass-panel">
        <div className="widget-header">
          <Trash2 color="#10b981" size={24} />
          <h2 className="widget-title">Waste Collection Frequency</h2>
        </div>
        <p style={{color: 'var(--text-secondary)'}}>Data unavailable</p>
      </div>
    );
  }

  // Calculate collection frequency per week from schedule (e.g. "M/W/F" -> 3)
  const chartData = {
    labels: data.map(d => d.borough),
    datasets: [
      {
        label: 'Weekly Collections',
        data: data.map(d => d.schedule.split('/').length),
        backgroundColor: data.map(d => d.status === 'Delayed' ? 'rgba(239, 68, 68, 0.8)' : 'rgba(16, 185, 129, 0.8)'),
        borderRadius: 6,
        borderCurve: 'round'
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#94a3b8', stepSize: 1, font: { family: 'Outfit' } }
      },
      x: {
        grid: { display: false },
        ticks: { color: '#94a3b8', font: { family: 'Outfit' } }
      }
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        callbacks: {
          afterLabel: function(context) {
            const index = context.dataIndex;
            return `Status: ${data[index].status}`;
          }
        }
      }
    }
  };

  return (
    <div className="widget glass-panel">
      <div className="widget-header">
        <Trash2 color="#10b981" size={24} />
        <h2 className="widget-title">Waste Collection Frequency</h2>
      </div>
      <div className="widget-content" style={{ position: 'relative', height: '100%', minHeight: '200px' }}>
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
};

export default WasteWidget;
