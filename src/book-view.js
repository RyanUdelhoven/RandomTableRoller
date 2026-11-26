import { getBook, getEncounter, examplesFor, selectorPlan, selectEncounter, coreRolls, templateFor, fillTemplate, buildEncounterRun, resolveEncounterRun, narrativeText, wrapNarrative, tradingNotes, hierarchyRoles } from './book-model.js';
import { buildRollPlan, resolveRollPlan, rangeLabel } from './table-model.js';
import { scatterCards } from './book-layout.js';
import './books.css';

const escape = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button = (label,attrs='',solid=false) => `<button class="table-button ${solid?'solid':''}" data-locked ${attrs}>${label}</button>`;
const partsHTML = parts => parts.map(p=>p.filled?`<mark>${escape(p.text)}</mark>`:escape(p.text)).join('');

export function mountBookView({api,page,getTables,onEdit}) {
  let active=false,book=null,screen='home',tableId=null,busy=false,phase='idle';
  let chosenBonuses=new Set(),latestRun=null,pending=null,selectorItems=[],selection=null;
  let coreResult=null,bonusResults=new Map(),latestItems=[],otherResult=null,sequence=0;
  let status='',error='',variation=false,storyPage=0,seed=0,displayResult='core';
  let panel=null,panelPage=0,exampleIndex=0,tablePage=0;
  const currentTable=()=>getTables().find(t=>t.id===tableId);
  const currentEncounter=()=>getEncounter(tableId);
  const newScene=()=>{seed=crypto.getRandomValues(new Uint32Array(1))[0];storyPage=0;};
  const dialog=document.createElement('dialog');
  dialog.className='book-dialog';dialog.setAttribute('aria-labelledby','book-panel-title');document.body.appendChild(dialog);

  function disableControls() {
    if(!active)return;
    for(const host of [page,dialog])host.querySelectorAll('[data-locked],[data-bonus]').forEach(el=>{el.disabled=busy||el.hasAttribute('data-unavailable');});
    const roll=page.querySelector('[data-book-throw]');if(roll)roll.disabled=phase!=='ready';
    page.querySelector('.bonus-cup')?.classList.toggle('is-loaded',phase==='ready'&&!!coreResult);
  }
  function announce(message) {status=message;const el=page.querySelector('[data-book-status]');if(el)el.textContent=message;}
  function resetResults(){coreResult=null;bonusResults=new Map();latestItems=[];latestRun=null;pending=null;otherResult=null;displayResult='core';}
  function resetRoll(){api.clearRoll();resetResults();error='';status='';}
  function heading(title){return `<h1 tabindex="-1" data-book-heading>${escape(title)}</h1>`;}
  function cupHTML(){return '<div class="book-cup" data-cup-for="book-cup" aria-label="Loaded dice cup"></div>';}
  function pagerHTML(index,count,attr){return count>1?`<div class="book-pager">${button('←',`${attr}="${index-1}" ${index===0?'data-unavailable disabled':''} aria-label="Previous page"`)}<span>${index+1} / ${count}</span>${button('→',`${attr}="${index+1}" ${index===count-1?'data-unavailable disabled':''} aria-label="Next page"`)}</div>`:'';}
  function storyHTML(parts){
    const width=Math.min(340,Math.max(100,page.clientWidth-58));
    const limit=Math.min(30,Math.max(10,Math.floor(width/8)));
    const narrow=page.clientWidth<500;
    const columns=Math.max(1,Math.floor((width+18)/55)),diceRows=Math.ceil((coreResult?.items.length??otherResult?.length??0)/columns);
    const overhead=(coreResult||otherResult?110+diceRows*46+(bonusResults.size?36:0):(narrow?220:420))+32;
    const capacity=Math.max(1,Math.min(12,Math.floor((page.clientHeight-(narrow?128:44)-24-(narrow?110:0)-overhead)/(narrow?18:21))));
    const lines=wrapNarrative(parts,limit),count=Math.max(1,Math.ceil(lines.length/capacity));storyPage=Math.min(storyPage,count-1);
    return `<div class="book-story"><p class="book-narrative">${lines.slice(storyPage*capacity,(storyPage+1)*capacity).map(line=>`<span class="narrative-line">${partsHTML(line)}</span>`).join('\n')}</p>${pagerHTML(storyPage,count,'data-story-page')}</div>`;
  }
  function diceHTML(items,large=false){
    return `<div class="${large?'selector-dice':'book-dice-summary'}">${items.map(item=>`<div class="book-die-result">${latestItems.some(i=>i.assignmentId===item.assignmentId)?`<span class="die-slot ${large?'selector-die':''}" data-die-slot="${escape(item.assignmentId)}" aria-label="D${item.sides} rolled ${item.value}"></span>`:`<span class="book-record">${item.value}</span>`}<span class="${large?'selector-value':'book-roll-label'}">D${item.sides} · ${item.value}</span></div>`).join('')}</div>`;
  }
  function examplesHTML(encounter){return encounter?`<section class="book-example-field" aria-label="Printed book examples">${examplesFor(encounter.tableId).map((example,i)=>`<button class="book-example" data-example="${i}" aria-label="Read example ${i+1}: ${escape(example.title)}"><span class="eyebrow">EXAMPLE ${i+1}</span><strong>${escape(example.title)}</strong><small>${example.values.join(', ')}</small><span class="example-preview">${escape(example.text)}</span></button>`).join('')}</section>`:'';}
  function selectionListHTML(){return `<div class="book-encounters">${book.encounters.slice(panelPage*6,(panelPage+1)*6).map(entry=>button(`<b>${entry.number}</b><span>${escape(getTables().find(t=>t.id===entry.tableId)?.name??'Encounter')}<small>PDF ${entry.pages.join('–')}</small></span>`,`data-book-choose="${entry.tableId}"`)).join('')}</div>${pagerHTML(panelPage,2,'data-panel-page')}`;}
  function homeHTML(){
    const extras=getTables().filter(t=>t.category===book.category&&!book.encounters.some(e=>e.tableId===t.id));
    return `<section class="book-home"><p class="eyebrow">ENCOUNTERS TO INSPIRE</p><h2>${escape(book.category)}</h2><p>Choose a spread, then roll its story.</p><div class="book-actions">${button('Random encounter · D10','data-book-random',true)}${button('Choose encounter','data-panel="choose"')}</div><h3>Other rolls &amp; ways to play</h3><div class="book-options">${extras.map(t=>button(`${escape(t.name)}<small>${t.rolls.map(r=>`D${r.sides}`).join(' + ')}</small>`,`data-book-other="${escape(t.id)}"`)).join('')}${Number(book.id.slice(-1))<3?button('Page variation · 2D12','data-unavailable title="Awaiting interpretation of the printed rule"'):button(book.id==='eti-3'?'Trading sequence':'Criminal hierarchy','data-panel="guide"')}</div></section>`;
  }
  function selectorHTML(){
    const encounter=selection?.encounter;
    return `<div class="book-scene"><section class="book-focus book-selector" aria-label="Encounter selection">${selectorItems.length?`<p class="eyebrow">YOUR ENCOUNTER ROLL</p>${diceHTML(selectorItems,true)}${encounter?`<div class="selected-encounter"><p class="eyebrow">ENCOUNTER ${encounter.number}</p><h2>${escape(getTables().find(t=>t.id===encounter.tableId)?.name??'Encounter')}</h2><p>PDF ${encounter.pages.join('–')}</p></div>`:'<p>No encounter is assigned to this page.</p>'}<div class="book-actions selector-actions">${encounter?button('Continue →','data-book-continue',true):''}${button('Reroll','data-book-random-again')}</div>`:`<p class="eyebrow">CHOOSE YOUR ENCOUNTER</p>${cupHTML()}<p class="book-help">Roll a D10 to choose a spread.</p>${button('Roll dice','data-book-throw',true)}`}</section>${examplesHTML(encounter)}</div>`;
  }
  function detailHTML(){
    const table=currentTable(),encounter=currentEncounter(),core=coreRolls(table,encounter);
    const prompt=fillTemplate(templateFor(table,encounter),core,[],'preview');
    const bonus=bonusResults.get(displayResult),group=bonus?.groups[0]??coreResult;
    const narrative=bonus&&!group?.narrative?[{text:group?.items.length?group.items.map(i=>`${i.label.replace(/\s*\(bonus\)$/,'')}: ${i.text}`).join('. '):bonus.bonus.text,filled:false}]:group?.narrative;
    const resultSelect=coreResult&&bonusResults.size?`<select class="book-result-select" data-result-select aria-label="Displayed result"><option value="core">Main encounter</option>${[...bonusResults.values()].map(b=>`<option value="${b.bonus.id}" ${displayResult===b.bonus.id?'selected':''}>${escape(b.bonus.label??b.groups[0]?.items.map(i=>i.label.replace(/\s*\(bonus\)$/,'')).join(' / ')??'Narrative bonus')}</option>`).join('')}</select>`:'';
    return `<div class="book-scene"><section class="book-focus ${coreResult?'book-generated':'book-prompt'}" aria-label="${coreResult?'Completed encounter':'Encounter dice ready'}"><p class="eyebrow">${coreResult?'YOUR COMPLETED ENCOUNTER':`ENCOUNTER ${encounter.number} · DICE LOADED`}</p>${resultSelect}${storyHTML(narrative??prompt)}${coreResult?`${diceHTML(group?.items??[])}<div class="book-actions">${button('Reroll',displayResult==='core'?'data-book-load':`data-reroll-bonus="${displayResult}"`)}${button('Copy','data-book-copy')}</div>`:`${cupHTML()}${button('Roll dice','data-book-throw',true)}`}<div class="bonus-cup ${phase==='ready'&&coreResult?'is-loaded':''}" ${coreResult?'':'hidden'}>${coreResult?`${cupHTML()}${button('Roll bonus dice','data-book-throw',true)}`:''}</div></section>${examplesHTML(encounter)}</div>`;
  }
  function otherHTML(){
    const table=currentTable(),main=otherResult?.find(i=>!i.label.endsWith('· tens'));
    return `<div class="book-scene"><section class="book-focus book-generated"><h2>${escape(table.name)}</h2>${main?`${storyHTML([{text:main.text,filled:false}])}${diceHTML(otherResult)}<div class="book-actions">${button('Reroll','data-book-other-reload')}${button('Copy','data-book-copy')}</div>`:`${cupHTML()}${button('Roll dice','data-book-throw',true)}`}</section></div>`;
  }
  function layoutCards(){
    if(!active)return;
    const board=page.querySelector('.book-scene'),focus=page.querySelector('.book-focus');if(!board||!focus)return;
    const rect=board.getBoundingClientRect(),front=focus.getBoundingClientRect();
    const cards=[...board.querySelectorAll('.book-example')];
    const layout=scatterCards(rect.width,rect.height,cards.map(c=>({width:c.offsetWidth,height:c.offsetHeight})),{x:front.x-rect.x-8,y:front.y-rect.y-8,width:front.width+16,height:front.height+16},seed);
    cards.forEach((card,i)=>{card.style.left=`${layout[i].x}px`;card.style.top=`${layout[i].y}px`;card.style.transform=`rotate(${layout[i].angle}deg)`;});
  }
  function render({focus=false}={}){
    if(!active)return;
    const table=currentTable(),encounter=currentEncounter(),title=screen==='home'?book.category:screen==='selector'?'Encounter roll':table?.name??book.category;
    let body;try{body=screen==='home'?homeHTML():screen==='selector'?selectorHTML():screen==='detail'?detailHTML():otherHTML();}catch(e){error=e.message;body='<p>Your saved fields are preserved. Use All tables to review the encounter.</p>';}
    page.innerHTML=`<div class="book-workbench" data-screen="${screen}"><header class="book-toolbar">${screen!=='home'?button('← Book','data-book-home'):''}${heading(title)}<div class="book-toolbar-actions">${screen!=='home'?button('Choose','data-panel="choose"'):''}${encounter?button('Examples','data-panel="examples"'):''}${table?button('Tables','data-panel="tables"'):''}${encounter?button('Bonuses','data-panel="bonuses"'):''}${coreResult?button('Details','data-panel="results"'):''}${table?button('D10','data-book-random'):''}${table?button('Source','data-panel="source"'):''}</div></header><div class="book-stage">${body}</div><footer class="book-footer"><p class="book-error" role="alert">${escape(error)}</p><p class="status-note" data-book-status role="status">${escape(status)}</p></footer></div>`;
    page.scrollTop=0;disableControls();layoutCards();api.refreshPlacement();
    if(focus)page.querySelector('[data-book-heading]')?.focus({preventScroll:true});
  }
  const observer=new ResizeObserver(()=>{if(active){layoutCards();api.refreshPlacement();}});observer.observe(page);
  window.addEventListener('resize',()=>{if(active){render();if(dialog.open)renderPanel();}});

  function chooseTable(id,{keepSelection=false}={}){
    if(busy)return;resetRoll();tableId=id;chosenBonuses=new Set(keepSelection?selection?.bonusIds:[]);
    if(!keepSelection)selection=null;screen=currentEncounter()?'detail':'other';newScene();render({focus:true});
    if(screen==='other')loadOther();else loadEncounter();
  }
  function startSelector(pageVariation=false){
    if(busy)return;resetRoll();variation=pageVariation;tableId=null;selection=null;selectorItems=[];chosenBonuses=new Set();screen='selector';newScene();render({focus:true});
    api.loadDice(selectorPlan(book,variation),{title:book.category,tableId:'book-cup',bookMode:'selector'});announce('Drag the cup, press Space, or use Roll dice.');
  }
  function loadEncounter({bonusOnly=false,ids=[...chosenBonuses]}={}){
    if(busy)return;
    try{
      error='';const run=buildEncounterRun(currentTable(),currentEncounter(),ids,{bonusOnly,sequence:++sequence});
      if(!bonusOnly){coreResult=null;bonusResults=new Map();storyPage=0;displayResult='core';}
      if(!run.plan.length){for(const bonus of run.notes)bonusResults.set(bonus.id,{bonus,groups:[]});announce('Bonuses added.');render();return;}
      latestRun=run;latestItems=[];render();api.loadDice(run.plan,{title:run.table.name,tableId:'book-cup',bookMode:'encounter'});
      announce(`${run.plan.length} ${run.plan.length===1?'die':'dice'} ready. Drag the cup or press Space.`);
    }catch(e){error=e.message;render();}
  }
  function loadOther(){const table=currentTable();error='';latestItems=[];otherResult=null;render();api.loadDice(buildRollPlan(table),{title:table.name,tableId:'book-cup',bookMode:'other'});announce('Dice ready. Drag the cup or press Space.');}
  function copyText(){
    const table=currentTable();
    if(otherResult)return `${table.name}\n${otherResult.map(i=>`${i.label} (D${i.sides}: ${i.value}): ${i.text}`).join('\n')}`;
    if(!coreResult)return '';
    const groups=[coreResult,...[...bonusResults.values()].flatMap(b=>b.groups)];
    return `${table.name}\n${groups.map(g=>`${g.title}\n${g.narrative?wrapNarrative(g.narrative).map(narrativeText).join('\n')+'\n':''}${g.items.map(i=>`${i.label} (D${i.sides}: ${i.value}): ${i.text}`).join('\n')}`).join('\n\n')}\n${[...bonusResults.values()].map(b=>`Bonus: ${b.bonus.text}`).join('\n')}\n${table.source?.book??table.category} · PDF ${currentEncounter().pages.join('–')}${selection?` · D10: ${selection.value}`:''}`;
  }
  function readerHTML(text){
    const limit=Math.max(16,Math.min(70,Math.floor((Math.min(innerWidth-70,960))/7)));
    const capacity=Math.max(4,Math.min(18,Math.floor((innerHeight-240)/22)));
    const lines=wrapNarrative([{text,filled:false}],limit),count=Math.max(1,Math.ceil(lines.length/capacity));panelPage=Math.min(panelPage,count-1);
    return `<p class="book-reader">${lines.slice(panelPage*capacity,(panelPage+1)*capacity).map(l=>`<span>${escape(narrativeText(l))}</span>`).join('')}</p>${pagerHTML(panelPage,count,'data-panel-page')}`;
  }
  function tablePanelHTML(){
    const table=currentTable(),columns=Math.max(1,Math.min(table.rolls.length,Math.floor((Math.min(innerWidth-32,1100)-50)/160)));
    const groups=Math.ceil(table.rolls.length/columns);tablePage=Math.min(tablePage,groups-1);
    const rolls=table.rolls.slice(tablePage*columns,(tablePage+1)*columns),width=(Math.min(innerWidth-32,1100)-50)/columns;
    const maxText=Math.max(...rolls.flatMap(r=>r.rows.map(row=>row.text.length)));
    const rowHeight=Math.ceil(maxText/Math.max(10,(width-42)/6))*17+18;
    const perPage=Math.max(1,Math.min(12,Math.floor((innerHeight-220)/rowHeight)));
    const count=Math.max(...rolls.map(r=>Math.ceil(r.rows.length/perPage)));panelPage=Math.min(panelPage,count-1);
    return `<div class="book-table-grid" style="--table-columns:${columns}">${rolls.map(roll=>`<section class="book-source-table"><h3>${escape(roll.label)} · D${roll.sides}</h3><dl>${roll.rows.slice(panelPage*perPage,(panelPage+1)*perPage).map(row=>`<div><dt>${rangeLabel(row)}</dt><dd>${escape(row.text)}</dd></div>`).join('')}</dl></section>`).join('')}</div><div class="book-panel-pagers">${pagerHTML(panelPage,count,'data-panel-page')}${groups>1?`<span>Tables</span>${pagerHTML(tablePage,groups,'data-table-page')}`:''}</div>`;
  }
  function bonusesPanelHTML(){
    return `<div class="book-bonuses">${currentEncounter().bonuses.map(b=>`<label class="book-bonus-option"><input type="checkbox" data-bonus="${b.id}" ${chosenBonuses.has(b.id)?'checked':''} ${b.kind==='unverified'?'data-unavailable disabled':''}><span>${escape(b.text)}<small>${b.kind==='unverified'?'The book does not define this table.':b.kind==='note'?'Narrative twist · no dice':b.kind==='encounter'?'Generate a separate second encounter':'Optional roll'}${bonusResults.has(b.id)?' · Already added':''}</small></span></label>`).join('')}</div>${button(coreResult?'Add selected bonuses':'Apply to loaded dice','data-apply-bonuses',true)}`;
  }
  function renderPanel(){
    let title='',content='';
    if(panel==='choose'){title='Choose an encounter';content=selectionListHTML();}
    if(panel==='examples'){
      const examples=examplesFor(currentEncounter()?.tableId??selection?.encounter?.tableId);exampleIndex=Math.min(exampleIndex,examples.length-1);const e=examples[exampleIndex];
      title='Book examples';content=e?`<label class="book-panel-select">Example<select data-example-select>${examples.map((e,i)=>`<option value="${i}" ${i===exampleIndex?'selected':''}>${i+1}. ${escape(e.title)}</option>`).join('')}</select></label><h3>${escape(e.title)}</h3><small>Printed rolls: ${e.values.join(', ')}</small>${readerHTML(e.text)}`:'';
    }
    if(panel==='tables'){title='Roll tables';content=tablePanelHTML();}
    if(panel==='bonuses'){title='Optional bonuses';content=bonusesPanelHTML();}
    if(panel==='source'){const t=currentTable(),e=currentEncounter();title='Source';content=`${readerHTML(`${t.source?.book??t.category}. Ryan Imel. PDF ${e?e.pages.join('–'):t.source?.page}.`)}${button('Edit table','data-book-edit')}`;}
    if(panel==='results'||panel==='added'){
      title=panel==='added'?'Added bonuses':'Roll details';
      const chunks=panel==='added'?[...bonusResults.values()].map(b=>({title:b.bonus.label??'Bonus',text:`${b.bonus.text}\n${b.groups.map(g=>`${g.narrative?narrativeText(g.narrative):''}\n${g.items.map(i=>`${i.label}: ${i.text} (D${i.sides}: ${i.value})`).join('\n')}`).join('\n')}`,id:b.bonus.id})): [{title:'Main roll',text:coreResult.items.map(i=>`${i.label}: ${i.text} (D${i.sides}: ${i.value})`).join('\n')}];
      const i=Math.min(exampleIndex,chunks.length-1),chunk=chunks[i];
      content=`${chunks.length>1?`<select data-example-select>${chunks.map((c,n)=>`<option value="${n}" ${n===i?'selected':''}>${escape(c.title)}</option>`).join('')}</select>`:''}${chunk?readerHTML(chunk.text):''}${chunk?.id?button('Reroll bonus',`data-reroll-bonus="${chunk.id}"`):''}`;
    }
    if(panel==='guide'){
      title=book.id==='eti-3'?'Trading sequence':'Criminal hierarchy';const entry=book.encounters[exampleIndex],notes=book.id==='eti-3'?tradingNotes:hierarchyRoles;
      content=`<select data-example-select>${book.encounters.map((e,i)=>`<option value="${i}" ${i===exampleIndex?'selected':''}>${e.number}. ${escape(getTables().find(t=>t.id===e.tableId)?.name??'Encounter')}</option>`).join('')}</select>${readerHTML(notes[exampleIndex])}${button('Open encounter',`data-book-choose="${entry.tableId}"`,true)}`;
    }
    dialog.innerHTML=`<header class="book-panel-heading"><h2 id="book-panel-title">${title}</h2><button class="table-button" data-close-panel aria-label="Close">✕</button></header><div class="book-panel-body">${content}</div>`;disableControls();
  }
  function openPanel(name){panel=name;panelPage=0;tablePage=0;exampleIndex=0;renderPanel();if(!dialog.open)dialog.showModal();}
  function closePanel(){dialog.close();panel=null;}
  async function handleClick(e){
    if(!active)return;const b=e.target.closest('button');if(!b||b.disabled)return;
    if(b.hasAttribute('data-close-panel')){closePanel();return;}
    if(b.hasAttribute('data-panel')){openPanel(b.dataset.panel);return;}
    if(b.hasAttribute('data-example')){exampleIndex=Number(b.dataset.example);panel='examples';panelPage=0;renderPanel();dialog.showModal();return;}
    if(b.hasAttribute('data-panel-page')){panelPage=Number(b.dataset.panelPage);renderPanel();return;}
    if(b.hasAttribute('data-table-page')){tablePage=Number(b.dataset.tablePage);panelPage=0;renderPanel();return;}
    if(b.hasAttribute('data-story-page')){storyPage=Number(b.dataset.storyPage);render();return;}
    if(busy)return;
    if(b.hasAttribute('data-book-home')){resetRoll();screen='home';selection=null;selectorItems=[];render({focus:true});}
    else if(b.hasAttribute('data-book-random'))startSelector();
    else if(b.hasAttribute('data-book-random-again'))startSelector(variation);
    else if(b.hasAttribute('data-book-continue')&&selection?.encounter)chooseTable(selection.encounter.tableId,{keepSelection:true});
    else if(b.hasAttribute('data-book-choose')){closePanel();chooseTable(b.dataset.bookChoose);}
    else if(b.hasAttribute('data-book-other'))chooseTable(b.dataset.bookOther);
    else if(b.hasAttribute('data-book-load'))loadEncounter();
    else if(b.hasAttribute('data-book-other-reload'))loadOther();
    else if(b.hasAttribute('data-book-throw'))api.throwDice();
    else if(b.hasAttribute('data-apply-bonuses')){
      closePanel();const ids=[...chosenBonuses].filter(id=>!bonusResults.has(id));
      if(coreResult){if(ids.length)loadEncounter({bonusOnly:true,ids});else announce('Choose a bonus that has not already been added.');}else loadEncounter();
    }
    else if(b.hasAttribute('data-reroll-bonus')){closePanel();loadEncounter({bonusOnly:true,ids:[b.dataset.rerollBonus]});}
    else if(b.hasAttribute('data-book-edit')){closePanel();onEdit(currentTable());}
    else if(b.hasAttribute('data-book-copy')){try{await navigator.clipboard.writeText(copyText());announce('Result copied.');}catch{openPanel('results');announce('Clipboard unavailable. Copy the text from Roll details.');}}
  }
  page.addEventListener('click',handleClick);dialog.addEventListener('click',handleClick);
  page.addEventListener('change',e=>{if(e.target.matches('[data-result-select]')){displayResult=e.target.value;storyPage=0;render();}});
  dialog.addEventListener('change',e=>{
    if(e.target.matches('[data-bonus]')){const id=e.target.dataset.bonus;if(e.target.checked)chosenBonuses.add(id);else chosenBonuses.delete(id);}
    if(e.target.matches('[data-example-select]')){exampleIndex=Number(e.target.value);panelPage=0;renderPanel();}
  });
  dialog.addEventListener('close',()=>{panel=null;});
  window.addEventListener('dice:state',e=>{if(active){busy=e.detail.busy;phase=e.detail.phase;disableControls();}});
  window.addEventListener('dice:started',e=>{if(active){pending={...e.detail,run:latestRun};error='';announce('Dice rolling…');}});
  window.addEventListener('dice:resolved',e=>{
    if(!active||!pending)return;
    try{
      if(pending.context.bookMode==='selector'){selectorItems=resolveRollPlan(pending.plan,e.detail.dice);latestItems=selectorItems;selection=selectEncounter(book,selectorItems.map(i=>i.value),variation);newScene();}
      else if(pending.context.bookMode==='encounter'){
        const result=resolveEncounterRun(pending.run,e.detail.dice);latestItems=result.groups.flatMap(g=>g.items);const core=result.groups.find(g=>g.key==='core');if(core){coreResult=core;bonusResults=new Map();storyPage=0;}
        for(const bonus of result.notes){bonusResults.set(bonus.id,{bonus,groups:result.groups.filter(g=>g.bonusId===bonus.id)});if(pending.run.bonusOnly)displayResult=bonus.id;}
      }else{otherResult=resolveRollPlan(pending.plan,e.detail.dice);latestItems=otherResult;}
      render();announce('Gathering results…');
    }catch(e){error=e.message;render();}
  });
  window.addEventListener('dice:complete',()=>{if(active){render();announce(screen==='selector'?'Continue to load the encounter dice, or reroll.':'Result ready.');}});
  return {get active(){return active;},open(category){book=getBook(category);active=!!book;screen='home';resetResults();chosenBonuses=new Set();selection=null;selectorItems=[];error='';status='';newScene();render();},close(){active=false;resetResults();if(dialog.open)closePanel();},chooseTable};
}
