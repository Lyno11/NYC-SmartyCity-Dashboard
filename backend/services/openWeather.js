const axios = require('axios');

async function getAirQuality() {
  try {
    const lat = 40.7128;
    const lon = -74.0060;
    const response = await axios.get(
      `http://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${process.env.OPENWEATHER_API_KEY}`,
      { timeout: 4000 }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching OpenWeather air quality data:', error.message);
    throw error;
  }
}

module.exports = { getAirQuality };
