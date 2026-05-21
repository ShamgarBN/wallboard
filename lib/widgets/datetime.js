// Date/time widget — no server data needed; the client just renders the wall clock.
module.exports = {
  meta: {
    name: 'Date & Time',
    description: 'Big clock with day and date.',
    category: 'Essentials',
    defaultSize: { colspan: 6, rowspan: 2 },
    defaultAccent: 'blue',
    settings: [
      { key: 'format', type: 'select', label: 'Time format', options: ['12h', '24h'], default: '12h' },
      { key: 'showSeconds', type: 'boolean', label: 'Show seconds', default: false },
    ],
  },
  async fetch(config) {
    return { household: config.household, location: config.location.label };
  },
};
