import { bookDefinitions } from './book-definitions.js';
import { bookExamples } from './book-examples.js';
import bundledTables from './book-tables.js';
import { buildRollPlan, resolveRollPlan, validateSavedTables } from './table-model.js';

export const books = bookDefinitions;
export const getBook = category => books.find(book => book.category === category);
export const getEncounter = tableId => books.flatMap(book => book.encounters).find(entry => entry.tableId === tableId);
export const examplesFor = tableId => bookExamples[tableId] ?? [];
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};

export function selectorPlan(book, pageVariation = false) {
  return freeze(Array.from({ length: pageVariation ? 2 : 1 }, (_, i) => ({
    id: `${book.id}/selector/${i}`, label: pageVariation ? `Page die ${i + 1}` : 'Encounter', sides: pageVariation ? 12 : 10,
  })));
}

export function selectEncounter(book, values, pageVariation = false) {
  if (values.length !== (pageVariation ? 2 : 1) || values.some(v => !Number.isInteger(v) || v < 1 || v > (pageVariation ? 12 : 10))) throw new Error('Invalid book selection roll.');
  const value = values.reduce((sum, n) => sum + n, 0);
  if (!pageVariation) return { encounter: book.encounters.find(entry => entry.number === value), value, bonusIds: [] };
  // The books number their encounter content 2–21; PDF offsets differ after the index insert.
  const encounter = book.encounters.find(entry => entry.number === Math.floor(value / 2));
  if (!encounter) return { encounter: null, value, bonusIds: [] };
  const bonus = encounter.bonuses[value % 2];
  return { encounter, value, bonusIds: bonus ? [bonus.id] : [] };
}

export function coreRolls(table, encounter) {
  const optionalIds = new Set(encounter.bonuses.flatMap(b => b.kind === 'dice' ? b.rollIds ?? [] : []));
  const rolls = table.rolls.filter(roll => !optionalIds.has(roll.id));
  for (const part of encounter.template) if (typeof part !== 'string' && !rolls.some(r => r.id === part.rollId)) {
    throw new Error('This saved table is missing a book field. Restore that field in All tables before using the encounter.');
  }
  return rolls;
}

// Canonical prose has explicit stable-ID bindings, including STRANGE SOMEONE / SOMEONE STRANGE.
// Descriptions edited by the user are rebound only to these known tokens; arbitrary capitals are untouched.
export function templateFor(table, encounter) {
  const original = bundledTables.find(t => t.id === table.id);
  if (table.description === original?.description) return encounter.template;
  const fields = encounter.template.filter(p => typeof p !== 'string').map(p => {
    const roll = original.rolls.find(r => r.id === p.rollId);
    return { rollId: p.rollId, token: table.id === 'eti-2-p4' && roll.label === 'SOMEONE STRANGE' ? 'STRANGE SOMEONE' : roll.label };
  });
  const pattern = new RegExp(fields.map(f => f.token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length).join('|'), 'g');
  const parts = []; let offset = 0;
  for (const match of table.description.matchAll(pattern)) {
    if (match.index > offset) parts.push(table.description.slice(offset, match.index));
    parts.push({ rollId: fields.find(f => f.token === match[0]).rollId }); offset = match.index + match[0].length;
  }
  if (offset < table.description.length) parts.push(table.description.slice(offset));
  return parts;
}

export function fillTemplate(template, rolls, items, prefix) {
  return template.map(part => {
    if (typeof part === 'string') return { text: part, filled: false };
    const item = items.find(i => i.assignmentId === `${prefix}/${part.rollId}`);
    const roll = rolls.find(r => r.id === part.rollId);
    if (!roll) throw new Error('The narrative references a missing field.');
    return { text: item?.text ?? `[${roll.label}]`, filled: !!item, rollId: part.rollId };
  });
}

export function buildEncounterRun(table, encounter, bonusIds = [], { bonusOnly = false, sequence = 0 } = {}) {
  const checked = validateSavedTables([table])[0];
  const core = coreRolls(checked, encounter), template = templateFor(checked, encounter);
  const groups = [], notes = [];
  function group(key, title, rolls, narrative = null, bonusId = null) {
    const groupTable = { ...checked, id: `${checked.id}:${sequence}:${key}`, rolls };
    groups.push({ key, title, table: groupTable, template: narrative, bonusId, plan: buildRollPlan(groupTable) });
  }
  if (!bonusOnly) group('core', checked.name, core, template);
  for (const id of new Set(bonusIds)) {
    const bonus = encounter.bonuses.find(b => b.id === id);
    if (!bonus) throw new Error('Unknown optional bonus.');
    if (bonus.kind === 'unverified') throw new Error('This bonus needs a source interpretation before it can be rolled.');
    notes.push(bonus);
    if (bonus.kind === 'note') continue;
    if (bonus.kind === 'encounter') group(id, bonus.label ?? 'Second encounter', core, template, id);
    else if (bonus.kind === 'raw') group(id, bonus.label, [{ id: `${id}-raw`, label: bonus.label, sides: 12, rows: Array.from({ length: 12 }, (_, i) => ({ min: i + 1, max: i + 1, text: `ELSEWHERE: ${i + 1}. The book does not define this table; interpret this result at the table.` })) }], null, id);
    else {
      const rolls = bonus.rollIds.map(rollId => {
        const roll = checked.rolls.find(r => r.id === rollId);
        if (!roll) throw new Error('A saved edit removed this bonus field. Restore it in All tables to roll it.');
        return roll;
      });
      group(id, bonus.label ?? bonus.text, rolls, null, id);
    }
  }
  const plan = groups.flatMap(g => g.plan);
  if (plan.length > 12) throw new Error('These options need more than 12 dice. Add some bonuses after the core roll.');
  return freeze({ table: checked, encounter: structuredClone(encounter), groups, notes, plan, bonusOnly });
}

export function resolveEncounterRun(run, dice) {
  const items = resolveRollPlan(run.plan, dice);
  return freeze({ notes: run.notes, groups: run.groups.map(group => ({
    key: group.key, title: group.title, bonusId: group.bonusId,
    items: items.filter(item => group.plan.some(p => p.id === item.assignmentId)),
    narrative: group.template ? fillTemplate(group.template, group.table.rolls, items, group.table.id) : null,
  })) });
}

export const narrativeText = parts => parts.map(part => part.text).join('');

// Explicit line breaks enforce the character cap even with proportional text or copied results.
// Split oversized words without dropping characters; keep each inserted field highlighted.
export function wrapNarrative(parts, limit = 30) {
  if (!Number.isInteger(limit) || limit < 1) throw new Error('The narrative line limit must be positive.');
  const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  const words = []; let word = [];
  for (const part of parts) for (const { segment } of segmenter.segment(part.text)) {
    if (/\s/u.test(segment)) { if (word.length) { words.push(word); word = []; } }
    else word.push({ ...part, text: segment });
  }
  if (word.length) words.push(word);
  const lines = []; let line = [];
  const flush = () => { if (line.length) lines.push(line); line = []; };
  for (let remaining of words) {
    if (line.length && line.length + 1 + remaining.length > limit) flush();
    if (line.length) line.push({ text: ' ', filled: false });
    while (remaining.length > limit) { line.push(...remaining.slice(0, limit)); remaining = remaining.slice(limit); flush(); }
    line.push(...remaining);
  }
  flush();
  return lines.map(chars => chars.reduce((segments, char) => {
    const previous = segments.at(-1);
    if (previous && previous.filled === char.filled && previous.rollId === char.rollId) previous.text += char.text;
    else segments.push({ ...char });
    return segments;
  }, []));
}

export const tradingNotes = [
  'A well-respected magic shop offers a reward for the tenth delivery.',
  'A divine healer fixes an item, then asks for safe delivery of an artifact.',
  'A local shop cannot use the components, but a friend can make a batch.',
  'A trader takes an item in exchange for carrying away a horrible totem.',
  'An apprentice offers their dead master’s work to be delivered onward.',
  'The master’s heir gives a trinket and wants a noisy item taken away.',
  'An expert alchemist asks for a fresh potion to be delivered one town over.',
  'A garment designer has finished an order for a collector.',
  'A collector may offload the item on someone practicing dark magic.',
  'A trader parts with a scout for another delivery.',
];

export const hierarchyRoles = [
  'Suspect / new recruit', 'Local enforcers', 'Headquarters / haunting', 'Recruiter / scam artist',
  'Former hero / recruit', 'Shop front / liaison', 'Scoundrel / likely traitor', 'Mentor / undercover contact',
  'The family at the top', 'Unusual muscle or brains',
];
