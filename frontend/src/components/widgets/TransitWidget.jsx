import React from 'react';
import { TrainFront } from 'lucide-react';

const TransitWidget = ({ data }) => {
  if (!data || data.error || !Array.isArray(data)) {
    return (
      <div className="widget glass-panel">
        <div className="widget-header">
          <TrainFront color="#8b5cf6" size={24} />
          <h2 className="widget-title">Subway Status</h2>
        </div>
        <p style={{color: 'var(--text-secondary)'}}>Data unavailable</p>
      </div>
    );
  }

  return (
    <div className="widget glass-panel">
      <div className="widget-header">
        <TrainFront color="#8b5cf6" size={24} />
        <h2 className="widget-title">Subway Status</h2>
      </div>
      <div className="widget-content" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', alignContent: 'start' }}>
        {data.map((item, idx) => {
          let badgeColor = 'var(--success)';
          let bgColor = 'rgba(16, 185, 129, 0.1)';
          if (item.status.includes('DELAYS')) { badgeColor = 'var(--danger)'; bgColor = 'rgba(239, 68, 68, 0.1)'; }
          else if (item.status.includes('PLANNED WORK')) { badgeColor = 'var(--warning)'; bgColor = 'rgba(245, 158, 11, 0.1)'; }

          return (
            <div key={idx} style={{ 
              display: 'flex', flexDirection: 'column', gap: '8px',
              padding: '16px', background: 'rgba(255,255,255,0.03)', 
              borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '50%', background: '#ff6319', color: '#fff', fontWeight: 700, fontSize: '1.1rem' }}>
                {item.line}
              </div>
              <div style={{ 
                fontSize: '0.75rem', fontWeight: 600, 
                color: badgeColor, background: bgColor,
                padding: '4px 8px', borderRadius: '4px', textAlign: 'center'
              }}>
                {item.status}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TransitWidget;
