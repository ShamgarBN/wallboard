// Inline SVG icon set used across all widgets.
window.ICONS = {
  sun: `<svg viewBox="0 0 64 64" stroke-width="3" stroke-linecap="round">
    <circle cx="32" cy="32" r="12"/>
    <g><line x1="32" y1="4" x2="32" y2="12"/><line x1="32" y1="52" x2="32" y2="60"/>
    <line x1="4" y1="32" x2="12" y2="32"/><line x1="52" y1="32" x2="60" y2="32"/>
    <line x1="12" y1="12" x2="18" y2="18"/><line x1="46" y1="46" x2="52" y2="52"/>
    <line x1="52" y1="12" x2="46" y2="18"/><line x1="18" y1="46" x2="12" y2="52"/></g></svg>`,
  cloud: `<svg viewBox="0 0 64 64" stroke-width="3" stroke-linejoin="round">
    <path d="M18 44h32a10 10 0 0 0 0-20 14 14 0 0 0-27-3 9 9 0 0 0-5 23z"/></svg>`,
  'partly-cloudy': `<svg viewBox="0 0 64 64" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="22" cy="22" r="9"/>
    <line x1="22" y1="4" x2="22" y2="9"/><line x1="4" y1="22" x2="9" y2="22"/>
    <line x1="9" y1="9" x2="13" y2="13"/><line x1="31" y1="9" x2="35" y2="13"/>
    <path d="M24 48h26a8 8 0 0 0 0-16 12 12 0 0 0-22-3 7 7 0 0 0-4 19z"/></svg>`,
  rain: `<svg viewBox="0 0 64 64" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <path d="M18 36h32a10 10 0 0 0 0-20 14 14 0 0 0-27-3 9 9 0 0 0-5 23z"/>
    <line x1="22" y1="46" x2="18" y2="56"/><line x1="32" y1="46" x2="28" y2="56"/>
    <line x1="42" y1="46" x2="38" y2="56"/></svg>`,
  snow: `<svg viewBox="0 0 64 64" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <path d="M18 36h32a10 10 0 0 0 0-20 14 14 0 0 0-27-3 9 9 0 0 0-5 23z"/>
    <g><circle cx="22" cy="50" r="2"/><circle cx="32" cy="54" r="2"/><circle cx="42" cy="50" r="2"/></g></svg>`,
  storm: `<svg viewBox="0 0 64 64" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <path d="M18 32h32a10 10 0 0 0 0-20 14 14 0 0 0-27-3 9 9 0 0 0-5 23z"/>
    <path d="M30 40l-6 12h8l-4 10 12-14h-8l4-8z" fill="currentColor" stroke="none"/></svg>`,
  moon: `<svg viewBox="0 0 64 64" fill="currentColor" stroke="none"><path d="M40 8a24 24 0 1 0 16 42 20 20 0 0 1-16-42z"/></svg>`,
  calendar: `<svg viewBox="0 0 64 64" stroke-width="3"><rect x="8" y="12" width="48" height="44" rx="3"/><line x1="8" y1="22" x2="56" y2="22"/><line x1="20" y1="6" x2="20" y2="16"/><line x1="44" y1="6" x2="44" y2="16"/></svg>`,
  trash: `<svg viewBox="0 0 64 64" stroke-width="3" stroke-linecap="round"><path d="M14 18h36l-3 38a4 4 0 0 1-4 4H21a4 4 0 0 1-4-4z"/><line x1="8" y1="18" x2="56" y2="18"/><path d="M24 18V8h16v10"/></svg>`,
  cake: `<svg viewBox="0 0 64 64" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M8 56V36c0-3 2-5 5-5h38c3 0 5 2 5 5v20z"/><line x1="8" y1="44" x2="56" y2="44"/><line x1="32" y1="20" x2="32" y2="30"/><line x1="20" y1="22" x2="20" y2="30"/><line x1="44" y1="22" x2="44" y2="30"/></svg>`,
  quote: `<svg viewBox="0 0 64 64" fill="currentColor" stroke="none"><path d="M14 16c-6 4-10 12-10 22v10h18V32H12c0-6 3-10 8-12zM44 16c-6 4-10 12-10 22v10h18V32H42c0-6 3-10 8-12z"/></svg>`,
  news: `<svg viewBox="0 0 64 64" stroke-width="3" stroke-linecap="round"><rect x="6" y="10" width="44" height="44" rx="2"/><line x1="14" y1="20" x2="42" y2="20"/><line x1="14" y1="28" x2="42" y2="28"/><line x1="14" y1="36" x2="32" y2="36"/><line x1="14" y1="44" x2="42" y2="44"/><path d="M50 22h6a2 2 0 0 1 2 2v26a4 4 0 0 1-4 4h-4z"/></svg>`,
  baseball: `<svg viewBox="0 0 64 64" stroke-width="3" fill="none"><circle cx="32" cy="32" r="22"/><path d="M14 19c8 5 8 21 0 26" stroke-dasharray="3 3"/><path d="M50 19c-8 5-8 21 0 26" stroke-dasharray="3 3"/></svg>`,
};

window.icon = function (name, klass) {
  const svg = window.ICONS[name] || window.ICONS.sun;
  return '<span class="icon ' + (klass || '') + '">' + svg + '</span>';
};
