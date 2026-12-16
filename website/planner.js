// Preserve the distinction between gear in bags and manually completed guide steps.
function equipmentGoals(){
 const byID=new Map(upgrades.map(g=>[catalog[g.id].id,g]));
 // Some guide goals appear in only one specialization. Keep all known set pieces.
 return [...byID.values()].map(g=>({...catalog[g.id],name:g.name,goal:g,
   slot:Number(Object.keys(slotNames).find(n=>slotNames[n]===g.slot)),
   two:g.slot==='Waffe'&&g.id!=='sage'}));
}
function totals(items){
 const set=setStats(items);
 return {sp:set.sp+items.reduce((v,i)=>v+bonus(i),0),hit:set.hit+items.reduce((v,i)=>v+i.hit,0),
   int:items.reduce((v,i)=>v+i.int,0),crit:items.reduce((v,i)=>v+i.crit,0)};
}
function families(items){
 return [items.filter(i=>t0Keys.has(i.id)).length,items.filter(i=>i.id>=226929&&i.id<=226936).length,
 items.filter(i=>tokenTasks[i.id]).length];
}
function optimize(wornItems,candidates,weight){
 const pool=wornItems.concat(candidates.filter(i=>!wornItems.some(j=>j.id===i.id)));
 const at=n=>pool.filter(i=>i.slot===n);
 const choices=[];
 for(const n of [1,2,3,5,6,7,8,9,10,15,18])if(at(n).length)choices.push(at(n).map(i=>[i]));
 for(const n of [11,13]){
   const pair=at(n).concat(at(n+1));
   if(pair.length)choices.push(pair.length===1?[pair]:pair.flatMap((i,j)=>pair.slice(j+1).map(k=>[i,k])));
 }
 if(at(16).length)choices.push(at(16).flatMap(i=>i.two||!at(17).length?[[i]]:at(17).map(o=>[i,o])));
 else if(at(17).length)choices.push(at(17).map(i=>[i]));
 // Future set bonuses depend only on piece counts. Keep the best partial loadout per count tuple.
 const score=items=>{const t=totals(items);return t.sp+weight*t.hit};
 let states=[[]];
 for(const group of choices){
   const best=new Map();
   for(const base of states)for(const option of group){
     const items=base.concat(option),key=families(items).join('/');
     if(!best.has(key)||score(items)>score(best.get(key)))best.set(key,items);
   }
   states=[...best.values()];
 }
 return states.sort((a,b)=>score(b)-score(a)||a.filter(i=>i.goal).length-b.filter(i=>i.goal).length)[0];
}
function showOptimizer(){
 if(!profile)return importGear();
 modal('Gear optimieren',`<div class="pl-tools"><label>Auswahl<select id="pool"><option value="bag">Angelegt + Taschenziele</option><option value="stage">Dazu: ${stageNames[stage]}</option><option value="all">Alle Guide-Ziele</option></select></label>
 <label>Wertung<select id="weight"><option value="0">Zaubermacht</option><option value="10">1 % Hit = 10 SP</option><option value="20">1 % Hit = 20 SP</option></select></label></div><div id="result" aria-live="polite"></div>`);
 function solve(){
   const mode=byId('pool').value;
   const options=equipmentGoals().filter(i=>profile.owned?.includes(i.id)||mode==='all'||mode==='stage'&&stageItems().includes(i.goal));
   const best=optimize(profile.items,options,Number(byId('weight').value));
   const from=totals(profile.items),to=totals(best),sets=setStats(best);
   const replaced=profile.items.filter(i=>!best.includes(i)),added=best.filter(i=>i.goal);
   byId('result').innerHTML='<div class="pl-stats">'+['sp','hit','crit','int'].map(k=>`<div><small>${labels[k]}</small><b class="${tone(to[k]-from[k])}">${sign(to[k]-from[k])}${unit(k)}</b></div>`).join('')+'</div>'+
    '<p>Setteile T0 / T0.5 / T1 · '+families(profile.items).join(' / ')+' → '+families(best).join(' / ')+'<br>Enthaltener Setbonus: '+sets.sp+' SP · '+sets.hit+' % Hit</p>'+
    (profile.items.some(i=>i.review)?'<p class="pl-warn">Vorläufig · Unklare Werte unter „Mein Gear“ prüfen.</p>':'')+
    (added.length?added.map(i=>`<a class="pl-swap" href="${linkFor(i.goal)}" target="_blank" rel="noopener noreferrer">${icon(itemIcons[i.goal.id])}<span>${escape(i.name)}<small>${profile.owned?.includes(i.id)?'Im Gepäck':'Farmziel'} · ${escape(i.goal.slot)}${effects[i.goal.id]?' · '+effects[i.goal.id]:''}</small></span></a>`).join('')+
    '<p>Ablegen: '+(replaced.map(i=>escape(i.name)).join(' · ')||'Kein Tausch nötig')+'</p>':'<p>Für diese Wertung ist kein besseres Set erfasst.</p>')+
    '<small>SP enthält '+(frostMage?'Frost':'Arkan')+'schaden. Hit-Gewichte sind frei gewählte Beispiele ohne Cap. Int, Krit, Verzauberungen und Procs entscheiden die Wertung nicht. Nur bekannte Guide-Ziele, keine Bank oder manuellen Haken. Dein Import bleibt unverändert.</small>';
 }
 byId('pool').onchange=byId('weight').onchange=solve;solve();
}

const times={'UBRS':45,'LBRS':45,'Scholomance':45,'Stratholme · Live':40,'Stratholme · Untot':40,
 'Dire Maul · Nord':30,'Dire Maul · Ost':25,'Blackrock Depths':60,'Blackmaw Hold':45};
function farmGroups(){
 const groups=new Map();
 for(const g of [...new Set([...preItems,...setItems])]){
   const i=catalog[g.id];
   let zone=i.zone;
   if(!zone&&t0Keys.has(i.id)&&g.type==='Dungeon'){
     zone=g.how.split(' · ')[0];
     if(zone==='Stratholme')zone+=i.id===16687?' · Untot':' · Live';
   }
   if(!zone)continue;
   if(!groups.has(zone))groups.set(zone,[]);
   groups.get(zone).push(g);
 }
 return [...groups];
}
function planRoute(groups,budget,mode,durations){
 const value=g=>{
   if(completed(gearKey(g.id)))return 0;
   const base=priority(g);
   if(mode==='set')return t0Keys.has(catalog[g.id].id)?Math.max(1,base):0;
   if(mode==='power')return profile?Math.max(0,gain(g)):g.impact;
   return base;
 };
 const rows=groups.map(([zone,list])=>({zone,list,minutes:durations[zone]||45,
   score:list.reduce((n,g)=>n+value(g),0),goals:list.filter(g=>value(g)>0)}));
 rows.sort((a,b)=>b.score/b.minutes-a.score/a.minutes);
 if(mode==='fast'){
   const first=rows.filter(r=>r.score>0&&r.minutes<=budget).sort((a,b)=>a.minutes-b.minutes)[0];
   return {rows,value,minutes:first?.minutes||0,picks:first?[first]:[]};
 }
 // At most one run of each wing. A target is never counted again for repeat runs.
 const best=Array.from({length:budget+1},()=>({score:0,minutes:0,picks:[]}));
 for(const row of rows)for(let t=budget;t>=row.minutes;t--){
   const prev=best[t-row.minutes],score=prev.score+row.score,minutes=prev.minutes+row.minutes;
   if(score>best[t].score||score===best[t].score&&minutes<best[t].minutes)
     best[t]={score,minutes,picks:[...prev.picks,row]};
 }
 return {...best[budget],rows,value};
}
function sessionPlan(){
 const budget=Number(byId('minutes').value),mode=byId('focus-mode').value;
 let custom={};
 try{custom=JSON.parse(localStorage.getItem('ledger-durations-v1'))||{}}catch{}
 const durations={...times};
 for(const [zone,n] of Object.entries(custom))if(Number.isInteger(n)&&n>=5&&n<=180)durations[zone]=n;
 const plan=planRoute(farmGroups(),budget,mode,durations);
 byId('today').innerHTML=(plan.picks.length?'<strong>'+plan.minutes+' von '+budget+' Min. · '+plan.picks.reduce((n,r)=>n+r.goals.length,0)+' Ziele</strong>'+
 plan.picks.map((r,n)=>`<a href="#zone-${plan.rows.indexOf(r)}" class="pl-swap" data-zone="${plan.rows.indexOf(r)}"><b>0${n+1}</b><span>${r.zone}<small>${r.minutes} Min. · ${r.goals.map(g=>escape(g.name)).join(', ')}</small></span><span class="pl-icons">${r.goals.slice(0,3).map(g=>icon(itemIcons[g.id])).join('')}</span></a>`).join(''):
 '<strong>Kein passendes Ziel · Zeit oder Fokus ändern</strong>')+
 '<small>'+(profile?'':'Ohne Import nach Guide-Priorität. ')+'Je ein Run pro Flügel. Zeiten sind anpassbare Schätzwerte ohne Anreise. Keine Dropgarantie.</small>';
 byId('durations').innerHTML=plan.rows.map(r=>`<label>${r.zone}<input data-duration="${r.zone}" type="number" min="5" max="180" value="${r.minutes}"></label>`).join('');
 return plan;
}

function readLocks(p){
 if(p.locks==null)return {};
 const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<=5000000000;
 const name=s=>typeof s==='string'&&s.length>0&&s.length<=150;
 if(!valid(p.raidTime)||!Array.isArray(p.locks)||p.locks.length>60||p.locks.some(r=>
 !name(r.name)||!valid(r.until)||!valid(r.total)||!valid(r.done)||r.done>r.total||r.total>100||
 !Array.isArray(r.kills)||r.kills.length>100||!r.kills.every(name)))throw Error();
 return {raidTime:p.raidTime,locks:p.locks.map(({name,until,total,done,kills})=>({name,until,total,done,kills}))};
}
function raidStatus(r,now=Date.now()){
 const match={Onyxia:/onyxia/i,Hyjal:/hyjal/i,'Barrow Deeps':/barrow|grabhügel/i}[r.source];
 const lock=profile?.locks?.find(l=>match.test(l.name));
 if(!lock)return profile?.locks?'Keine ID zugeordnet':'ID unbekannt';
 const left=lock.until*1000-now;
 if(left<=0)return 'Reset vorbei · neu importieren';
 const hours=Math.floor(left/3600000);
 return (lock.total?lock.done+'/'+lock.total+' Bosse':'ID aktiv')+' · Reset in '+hours+' h '+Math.floor(left/60000%60)+' min'+
 (lock.kills.length?'<small>Besiegt · '+lock.kills.map(escape).join(', ')+'</small>':'');
}
function prepKey(){
 const now=new Date();
 return 'ledger-prep-v1-'+spec+'-'+now.getFullYear()+'-'+now.getMonth()+'-'+now.getDate();
}
const prepLabels=['Rüstung repariert und Taschen geleert','Verzauberungen und Trefferchance geprüft','Manatränke, Essen und Buffs eingepackt','Reagenzien für Gruppenbuffs und Portale dabei'];
function preparation(){
 let checks=[];
 try{checks=JSON.parse(localStorage.getItem(prepKey())||'[]')}catch{}
 if(!Array.isArray(checks))checks=[];
 const ready=prepLabels.filter((_,i)=>checks[i]===true).length;
 return '<details id="prep"><summary>Raidvorbereitung heute · <span id="prep-total">'+ready+'</span>/4</summary>'+
 prepLabels.map((label,i)=>'<label class="raid-task"><input type="checkbox" data-prep="'+i+'" '+(checks[i]===true?'checked':'')+'>'+label+'</label>').join('')+'</details>';
}
function dashboard(){
 return `<div class="pl-dashboard"><small>${profile?.locks?'ID-Stand vom '+new Date(profile.raidTime*1000).toLocaleString(ledgerLocale())+' · Nach dem Raid neu importieren.':'Für Raid-IDs mit /mageatlas neu exportieren, sobald die Raidinfo geladen ist.'}</small>
 ${raidStops.map((r,n)=>{
 const targets=raidItems.filter(g=>g.type===r.source&&!completed(gearKey(g.id)));
 return `<a class="pl-swap" href="#raid-stop-${n}" data-stop="${n}"><span>${r.title}<small id="lock-${n}">${raidStatus(r)}</small></span><b>${targets.length} Ziele</b></a>`;
 }).join('')}
 ${profile?.locks?.length?'<details><summary>Alle importierten IDs</summary>'+profile.locks.map(l=>'<p>'+escape(l.name)+' · '+l.done+'/'+l.total+' · Reset '+new Date(l.until*1000).toLocaleString(ledgerLocale())+'</p>').join('')+'</details>':''}${preparation()}</div>`;
}
function initPlanner(){
 byId('raids').addEventListener('change',e=>{
   if(!e.target.matches('[data-prep]'))return;
   const checks=[...byId('prep').querySelectorAll('input')].map(i=>i.checked);
   if(save(prepKey(),checks))byId('prep-total').textContent=checks.filter(Boolean).length;
 });
 byId('optimize').onclick=showOptimizer;
 byId('minutes').onchange=byId('focus-mode').onchange=renderPlans;
 byId('durations').onchange=e=>{
   if(!e.target.dataset.duration||!e.target.value||!e.target.checkValidity())return;
   const all=[...byId('durations').querySelectorAll('input')];
   const zone=e.target.dataset.duration;
   if(save('ledger-durations-v1',Object.fromEntries(all.map(el=>[el.dataset.duration,Number(el.value)])))){
     renderPlans();byId('durations').querySelector('[data-duration="'+zone+'"]')?.focus({preventScroll:true});
   }
 };
 document.addEventListener('click',e=>{
   const a=e.target.closest('[data-zone],[data-stop]');
   if(a){e.preventDefault();byId(a.hash.slice(1))?.focus({preventScroll:true});byId(a.hash.slice(1))?.scrollIntoView({block:'start'})}
 });
 setInterval(()=>{if(document.documentElement.dataset.view==='raids')raidStops.forEach((r,n)=>{
   const node=byId('lock-'+n);if(node)node.innerHTML=raidStatus(r);
 })},60000);
}
