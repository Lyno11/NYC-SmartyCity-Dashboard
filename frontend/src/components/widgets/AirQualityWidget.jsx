import React from 'react';
import { Wind } from 'lucide-react';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const AirQualityWidget = ({ data }) => {
  if (!data || data.error || !data.list) {
    return (
      <div className="widget glass-panel">
        <div className="widget-header">
          <Wind color="#60a5fa" size={24} />
          <h2 className="widget-title">Air Quality Radar</h2>
        </div>
        <p style={{color: 'var(--text-secondary)'}}>Data unavailable.</p>
      </div>
    );
  }

  const components = data.list[0].components;
  const aqi = data.list[0].main.aqi;
  const color = aqi <= 2 ? '#10b981' : aqi <= 3 ? '#f59e0b' : '#ef4444';

  const chartData = {
    labels: ['PM2.5', 'PM10', 'NO2', 'O3', 'CO', 'SO2'],
    datasets: [
      {
        label: 'Pollutant Concentration (µg/m³)',
        data: [
          components.pm2_5,
          components.pm10 || 0,
          components.no2,
          components.o3,
          components.co / 100, // scaled for chart visibility
          components.so2 || 0
        ],
        backgroundColor: `${color}40`, // 40 is hex for 25% opacity
        borderColor: color,
        borderWidth: 2,
        pointBackgroundColor: color,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        angleLines: { color: 'rgba(255, 255, 255, 0.1)' },
        grid: { color: 'rgba(255, 255, 255, 0.1)' },
        pointLabels: { color: '#94a3b8', font: { size: 12, family: 'Outfit' } },
        ticks: { display: false } // hide numbers on the rings to look cleaner
      }
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        titleFont: { family: 'Outfit' },
        bodyFont: { family: 'Outfit' }
      }
    }
  };

  return (
    <div className="widget glass-panel">
      <div className="widget-header">
        <Wind color="#60a5fa" size={24} />
        <h2 className="widget-title">Air Quality Radar</h2>
        <span style={{marginLeft: 'auto', background: `${color}20`, color, padding: '4px 12px', borderRadius: '12px', fontSize: '0.85rem', fontWeight: 600}}>
          AQI: {aqi}/5
        </span>
      </div>
      <div className="widget-content" style={{ position: 'relative', height: '100%', minHeight: '200px' }}>
        <Radar data={chartData} options={options} />
      </div>
    </div>
  );
};

export default AirQualityWidget;
