import React from 'react';
import { Car } from 'lucide-react';

const TrafficWidget = ({ data }) => {
  if (!data || data.error) {
    return (
      <div className="widget glass-panel">
        <div className="widget-header">
          <Car color="#f59e0b" size={24} />
          <h2 className="widget-title">Traffic Status</h2>
        </div>
        <p style={{color: 'var(--text-secondary)'}}>Data unavailable</p>
      </div>
    );
  }

  // Calculate simple stats from DOT speed data
  const speeds = data.slice(0, 20).map(d => parseFloat(d.speed) || 0);
  const avgSpeed = (speeds.reduce((a,b)=>a+b,0) / speeds.length).toFixed(1);
  const statusColor = avgSpeed < 20 ? 'var(--danger)' : avgSpeed > 40 ? 'var(--success)' : 'var(--warning)';

  return (
    <div className="widget glass-panel">
      <div className="widget-header">
        <Car color="#f59e0b" size={24} />
        <h2 className="widget-title">City Traffic</h2>
      </div>
      <div className="widget-content" style={{display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div style={{ textAlign: 'center', margin: '20px 0' }}>
          <div style={{ fontSize: '3rem', fontWeight: 700, color: statusColor, lineHeight: 1 }}>{avgSpeed}</div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '8px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Avg Speed (mph)</div>
        </div>
        <div style={{ marginTop: 'auto', background: 'rgba(0,0,0,0.2)', padding: '16px', borderRadius: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Recent Samples</span>
            <span style={{ color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 500 }}>{data.length} segments</span>
          </div>
          <div style={{ width: '100%', background: 'rgba(255,255,255,0.1)', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ width: `${Math.min((avgSpeed / 60) * 100, 100)}%`, background: statusColor, height: '100%', borderRadius: '4px', transition: 'width 1s ease' }}></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrafficWidget;
