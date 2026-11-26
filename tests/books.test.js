import test from 'node:test';
import assert from 'node:assert/strict';
import { books, selectorPlan, selectEncounter, buildEncounterRun, resolveEncounterRun, narrativeText, wrapNarrative, examplesFor } from '../src/book-model.js';
import { starterTables, mergeBundledTables } from '../src/table-model.js';

const tableFor = encounter => structuredClone(starterTables.find(t => t.id === encounter.tableId));
const settle = (run, value = 1) => resolveEncounterRun(run, [...run.plan].reverse().map(p => ({ assignmentId: p.id, sides: p.sides, value })));

test('all forty book markers select explicit PDF pairs across the inserted pages', () => {
  for (const book of books) {
    assert.deepEqual(book.encounters.map(e => e.number), [1,2,3,4,5,6,7,8,9,10]);
    assert.deepEqual(selectorPlan(book).map(p => p.sides), [10]);
    for (const entry of book.encounters) {
      const selected = selectEncounter(book, [entry.number]);
      assert.equal(selected.encounter.tableId, entry.tableId);
      assert.equal(entry.pages[1], entry.pages[0] + 1);
      assert.equal(tableFor(entry).source.page, entry.pages[0]);
    }
    assert.throws(() => selectEncounter(book, [11]), /Invalid/);
    assert.throws(() => selectEncounter(book, []), /Invalid/);
  }
  assert.equal(selectEncounter(books[0], [6]).encounter.pages[0], 16);
  assert.equal(selectEncounter(books[3], [7]).encounter.tableId, 'eti-4-p17');
  assert.equal(selectEncounter(books[3], [8]).encounter.tableId, 'eti-4-p19');
});

test('every core narrative resolves every explicit field without rolling optional bonuses', () => {
  for (const book of books) for (const encounter of book.encounters) {
    const table = tableFor(encounter), before = structuredClone(table);
    const run = buildEncounterRun(table, encounter);
    assert.ok(Object.isFrozen(run) && Object.isFrozen(run.table.rolls[0].rows[0]));
    assert.equal(run.notes.length, 0);
    assert.equal(run.groups.length, 1);
    assert.equal(run.plan.length, new Set(encounter.template.filter(p => typeof p !== 'string').map(p => p.rollId)).size);
    assert.ok(run.plan.every(p => !p.label.includes('(bonus)')));
    const output = settle(run).groups[0];
    assert.ok(output.narrative.filter(p => p.rollId).every(p => p.filled));
    assert.doesNotMatch(narrativeText(output.narrative), /\[[A-Z ]+\]/);
    assert.deepEqual(table, before);
  }
});

test('goblin story uses NAME, A FAVOR and ACTUALLY with independent IDs and values', () => {
  const encounter = books[0].encounters[0];
  const run = buildEncounterRun(tableFor(encounter), encounter);
  assert.deepEqual(run.plan.map(p => p.sides), [8,12,12]);
  const values = [4,6,1];
  const output = resolveEncounterRun(run, run.plan.map((p,i) => ({assignmentId:p.id,sides:p.sides,value:values[i]})).reverse());
  const text = narrativeText(output.groups[0].narrative);
  assert.match(text, /named Fitz/);
  assert.match(text, /Protection from its clan/);
  assert.match(text, /Wants to warn the group/);
  assert.doesNotMatch(text, /NAME|A FAVOR|ACTUALLY/);
});

test('each supported bonus can run alone after the core without changing its frozen result', () => {
  for (const book of books) for (const encounter of book.encounters) {
    const table = tableFor(encounter), core = settle(buildEncounterRun(table, encounter));
    const before = JSON.stringify(core);
    for (const bonus of encounter.bonuses.filter(b => b.kind !== 'unverified')) {
      const run = buildEncounterRun(table, encounter, [bonus.id], { bonusOnly: true, sequence: 2 });
      assert.ok(!run.groups.some(g => g.key === 'core'));
      const result = settle(run);
      assert.equal(result.notes[0].id, bonus.id);
      if (bonus.kind === 'note') assert.equal(run.plan.length, 0);
      else assert.ok(result.groups.length > 0);
      assert.equal(JSON.stringify(core), before);
    }
  }
});

test('second goblin and bonus D4 remain distinct from all three original core fields', () => {
  const encounter = books[0].encounters[0], table = tableFor(encounter);
  const run = buildEncounterRun(table, encounter, encounter.bonuses.map(b => b.id));
  assert.deepEqual(run.plan.map(p => p.sides), [8,12,12,4,8,12,12]);
  assert.equal(new Set(run.plan.map(p => p.id)).size, 7);
  const result = settle(run);
  assert.equal(result.groups.filter(g => g.narrative).length, 2);
  assert.equal(result.groups.find(g => g.key === 'core').items.length, 3);
  assert.equal(result.groups.find(g => g.title === 'Second goblin').items.length, 3);
});

test('extra-location and daily-food bonuses roll only their specified fields', () => {
  for (const [book,index,bonusIndex,field] of [[0,4,1,'NEARBY'],[0,6,0,'NOT FOOD'],[2,0,1,'YOU KNOW WHERE']]) {
    const encounter = books[book].encounters[index];
    const run = buildEncounterRun(tableFor(encounter), encounter, [encounter.bonuses[bonusIndex].id], {bonusOnly:true});
    assert.equal(run.plan.length, 1);
    assert.equal(run.plan[0].label, field);
  }
});

test('all 200 printed examples retain their tuples and prose separately from generated stories', () => {
  let count = 0;
  for (const book of books) for (const encounter of book.encounters) {
    const examples = examplesFor(encounter.tableId);
    assert.equal(examples.length, 5);
    for (const example of examples) {
      assert.ok(example.title.length > 0 && example.text.length > 20);
      assert.equal(example.values.length, new Set(encounter.template.filter(p => typeof p !== 'string').map(p => p.rollId)).size);
      assert.ok(example.values.every(v => Number.isInteger(v) && v >= 1 && v <= 12));
      count++;
    }
  }
  assert.equal(count, 200);
  assert.equal(examplesFor('eti-1-p4')[0].title, '“my clan is pretty dangerous…”');
  assert.deepEqual(examplesFor('eti-1-p4')[0].values,[4,6,1]);
});

test('saved edits and custom tables survive, and source-label mismatch binds by ID', () => {
  const encounter = books[1].encounters[0], table = tableFor(encounter);
  table.rolls[2].rows[0].text = 'MY OWN DRUID';
  table.rolls[2].label = 'Responsible person';
  const merged = mergeBundledTables([table]);
  assert.deepEqual(merged.find(t => t.id === table.id), table);
  const run = buildEncounterRun(table,encounter);
  table.rolls[2].rows[0].text = 'Changed after loading';
  assert.match(narrativeText(settle(run).groups[0].narrative), /MY OWN DRUID/);
  assert.doesNotMatch(narrativeText(settle(run).groups[0].narrative), /STRANGE SOMEONE/);
});

test('edited prose keeps its wording and can reuse the explicit book fields', () => {
  const encounter = books[0].encounters[0], table = tableFor(encounter);
  table.description = 'A traveler called NAME wants A FAVOR, but ACTUALLY. KEEP THIS CAPITALIZED.';
  const text = narrativeText(settle(buildEncounterRun(table,encounter)).groups[0].narrative);
  assert.equal(text, 'A traveler called Step wants A bed for the night, but Wants to warn the group. KEEP THIS CAPITALIZED.');
  table.rolls = table.rolls.slice(1);
  assert.throws(() => buildEncounterRun(table,encounter), /missing a book field/);
});

test('selection rolls reject swapped die types and encounter runs reject duplicate assignments', () => {
  const encounter = books[0].encounters[0], run = buildEncounterRun(tableFor(encounter),encounter);
  assert.throws(() => resolveEncounterRun(run, run.plan.map(() => ({ assignmentId: run.plan[0].id, sides: 8, value: 1 }))), /duplicated/);
  assert.throws(() => buildEncounterRun(tableFor(encounter),encounter,['unknown-bonus']),/Unknown/);
});

test('narratives wrap at thirty characters while retaining every field and its highlight', () => {
  const graphemes = text => [...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(text)].length;
  for (const book of books) for (const encounter of book.encounters) {
    const run = buildEncounterRun(tableFor(encounter),encounter);
    for (const value of [1,8]) {
      const parts = settle(run,value).groups[0].narrative;
      const lines = wrapNarrative(parts);
      assert.ok(lines.every(line => graphemes(narrativeText(line)) <= 30));
      assert.equal(lines.map(narrativeText).join(' '), narrativeText(parts));
      for (const part of parts.filter(p => p.filled)) {
        const wrapped = lines.flat().filter(p => p.rollId === part.rollId);
        assert.equal(wrapped.map(p => p.text).join(' ').replace(/\s+/g,' '),part.text);
        assert.ok(wrapped.every(p => p.filled));
      }
    }
  }
});

test('wrapping oversized words and Unicode never loses characters or exceeds the cap', () => {
  for (const text of ['x'.repeat(95),'🧙‍♀️'.repeat(31),'e\u0301'.repeat(35)]) {
    const parts = [{text,filled:true,rollId:'long-field'}];
    const lines = wrapNarrative(parts);
    assert.equal(lines.map(narrativeText).join(''),text);
    assert.ok(lines.every(line => [...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(narrativeText(line))].length <= 30));
  }
  assert.deepEqual(wrapNarrative([]),[]);
  assert.throws(()=>wrapNarrative([],0),/positive/);
});
