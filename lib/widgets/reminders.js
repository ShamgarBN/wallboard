// Reminders widget — surfaces upcoming birthdays, trash days, etc., from config.
function daysUntil(targetMonth, targetDay) {
  const now = new Date();
  let t = new Date(now.getFullYear(), targetMonth - 1, targetDay);
  if (t < now) t = new Date(now.getFullYear() + 1, targetMonth - 1, targetDay);
  return Math.ceil((t - now) / (1000 * 60 * 60 * 24));
}

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function nextWeekdayLabel(weekday) {
  const now = new Date();
  const today = now.getDay();
  const diff = (weekday - today + 7) % 7;
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  return ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][weekday] + ' (' + diff + ' days)';
}

module.exports = {
  meta: {
    name: 'Reminders',
    description: 'Upcoming birthdays, trash day, simple recurring reminders.',
    category: 'Family',
    defaultSize: { colspan: 2, rowspan: 1 },
    defaultAccent: 'purple',
    settings: [],
  },
  async fetch(config) {
    const w = config.widgets || {};
    const bds = (w.birthdays || []).map(b => ({
      kind: 'birthday',
      label: b.who,
      detail: MONTHS[b.month - 1] + ' ' + b.day,
      days: daysUntil(b.month, b.day),
    })).sort((a,b) => a.days - b.days);

    const trash = w.trash;
    const items = [];
    if (trash) {
      items.push({
        kind: 'trash',
        label: trash.type,
        detail: nextWeekdayLabel(trash.weekday) + (trash.note ? ' · ' + trash.note : ''),
        days: (trash.weekday - new Date().getDay() + 7) % 7 || 7,
      });
    }
    items.push(...bds.slice(0, 3));
    return { items: items.slice(0, 4) };
  },
};
