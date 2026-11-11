import bookTables from './book-tables.js';
const categoryAliases = new Map([["Knock knock! it's me...the goblin outside - Encounters to Inspire Book 1", "Knock knock!"], ["Strange Growings On - Encounters to Inspire Book 2", "Strange Growings On"], ["Don't Touch That! - Encounters to Inspire Book 3", "Don't Touch That!"], ["Likely Suspects - Encounters to Inspire Book 4", "Likely Suspects"]]);
export const supportedDice = [4, 6, 8, 10, 12, 20];
export const tableDice = [...supportedDice, 100];
export const categories = ['Encounters', 'NPCs', 'Treasure', 'Other', ...new Set(bookTables.map(table => table.category))];
const legacyStarters = [
  { id: 'roadside-encounters', name: 'Along the old road', category: 'Encounters', sides: 6,
    description: 'A small interruption. The beginning of a bigger story.',
    rows: [
      { min: 1, max: 1, text: 'A rain-soaked courier offers a silver coin to deliver a letter that is warm to the touch.' },
      { min: 2, max: 2, text: 'A fallen oak blocks the road. Tiny lanterns glow inside its hollow trunk.' },
      { min: 3, max: 3, text: 'Two rival adventurers argue over a map. Each insists the other is holding it upside down.' },
      { min: 4, max: 4, text: 'An abandoned wagon carries fresh bread, muddy boots, and a locked cage with nothing visible inside.' },
      { min: 5, max: 5, text: 'A fox with a brass key in its mouth waits until someone notices, then trots into the woods.' },
      { min: 6, max: 6, text: 'The same milestone appears for the third time. This time, someone has carved your names into it.' },
    ] },
  { id: 'memorable-strangers', name: 'Someone worth meeting', category: 'NPCs', sides: 8,
    description: 'Give the next stranger a reason to be remembered.',
    rows: [
      { min: 1, max: 1, text: 'Mara Thistle, a retired monster hunter, now sells flowers. She recognizes the tracks outside your camp.' },
      { min: 2, max: 2, text: 'Orrin Vale, an impeccably dressed gravedigger, needs help finding a client who has stopped being dead.' },
      { min: 3, max: 3, text: 'Sable, a cheerful locksmith, refuses to open one particular door in the oldest part of town.' },
      { min: 4, max: 4, text: 'Brother Fen, a wandering cook, trades excellent meals for honest stories about the local ruins.' },
      { min: 5, max: 5, text: 'Nessa Reed, a ferryman who never charges children, has heard something singing under the river.' },
      { min: 6, max: 6, text: 'Captain Brindle, a one-eyed cartographer, is mapping a city that nobody else remembers.' },
      { min: 7, max: 7, text: 'Pip Ashbell, an apprentice illusionist, has accidentally made their shadow independent.' },
      { min: 8, max: 8, text: 'Edda Moss, the innkeeper, keeps a room ready for a guest who arrives only during eclipses.' },
    ] },
  { id: 'curious-treasures', name: 'More than a handful of gold', category: 'Treasure', sides: 12,
    description: 'Little discoveries with a story tucked inside.',
    rows: [
      { min: 1, max: 3, text: 'A velvet pouch of old coins, each stamped with a different phase of an unfamiliar moon.' },
      { min: 4, max: 6, text: 'A silver compass whose needle points toward the last person who held it.' },
      { min: 7, max: 8, text: 'A weathered journal with blank pages that fill with handwriting when held beside a fire.' },
      { min: 9, max: 10, text: 'Three glass seeds in a carved wooden box. One of them has already begun to glow.' },
      { min: 11, max: 11, text: 'A small crown made of copper leaves. Its owner can hear the oldest tree nearby dreaming.' },
      { min: 12, max: 12, text: 'A folded map showing the room you are standing in, with a hidden doorway marked in fresh red ink.' },
    ] },
];

export function parseRows(text, sides) {
  if (!tableDice.includes(sides)) throw new Error('Choose a supported die.');
  const lines = text.split('\n').filter(line => line.trim());
  if (!lines.length) throw new Error('Add at least one result.');
  const covered = new Set();
  const rows = lines.map((line, index) => {
    const match = line.match(/^\s*(\d+)(?:\s*[-–]\s*(\d+))?\s*\|\s*(.+?)\s*$/);
    if (!match) throw new Error(`Line ${index + 1}: use “1 | Result” or “1-3 | Result”.`);
    const min = Number(match[1]), max = Number(match[2] ?? match[1]), result = match[3].trim();
    if (min < 1 || max > sides || min > max) throw new Error(`Line ${index + 1}: ranges must run from 1 through ${sides}.`);
    if (!result) throw new Error(`Line ${index + 1}: add result text.`);
    if (result.length > 2000) throw new Error(`Line ${index + 1}: keep results under 2,000 characters.`);
    for (let n = min; n <= max; n++) {
      if (covered.has(n)) throw new Error(`The roll ${n} appears more than once.`);
      covered.add(n);
    }
    return { min, max, text: result };
  });
  const missing = Array.from({ length: sides }, (_, i) => i + 1).filter(n => !covered.has(n));
  if (missing.length) throw new Error(`Add results for: ${missing.join(', ')}.`);
  return rows.sort((a, b) => a.min - b.min);
}
export const rangeLabel = row => row.min === row.max ? String(row.min) : `${row.min}–${row.max}`;
export const rowsToText = rows => rows.map(row => `${rangeLabel(row)} | ${row.text}`).join('\n');
export const lookupResult = (table, value) => table.rows.find(row => value >= row.min && value <= row.max);
export function validateSavedTables(value) {
  if (!Array.isArray(value) || value.length > 200) throw new Error('Invalid table library.');
  const ids = new Set();
  return value.map(table => {
    const category = categoryAliases.get(table?.category) ?? table?.category;
    if (!table || typeof table.id !== 'string' || ids.has(table.id) || typeof table.name !== 'string' || !table.name.trim() || table.name.length > 100 || !categories.includes(category)) throw new Error('Invalid saved table.');
    ids.add(table.id);
    // Existing single-roll tables keep their original entries during migration.
    const source = table.rolls ?? [{ id: `${table.id}:result`, label: 'Result', sides: table.sides, rows: table.rows }];
    if (!Array.isArray(source) || !source.length || source.length > 12) throw new Error('A table needs between 1 and 12 rolls.');
    const rollIds = new Set();
    const rolls = source.map(roll => {
      if (!roll || typeof roll.id !== 'string' || rollIds.has(roll.id) || typeof roll.label !== 'string' || !roll.label.trim() || roll.label.length > 80 || !Array.isArray(roll.rows)) throw new Error('Invalid saved roll.');
      rollIds.add(roll.id);
      if (roll.rows.some(row => !row || !Number.isInteger(row.min) || !Number.isInteger(row.max) || typeof row.text !== 'string' || row.text.includes('\n'))) throw new Error('Invalid saved result.');
      return { id: roll.id, label: roll.label, sides: roll.sides, rows: parseRows(rowsToText(roll.rows), roll.sides) };
    });
    if (rolls.reduce((count, roll) => count + (roll.sides === 100 ? 2 : 1), 0) > 12) throw new Error('A table can load at most 12 dice.');
    return { id: table.id, name: table.name, category, description: typeof table.description === 'string' ? table.description.slice(0, 2000) : '',
      notes: typeof table.notes === 'string' ? table.notes.slice(0, 4000) : '',
      ...(table.source ? { source: { book: String(table.source.book), page: Number(table.source.page), author: String(table.source.author) } } : {}), rolls };
  });
}

const entries = texts => texts.map((text, i) => ({ min: i + 1, max: i + 1, text }));
export const starterTables = validateSavedTables([
  ...legacyStarters,
  ...bookTables,
  { id: 'three-part-encounter', name: 'A road, a stranger, a secret', category: 'Encounters',
    description: 'Roll an encounter, a complication, and a mood. Three little pieces of your next adventure.',
    rolls: [
      { id: 'road-encounter', label: 'The encounter', sides: 6, rows: legacyStarters[0].rows },
      { id: 'road-complication', label: 'The complication', sides: 6, rows: entries([
        'Someone involved recognizes a member of your party.',
        'The apparent threat is protecting something vulnerable.',
        'A second group arrives with a competing claim.',
        'The easy solution carries an unexpected price.',
        'A useful clue will disappear when the sun sets.',
        'Someone has deliberately arranged this meeting.',
      ]) },
      { id: 'road-mood', label: 'The mood', sides: 4, rows: entries([
        'Quietly unsettling: ordinary details are slightly wrong.',
        'Warm and hopeful: kindness could change what happens next.',
        'Urgent: there is much less time than anyone admits.',
        'Strangely funny: even the danger has a sense of humor.',
      ]) },
    ] },
]);

// Plans are immutable snapshots, created before loading the cup.
export function buildRollPlan(table) {
  const checked = validateSavedTables([table])[0];
  return Object.freeze(checked.rolls.flatMap(roll => {
    const id = `${checked.id}/${roll.id}`;
    const rows = Object.freeze(roll.rows.map(row => Object.freeze({ ...row })));
    if (roll.sides === 100) return [
      Object.freeze({ id: `${id}/tens`, label: `${roll.label} · tens`, sides: 10, percentile: 'tens', partnerId: `${id}/units` }),
      Object.freeze({ id: `${id}/units`, label: roll.label, sides: 10, percentile: 'units', partnerId: `${id}/tens`, rows }),
    ];
    return [Object.freeze({ id, label: roll.label, sides: roll.sides, rows })];
  }));
}
export function resolveRollPlan(plan, dice) {
  if (plan.length !== dice.length) throw new Error('The dice do not match the assigned rolls.');
  const byId = new Map();
  for (const die of dice) {
    if (byId.has(die.assignmentId)) throw new Error('A die assignment was duplicated.');
    byId.set(die.assignmentId, die);
  }
  for (const assignment of plan) {
    const die = byId.get(assignment.id);
    if (!die || die.sides !== assignment.sides || !Number.isInteger(die.value) || die.value < 1 || die.value > assignment.sides) throw new Error('A die does not match its preassigned roll.');
  }
  return plan.map(assignment => {
    const die = byId.get(assignment.id);
    if (assignment.percentile === 'tens') return {
      assignmentId: assignment.id, label: assignment.label, sides: 10, value: die.value,
      text: `Tens digit: ${die.value % 10}. D10 face 10 counts as 0; 00 counts as 100.`,
    };
    const value = assignment.percentile === 'units'
      ? ((byId.get(assignment.partnerId).value % 10) * 10 + die.value % 10) || 100
      : die.value;
    const row = assignment.rows ? lookupResult(assignment, value) : null;
    if (assignment.rows && !row) throw new Error('The result has no matching entry.');
    return { assignmentId: assignment.id, label: assignment.label, sides: assignment.sides, value: die.value, text: (assignment.percentile === 'units' ? `D100 · ${value}: ${row.text}` : row?.text) ?? `Rolled ${die.value} on D${die.sides}.` };
  });
}

// Add newly bundled tables by ID while preserving saved edits and custom entries.
export function mergeBundledTables(saved) {
  const tables = validateSavedTables(saved);
  const ids = new Set(tables.map(table => table.id));
  return [...tables, ...structuredClone(starterTables.filter(table => !ids.has(table.id)))];
}
