import React from 'react';
import { AlertTriangle, TrainFront, CloudLightning, ShieldAlert, CheckCircle } from 'lucide-react';

const AlertsWidget = ({ data }) => {
  if (!data || data.error || !Array.isArray(data)) {
    return (
      <div className="widget glass-panel" style={{ gridColumn: '1 / -1' }}>
        <div className="widget-header">
          <ShieldAlert color="#ef4444" size={24} />
          <h2 className="widget-title">City Alerts & Incidents</h2>
        </div>
        <p style={{color: 'var(--text-secondary)'}}>Alert network offline or initializing...</p>
      </div>
    );
  }

  const getIcon = (type, color) => {
    switch(type) {
      case 'Transit': return <TrainFront color={color} size={20} />;
      case 'Weather': return <CloudLightning color={color} size={20} />;
      case 'Accident': return <AlertTriangle color={color} size={20} />;
      default: return <ShieldAlert color={color} size={20} />;
    }
  };

  const getColor = (severity) => {
    if (severity === 'Critical' || severity === 'Severe' || severity === 'Extreme') return '#ef4444'; // Red
    if (severity === 'Warning' || severity === 'Moderate') return '#f59e0b'; // Amber
    return '#3b82f6'; // Blue
  };

  return (
    <div className="widget glass-panel" style={{ gridColumn: '1 / -1' }}>
      <div className="widget-header">
        {data.length > 0 && data[0].id !== 'wx-clear' ? (
          <ShieldAlert className="pulse-dot" color="#ef4444" size={24} style={{ animationName: 'pulse', animationDuration: '2s', animationIterationCount: 'infinite' }} />
        ) : (
          <CheckCircle color="#10b981" size={24} />
        )}
        <h2 className="widget-title">Unified Security & Incident Feed</h2>
        <span style={{
          marginLeft: 'auto', 
          background: data.length > 0 && data[0].id !== 'wx-clear' ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)', 
          color: data.length > 0 && data[0].id !== 'wx-clear' ? '#ef4444' : '#10b981', 
          padding: '4px 12px', 
          borderRadius: '12px', 
          fontSize: '0.85rem', 
          fontWeight: 600
        }}>
          {data.length} Event{data.length !== 1 ? 's' : ''} Tracked
        </span>
      </div>
      
      {/* Scrollable multi-card horizontal stack */}
      <div className="alerts-list hide-scrollbar" style={{ 
        display: 'flex', 
        gap: '16px', 
        overflowX: 'auto', 
        paddingBottom: '8px',
        paddingTop: '4px'
      }}>
        {data.length === 0 ? (
          <p style={{color: 'var(--text-secondary)'}}>No active incidents reported across monitoring networks.</p>
        ) : (
          data.map(alert => {
             // Avoid pulsing green for basic clear weather messages
            const isClear = alert.id === 'wx-clear';
            const color = isClear ? '#10b981' : getColor(alert.severity);

            return (
              <div key={alert.id} style={{ 
                minWidth: '280px', 
                maxWidth: '350px',
                flex: '0 0 auto',
                background: `linear-gradient(145deg, rgba(20,30,48,0.6), rgba(36,59,85,0.4))`,
                borderLeft: `4px solid ${color}`,
                borderTop: '1px solid rgba(255,255,255,0.05)',
                borderRight: '1px solid rgba(255,255,255,0.05)',
                borderBottom: '1px solid rgba(255,255,255,0.05)',
                borderRadius: '8px', 
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {getIcon(alert.type, color)}
                  <span style={{ color: color, fontSize: '0.8rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    {alert.source} • {alert.type}
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#e2e8f0', lineHeight: '1.5' }}>
                  {alert.message}
                </p>
              </div>
            );
          })
        )}
      </div>
      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          height: 8px;
        }
        .hide-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 4px;
        }
        .hide-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 4px;
        }
        .hide-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.3);
        }
      `}</style>
    </div>
  );
};

export default AlertsWidget;
