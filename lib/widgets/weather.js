// Combined weather widget — current conditions plus a multi-day forecast in a
// single tile, powered by one Open-Meteo request (no API key needed).
const cache = require('../cache');
const { fetchWithTimeout } = require('../http');

const WMO = {
  0:  'sun',          1:  'sun',           2:  'partly-cloudy', 3:  'cloud',
  45: 'cloud',        48: 'cloud',
  51: 'rain',         53: 'rain',          55: 'rain',
  61: 'rain',         63: 'rain',          65: 'rain',
  66: 'rain',         67: 'rain',
  71: 'snow',         73: 'snow',          75: 'snow',
  77: 'snow',
  80: 'rain',         81: 'rain',          82: 'rain',
  85: 'snow',         86: 'snow',
  95: 'storm',        96: 'storm',         99: 'storm',
};

const WMO_TEXT = {
  0:'Clear', 1:'Mostly Clear', 2:'Partly Cloudy', 3:'Overcast',
  45:'Fog', 48:'Freezing Fog',
  51:'Light Drizzle', 53:'Drizzle', 55:'Heavy Drizzle',
  61:'Light Rain', 63:'Rain', 65:'Heavy Rain',
  66:'Freezing Rain', 67:'Freezing Rain',
  71:'Light Snow', 73:'Snow', 75:'Heavy Snow',
  77:'Snow Grains',
  80:'Rain Showers', 81:'Rain Showers', 82:'Heavy Showers',
  85:'Snow Showers', 86:'Heavy Snow Showers',
  95:'Thunderstorm', 96:'Thunderstorm w/ Hail', 99:'Severe Thunderstorm',
};

async function fetchOpenMeteo(lat, lon, units) {
  const tempUnit = units === 'F' ? 'fahrenheit' : 'celsius';
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,apparent_temperature,weather_code,relative_humidity_2m,wind_speed_10m` +
    `&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max,sunrise,sunset` +
    `&temperature_unit=${tempUnit}&wind_speed_unit=mph&timezone=auto&forecast_days=7`;
  const r = await fetchWithTimeout(url);
  if (!r.ok) throw new Error('weather fetch failed: ' + r.status);
  return r.json();
}

// "2026-07-03T05:42" (local, from timezone=auto) -> "5:42am"
function fmtClock(iso) {
  const m = /T(\d{2}):(\d{2})/.exec(iso || '');
  if (!m) return null;
  let h = parseInt(m[1], 10);
  const ap = h >= 12 ? 'pm' : 'am';
  h = h % 12 || 12;
  return h + ':' + m[2] + ap;
}

module.exports = {
  meta: {
    name: 'Weather',
    description: 'Current conditions plus a multi-day forecast.',
    category: 'Essentials',
    defaultSize: { colspan: 5, rowspan: 2 },
    defaultAccent: 'orange',
    settings: [
      { key: 'units', type: 'select', label: 'Units', options: ['F','C'], default: 'F' },
      { key: 'days',  type: 'select', label: 'Days',  options: ['3','5','7'], default: '7' },
    ],
  },
  async fetch(config) {
    const w = (config.widgets && config.widgets.weather) || {};
    const units = w.units || 'F';
    const ttl = w.refreshSec || 600;
    const dayCount = Math.max(1, Math.min(7, parseInt(w.days, 10) || 7));
    const loc = config.location || { lat: 36.16, lon: -86.78, label: '' };
    const key = `weather:${loc.lat},${loc.lon},${units}`;
    const data = await cache.wrap(key, ttl, () => fetchOpenMeteo(loc.lat, loc.lon, units));
    const c = data.current;
    const d = data.daily;
    const days = (d.time || []).slice(0, dayCount).map((iso, i) => {
      const date = new Date(iso + 'T00:00:00');
      const dn = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][date.getDay()];
      return {
        day: i === 0 ? 'Today' : dn,
        hi: Math.round(d.temperature_2m_max[i]),
        lo: Math.round(d.temperature_2m_min[i]),
        icon: WMO[d.weather_code[i]] || 'sun',
        precip: d.precipitation_probability_max[i] || 0,
      };
    });
    return {
      location: loc.label,
      tempF: Math.round(c.temperature_2m),
      feelsLikeF: Math.round(c.apparent_temperature),
      condition: WMO_TEXT[c.weather_code] || 'Unknown',
      icon: WMO[c.weather_code] || 'sun',
      high: Math.round(d.temperature_2m_max[0]),
      low: Math.round(d.temperature_2m_min[0]),
      precip: d.precipitation_probability_max[0] || 0,
      humidity: Math.round(c.relative_humidity_2m),
      wind: Math.round(c.wind_speed_10m),
      sunrise: fmtClock((d.sunrise || [])[0]),
      sunset: fmtClock((d.sunset || [])[0]),
      units,
      days,
    };
  },
  WMO, WMO_TEXT, fmtClock,
};
