import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Activity, Wind, Trash2, TrainFront } from 'lucide-react';
import TrafficWidget from './widgets/TrafficWidget';
import TrafficHeatmapWidget from './widgets/TrafficHeatmapWidget';
import AlertsWidget from './widgets/AlertsWidget';
import AirQualityWidget from './widgets/AirQualityWidget';
import WasteWidget from './widgets/WasteWidget';
import TransitWidget from './widgets/TransitWidget';
import './Dashboard.css';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/dashboard/data');
        setData(response.data);
      } catch (err) {
        console.error("Fetch error:", err);
        setError('Failed to connect to backend data stream.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 60000); // 1 min refresh
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="dashboard-container">
      <header className="dashboard-header animate-in">
        <div className="header-title">
          <Activity className="header-icon" size={32} color="#3b82f6" />
          <h1>NYC Smart City <span className="text-gradient">Dashboard</span></h1>
        </div>
        <div className="header-meta">
          <span className="live-status"><span className="pulse-dot"></span> Live</span>
          {data?.timestamp && <span className="time-stamp">{new Date(data.timestamp).toLocaleTimeString()}</span>}
        </div>
      </header>

      {loading ? (
        <div className="loading-state glass-panel animate-in">
          <div className="spinner"></div>
          <p>Initializing city data streams...</p>
        </div>
      ) : error ? (
        <div className="error-state glass-panel animate-in">
          <p>{error}</p>
        </div>
      ) : (
        <div className="dashboard-grid">
          <div className="widget-wrapper animate-in delay-1" style={{ gridColumn: '1 / -1' }}>
            <AlertsWidget data={data?.alerts} />
          </div>
          <div className="widget-wrapper animate-in delay-1" style={{ gridColumn: '1 / -1' }}>
            <TrafficHeatmapWidget data={data?.traffic} />
          </div>
          <div className="widget-wrapper animate-in delay-2"><TrafficWidget data={data?.traffic} /></div>
          <div className="widget-wrapper animate-in delay-3"><AirQualityWidget data={data?.airQuality} /></div>
          <div className="widget-wrapper animate-in delay-4"><TransitWidget data={data?.transit} /></div>
          <div className="widget-wrapper animate-in delay-5"><WasteWidget data={data?.waste} /></div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
