const spec=document.documentElement.dataset.spec;
const profileKey='ledger-equipped-v1',runKey='ledger-attempts-v1';
const slotNames={1:'Kopf',2:'Hals',3:'Schultern',5:'Brust',6:'Gürtel',7:'Beine',8:'Füße',9:'Handgelenke',10:'Hände',11:'Ring',12:'Ring',13:'Trinket',14:'Trinket',15:'Rücken',16:'Waffe',17:'Nebenhand',18:'Zauberstab'};
const labels={sp:'Zaubermacht',[spec]:spec==='frost'?'Frostschaden':'Arkanschaden',hit:'Trefferchance',crit:'Kritische Treffer',int:'Intelligenz',sta:'Ausdauer'};
const fields=Object.keys(labels);
const fmt=n=>Number(n.toFixed(2)).toLocaleString('de-DE');
const sign=n=>(n>0?'+':'')+fmt(n);
const unit=k=>['hit','crit'].includes(k)?' %':'';
const bonus=i=>i.sp+i[spec];
const linkFor=g=>'https://www.wowhead.com/forever/item='+catalog[g.id].id;
const effects={eye:'Aktiv · +7 % Zaubertreffer für 20 Sek.',emblem:'Proc · Temporärer Zauberschaden, stärker gegen Drachkin.',weak:'Aktiv · Temporär erhöhte kritische Trefferchance.',staff:'Aktiv · Intelligenz für die Gruppe.',archrobe:'Aktiv · Stellt Mana wieder her.'};
let profile=null,attempts={};
function validate(raw){
 if(raw.length>65000)throw Error();
 const p=JSON.parse(raw);
 if(p?.realm==='')p.realm='Unbekannt';
 const textOK=s=>typeof s==='string' && s.length>0 && s.length<=150 && !/[\x00-\x1f]/.test(s);
 if(p?.fl!==1 || !textOK(p.name)||!textOK(p.realm)||!Number.isInteger(p.level)||p.level<1||p.level>60||!Array.isArray(p.items)||!p.items.length||p.items.length>17)throw Error();
 const seen=new Set();
 const items=p.items.map(i=>{
   if(!Number.isInteger(i.slot)||!slotNames[i.slot]||seen.has(i.slot)||!Number.isInteger(i.id)||i.id<1||i.id>9999999||!textOK(i.name)||typeof i.two!=='boolean'||!Array.isArray(i.lines)||!i.lines.every(l=>typeof l==='string'&&l.length<=1024))throw Error();
   seen.add(i.slot);
   const item={slot:i.slot,name:i.name,id:i.id,two:i.two};
   const known=Object.values(catalog).find(x=>x.id===i.id);
   for(const k of ['sp','int','sta'])if(i[k]!=null && (!Number.isFinite(i[k])||i[k]<0||i[k]>10000))throw Error();
   const lines=i.lines.map(s=>s.toLowerCase().replace(/(\d),(\d)/g,'$1.$2'));
   const find=regex=>Number(lines.find(s=>regex.test(s))?.match(regex)[1]||0);
   const school=word=>find(new RegExp('(?:'+word+').*?(?:up to|bis zu)\\s*(\\d+)')) || find(new RegExp('^\\+(\\d+)\\s*(?:'+word+')'));
   item.sp=known?.sp??i.sp??(find(/damage done by up to (\d+) for all magical spells/)||find(/(?:magical spells|magische[nr]? zauber|zauber und magische|zauberschaden|schaden und die heilung).*?(?:up to|bis zu)\s*(\d+)/)||find(/^\+(\d+) (?:spell power|zaubermacht)/));
   item.frost=known?.frost??school('frost');
   item.arcane=known?.arcane??school('arcane|arkan');
   item.int=known?.int??i.int??find(/^\+(\d+) (?:intellect|intelligenz)/);
   item.sta=known?.sta??i.sta??find(/^\+(\d+) (?:stamina|ausdauer)/);
   item.hit=known?.hit??find(/(?:chance to hit|spell hit|trefferchance|zu treffen|treffen).*?([\d.]+)\s*%/);
   item.crit=known?.crit??find(/(?:critical strike|kritisch).*?([\d.]+)\s*%/);
   item.review=!known && (!i.loaded || !['enUS','enGB','deDE'].includes(p.locale) || lines.some(s=>/spell|zauber|schaden|hit|treffer|crit|kritisch/.test(s)&&![item.sp,item.frost,item.arcane,item.hit,item.crit].some(n=>n>0 && s.includes(String(n))))); 
   return item;
 });
 if(items.some(i=>i.slot===16&&i.two)&&seen.has(17))throw Error();
 const owned=p.owned??[];
 if(!Array.isArray(owned)||owned.length>100||owned.some(id=>!Number.isInteger(id)||id<1||id>9999999))throw Error();
 return {name:p.name,realm:p.realm,level:p.level,items,owned:[...new Set(owned)],onyxia:p.onyxia===true,date:Date.now()};
}
function compare(g){
 if(!profile || worn(gearKey(g.id)))return null;
 const slots=Object.keys(slotNames).filter(n=>slotNames[n]===g.slot).map(Number);
 const equipped=n=>profile.items.find(i=>i.slot===n);
 const mh=equipped(16),off=equipped(17);
 if((g.slot==='Nebenhand' && (!mh||mh.two)) || (g.id==='sage'&&mh?.two))return null;
 let old;
 if(g.slot==='Waffe'&&g.id!=='sage')old=[mh,off].filter(Boolean);
 else if(slots.length===2)old=slots.every(equipped)?[slots.map(equipped).sort((a,b)=>bonus(a)-bonus(b))[0]]:[];
 else old=[equipped(slots[0])].filter(Boolean);
 const base={},delta={},goal=catalog[g.id];
 for(const k of fields){
  base[k]=old.reduce((sum,i)=>sum+i[k],0);
  delta[k]=goal[k]-base[k];
 }
 const before=setStats(profile.items),after=setStats([...profile.items.filter(i=>!old.includes(i)),goal]);
 const setSP=after.sp-before.sp,setHit=after.hit-before.hit;
 return {old,base,delta,setSP,setHit,power:bonus(delta)+setSP,review:old.some(i=>i.review)};
}
function gain(g){
 const c=compare(g);
 return c&&!c.review?c.power:-100000;
}
function summaryDelta(g){
 if(!profile)return '';
 if(worn(gearKey(g.id)))return ' · Angelegt';
 const bag=detected(gearKey(g.id))?' · Im Gepäck':'';
 const c=compare(g);
 return bag+(!c?' · Set prüfen':c.review?' · Werte prüfen':' · <b class="'+tone(c.power)+'">'+sign(c.power)+' SP</b>'+(c.setSP||c.setHit?' inkl. Set':''));
}
function tone(n){return n>0?'plus':n<0?'minus':'neutral'}
function stats(i){
 return fields.filter(k=>i[k]).map(k=>'+'+fmt(i[k])+unit(k)+' '+labels[k]).join(' · ')||'Kein erfasster passiver Bonus';
}
function tooltip(g){
 const i=catalog[g.id];
 return '<strong class="q'+i.q+'">'+escape(g.name)+'</strong><br>'+escape(g.slot)+' · '+escape(g.type)+'<div>'+stats(i)+'</div>'+(effects[g.id]||'')+(i.zone?'<br>'+escape(i.boss)+(i.rate?' · '+fmt(i.rate)+' %':''):'')+summaryDelta(g);
}
function comparison(g){
 const c=compare(g);
 let html='<div class="loot">'+tooltip(g)+'</div>';
 if(!profile&&g.current)html+='<p>Vergleichsitem aus dem Guide · '+escape(g.current)+'</p>';
 if(c){
 html+='<p>Vergleich mit <strong>'+ (c.old.map(i=>escape(i.name)).join(' + ')||'freiem Slot')+'</strong></p>';
 if(c.review)html+='<p>Unvollständige Werte. Bitte unter „Mein Gear“ prüfen.</p>';
 else html+='<table><thead><tr><th>Wert</th><th>Aktuell</th><th>Ziel</th><th>Diff.</th></tr></thead><tbody>'+fields.map(k=>'<tr><td>'+labels[k]+'</td><td>'+fmt(c.base[k])+unit(k)+'</td><td>'+fmt(catalog[g.id][k])+unit(k)+'</td><td class="'+tone(c.delta[k])+'">'+sign(c.delta[k])+unit(k)+'</td></tr>').join('')+'</tbody></table>';
 if(!c.review&&(c.setSP||c.setHit))html+='<p class="setchange"><strong>Setbonus beim Wechsel</strong> · '+sign(c.setSP)+' SP · '+sign(c.setHit)+' % Hit<br>Gesamt mit Itemwerten · '+sign(c.power)+' SP · '+sign(c.delta.hit+c.setHit)+' % Hit</p>';
 }else if(profile&&!worn(gearKey(g.id)))html+='<p>Für den Vergleich fehlt eine passende Einhand-Kombination.</p>';
 return html+'<p>'+external('Item auf Wowhead',linkFor(g))+'</p>';
}
function save(key,value){
 try{localStorage.setItem(key,JSON.stringify(value));return true}
 catch{alert('Browserspeicher nicht verfügbar. Änderungen wurden nicht gespeichert.');return false}
}
function refreshProfile(){
 try{profile=JSON.parse(localStorage.getItem(profileKey)||'null');attempts=JSON.parse(localStorage.getItem(runKey)||'{}')}catch{profile=null;attempts={}}
 const option=byId('sort').querySelector('[value=power]');
 option.disabled=!profile;
 if(!profile && byId('sort').value==='power')byId('sort').value='impact';
 byId('identity').textContent=profile?profile.name+' · '+profile.realm+' · Stufe '+profile.level:'Dein Charakter';
 byId('inspect').hidden=!profile;
 const top=profile&&stageItems().filter(g=>gain(g)>0&&!completed(gearKey(g.id))).sort((a,b)=>gain(b)-gain(a))[0];
 byId('summary').textContent=profile?'Import '+new Date(profile.date).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'})+(top?' · '+top.name+' (+'+fmt(gain(top))+' SP)': ' · '+profile.items.length+' Items'):'Mit /fledger aus WoW übernehmen und direkt vergleichen.';
}
function redraw(){
 refreshProfile();buildGear();buildRoute();renderPlans();
}
function modal(title,html){
 byId('modal-title').textContent=title;
 byId('body').innerHTML=html;
 if(!byId('modal').open)byId('modal').showModal();
 byId('modal').scrollTop=0;
}
function importGear(){
 modal('Gear importieren',`<ol><li><a href="/FrostLedger.zip?v=1.3.0" download>Frost Ledger 1.3 herunterladen</a> und den Ordner <code>FrostLedger</code> nach <code>_forever_\\Interface\\AddOns</code> entpacken.</li><li>WoW neu starten und das Add-on aktivieren. Außerhalb des Kampfes auf das Frost-Ledger-Symbol an der Minimap klicken oder <code>/fledger</code> eingeben.</li><li>Mit Strg+A und Strg+C kopieren und hier einfügen.</li></ol>
 <textarea id="json" maxlength="65000" aria-label="Gear-Export" placeholder='{"fl":1, …}'></textarea>
 <small>Der Import ersetzt das aktive Gear für Frost und Arcane in diesem Browser. Manuelle Haken und Runs bleiben bestehen. Version 1.3 erkennt zusätzlich Pre-BiS-, Set- und Raidziele im Gepäck sowie den Onyxia-Zugang. Nach Änderungen erneut exportieren.</small>
 <p role="alert" id="error"></p><button class="primary" id="apply">Import prüfen</button>`);
 byId('json').focus({preventScroll:true});
 byId('apply').onclick=()=>{
  let next;
  try{next=validate(byId('json').value)}catch{byId('error').textContent='Kein gültiger FrostLedger-Export. Kopiere den vollständigen Text aus /fledger.';return}
  inspectGear(next,true);
 };
}
function inspectGear(p,preview=false){
 modal(preview?'Import prüfen':'Mein Gear',`<h3>${escape(p.name)} · ${escape(p.realm)}</h3><p>Stufe ${p.level} · ${p.items.length} Items · ${new Date(p.date).toLocaleString('de-DE')}</p>
 <p>${p.onyxia?'✓ Onyxia-Zugang erkannt · ':''}${p.owned?.length||0} zusätzliche Ziele im Gepäck</p>
 <p>Verglichen werden passive Itemwerte. Prüfe besonders Frost- und Arkanboni und Trefferchance im Spiel. Bei einem Wechsel zählen auch die festen SP- und Hit-Boni von Magister, Sorcerer und Manaflare. Procs und Verzauberungen werden nicht separat berechnet. Änderungen gelten bis zum nächsten Import.</p>
 <form id="edits">${p.items.map((i,n)=>`<details><summary>${slotNames[i.slot]} · <b>${escape(i.name)}</b>${i.review?' · Werte prüfen':''}<small>${stats(i)}</small></summary><div class="values">${fields.map(k=>`<label>${labels[k]}${unit(k)}<input type="number" step="0.01" min="0" max="10000" required name="${n}-${k}" value="${i[k]}"></label>`).join('')}</div>${i.review?'<label><input type="checkbox" name="confirm-'+n+'"> Werte geprüft</label>':''}</details>`).join('')}
 <div class="actions"><button class="primary">${preview?'Gear übernehmen':'Werte speichern'}</button><button type="button" id="remove">${preview?'Zurück':'Import entfernen'}</button></div></form>`);
 byId('remove').onclick=()=>{
   if(preview)return importGear();
   if(confirm('Importiertes Gear entfernen? Manuelle Haken und Runs bleiben bestehen.')&&save(profileKey,null)){byId('modal').close();redraw()}
 };
 byId('edits').onsubmit=e=>{
   e.preventDefault();
   const form=new FormData(e.target),next=structuredClone(p);
   next.items.forEach((i,n)=>{
    for(const k of fields)i[k]=Number(form.get(n+'-'+k));
    if(form.has('confirm-'+n))i.review=false;
   });
   if(save(profileKey,next)){byId('modal').close();redraw();if(preview){byId('sort').value='power';byId('search').value='';byId('filter').value='all';buildGear();updateMeters()}}
 };
}
function priority(g){
 if(completed(gearKey(g.id)))return 0;
 const c=compare(g);
 if(!profile)return g.impact;
 if(!c||c.review)return 0;
 if(c.power<=0 && c.delta.hit+c.setHit<=0 && c.delta.crit<=0 && c.delta.int<=0 && !effects[g.id])return 0;
 return g.impact+Math.max(0,c.power)/10;
}
function dropOdds(rate,count){
 if(!Number.isFinite(rate)||rate<0||rate>100)return {per:'Dropchance unbekannt',total:'Keine Schätzung'};
 const per='Ca. '+fmt(rate)+' % je Lootchance';
 if(!count)return {per,total:'Noch kein Versuch'};
 const chance=rate===100?100:-100*Math.expm1(count*Math.log1p(-rate/100));
 const percent=rate<100&&chance>=99.995?'> 99,99':chance>0&&chance<0.005?'< 0,01':fmt(chance);
 return {per,total:percent+' % für ≥ 1 Drop nach '+count+(count===1?' Versuch':' Versuchen')};
}
function renderPlans(){
 const groups=new Map();
 for(const g of preItems){
  const zone=catalog[g.id].zone;
  if(!zone)continue;
  if(!groups.has(zone))groups.set(zone,[]);
  groups.get(zone).push(g);
 }
 const score=list=>list.reduce((v,g)=>v+priority(g),0);
 const order=[...groups].sort((a,b)=>score(b[1])-score(a[1]));
 byId('plans').innerHTML='<p>'+(profile?'Reihenfolge nach offenen Zielen mit einem möglichen Vorteil oder Spezialeffekt. Pro Ziel zählen Nutzenpunkte plus ein Punkt je 10 zusätzliche SP der aktiven Zauberschule. Verluste anderer Werte separat prüfen.':'Reihenfolge nach der Summe der Nutzenpunkte offener Ziele. Importiere dein Gear für persönliche Empfehlungen.')+'</p><p>Zähle pro Item nur Versuche mit einer tatsächlichen Lootchance, etwa einen Kill des angegebenen Bosses. Die Schätzung für mindestens einen Drop setzt unabhängige Versuche mit gleicher Rate voraus. Für deinen nächsten Kill gilt weiterhin die Einzelchance. Lootwürfe sind nicht eingerechnet.</p>'+
 order.map(([zone,list],index)=>`<section class="zone"><h3>${zone}${!index&&score(list)>0?' <small>Empfehlung</small>':''}</h3>
 <small>${list.filter(g=>priority(g)>0).length} Farmziele · ${list.filter(g=>completed(gearKey(g.id))).length}/${list.length} erhalten</small>
 ${list.sort((a,b)=>priority(b)-priority(a)).map(g=>{
 const i=catalog[g.id],count=attempts[g.id]||0;
 const odds=dropOdds(i.rate,count);
 return `<div class="target"><div>${icon(itemIcons[g.id])}<button data-go="${g.id}">${escape(g.name)}</button>${summaryDelta(g)}<small>${escape(i.boss)} · ${completed(gearKey(g.id))?'Erhalten':priority(g)?'Nutzen: '+impactLabels[g.impact]:'Vergleich prüfen'}</small></div>
 <div class="rates">${external(odds.per,linkFor(g))}<small>${escape(odds.total)}</small></div>
 <div class="counter"><button data-run="${g.id}" data-add="-1" aria-label="Versuch entfernen für ${escape(g.name)}" ${count?'':'disabled'}>−</button><output>${count}</output><button data-run="${g.id}" data-add="1" aria-label="Versuch hinzufügen für ${escape(g.name)}">+</button></div></div>`;
 }).join('')}</section>`).join('')+'<p>Schätzwerte aus Wowhead Forever, abgerufen am 14.12.2026. Klick auf eine Rate öffnet das Item. Versuche werden für beide Spezialisierungen gemeinsam gespeichert.</p>';
}
function initCompanion(){
 byId('importer').onclick=importGear;
 byId('inspect').onclick=()=>inspectGear(profile);
 byId('plans').onclick=e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const {run,add,go}=b.dataset;
  if(run){
   const next={...attempts,[run]:Math.max(0,(attempts[run]||0)+Number(add))};
   if(save(runKey,next)){
    attempts=next;renderPlans();
    const target=byId('plans').querySelector('[data-run="'+run+'"][data-add="'+(next[run]?add:1)+'"]');
    target.focus({preventScroll:true});
   }
  }else if(go){
   byId('filter').value='all';byId('search').value='';byId('hide').checked=false;
   chooseStage('gear');expandedItem=go;buildGear();
   window.addEventListener('hashchange',()=>{const el=document.querySelector('[data-item="'+go+'"]');el?.focus();el?.scrollIntoView({block:'center'})},{once:true});
   location.hash='gear';
  }
 };
 const tip=byId('tip');
 function show(e){
  const button=e.target.closest('[data-item],[data-go]');
  if(!button||byId('modal').open)return;
  if(innerWidth<740 || (e.type==='pointerover'&&e.pointerType!=='mouse'))return;
  const g=upgrades.find(x=>x.id===(button.dataset.item||button.dataset.go));
  const box=button.getBoundingClientRect();
  tip.innerHTML=tooltip(g);tip.hidden=false;
  tip.style.left=Math.max(8,Math.min(innerWidth-tip.offsetWidth-18,box.right+12))+'px';
  tip.style.top=Math.max(8,Math.min(innerHeight-tip.offsetHeight-10,box.top))+'px';
 }
 function hide(){tip.hidden=true}
 for(const ev of ['pointerover','focusin'])document.addEventListener(ev,show);
 for(const ev of ['pointerout','focusout','click','keydown','scroll'])document.addEventListener(ev,hide);
 refreshProfile();
}
