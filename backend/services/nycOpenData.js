const axios = require('axios');
const GtfsRealtimeBindings = require('gtfs-realtime-bindings');

async function getTrafficData() {
  try {
    const url = 'https://data.cityofnewyork.us/resource/i4gi-tjb9.json?$limit=50';
    const response = await axios.get(url, { timeout: 400000 });
    return response.data;
  } catch (error) {
    console.error('Error fetching NYC Traffic data:', error.message);
    throw error;
  }
}

async function getWasteCollection() {
  try {
    return [
      { borough: 'Manhattan', schedule: 'M/W/F', status: 'On Schedule' },
      { borough: 'Brooklyn', schedule: 'T/Th/S', status: 'On Schedule' },
      { borough: 'Queens', schedule: 'M/Th', status: 'Delayed' },
      { borough: 'Bronx', schedule: 'T/F', status: 'On Schedule' },
      { borough: 'Staten Island', schedule: 'W/S', status: 'On Schedule' }
    ];
  } catch (error) {
    throw error;
  }
}

async function getTransitData() {
  try {
    const url = 'https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2Fgtfs';
    const response = await axios.get(url, { responseType: 'arraybuffer', timeout: 5000 });

    // Parse GTFS-realtime protobuf binary
    const feed = GtfsRealtimeBindings.transit_realtime.FeedMessage.decode(new Uint8Array(response.data));

    // We want lines 1-7 and S. The MTA uses 'GS' for the 42nd St Shuttle.
    const targetLines = ['1', '2', '3', '4', '5', '6', '7', 'GS'];
    const lineStatusMap = {};

    targetLines.forEach(line => {
      lineStatusMap[line] = { line: line === 'GS' ? 'S' : line, status: 'NO DATA' };
    });

    // Check live trains in the feed
    feed.entity.forEach(entity => {
      if (entity.tripUpdate && entity.tripUpdate.trip) {
        const routeId = entity.tripUpdate.trip.routeId;
        if (targetLines.includes(routeId)) {
          // If the train has live positional updates right now
          lineStatusMap[routeId].status = 'LIVE TRACKING';
        }
      }
    });

    return Object.values(lineStatusMap);
  } catch (error) {
    console.error('Error fetching live MTA data:', error.message);
    return [
      { line: '1-7, S', status: 'FEED UNAVAILABLE' }
    ];
  }
}

module.exports = { getTrafficData, getWasteCollection, getTransitData };
