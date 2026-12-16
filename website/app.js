const paths={
 raid:'M3 3l4 1 13 13-3 3L4 7Zm12 17 5-5m-2 3 4 4M15 7l3-3 3-1-1 4-4 4M9 15l-5 5m-1-5 6 6',
 keep:'M2 20V4h4v4h4V4h4v4h4V4h4v16h-7v-4a3 3 0 0 0-6 0v4Z',
 snow:'M12 1v22M2.5 6.5l19 11M2.5 17.5l19-11M9 3l3 3 3-3M9 21l3-3 3 3M3 10l4-1-1-4M18 19l-1-4 4-1M3 14l4 1-1 4M18 5l-1 4 4 1',
 arc:'M10 3Q11 12 19 13Q11 14 10 23Q9 14 1 13Q9 12 10 3ZM19 1v7m-3-3h6',
 shield:'M12 2Q16 5 21 5v6q0 7-9 11Q3 18 3 11V5Q8 5 12 2Z',
 book:'M12 6Q7 3 2 4v15q5-1 10 2 5-3 10-2V4q-5-1-10 2v15',
 map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17M15 5v17',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-2 6 6 6',
 down:'M6 9l6 6 6-6',
};
const svg=name=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=svg(i.dataset.icon));
const routeIcons = {
    eye:'inv_jewelry_talisman_08', blackrock:'inv_misc_key_14', reals:'inv_misc_coin_01',
    scho:'spell_shadow_raisedead', princess:'inv_scroll_03', ony:'inv_misc_head_dragon_black',
    magister:'inv_crown_02', tier:'inv_chest_cloth_38', alterac:'inv_bannerpvp_02', staffs:'inv_staff_07'
  };
const sourceIcon = {
    Quest:'inv_scroll_03',Dungeon:'inv_misc_key_14',Händler:'inv_misc_coin_01',
    Handwerk:'inv_hammer_04',Auktionshaus:'inv_misc_coin_01',Ruf:'inv_misc_note_01'
  };
function icon(name,css='tile'){
  return '<img class="'+css+'" alt="" src="/icons/'+name+'.jpg">';
}
const byId = id => document.getElementById(id);
const storageKey = document.documentElement.dataset.spec + '-ledger-progress-v1';
const gearKey = id => 'gear:' + id;
const stepKey = (id, index) => 'step:' + id + ':' + index;
const impactLabels = ['', 'Gering', 'Klein', 'Solide', 'Hoch', 'Sehr hoch'];
const effortLabels = ['', 'Sofort', 'Planbar', 'Dungeonrunde', 'Mehr Aufwand', 'Lange Quest / teuer'];
const normalize = value => value.toLocaleLowerCase('de').replace(/[’‘]/g, "'");
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[char]);
const external = (label,url) => '<a href="' + escape(url) + '" target="_blank" rel="noopener noreferrer">' + escape(label) + '</a>';

function loadProgress() {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
  return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
}

let progress = {};
try { progress = loadProgress(); } catch { byId('storage').textContent = 'Browserspeicher nicht verfügbar'; }
const routeItems = new Map();
for (const route of routes) {
  route.steps.forEach((entry,index) => {
    if (entry.items) routeItems.set(stepKey(route.id,index),entry.items);
  });
}
function worn(key) {
  if (!profile) return false;
  const ids = routeItems.get(key);
  if (ids) return profile.items.some(it => ids.includes(it.id));
  return key.startsWith('gear:') && profile.items.some(it => it.id === catalog[key.slice(5)]?.id);
}
const completed = key => key==='access:ony' ? routeDone(onyRoute)===onyRoute.steps.length :
 progress[key] === true || worn(key) || detected(key) || inferredStep(key);
const routeDone = route => route.steps.filter((_,index) => completed(stepKey(route.id,index))).length;
let activeRoute = routes[0];
let expandedItem = '';

function checkbox(key, label) {
  return '<input type="checkbox" data-mark="' + key + '" aria-label="' + escape(label) + '"' +
    (worn(key) ? ' checked disabled title="Angelegt"' : detected(key)||inferredStep(key)||(key==='access:ony'&&profile?.onyxia) ? ' checked disabled title="Aus Import oder Itemliste übernommen"' : completed(key) ? ' checked' : '') + '>';
}

function buildGear() {
  const query = normalize(byId('search').value.trim());
  const openOnly = byId('hide').checked;
  const source = byId('filter').value;
  const fast = byId('sort').value === 'fast';
  const visible = stageItems().filter(gear => {
    const route = routes.find(entry => entry.id === gear.route);
    const searchable = [gear.name,gear.slot,gear.how,gear.type,gear.boss,route?.name,route?.zone].join(' ');
    return (source === 'all' || source === gear.type) &&
      (!openOnly || !completed(gearKey(gear.id))) && (normalize(searchable).includes(query)||normalize(ledgerText(searchable)).includes(query)||[gear.slot,gear.type,gear.how].some(x=>normalize(ledgerText(x||"")).includes(query)));
  }).sort((a,b) => byId('sort').value==='slot'?slotOrder(a)-slotOrder(b):byId('sort').value==='power' ? gain(b)-gain(a) || b.impact-a.impact : fast ? a.effort-b.effort || b.impact-a.impact : b.impact-a.impact || a.effort-b.effort);
  byId('results').textContent = visible.length + (visible.length === 1 ? ' Item' : ' Items');
  byId('gear-list').innerHTML = visible.map(gear => {
    const key = gearKey(gear.id);
    const opened = gear.id === expandedItem;
    const route = gear.boss && gear.type!=='Offen' && gear.type!=='Ruf'?'<a href="#raids">Raidroute öffnen</a>':gear.route ? '<a href="#route-' + gear.route + '">Farmroute öffnen</a>' : '';
    return '<article><div class="item-row' + (completed(key) ? ' done' : '') + '">' +
      '<button class="item-title" type="button" aria-expanded="' + opened + '" aria-controls="item-' + gear.id +
      '" data-item="' + gear.id + '">' + icon(itemIcons[gear.id]) + '<span>' + escape(gear.name) + '<small>' + escape(gear.slot) + (gear.boss?' · '+escape(gear.boss):'') + summaryDelta(gear) + '</small></span>' + svg('down') + '</button>' +
      '<span class="source" data-type="'+gear.type+'">' + (sourceIcon[gear.type] ? icon(sourceIcon[gear.type],'mini') : '') + escape(gear.type) + '</span><span class="impact level'+gear.impact+'">' + impactLabels[gear.impact] + '</span>' +
      checkbox(key,gear.name + ' erhalten') + '</div>' +
      '<div class="item-detail" id="item-' + gear.id + '"' + (opened ? '' : ' hidden') + '>' +
      comparison(gear) +
      '<p><strong>Aufwand</strong> · ' + (gear.boss?(gear.type==='Ruf'?'Ruf farmen':gear.type==='Offen'?'Quelle noch offen':tokenTasks[catalog[gear.id].id]?'Raid und Dungeonquest':'Raid'):effortLabels[gear.effort]) + '</p><p>' + escape(gear.why) + '</p>' +
      '<p><strong>So bekommst du es</strong> · ' + escape(gear.how) + '</p><div class="links">' +
      route + external('Quelle',gear.url) + '</div></div></article>';
  }).join('') || '<p class="empty">Keine passenden Items. <button id="clear">Filter zurücksetzen</button></p>';
}

function updateMeters() {
  updateContext();
  if(document.documentElement.dataset.view==='raids')renderRaids();
  const obtained = stageItems().filter(gear => completed(gearKey(gear.id))).length;
  const finishedSteps = routes.reduce((sum,route) => sum + routeDone(route),0);
  const totalSteps = routes.reduce((sum,route) => sum + route.steps.length,0);
  for (const [prefix, done, total] of [['gear',obtained,stageItems().length],['route',finishedSteps,totalSteps]]) {
    byId(prefix + '-count').textContent = done + ' / ' + total;
    byId(prefix + '-progress').max = total;
    byId(prefix + '-progress').value = done;
  }
  for (const route of routes) {
    const done = routeDone(route);
    const link = byId('index-' + route.id);
    link.toggleAttribute('aria-current', route === activeRoute && document.documentElement.dataset.view==="paths");
    if (route === activeRoute && document.documentElement.dataset.view==="paths") link.setAttribute('aria-current','location');
    byId('count-' + route.id).textContent = done + '/' + route.steps.length;
    byId('bar-' + route.id).value = done;
  }
  byId('active-count').textContent = routeDone(activeRoute) + '/' + activeRoute.steps.length;
  const next = activeRoute.steps.findIndex((_,index) => !completed(stepKey(activeRoute.id,index)));
  const jump = byId('next-step');
  byId('route-list').querySelectorAll('.step').forEach((el,i)=>el.toggleAttribute('data-next',i===next));
  jump.hidden = next < 0;
  if (next >= 0) jump.href = '#step-' + activeRoute.id + '-' + next;
  if (activeRoute.render) {
    byId('mag-meter').value = routeDone(activeRoute);
    byId('mag-ready').hidden = next >= 0;
  }
}

function buildRoute() {
  byId('route-select').value = activeRoute.id;
  if (activeRoute.render) {
    activeRoute.render(byId('route-list'),activeRoute);
    updateMeters();
    return;
  }
  byId('route-list').innerHTML = '<article class="route-detail" id="route-' + activeRoute.id + '">' +
    '<p class="route-meta">' + escape(activeRoute.zone) + '</p><h3>' + escape(activeRoute.name) + '</h3>' +
    '<p class="route-note">' + escape(activeRoute.note) + '</p><div class="links">' +
    activeRoute.links.map(([label,url]) => external(label,url)).join('') +
    '</div><div class="links"><strong id="active-count"></strong><a id="next-step">Nächster offener Schritt</a></div>' +
    '<ol class="route-steps">' + activeRoute.steps.map((entry,index) => {
      const key = stepKey(activeRoute.id,index);
      return '<li id="step-' + activeRoute.id + '-' + index + '" class="step' + (completed(key) ? ' done' : '') +
        '"><span class="step-index" aria-hidden="true">' + (index + 1) + '</span><div class="step-body"><label><span>' +
        escape(entry.title) + '</span>' + checkbox(key,'Schritt ' + (index + 1) + ' abschließen: ' + entry.title) + '</label>' +
        '<p><strong>' + icon(index % 2 ? 'inv_misc_note_01' : 'inv_scroll_03','mini') + 'Abholen</strong> · ' + escape(entry.from) + '</p><p>' + escape(entry.action) +
        '</p><p><strong>Abgeben</strong> · ' + escape(entry.to) + '</p>' +
        external('Quest / Quelle',entry.url) + '</div></li>';
    }).join('') + '</ol></article>';
  updateMeters();
}

function followRouteHash() {
  const hash = location.hash.slice(1);
  const route = routes.find(entry => hash === 'route-' + entry.id || hash.startsWith('step-' + entry.id + '-'));
  if (route && route !== activeRoute) {
    activeRoute = route;
    buildRoute();
  }
  const goal=raidItems.find(g=>hash==='loot-'+g.id);
  const view=route || hash==='paths' ? 'paths':hash==='dungeons'?'dungeons':hash==='raids'?'raids':'gear';
  if(view==='gear'||view==='raids'){
    if(goal){byId('hide').checked=false;byId('search').value='';byId('filter').value='all';}
    chooseStage(goal||hash==='raid-gear'||view==='raids'?'raid-gear':hash==='sets'?'sets':'gear');
    if(goal){expandedItem=goal.id;buildGear();}
  }
  if(view==='dungeons') renderPlans();
  document.documentElement.dataset.view=view;
  document.querySelectorAll('.switch a').forEach(a=>a.hash=goal?'raid-gear':hash);
  document.querySelectorAll('[data-tab]').forEach(tab=>{
    if(tab.dataset.tab===view) tab.setAttribute('aria-current','location');
    else tab.removeAttribute('aria-current');
  });
  updateMeters();
  if(goal){
    const button=document.querySelector('[data-item="'+goal.id+'"]');
    button?.focus({preventScroll:true});button?.scrollIntoView({block:'start'});
  }else if(hash) (hash.startsWith('step-') ? byId(hash) : byId(hash==='top'?'top':view))?.scrollIntoView({block:'start'});
}


byId('route-select').innerHTML = routes.map(route =>
  '<option value="' + route.id + '">' + escape(route.name) + '</option>').join('');
byId('route-index').innerHTML = routes.map(route =>
  '<a class="route-link" id="index-' + route.id + '" href="#route-' + route.id + '">' +
  icon(routeIcons[route.id]) + '<span class="route-link-text"><span>' + escape(route.name) + '</span><strong id="count-' + route.id + '"></strong>' +
  '<progress id="bar-' + route.id + '" max="' + route.steps.length + '" aria-label="' + escape(route.name) + '"></progress></span>' + svg('down') + '</a>').join('');

byId('gear-list').addEventListener('click', event => {
  const button = event.target.closest('[data-item]');
  if (event.target.id==='clear') {
    byId('search').value='';
    byId('hide').checked=false;
    byId('filter').value='all';
    buildGear();
    byId('search').focus();
  }
  if (!button) { if(!event.target.matches('input')) event.target.closest('.item-row')?.querySelector('button').click(); return; }
  const old = expandedItem;
  expandedItem = old === button.dataset.item ? '' : button.dataset.item;
  if (old) {
    const oldDetail = byId('item-' + old);
    if (oldDetail) oldDetail.hidden = true;
    byId('gear-list').querySelector('[data-item="' + old + '"]')?.setAttribute('aria-expanded','false');
  }
  if (expandedItem) {
    byId('item-' + expandedItem).hidden = false;
    button.setAttribute('aria-expanded','true');
  }
});
document.addEventListener('change', event => {
  const key = event.target.dataset.mark;
  if (!key) return;
  const changes = {[key]:event.target.checked};
  if(key.startsWith('step:ony:'))changes['access:ony']=false;
  if(key==='access:ony'){
    if(!event.target.checked && !progress['access:ony'] && !confirm(ledgerText('Die Haken der Onyxia-Questreihe zurücksetzen?'))){event.target.checked=true;return;}
    onyRoute.steps.forEach((_,i)=>{
      const step=stepKey('ony',i);
      if(event.target.checked)changes['prior:'+step]=progress[step]===true;
      changes[step]=event.target.checked||(progress['access:ony']===true&&progress['prior:'+step]===true);
    });
  }
  try {
    progress = {...loadProgress(),...changes};
    localStorage.setItem(storageKey,JSON.stringify(progress));
  } catch {
    Object.assign(progress,changes);
    byId('storage').textContent = 'Fortschritt konnte nicht gespeichert werden';
  }
  event.target.closest('.item-row,.step')?.classList.toggle('done',event.target.checked);
  if(key.startsWith('gear:'))refreshProfile();
  if(key==='access:ony'||key.startsWith('gear:set'))buildRoute();
  if(key.startsWith('step:magister:'))buildGear();
  if (key.startsWith('gear:') && byId('hide').checked) buildGear();
  updateMeters();
});
window.addEventListener('storage', event => {
  if (event.key===profileKey || event.key===runKey || event.key===null) {
    refreshProfile();
    if (event.key!==runKey) { buildGear();buildRoute(); }
    renderPlans();
  }
  if (event.key !== storageKey && event.key !== null) return;
  try { progress = loadProgress(); } catch { return; }
  buildGear();
  buildRoute();
  renderPlans();
});
byId('route-select').addEventListener('change',event => {
  activeRoute = routes.find(route => route.id === event.target.value);
  history.replaceState(null,'','#route-' + activeRoute.id);
  document.querySelectorAll('.switch a').forEach(a=>a.hash=location.hash);
  buildRoute();
});
for (const id of ['filter','sort','hide']) byId(id).addEventListener('change',buildGear);
byId('search').addEventListener('input',buildGear);
window.addEventListener('hashchange',followRouteHash);
initJournal();
initPlanner();
initCompanion();
buildGear();
buildRoute();
followRouteHash();

byId('num').textContent=routes.length;
document.addEventListener('click',event=>{
 const link=event.target.closest('a[href^="#"]');
 if(link && link.hash===location.hash){
   event.preventDefault();
   followRouteHash();
 }
});

// Shared visual preference, independent of character and route progress.
{
 const control=byId('motion');
 const preference=matchMedia('(prefers-reduced-motion: reduce)');
 const key='ledger-pause-weather';
 let paused=false;
 try{paused=localStorage.getItem(key)==='yes'}catch{}
 function syncWeather(){
   document.documentElement.classList.toggle('still',paused||document.hidden);
   control.hidden=preference.matches;
   control.title=paused?'Hintergrundanimation starten':'Hintergrundanimation pausieren';
   control.setAttribute('aria-label',control.title);
   control.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(paused?'M7 4L20 12 7 20Z':'M8 5V19M16 5V19')+'"/></svg>';
 }
 control.onclick=()=>{
   paused=!paused;
   try{localStorage.setItem(key,paused?'yes':'no')}catch{}
   syncWeather();
 };
 window.addEventListener('storage',e=>{if(e.key===key){paused=e.newValue==='yes';syncWeather()}});
 preference.addEventListener('change',syncWeather);
 document.addEventListener('visibilitychange',syncWeather);
 syncWeather();
}
