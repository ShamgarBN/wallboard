// Shared sample data for all wallboard mockups.
// This is intentionally a plain global object so mockup HTML files can use it
// without any build step. In Phase 2, this gets replaced by a real API.

(function () {
  const now = new Date();
  const fmtDay = new Intl.DateTimeFormat('en-US', { weekday: 'long' });
  const fmtDate = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric' });
  const fmtMonth = new Intl.DateTimeFormat('en-US', { month: 'short' });
  const fmtTime = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });

  // Compute a simple moon phase from current date (good enough for a mockup).
  function moonPhase(d) {
    const lp = 2551443; // synodic month in seconds
    const newMoon = new Date(Date.UTC(1970, 0, 7, 20, 35, 0));
    const phase = ((d.getTime() / 1000) - (newMoon.getTime() / 1000)) % lp;
    const frac = phase / lp;
    const names = ['New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous',
      'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent'];
    const idx = Math.floor(frac * 8 + 0.5) % 8;
    return { name: names[idx], illumination: Math.round((1 - Math.abs(0.5 - frac) * 2) * 100) };
  }

  function nextDays(n) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() + i);
      out.push(d);
    }
    return out;
  }

  window.SAMPLE = {
    household: 'Niemann Family',
    location: 'Nashville, TN',
    now,
    timeStr: fmtTime.format(now).toLowerCase().replace(' ', ''),
    dayStr: fmtDay.format(now),
    dateStr: fmtDate.format(now),
    fmtTime, fmtDay, fmtDate, fmtMonth,

    weather: {
      tempF: 72,
      feelsLikeF: 70,
      condition: 'Partly Cloudy',
      icon: 'partly-cloudy',
      high: 78,
      low: 61,
      precip: 10,
      forecast: [
        { day: 'Today', hi: 78, lo: 61, icon: 'partly-cloudy' },
        { day: 'Fri',   hi: 81, lo: 64, icon: 'sun' },
        { day: 'Sat',   hi: 79, lo: 65, icon: 'sun' },
        { day: 'Sun',   hi: 72, lo: 60, icon: 'cloud' },
        { day: 'Mon',   hi: 68, lo: 58, icon: 'rain' },
        { day: 'Tue',   hi: 71, lo: 56, icon: 'rain' },
        { day: 'Wed',   hi: 76, lo: 60, icon: 'sun' },
      ],
    },

    agendaToday: [
      { time: '7:30am',  title: 'School drop-off',            who: 'Avery & Jude',   tag: 'family' },
      { time: '9:30am',  title: 'Engineering standup',         who: 'Work',           tag: 'work' },
      { time: '12:00pm', title: 'Lunch w/ David',              who: 'Henrietta\u2019s',     tag: 'social' },
      { time: '3:45pm',  title: 'Soccer pickup',               who: 'Avery — Field 3',tag: 'family' },
      { time: '6:30pm',  title: 'Family dinner',               who: 'Tacos!',         tag: 'family' },
      { time: '8:00pm',  title: 'Bible study',                 who: 'Zoom',           tag: 'faith' },
    ],

    agendaWeek: [
      { day: 'MON', date: 19, items: ['Soccer practice 5pm', 'Jude — Piano'] },
      { day: 'TUE', date: 20, items: ['PTA meeting 7pm', 'Recycling night'] },
      { day: 'WED', date: 21, items: ['Avery — Dentist 2pm'] },
      { day: 'THU', date: 22, items: ['Today (above)'], today: true },
      { day: 'FRI', date: 23, items: ['Date night 7pm'] },
      { day: 'SAT', date: 24, items: ['Niemann Reunion — All day'] },
      { day: 'SUN', date: 25, items: ['Church 10am', 'Lunch @ grandparents'] },
    ],

    news: [
      { source: 'NYT',   title: 'Senate clears infrastructure package after marathon vote',  age: '14m' },
      { source: 'BBC',   title: 'Mars sample-return mission cleared for 2028 launch window', age: '32m' },
      { source: 'NPR',   title: 'Coastal cities accelerate seawall and surge-barrier projects', age: '1h' },
      { source: 'AP',    title: 'Global markets rally on cooler-than-expected inflation data',  age: '2h' },
      { source: 'HN',    title: 'GPT-7 paper introduces sliding-window attention with memory cache', age: '3h' },
      { source: 'Local', title: 'Town council approves Greenway park expansion, 6-2',          age: '5h' },
      { source: 'ESPN',  title: 'Predators clinch playoff berth with shootout win over Stars',  age: '6h' },
    ],

    quotes: [
      { text: 'Train up a child in the way he should go; even when he is old he will not depart from it.', author: 'Proverbs 22:6' },
      { text: 'It does not do to dwell on dreams and forget to live.',                                     author: 'J.R.R. Tolkien' },
      { text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.',             author: 'Aristotle' },
      { text: 'Aim at heaven and you will get earth thrown in. Aim at earth and you will get neither.',   author: 'C.S. Lewis' },
      { text: 'The two most important days in your life are the day you are born and the day you find out why.', author: 'Mark Twain' },
      { text: 'You have power over your mind \u2014 not outside events. Realize this, and you will find strength.', author: 'Marcus Aurelius' },
      { text: 'Be still, and know that I am God.',                                                          author: 'Psalm 46:10' },
    ],

    quoteOfNow: null, // filled below
    moon: moonPhase(now),

    apod: {
      title: 'Pillars of Creation',
      caption: 'JWST\u2019s near-infrared view of the Eagle Nebula\u2019s star-forming columns, 6,500 light-years away.',
      credit: 'NASA, ESA, CSA, STScI',
    },

    artOfDay: {
      title: 'The Great Wave off Kanagawa',
      artist: 'Katsushika Hokusai',
      year: 'c. 1831',
      collection: 'The Metropolitan Museum of Art',
    },

    onThisDay: {
      yearsAgo: 4,
      caption: 'Avery\u2019s 8th birthday \u2014 backyard pi\u00f1ata',
      photoGradient: 'linear-gradient(135deg,#f6c79b 0%,#e87a5d 45%,#7e2d3d 100%)',
    },

    birthdays: [
      { who: 'Dad',   inDays: 10, date: 'May 31' },
      { who: 'Avery', inDays: 24, date: 'June 14' },
      { who: 'Grandma', inDays: 41, date: 'July 1' },
    ],

    trash: { type: 'Recycling', when: 'Tomorrow night' },

    wordOfDay: {
      word: 'Sonder',
      pos: 'n.',
      def: 'The realization that each random passerby is living a life as vivid and complex as your own.',
    },

    aqi: { value: 32, label: 'Good', pollen: 'Low', uv: 6 },

    dinnerQ: 'If you could have dinner with one person from history, who would it be — and what would you ask them?',

    photos: [
      { gradient: 'linear-gradient(135deg,#1e3a5f 0%,#4a90c2 50%,#f4a261 100%)', caption: 'Smoky Mountain sunrise' },
      { gradient: 'linear-gradient(160deg,#0a0a23 0%,#3b1c5a 50%,#d96c75 100%)', caption: 'Aurora over Iceland' },
      { gradient: 'linear-gradient(135deg,#2d5016 0%,#7fb069 50%,#e6f0d8 100%)', caption: 'Walden Pond, autumn' },
      { gradient: 'linear-gradient(135deg,#0f3460 0%,#16537e 50%,#b3d9ff 100%)', caption: 'Pacific morning' },
    ],
  };

  // Pick a quote based on the day so it's stable per page-load but varies day-to-day.
  const dayIdx = Math.floor(now.getTime() / (1000 * 60 * 60 * 24));
  window.SAMPLE.quoteOfNow = window.SAMPLE.quotes[dayIdx % window.SAMPLE.quotes.length];
})();
