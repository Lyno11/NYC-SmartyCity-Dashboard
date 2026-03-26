const axios = require('axios');

async function getAlerts() {
  const alerts = [];

  // MTA Transit Alerts
  try {
    const mtaRes = await axios.get('https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/camsys%2Fsubway-alerts.json', { timeout: 4000 });
    const entities = mtaRes.data.entity || [];
    // Grab the top 3 most recent/critical subway alerts
    entities.slice(0, 3).forEach(entity => {
      if (entity.alert && entity.alert.header_text) {
        alerts.push({
          id: `mta-${Math.random().toString(36).substr(2, 9)}`,
          type: 'Transit',
          severity: 'Warning',
          message: entity.alert.header_text.translation[0].text,
          source: 'MTA API'
        });
      }
    });
  } catch (err) {
    console.error('MTA Alerts fetch failed:', err.message);
  }

  // NYPD Motor Vehicle Collisions (Recent Accidents)
  try {
    const accidentRes = await axios.get('https://data.cityofnewyork.us/resource/h9gi-nx95.json?$limit=2&$order=crash_date DESC,crash_time DESC', { timeout: 4000 });
    accidentRes.data.forEach(accident => {
      const location = accident.on_street_name ? accident.on_street_name.trim() : 'a local street';
      const borough = accident.borough ? accident.borough : 'NYC';
      alerts.push({
        id: `acc-${accident.collision_id || Math.random()}`,
        type: 'Accident',
        severity: 'Critical',
        message: `Traffic Collision reported on ${location} in ${borough}.`,
        source: 'NYPD Open Data'
      });
    });
  } catch (err) {
    console.error('Accident Alerts fetch failed:', err.message);
  }

  // Weather Alerts (National Weather Service API for Manhattan NYZ072)
  try {
    const weatherRes = await axios.get('https://api.weather.gov/alerts/active?zone=NYZ072', {
      headers: { 'User-Agent': 'SmartCityDashboard/1.0 (contact@example.com)' },
      timeout: 4000
    });
    const features = weatherRes.data.features || [];
    features.slice(0, 2).forEach(feature => {
      alerts.push({
        id: `wx-${Math.random().toString(36).substr(2, 9)}`,
        type: 'Weather',
        severity: feature.properties.severity || 'Warning',
        message: feature.properties.headline,
        source: 'NWS'
      });
    });

    if (features.length === 0) {
      alerts.push({
        id: 'wx-clear',
        type: 'Weather',
        severity: 'Info',
        message: 'No active weather alerts for New York City area.',
        source: 'NWS'
      });
    }
  } catch (err) {
    console.error('Weather Alerts fetch failed:', err.message);
  }

  return alerts;
}

module.exports = { getAlerts };
