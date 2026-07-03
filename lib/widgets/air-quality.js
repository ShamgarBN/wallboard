// Air quality, pollen, UV. Uses Open-Meteo's air-quality endpoint (free, no key).
const cache = require('../cache');
const { fetchWithTimeout } = require('../http');

function aqiLabel(v) {
  if (v == null) return '—';
  if (v <= 50) return 'Good';
  if (v <= 100) return 'Moderate';
  if (v <= 150) return 'Unhealthy (Sensitive)';
  if (v <= 200) return 'Unhealthy';
  if (v <= 300) return 'Very Unhealthy';
  return 'Hazardous';
}

module.exports = {
  meta: {
    name: 'Air Quality',
    description: 'AQI, pollen, and UV index for your location.',
    category: 'Essentials',
    defaultSize: { colspan: 2, rowspan: 1 },
    defaultAccent: 'green',
    settings: [],
  },
  async fetch(config) {
    const loc = config.location || { lat: 36.16, lon: -86.78 };
    const key = `aqi:${loc.lat},${loc.lon}`;
    return cache.wrap(key, 3600, async () => {
      const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${loc.lat}&longitude=${loc.lon}` +
        `&current=us_aqi,grass_pollen,tree_pollen,uv_index`;
      try {
        const r = await fetchWithTimeout(url);
        if (!r.ok) throw new Error('AQI fetch failed');
        const d = await r.json();
        const c = d.current || {};
        return {
          aqi: c.us_aqi || 0,
          label: aqiLabel(c.us_aqi),
          uv: c.uv_index != null ? Math.round(c.uv_index) : 0,
          pollen: {
            grass: c.grass_pollen || 0,
            tree:  c.tree_pollen  || 0,
          },
        };
      } catch (_) {
        return { aqi: 0, label: '—', uv: 0, pollen: { grass: 0, tree: 0 }, unavailable: true };
      }
    });
  },
};
