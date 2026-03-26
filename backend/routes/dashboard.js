const express = require('express');
const router = express.Router();
const DataSnapshot = require('../models/DataSnapshot');
const { getAirQuality } = require('../services/openWeather');
const { getTrafficData, getWasteCollection, getTransitData } = require('../services/nycOpenData');
const { getAlerts } = require('../services/alerts');

router.get('/data', async (req, res) => {
  try {
    // Check offline MongoDB for a recent snapshot (less than 5 minutes old)
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const recentData = await DataSnapshot.findOne({ type: 'aggregated', fetchedAt: { $gte: fiveMinutesAgo } }).sort({ fetchedAt: -1 });

    if (recentData) {
      console.log('Serving from Local MongoDB Cache...');
      return res.json({
        airQuality: recentData.data.airQuality,
        traffic: recentData.data.traffic,
        waste: recentData.data.waste,
        transit: recentData.data.transit,
        alerts: recentData.data.alerts,
        timestamp: recentData.fetchedAt
      });
    }

    // Data is missing or old. Fetch live data from APIs.
    console.log('Fetching live data from APIs...');
    const [airQuality, traffic, waste, transit, alerts] = await Promise.all([
      getAirQuality().catch(e => ({ error: 'Failed' })),
      getTrafficData().catch(e => ({ error: 'Failed' })),
      getWasteCollection().catch(e => ({ error: 'Failed' })),
      getTransitData().catch(e => ({ error: 'Failed' })),
      getAlerts().catch(e => ([]))
    ]);

    // Save the freshly fetched data to local MongoDB for the next time
    await DataSnapshot.create({
      type: 'aggregated',
      data: { airQuality, traffic, waste, transit, alerts },
      fetchedAt: new Date()
    });

    res.json({
      airQuality,
      traffic,
      waste,
      transit,
      alerts,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('API Error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

module.exports = router;
