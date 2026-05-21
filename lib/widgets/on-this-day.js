// "On this day" — surfaces a photo from a past year that matches today's
// month/day. Photos are named like YYYY-MM-DD-anything.jpg.
const fs = require('fs');
const path = require('path');
const photo = require('./photo');

module.exports = {
  meta: {
    name: 'On This Day',
    description: 'A photo from the same date in past years.',
    category: 'Family',
    defaultSize: { colspan: 2, rowspan: 2 },
    defaultAccent: 'green',
    settings: [],
  },
  async fetch(config) {
    const dir = photo.photosDir(config);
    const now = new Date();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    let match = null;
    try {
      const files = fs.readdirSync(dir);
      const candidates = files
        .map(f => ({ f, m: f.match(/^(\d{4})-(\d{2})-(\d{2})/) }))
        .filter(x => x.m && x.m[2] === mm && x.m[3] === dd)
        .map(x => ({ year: parseInt(x.m[1], 10), file: x.f }))
        .sort((a, b) => b.year - a.year);
      match = candidates[0] || null;
    } catch (_) { /* no folder */ }
    if (match) {
      return {
        configured: true,
        url: '/photos/' + match.file,
        yearsAgo: now.getFullYear() - match.year,
        date: match.year + '-' + mm + '-' + dd,
      };
    }
    return {
      configured: false,
      placeholderGradient: 'linear-gradient(135deg,#f6c79b 0%,#e87a5d 45%,#7e2d3d 100%)',
      caption: 'Drop dated photos (YYYY-MM-DD-anything.jpg) into the photos folder to see family memories here.',
    };
  },
};
