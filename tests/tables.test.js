import test from 'node:test';
import assert from 'node:assert/strict';
import { starterTables, parseRows, lookupResult, validateSavedTables, rowsToText, buildRollPlan, resolveRollPlan } from '../src/table-model.js';

test('every roll of every starter table covers its die exactly once', () => {
  for (const table of validateSavedTables(starterTables)) for (const roll of table.rolls) {
    assert.deepEqual(parseRows(rowsToText(roll.rows), roll.sides), roll.rows);
    for (let value = 1; value <= roll.sides; value++) {
      assert.ok(lookupResult(roll, value));
      assert.equal(roll.rows.filter(r => value >= r.min && value <= r.max).length, 1);
    }
  }
});
test('weighted ranges resolve endpoints and preserve result text', () => {
  const table = { rows: parseRows('4-6 | A hidden shrine\n1–3 | A traveler | with a secret', 6) };
  assert.equal(lookupResult(table, 1).text, 'A traveler | with a secret');
  assert.equal(lookupResult(table, 3).text, 'A traveler | with a secret');
  assert.equal(lookupResult(table, 4).text, 'A hidden shrine');
  assert.equal(lookupResult(table, 6).text, 'A hidden shrine');
  assert.equal(lookupResult(table, 7), undefined);
});
test('invalid, missing, overlapping, and out-of-range entries cannot be saved', () => {
  assert.throws(() => parseRows('1-3 | First\n3-6 | Second', 6), /more than once/);
  assert.throws(() => parseRows('1-5 | Incomplete', 6), /6/);
  assert.throws(() => parseRows('0-6 | Outside', 6), /ranges/);
  assert.throws(() => parseRows('1-7 | Outside', 6), /ranges/);
  assert.throws(() => parseRows('1-6 A result', 6), /Line 1/);
  assert.throws(() => parseRows('1-6 | ', 6));
  assert.throws(() => parseRows('1-7 | Wrong die', 7), /supported/);
});
test('legacy saved tables migrate without changing their entries', () => {
  const old = {id:'old-table',name:'Saved treasure',category:'Treasure',description:'Keep my work',sides:6,rows:parseRows('1-3 | Mine\n4-6 | Also mine',6)};
  const migrated = validateSavedTables([old])[0];
  assert.equal(migrated.name, old.name);
  assert.equal(migrated.description, old.description);
  assert.equal(migrated.rolls.length, 1);
  assert.equal(migrated.rolls[0].sides, 6);
  assert.deepEqual(migrated.rolls[0].rows, old.rows);
  assert.deepEqual(validateSavedTables([migrated])[0], migrated);
});
test('saved libraries reject duplicate IDs, malformed results, and invalid roll counts', () => {
  const base = structuredClone(starterTables[0]);
  assert.throws(() => validateSavedTables([base, base]), /Invalid saved table/);
  const bad = structuredClone(base); bad.rolls[0].rows[0].text=null;
  assert.throws(() => validateSavedTables([bad]), /Invalid saved result/);
  assert.throws(() => validateSavedTables([{...base,rolls:[]}]), /between 1 and 12/);
  assert.throws(() => validateSavedTables([{...base,rolls:Array(13).fill(base.rolls[0])}]), /between 1 and 12/);
  assert.throws(() => validateSavedTables([{...base,rolls:[base.rolls[0],base.rolls[0]]}]), /Invalid saved roll/);
  assert.deepEqual(validateSavedTables([]), []);
});
test('same-sided dice resolve by their preassigned IDs even if they settle in reverse order', () => {
  const table = starterTables.find(t=>t.id==='three-part-encounter');
  const plan = buildRollPlan(table);
  assert.deepEqual(plan.map(r=>r.sides),[6,6,4]);
  const result = resolveRollPlan(plan,[
    {assignmentId:plan[2].id,sides:4,value:3},
    {assignmentId:plan[1].id,sides:6,value:6},
    {assignmentId:plan[0].id,sides:6,value:1},
  ]);
  assert.deepEqual(result.map(r=>r.label),['The encounter','The complication','The mood']);
  assert.deepEqual(result.map(r=>r.value),[1,6,3]);
  assert.equal(result[0].text,table.rolls[0].rows[0].text);
  assert.equal(result[1].text,table.rolls[1].rows[5].text);
  assert.equal(result[2].text,table.rolls[2].rows[2].text);
});
test('a loaded plan is a frozen snapshot unaffected by subsequent table edits', () => {
  const source = structuredClone(starterTables[0]), plan = buildRollPlan(source);
  const original=plan[0].rows[0].text;
  source.rolls[0].rows[0].text='Changed after loading';
  assert.equal(plan[0].rows[0].text,original);
  assert.ok(Object.isFrozen(plan) && Object.isFrozen(plan[0]) && Object.isFrozen(plan[0].rows[0]));
  assert.throws(()=>{plan[0].id='another-die';},TypeError);
});
test('missing, duplicate, wrong-sided, and invalid-value dice cannot be silently reassigned', () => {
  const plan=buildRollPlan(starterTables[0]);
  assert.throws(()=>resolveRollPlan(plan,[]),/do not match/);
  assert.throws(()=>resolveRollPlan(plan,[{assignmentId:'other',sides:6,value:1}]),/preassigned/);
  assert.throws(()=>resolveRollPlan(plan,[{assignmentId:plan[0].id,sides:20,value:1}]),/preassigned/);
  assert.throws(()=>resolveRollPlan(plan,[{assignmentId:plan[0].id,sides:6,value:7}]),/preassigned/);
  const multi=buildRollPlan(starterTables.find(t=>t.id==='three-part-encounter'));
  assert.throws(()=>resolveRollPlan(multi,Array(3).fill({assignmentId:multi[0].id,sides:6,value:1})),/duplicated/);
});
test('custom dice keep separate result slots without a table lookup',()=>{
  const plan=[{id:'custom-0',label:'D6 · die 1',sides:6},{id:'custom-1',label:'D6 · die 2',sides:6}];
  const rows=resolveRollPlan(plan,[{assignmentId:'custom-1',sides:6,value:5},{assignmentId:'custom-0',sides:6,value:2}]);
  assert.deepEqual(rows.map(row=>[row.assignmentId,row.value]),[['custom-0',2],['custom-1',5]]);
});

test('four books supply twelve tables each, including eight complete percentile lists', async () => {
  const { default: books } = await import('../src/book-tables.js');
  assert.equal(books.length, 48);
  const titles = [...new Set(books.map(table => table.category))];
  assert.equal(titles.length, 4);
  for (const title of titles) {
    assert.doesNotMatch(title, /\(v\d/);
    assert.equal(books.filter(table => table.category === title).length, 12);
  }
  assert.equal(books.flatMap(table => table.rolls).filter(roll => roll.sides === 100).length, 8);
  assert.equal(books.flatMap(table => table.rolls).reduce((n, roll) => n + roll.rows.length, 0), 2248);
  for (const table of validateSavedTables(books)) {
    assert.ok(table.source.page > 1);
    assert.equal(table.source.author, 'Ryan Imel');
    assert.ok(buildRollPlan(table).length <= 12);
  }
});

test('percentile plans resolve all 100 combinations by assigned tens and units', () => {
  const table = starterTables.find(table => table.id === 'eti-1-p2');
  const plan = buildRollPlan(table);
  assert.deepEqual(plan.map(roll => roll.sides), [10, 10]);
  const outcomes = new Set();
  for (let tens = 1; tens <= 10; tens++) for (let units = 1; units <= 10; units++) {
    const value = ((tens % 10) * 10 + units % 10) || 100;
    const result = resolveRollPlan(plan, [
      { assignmentId: plan[1].id, sides: 10, value: units },
      { assignmentId: plan[0].id, sides: 10, value: tens },
    ]);
    assert.equal(result[1].text, `D100 · ${value}: ${table.rolls[0].rows[value - 1].text}`);
    outcomes.add(value);
  }
  assert.equal(outcomes.size, 100);
  assert.throws(() => resolveRollPlan(plan, [
    { assignmentId: plan[0].id, sides: 10, value: 1 },
    { assignmentId: plan[1].id, sides: 10, value: 11 },
  ]), /preassigned/);
  const tooMany = structuredClone(table);
  tooMany.rolls = Array.from({ length: 7 }, (_, i) => ({ ...table.rolls[0], id: `percentile-${i}` }));
  assert.throws(() => validateSavedTables([tooMany]), /at most 12 dice/);
});

test('bundled books migrate into saved libraries without replacing edits or duplicating tables', async () => {
  const { mergeBundledTables } = await import('../src/table-model.js');
  const edited = structuredClone(starterTables.find(table => table.id === 'eti-1-p4'));
  edited.rolls[0].rows[0].text = 'My own goblin';
  const custom = { ...structuredClone(starterTables[0]), id: 'custom-table', name: 'My custom table' };
  const merged = mergeBundledTables([custom, edited]);
  assert.deepEqual(merged[0], custom);
  assert.deepEqual(merged[1], edited);
  assert.equal(merged.length, starterTables.length + 1);
  assert.deepEqual(mergeBundledTables(merged), merged);
});

test('old book category names migrate to short labels without replacing saved edits',async()=>{
  const {mergeBundledTables}=await import('../src/table-model.js');
  const names=[
    ["Knock knock! it's me...the goblin outside - Encounters to Inspire Book 1",'Knock knock!'],
    ['Strange Growings On - Encounters to Inspire Book 2','Strange Growings On'],
    ["Don't Touch That! - Encounters to Inspire Book 3","Don't Touch That!"],
    ['Likely Suspects - Encounters to Inspire Book 4','Likely Suspects'],
  ];
  for(const [oldName,newName] of names){
    const table=structuredClone(starterTables.find(t=>t.category===newName));
    assert.ok(table,`bundled category ${newName}`);
    table.category=oldName;table.rolls[0].rows[0].text='My saved edit';
    const saved=mergeBundledTables([table]);
    const migrated=saved.find(t=>t.id===table.id);
    assert.equal(migrated.category,newName);
    assert.equal(migrated.rolls[0].rows[0].text,'My saved edit');
    assert.deepEqual(migrated.source,table.source);
    assert.equal(saved.filter(t=>t.id===table.id).length,1);
    assert.deepEqual(mergeBundledTables(saved),saved);
  }
});
