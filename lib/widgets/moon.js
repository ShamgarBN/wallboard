// Moon phase. Computed locally — no API needed.
function phase(d) {
  const lp = 2551443; // synodic month, seconds
  const newMoon = new Date(Date.UTC(1970, 0, 7, 20, 35, 0));
  const phase = ((d.getTime() / 1000) - (newMoon.getTime() / 1000)) % lp;
  const frac = phase / lp;
  const names = ['New Moon','Waxing Crescent','First Quarter','Waxing Gibbous',
                 'Full Moon','Waning Gibbous','Last Quarter','Waning Crescent'];
  const idx = Math.floor(frac * 8 + 0.5) % 8;
  return { name: names[idx], illumination: Math.round((1 - Math.abs(0.5 - frac) * 2) * 100), idx };
}

module.exports = {
  meta: {
    name: 'Moon Phase',
    description: 'Current moon phase and illumination.',
    category: 'Ambient',
    defaultSize: { colspan: 2, rowspan: 1 },
    defaultAccent: 'blue',
    settings: [],
  },
  async fetch() { return phase(new Date()); },
};
