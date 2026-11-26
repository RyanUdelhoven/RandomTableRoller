import './tables.css';
import { starterTables, categories, tableDice, mergeBundledTables, parseRows, rowsToText, rangeLabel, validateSavedTables, buildRollPlan, resolveRollPlan } from './table-model.js';
import { getBook } from './book-model.js';
import { mountBookView } from './book-view.js';
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const storageKey = 'random-table-roller.tables.v1';
const legacyStorageKey = 'good-fortune.tables.v1';
const icons = { 'Dice picker':'⚄', 'All tables':'▦', Encounters:'⌖', NPCs:'♧', Treasure:'◇', Other:'✳' };
const libraryCategories = categories.filter(name => !['Encounters', 'NPCs', 'Treasure', 'Other'].includes(name));

export function mountTables(api) {
  const nav = document.getElementById('app-nav'), page = document.getElementById('page-content'), results = document.getElementById('roll-results'), picker = document.getElementById('dice-picker');
  let tables = structuredClone(starterTables), route = 'All tables', selectedId = null, search = '', busy = false, rollPhase = 'idle', notice = '', editingId = null;
  let loadedPlan = null, pending = null, resolved = null, resultPage = 0;
  try {
    const saved = localStorage.getItem(storageKey) ?? localStorage.getItem(legacyStorageKey);
    if (saved) {
      tables = mergeBundledTables(JSON.parse(saved).tables);
    }
  } catch { notice = 'Saved tables could not be read. Starter tables are shown; stored data has not been changed.'; }
  const selected = () => tables.find(t => t.id === selectedId);
  const bookView = mountBookView({ api, page, getTables: () => tables, onEdit: table => { selectedId = table.id; openEditor(table); } });
  function persist() {
    try { localStorage.setItem(storageKey, JSON.stringify({ tables })); notice = ''; }
    catch { notice = 'Your browser could not save these tables. Keep this page open to retain your changes.'; }
    const message = page.querySelector('.storage-message'); if (message) message.textContent = notice;
  }
  function renderNav() {
    nav.innerHTML = `<button class="nav-item nav-picker" data-route="Dice picker" data-locked ${route === 'Dice picker' ? 'aria-current="page"' : ''}><span class="nav-icon">⚄</span>Dice picker</button><p class="nav-label">YOUR TABLE LIBRARY</p>${['All tables', ...libraryCategories].map(name => `<button class="nav-item" data-route="${escape(name)}" data-locked ${route === name ? 'aria-current="page"' : ''}><span class="nav-icon">${icons[name] || '▤'}</span><span class="nav-title">${escape(name)}</span><span class="nav-count">${tables.filter(t => name === 'All tables' || t.category === name).length}</span></button>`).join('')}`;
    updateBusy();
  }
  function updateBusy() {
    document.querySelectorAll('[data-locked]').forEach(button => button.disabled = busy || button.hasAttribute('data-unavailable'));
    const hint = page.querySelector('.table-card.selected .card-footer-note');
    if (hint) hint.textContent = busy ? (rollPhase === 'arranging' ? 'Gathering your results…' : 'Dice rolling…') : resolved ? 'Your results are below' : 'Cup loaded · drag to roll';
  }
  function renderCards() {
    const grid = page.querySelector('.library-grid'); if (!grid) return;
    const visible = tables.filter(t => (route === 'All tables' || t.category === route) && `${t.name} ${t.description}`.toLowerCase().includes(search.toLowerCase())).sort((a,b) => Number(b.id === selectedId) - Number(a.id === selectedId));
    document.getElementById('workspace').classList.toggle('table-focused', !!selectedId);
    const back = page.querySelector('[data-unfocus]'); if (back) back.hidden = !selectedId;
    page.querySelector('[data-table-count]').textContent = `${visible.length} ${visible.length === 1 ? 'table' : 'tables'} to explore`;
    grid.innerHTML = visible.map(t => `<article class="table-card ${selectedId === t.id ? 'selected' : ''}"><span class="card-art" aria-hidden="true">${icons[t.category] || '▤'}</span><button class="card-select" data-select="${escape(t.id)}" data-locked aria-pressed="${selectedId === t.id}"><span class="category-tag">${escape(t.category)}</span><strong>${escape(t.name)}</strong><p>${escape(t.description)}</p><small>${t.rolls.map(r => r.sides === 100 ? 'D100 (2 × D10)' : `D${r.sides}`).join(' + ')} · ${t.rolls.length} ${t.rolls.length === 1 ? 'roll' : 'rolls'}<span class="card-footer-note">${selectedId === t.id ? 'Cup loaded · drag to roll' : 'Choose this table ↗'}</span></small></button><div class="cup-anchor" data-cup-for="${escape(t.id)}"></div></article>`).join('') || '<p class="library-empty">No tables found. Try a different search or create your own.</p>';
    updateBusy();
  }
  function renderPage() {
    const custom = route === 'Dice picker';
    document.getElementById('workspace').classList.toggle('custom-mode', custom);
    document.getElementById('workspace').classList.toggle('book-mode', !!getBook(route));
    picker.hidden = !custom;
    if (getBook(route)) { bookView.open(route); return; }
    if (custom) {
      page.innerHTML = '<section class="custom-intro"><p class="eyebrow">THE DICE PLAYGROUND</p><h1>Your dice.<br>Your rules.</h1><p>Choose your dice below. Load the cup, then drag and release to roll.</p><p class="status-note" role="status"></p></section>';
    } else {
      page.innerHTML = `<button class="table-button focus-back" data-unfocus data-locked hidden>← All cards</button><div class="page-topline"><p class="eyebrow">THE GAME MASTER’S WORKBENCH</p><button class="table-button solid" data-new data-locked>+ New table</button></div><section class="page-heading"><p class="eyebrow">YOUR NEXT ADVENTURE</p><h1>${escape(route)}</h1><p>Pick a story. Throw the cup. See what unfolds.</p></section><div class="library-tools"><span data-table-count></span><input class="table-search" type="search" aria-label="Search tables" placeholder="Find a table…" value="${escape(search)}"></div><div class="library-grid" aria-label="Table library"></div><p class="status-note" role="status"></p><p class="storage-message">${escape(notice)}</p>`;
      renderCards();
    }
    updateBusy();
  }
  function setStatus(message) { const el = page.querySelector('.status-note'); if (el) el.textContent = message; }
  function clearResults() { results.hidden = true; results.innerHTML = ''; resolved = null; pending = null; resultPage = 0; document.getElementById('workspace').classList.remove('has-results'); }
  function navigate(name) {
    if (busy) return;
    bookView.close();
    api.clearRoll(); route = name; selectedId = null; search = ''; loadedPlan = null; clearResults();
    document.getElementById('workspace').classList.remove('table-focused');
    renderNav(); renderPage();
    if (name === 'Dice picker') api.enterCustom();
  }
  function selectTable(id) {
    if (busy) return;
    if (bookView.active) { bookView.chooseTable(id); return; }
    const table = tables.find(t => t.id === id); if (!table) return;
    const before = [...page.querySelectorAll('[data-select]')].find(el => el.dataset.select === id)?.closest('article').getBoundingClientRect();
    clearResults(); selectedId = id; renderCards();
    const card = page.querySelector('.table-card.selected');
    if (before && card && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const after = card.getBoundingClientRect(); card.animate([{transform:`translate(${before.left-after.left}px,${before.top-after.top}px)`},{transform:'none'}],{duration:320,easing:'ease-out'}); }
    const plan = buildRollPlan(table);
    api.loadDice(plan, { title: table.name, tableId: table.id });
    setStatus(`${plan.length} ${plan.length === 1 ? 'die' : 'dice'} loaded. Drag the cup from the card to roll.`);
  }
  function renderResults(detail) {
    let items;
    try { items = resolveRollPlan(pending.plan, detail.dice); }
    catch (error) { setStatus(error.message); return; }
    resolved = { title: pending.context.title, table: selected() ? structuredClone(selected()) : null, items };
    resultPage = 0;
    paintResults();
    setStatus('Dice settled.');
  }
  function paintResults() {
    if (!resolved) return;
    results.hidden = false;
    document.getElementById('workspace').classList.add('has-results');
    const width = Math.min(720, document.getElementById('workspace').clientWidth - 32);
    const columns = Math.max(2, Math.min(6, Math.floor((width - 32) / 96)));
    const pageSize = resolved.table ? (innerHeight < 560 ? 2 : 3) : columns * 2;
    const pages = Math.ceil(resolved.items.length / pageSize);
    resultPage = Math.min(resultPage, pages - 1);
    const items = resolved.items.slice(resultPage * pageSize, (resultPage + 1) * pageSize);
    results.innerHTML = `<div class="result-header"><div>${resolved.table ? '<p class="eyebrow">HERE’S WHAT UNFOLDS</p>' : ''}<h2>${escape(resolved.title)}</h2></div><div class="result-actions"><button class="table-button" data-reload data-locked>↻ Roll again</button><button class="table-button" data-copy>Copy results ↗</button>${resolved.table ? '<button class="table-button" data-edit data-locked>Edit table</button>' : ''}</div></div><ul class="result-list ${resolved.table ? '' : 'custom-grid'}" style="--result-columns:${columns}">${items.map(item => resolved.table ? `<li><span class="die-slot" data-die-slot="${escape(item.assignmentId)}" aria-label="D${item.sides} rolled ${item.value}"></span><div class="result-copy"><div class="roll-label">${escape(item.label)}<span>D${item.sides} · ${item.value}</span></div><p>${escape(item.text)}</p></div></li>` : `<li><span class="die-slot" data-die-slot="${escape(item.assignmentId)}" aria-label="D${item.sides} rolled ${item.value}"></span><span class="custom-roll-value">D${item.sides} · ${item.value}</span></li>`).join('')}</ul>${resolved.table?.notes ? `<p class="source-notes">${escape(resolved.table.notes).replaceAll('\n', '<br>')}</p>` : ''}${resolved.table?.source ? `<p class="source-credit">${escape(resolved.table.source.book)} · PDF page ${resolved.table.source.page} · ${escape(resolved.table.source.author)}</p>` : ''}${pages > 1 ? `<div class="result-paging"><button class="table-button" data-result-page="-1" ${resultPage === 0 ? 'disabled' : ''} aria-label="Previous results">←</button><span>${resultPage + 1} / ${pages}</span><button class="table-button" data-result-page="1" ${resultPage === pages-1 ? 'disabled' : ''} aria-label="Next results">→</button></div>` : ''}`;
    updateBusy();
    api.refreshPlacement();
  }
  window.addEventListener('resize', () => { if (resolved) paintResults(); });


  const dialog = document.createElement('dialog'); dialog.className = 'table-dialog'; dialog.setAttribute('aria-labelledby', 'editor-title');
  dialog.innerHTML = `<form id="table-editor"><h2 id="editor-title">Create a table</h2><label>Table name<input name="name" required maxlength="100"></label><label>Description<input name="description" maxlength="2000" placeholder="A short invitation to this table"></label><label>Category<select name="category" aria-label="Table category">${categories.map(c => `<option>${escape(c)}</option>`).join('')}</select></label><p class="field-help">Add one roll for each thing this table should generate. Each roll gets its own die before the cup is thrown. D100 uses two D10s: tens and units; face 10 counts as 0, and 00 is 100.</p><div id="roll-editors"></div><button type="button" class="table-button add-roll" data-add-roll>+ Add another roll</button><p class="form-error" role="alert"></p><div class="dialog-actions"><button type="button" class="table-button" data-cancel>Cancel</button><button type="submit" class="table-button solid">Save table</button></div></form>`;
  document.body.appendChild(dialog); const form = dialog.querySelector('form');
  function addRollEditor(roll) {
    const list = dialog.querySelector('#roll-editors'), i = list.children.length + 1, id = roll?.id || crypto.randomUUID();
    const fieldset = document.createElement('fieldset'); fieldset.className = 'roll-editor'; fieldset.dataset.rollId = id;
    fieldset.innerHTML = `<legend>Roll ${i}</legend><div class="form-pair"><label>Result name<input data-field="label" aria-label="Roll ${i} name" required maxlength="80" value="${escape(roll?.label || '')}" placeholder="The encounter, the mood…"></label><label>Die<select data-field="sides" aria-label="Roll ${i} die">${tableDice.map(n => `<option value="${n}" ${n === (roll?.sides || 6) ? 'selected' : ''}>D${n}</option>`).join('')}</select></label></div><label>Roll ranges & results<textarea data-field="rows" aria-label="Roll ${i} entries" required placeholder="1-3 | One possibility\n4-6 | Another possibility">${escape(roll ? rowsToText(roll.rows) : '')}</textarea></label><p class="field-help">One entry per line: <b>1-3 | Your result</b>. Cover every number exactly once.</p><button type="button" class="remove-roll" data-remove-roll>Remove this roll</button>`;
    list.appendChild(fieldset);
    numberRollEditors();
    dialog.querySelector('[data-add-roll]').disabled = list.children.length >= 12;
  }
  function numberRollEditors() {
    [...dialog.querySelectorAll('.roll-editor')].forEach((field, i) => {
      field.querySelector('legend').textContent = `Roll ${i + 1}`;
      for (const [name, suffix] of [['label','name'],['sides','die'],['rows','entries']]) field.querySelector(`[data-field="${name}"]`).setAttribute('aria-label', `Roll ${i + 1} ${suffix}`);
    });
  }
  function openEditor(table) {
    editingId = table?.id ?? null; form.reset();
    dialog.querySelector('#editor-title').textContent = table ? 'Edit your table' : 'Create a table';
    if (table) for (const key of ['name','description','category']) form.elements[key].value = table[key];
    else if (categories.includes(route)) form.elements.category.value = route;
    dialog.querySelector('#roll-editors').innerHTML = '';
    for (const roll of table?.rolls || [null]) addRollEditor(roll);
    dialog.querySelector('.form-error').textContent = ''; dialog.showModal(); form.elements.name.focus();
  }
  nav.addEventListener('click', e => { const b = e.target.closest('[data-route]'); if (b && !b.disabled) navigate(b.dataset.route); });
  page.addEventListener('input', e => { if (e.target.matches('.table-search')) { search = e.target.value; renderCards(); api.refreshPlacement(); } });
  document.getElementById('workspace').addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.hasAttribute('data-select')) selectTable(b.dataset.select);
    else if (b.hasAttribute('data-unfocus')) navigate(route);
    else if (b.hasAttribute('data-result-page')) { resultPage += Number(b.dataset.resultPage); paintResults(); }
    else if (b.hasAttribute('data-new')) openEditor();
    else if (b.hasAttribute('data-edit')) openEditor(selected());
    else if (b.hasAttribute('data-reload')) api.reload();
    else if (b.hasAttribute('data-copy') && resolved) {
      try { await navigator.clipboard.writeText(`${resolved.title}\n${resolved.items.map(item => resolved.table ? `• ${item.label} (D${item.sides}: ${item.value}): ${item.text}` : `D${item.sides} · ${item.value}`).join('\n')}`); b.textContent = 'Copied ✓'; }
      catch { b.textContent = 'Copy unavailable'; }
    }
  });
  dialog.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-cancel')) dialog.close();
    else if (b.hasAttribute('data-add-roll')) addRollEditor();
    else if (b.hasAttribute('data-remove-roll')) { b.closest('fieldset').remove(); numberRollEditors(); dialog.querySelector('[data-add-roll]').disabled = false; }
  });
  form.addEventListener('submit', e => {
    e.preventDefault(); if (busy) return;
    try {
      const name = form.elements.name.value.trim(); if (!name) throw new Error('Give your table a name.');
      const fields = [...dialog.querySelectorAll('.roll-editor')]; if (!fields.length) throw new Error('Add at least one roll.');
      const rolls = fields.map(field => {
        const label = field.querySelector('[data-field="label"]').value.trim(); if (!label) throw new Error('Name each roll.');
        const sides = Number(field.querySelector('[data-field="sides"]').value);
        try { return { id: field.dataset.rollId, label, sides, rows: parseRows(field.querySelector('textarea').value, sides) }; }
        catch (error) { throw new Error(`${label}: ${error.message}`); }
      });
      const table = validateSavedTables([{ ...(editingId ? tables.find(t => t.id === editingId) : {}), id: editingId || crypto.randomUUID(), name, description: form.elements.description.value.trim(), category: form.elements.category.value, rolls }])[0];
      if (editingId) tables = tables.map(t => t.id === editingId ? table : t); else tables.push(table);
      persist(); dialog.close(); navigate(table.category); selectTable(table.id);
    } catch (error) { dialog.querySelector('.form-error').textContent = error.message; }
  });
  window.addEventListener('dice:state', e => { busy = e.detail.busy; rollPhase = e.detail.phase; updateBusy(); });
  window.addEventListener('dice:loaded', e => { loadedPlan = e.detail.plan; if (bookView.active) return; clearResults(); setStatus('Cup loaded. Drag and release to roll.'); });
  window.addEventListener('dice:cleared', () => { loadedPlan = null; if (bookView.active) return; clearResults(); setStatus('Choose your dice below, then load the cup.'); });
  window.addEventListener('dice:selection', () => setStatus('Selection changed. Load the cup to apply it.'));
  window.addEventListener('dice:started', e => { if (bookView.active) return; pending = { plan: e.detail.plan, context: e.detail.context }; resolved = null; results.hidden = true; setStatus('Rolling… let the dice decide.'); });
  window.addEventListener('dice:resolved', e => { if (!bookView.active && pending) renderResults(e.detail); });
  window.addEventListener('dice:complete', () => { if (!bookView.active) setStatus('All settled. Roll again whenever you’re ready.'); });
  renderNav(); renderPage();
  return { getLoadedPlan: () => loadedPlan };
}
