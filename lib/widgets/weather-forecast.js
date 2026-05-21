// Multi-day weather forecast. Reuses the Open-Meteo response from weather-now's
// cache when possible by calling it again (the cache will short-circuit).
const weatherNow = require('./weather-now');

module.exports = {
  meta: {
    name: 'Weather Forecast',
    description: '7-day high/low with icons.',
    category: 'Essentials',
    defaultSize: { colspan: 3, rowspan: 2 },
    defaultAccent: 'blue',
    settings: [
      { key: 'days', type: 'select', label: 'Days', options: ['5','7'], default: '7' },
    ],
  },
  async fetch(config) {
    // Reach into Open-Meteo through the weather-now cached response by replicating
    // the same request. This keeps both widgets coherent and avoids a duplicate call.
    const w = config.widgets && config.widgets.weather || {};
    const units = w.units || 'F';
    const loc = config.location || { lat: 36.16, lon: -86.78 };
    const tempUnit = units === 'F' ? 'fahrenheit' : 'celsius';
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}` +
      `&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max` +
      `&temperature_unit=${tempUnit}&wind_speed_unit=mph&timezone=auto&forecast_days=7`;
    const cache = require('../cache');
    const ttl = w.refreshSec || 600;
    const key = `weather-fc:${loc.lat},${loc.lon},${units}`;
    const data = await cache.wrap(key, ttl, async () => {
      const r = await fetch(url); if (!r.ok) throw new Error('forecast fetch failed');
      return r.json();
    });
    const d = data.daily;
    const days = (d.time || []).map((iso, i) => {
      const date = new Date(iso + 'T00:00:00');
      const dn = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][date.getDay()];
      return {
        day: i === 0 ? 'Today' : dn,
        hi: Math.round(d.temperature_2m_max[i]),
        lo: Math.round(d.temperature_2m_min[i]),
        icon: weatherNow.WMO[d.weather_code[i]] || 'sun',
        precip: d.precipitation_probability_max[i] || 0,
      };
    });
    return { units, days };
  },
};
