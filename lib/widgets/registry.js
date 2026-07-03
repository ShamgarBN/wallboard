// Widget registry. Each widget has:
//   - meta: id, name, description, defaultSize, defaultAccent, configurable settings schema
//   - fetch(config) -> data: server-side data fetcher (cached per refreshSec)
// The client-side renderer lives in public/widgets/<id>.js
const datetime         = require('./datetime');
const weather          = require('./weather');
const agendaToday      = require('./agenda-today');
const agendaWeek       = require('./agenda-week');
const news             = require('./news');
const quote            = require('./quote');
const sports           = require('./sports');
const photo            = require('./photo');
const reminders        = require('./reminders');
const moon             = require('./moon');
const apod             = require('./apod');
const onThisDay        = require('./on-this-day');
const wordOfDay        = require('./word-of-day');
const dinnerQ          = require('./dinner-question');
const verse            = require('./verse');
const airQuality       = require('./air-quality');
const countdown        = require('./countdown');
const message          = require('./message');
const calendarMonth    = require('./calendar-month');
const history          = require('./history');

const widgets = {
  datetime, weather,
  'agenda-today': agendaToday, 'agenda-week': agendaWeek,
  news, quote, sports, photo, reminders, moon, apod,
  'on-this-day': onThisDay, 'word-of-day': wordOfDay,
  'dinner-question': dinnerQ, verse, 'air-quality': airQuality,
  countdown, message,
  'calendar-month': calendarMonth, history,
};

function list() {
  return Object.entries(widgets).map(([id, w]) => ({
    id,
    name: w.meta.name,
    description: w.meta.description,
    category: w.meta.category || 'General',
    defaultSize: w.meta.defaultSize || { colspan: 2, rowspan: 2 },
    defaultAccent: w.meta.defaultAccent || 'blue',
    settings: w.meta.settings || [],
  }));
}

function get(id) { return widgets[id] || null; }

module.exports = { widgets, list, get };
