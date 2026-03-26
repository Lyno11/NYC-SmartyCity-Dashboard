import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.heat';

const TrafficHeatmapWidget = ({ data }) => {
  const mapRef = useRef(null);
  const containerRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // When changing sizes dramatically, Leaflet needs to invalidate its tiles
  // and we must elevate the parent wrapper's z-index to break its stacking context
  useEffect(() => {
    if (mapRef.current) {
      setTimeout(() => {
        mapRef.current.invalidateSize();
      }, 100); // 100ms allows the CSS reflow to complete
    }

    if (containerRef.current) {
      const parentWrapper = containerRef.current.parentElement;
      if (parentWrapper) {
        if (isFullscreen) {
          parentWrapper.style.zIndex = '9999';
          parentWrapper.style.position = 'relative';
        } else {
          parentWrapper.style.zIndex = '';
          parentWrapper.style.position = '';
        }
      }
    }
  }, [isFullscreen]);

  useEffect(() => {
    if (!data || data.error || !Array.isArray(data) || mapRef.current) return;

    // Initialize Map targeting NYC
    const map = L.map('heatmap-container').setView([40.730610, -73.935242], 10);
    
    // Premium dark-mode base map tiles
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO'
    }).addTo(map);

    const heatPoints = [];
    
    // Parse DOT Socrata text coordinate points to LatLng intensity arrays
    data.forEach(item => {
      if (item.link_points) {
        const coords = item.link_points.match(/-?\d+\.\d+/g);
        if (coords && coords.length >= 2) {
          // In Socrata link_points strings, the order can vary, but usually [lat, lon, lat, lon...]
          const lat = parseFloat(coords[0]);
          const lng = parseFloat(coords[1]);
          const speed = parseFloat(item.speed) || 30;
          
          // Heat intensity: slower speeds = higher congestion = hotter
          let intensity = 0.2;
          if (speed < 15) intensity = 1.0;       // Severe Traffic
          else if (speed <= 25) intensity = 0.6; // Moderate Traffic
          
          // NYC coords must be rough validation (40.x, -73.x)
          if (lat > 40 && lat < 41 && lng < -73 && lng > -75) {
            heatPoints.push([lat, lng, intensity]);
          } else {
             // In case it's [lng, lat]
            heatPoints.push([lng, lat, intensity]); 
          }
        }
      }
    });

    if (L.heatLayer && heatPoints.length > 0) {
      L.heatLayer(heatPoints, {
        radius: 25,
        blur: 15,
        maxZoom: 13,
        gradient: { 0.3: '#3b82f6', 0.6: '#f59e0b', 1.0: '#ef4444' }
      }).addTo(map);
    }

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [data]);

  const fullscreenStyles = isFullscreen ? {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9999,
    width: '100vw',
    height: '100vh',
    margin: 0,
    borderRadius: 0,
    display: 'flex',
    flexDirection: 'column'
  } : {
    gridColumn: '1 / -1',
    minHeight: '400px',
    display: 'flex',
    flexDirection: 'column'
  };

  return (
    <div 
      ref={containerRef}
      className="widget glass-panel" 
      style={fullscreenStyles}
      onDoubleClick={() => setIsFullscreen(!isFullscreen)}
    >
      <div className="widget-header">
        <h2 className="widget-title">Live Traffic Congestion Map</h2>
        {isFullscreen && <span style={{fontSize: '0.8rem', opacity: 0.7}}>Double-click to restore</span>}
      </div>
      <div id="heatmap-container" style={{ flex: 1, borderRadius: isFullscreen ? '0' : '12px', overflow: 'hidden', background: 'rgba(0,0,0,0.2)' }}>
        {(!data || data.error) && <div style={{padding: '24px', color: 'var(--text-secondary)'}}>No map data available.</div>}
      </div>
    </div>
  );
};

export default TrafficHeatmapWidget;
