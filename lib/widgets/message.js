// Family message board — a one-liner set from the admin panel, shown big on
// the wallboard ("Good luck on your test, Avery!").
module.exports = {
  meta: {
    name: 'Message Board',
    description: 'A note to the family, set from the admin panel.',
    category: 'Family',
    defaultSize: { colspan: 3, rowspan: 1 },
    defaultAccent: 'yellow',
    settings: [
      { key: 'text', type: 'text', label: 'Message', placeholder: 'Good luck on your test, Avery!' },
      { key: 'from', type: 'text', label: 'From (optional)', placeholder: 'Mom' },
    ],
  },
  async fetch(config) {
    const c = (config.widgets && config.widgets.message) || {};
    const text = (c.text || '').trim();
    if (!text) {
      return { configured: false, text: 'Leave a note for the family here — set it in Admin → Widget Settings.', from: '' };
    }
    return { configured: true, text, from: (c.from || '').trim() };
  },
};
