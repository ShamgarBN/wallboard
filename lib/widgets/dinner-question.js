// Daily dinner conversation question. Rotates once per day.
module.exports = {
  meta: {
    name: 'Dinner Question',
    description: 'Conversation starter that rotates daily.',
    category: 'Family',
    defaultSize: { colspan: 4, rowspan: 1 },
    defaultAccent: 'yellow',
    settings: [],
  },
  async fetch(config) {
    const list = ((config.widgets || {}).dinnerQuestions) || [];
    if (!list.length) return { question: 'Add some questions in admin to get started.' };
    const dayIdx = Math.floor(Date.now() / (24 * 3600 * 1000));
    return { question: list[dayIdx % list.length] };
  },
};
