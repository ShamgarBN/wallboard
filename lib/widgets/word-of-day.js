// Word of the day. Stable per calendar day so it doesn't change every refresh.
// Words are seeded locally so this works offline.
const WORDS = [
  { word: 'Sonder', pos: 'n.', def: 'The realization that each random passerby is living a life as vivid and complex as your own.' },
  { word: 'Petrichor', pos: 'n.', def: 'The pleasant, earthy smell produced when rain falls on dry soil.' },
  { word: 'Sisu', pos: 'n.', def: 'Finnish concept of stoic determination and resilience in the face of adversity.' },
  { word: 'Eunoia', pos: 'n.', def: 'Beautiful thinking; a well-disposed mind.' },
  { word: 'Mamihlapinatapai', pos: 'n.', def: 'A wordless yet meaningful look shared by two people who both wish to initiate something but are reluctant to start.' },
  { word: 'Hiraeth', pos: 'n.', def: 'A homesickness for a home to which you cannot return, or that never was.' },
  { word: 'Sehnsucht', pos: 'n.', def: 'A wistful longing for an unknown or unattainable thing.' },
  { word: 'Saudade', pos: 'n.', def: 'A deep emotional state of longing for a happiness that has passed.' },
  { word: 'Komorebi', pos: 'n.', def: 'The interplay of sunlight and leaves as light filters through trees.' },
  { word: 'Wabi-sabi', pos: 'n.', def: 'A worldview that embraces transience and imperfection as beautiful.' },
  { word: 'Ikigai', pos: 'n.', def: 'A reason for being; what gets you out of bed in the morning.' },
  { word: 'Meraki', pos: 'adv.', def: 'To do something with soul, creativity, or love; to put something of yourself into your work.' },
  { word: 'Numinous', pos: 'adj.', def: 'Having a strong religious or spiritual quality; suggesting the presence of divinity.' },
  { word: 'Quotidian', pos: 'adj.', def: 'Of or occurring every day; daily.' },
  { word: 'Halcyon', pos: 'adj.', def: 'Denoting a period of time that was idyllically happy and peaceful.' },
];

module.exports = {
  meta: {
    name: 'Word of the Day',
    description: 'A new vocabulary word every day.',
    category: 'Inspiration',
    defaultSize: { colspan: 2, rowspan: 1 },
    defaultAccent: 'yellow',
    settings: [],
  },
  async fetch() {
    const dayIdx = Math.floor(Date.now() / (24 * 3600 * 1000));
    return WORDS[dayIdx % WORDS.length];
  },
};
