const request = require('supertest');
const express = require('express');
const dashboardRoutes = require('../routes/dashboard');
const { getAirQuality } = require('../services/openWeather');
const { getTrafficData, getWasteCollection, getTransitData } = require('../services/nycOpenData');
const DataSnapshot = require('../models/DataSnapshot');

// Create a fast, isolated express app just for the route to prevent port collisions
const app = express();
app.use(express.json());
app.use('/api/dashboard', dashboardRoutes);

// Mock the external service dependencies so we don't hit rate limits during tests
jest.mock('../services/openWeather');
jest.mock('../services/nycOpenData');
jest.mock('../models/DataSnapshot');

describe('Dashboard API Endpoints', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return cached data from MongoDB if less than 5 minutes old', async () => {
    const mockDbData = {
      airQuality: { aqi: 1 },
      traffic: [{ speed: 25 }],
      waste: [],
      transit: []
    };

    // Mock Mongoose's chained findOne().sort() to return a valid snapshot
    DataSnapshot.findOne.mockReturnValue({
      sort: jest.fn().mockResolvedValue({
        type: 'aggregated',
        data: mockDbData,
        fetchedAt: new Date()
      })
    });

    const res = await request(app).get('/api/dashboard/data');

    expect(res.status).toBe(200);
    expect(res.body.airQuality).toEqual(mockDbData.airQuality);
    
    // Crucial: Verify external APIs were NOT called, saving money/limits
    expect(getAirQuality).not.toHaveBeenCalled();
    expect(getTrafficData).not.toHaveBeenCalled();
  });

  it('should fetch fresh data from APIs, store it, and return it if cache is old or missing', async () => {
    // Mock findOne to return null (no recent cache exists)
    DataSnapshot.findOne.mockReturnValue({
      sort: jest.fn().mockResolvedValue(null)
    });

    const mockFreshData = {
      airQuality: { aqi: 2 },
      traffic: [{ speed: 30 }],
      waste: [{ borough: 'Manhattan' }],
      transit: [{ line: '1' }]
    };

    // Provide mock resolved responses for all APIs
    getAirQuality.mockResolvedValue(mockFreshData.airQuality);
    getTrafficData.mockResolvedValue(mockFreshData.traffic);
    getWasteCollection.mockResolvedValue(mockFreshData.waste);
    getTransitData.mockResolvedValue(mockFreshData.transit);
    
    // Mock DB insert
    DataSnapshot.create.mockResolvedValue(true);

    const res = await request(app).get('/api/dashboard/data');

    expect(res.status).toBe(200);
    expect(res.body.airQuality).toEqual(mockFreshData.airQuality);

    // Verify external APIs WERE called because cache was empty
    expect(getAirQuality).toHaveBeenCalled();
    expect(getTrafficData).toHaveBeenCalled();
    expect(getWasteCollection).toHaveBeenCalled();
    expect(getTransitData).toHaveBeenCalled();
    
    // Verify the newly fetched data was stored in DB for caching
    expect(DataSnapshot.create).toHaveBeenCalled();
  });

  it('should gracefully handle API failures without entirely crashing the backend', async () => {
    DataSnapshot.findOne.mockReturnValue({
      sort: jest.fn().mockResolvedValue(null)
    });

    // Simulate ONE service failing while others succeed
    getAirQuality.mockRejectedValue(new Error('OpenWeather API Down'));
    getTrafficData.mockResolvedValue([]);
    getWasteCollection.mockResolvedValue([]);
    getTransitData.mockResolvedValue([]);

    const res = await request(app).get('/api/dashboard/data');

    expect(res.status).toBe(200);
    
    // The specific failing widget should return a graceful { error: 'Failed' }
    // while the rest of the dashboard data correctly loads
    expect(res.body.airQuality).toEqual({ error: 'Failed' });
    expect(res.body.traffic).toEqual([]);
  });
});
