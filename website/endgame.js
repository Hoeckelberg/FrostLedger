// WoW Forever phase 1. Keep the existing IDs for shared targets and saved progress.
const tierOneGuide='https://www.method.gg/wow-forever/all-wow-forever-tier-one-raid-sets-sources-and-quests';
const raidDrops='https://www.method.gg/wow-forever/all-wow-forever-phase-1-raid-loot-hyjal-summit-the-barrow-deeps-and-onyxias-lair';
const textures={
  "16682": "inv_boots_02",
  "16685": "inv_belt_08",
  "16687": "inv_pants_06",
  "16688": "inv_chest_cloth_25",
  "17067": "inv_misc_book_07",
  "19595": "inv_bracer_13",
  "226932": "inv_chest_cloth_25",
  "226934": "inv_belt_08",
  "278210": "inv_bracer_07",
  "278226": "inv_wand_1h_raidhyjalc60_d_01",
  "278304": "ability_druid_eclipse",
  "278389": "inv_pants_07",
  "278395": "inv_jewelry_ring_41",
  "278495": "inv_jewelry_amulet_02",
  "278539": "inv_cape_cloth_raidmagehyjalc60_d_01",
  "278659": "inv_belt_07",
  "280450": "inv_chest_cloth_raidmagehyjalc60_d_01",
  "280451": "inv_glove_cloth_raidmagehyjalc60_d_01",
  "280452": "inv_boot_cloth_raidmagehyjalc60_d_01",
  "280453": "inv_pant_cloth_raidmagehyjalc60_d_01",
  "280454": "inv_shoulder_cloth_raidmagehyjalc60_d_01",
  "280455": "inv_helm_cloth_raidmagehyjalc60_d_01"
};
const preItems=upgrades.slice();
const frostMage=spec==='frost';
if (!routes.some(r=>r.id==='magister')) routes.splice(2,0,{
 id:'magister',name:'Magister’s Regalia · T0-Farmroute',render:renderMagister,
 steps:[{title:'Magister’s Crown',items:[16686]},{title:'Magister’s Bindings',items:[16683]},{title:'Magister’s Mantle oder Gloves',items:[16689,16684]}]
});
const dungeonSet=[
 [16686,'Crown',1,11,30,10,0,'Scholomance · Darkmaster Gandling'],
 [16683,'Bindings',9,0,13,6,0,'LBRS · Firebrand-Zauberwirker oder Zigris. Auch im Auktionshaus.'],
 [16689,'Mantle',3,8,22,6,0,'Scholomance · Ras Frostwhisper'],
 [16684,'Gloves',10,7,14,8,0,'Scholomance · Doctor Theolen Krastinov oder Auktionshaus'],
 [16685,'Belt',6,7,21,6,0,'Auktionshaus · Beim Anlegen gebunden'],
 [16682,'Boots',8,9,14,7,0,'Stratholme · Hearthsinger Forresten'],
 [16687,'Leggings',7,7,15,12,.9,'Stratholme · Baron Rivendare'],
 [16688,'Robes',5,12,28,9,0,'UBRS · General Drakkisath'],
 [226934,'Belt',6,11,14,14,0,'Deliana in Ironforge · Just Compensation'],
 [226932,'Robes',5,16,25,14,0,'Deliana in Ironforge · Saving the Best for Last']
];
const t0Keys=new Map();
for(const [id,piece,n,sp,int,sta,hit,how] of dungeonSet){
 const base=id<20000,k='set'+id;
 catalog[k]={id,q:id===226934?4:3,sp,int,sta,hit,crit:0,arcane:0,frost:0};
 itemIcons[k]=textures[id]||magisterItems[id][2];
 if(base)t0Keys.set(id,'gear:'+k);
 upgrades.push({id:k,name:(base?'Magister':'Sorcerer')+'’s '+piece,slot:slotNames[n],type:base?(n===6?'Auktionshaus':'Dungeon'):'Quest',
   impact:magisterItems[id]?5:3,effort:[9,10,6].includes(n)?2:4,how,
   route:magisterItems[id]?'magister':'tier',url:base?item(id):tierGuide,
   why:base?'Drei angelegte T0-Teile geben 18 Zaubermacht. Halte vor dem ersten Tausch ein Ersatzteil bereit.':'Tausche das passende T0-Teil im Verlauf der T0.5-Questreihe ein.'});
}
const setItems=upgrades.filter(g=>g.id.startsWith('set')||g.route==='tier');
const tokenTasks={
 280455:['Helm','The Eyes of the Spire','UBRS'],
 280454:['Pauldrons','The Weight of the World','Stratholme · beide Seiten'],
 280450:['Chestguard','Heart of Flesh, Heart of Stone','Shaper’s Terrace'],
 280451:['Gloves','Blood Pact','Dire Maul West'],
 280452:['Boots','The Path of Frost','Scholomance'],
 280453:['Leggings','A Kingly Tribute','Dire Maul Nord']
};
// IDs, slot, passive values, source and planning priority
const raidData=[
 [280455,'Manaflare Crown',1,27,21,18,0,1,'Onyxia','Onyxia',5],
 [278495,'King’s Covenant',2,25,10,0,.6,0,'Offen','Boss noch nicht bestätigt',3],
 [280454,'Manaflare Mantle',3,14,13,16,1,0,'Hyjal','Kathris the Haunted',5],
 [278539,'Astral Veil',15,18,10,10,1.1,0,'Hyjal','Vaelorian',4],
 [280450,'Manaflare Robes',5,20,15,21,1.1,1,'Hyjal','The Wild King',4],
 [278210,'Moonwake Bands',9,15,10,10,0,0,'Hyjal','Bandalar, Summit Guardian',4],
 [280451,'Manaflare Gloves',10,14,16,13,1,0,'Offen','Token-Boss noch nicht bestätigt',3],
 [278389,'Wildweave Pants',7,26,23,18,1,0,'Hyjal','Tracker Stillwind',5],
 [280452,'Manaflare Boots',8,27,12,16,0,0,'Hyjal','Tracker Stillwind',5],
 [278395,'Band of the Bound Wyrm',11,14,0,15,1.2,0,'Hyjal','Nythus the Dreambound',5],
 [278304,'Prism of Duality',13,0,0,0,1.2,0,'Hyjal','Anara Chillwind',5],
 [17067,'Ancient Cornerstone Grimoire',17,20,14,8,0,0,'Onyxia','Onyxia',4],
 [278226,'Wand of Forgotten Wails',18,13,7,5,0,0,'Hyjal','Old Gloomlurker',4],
 [278659,'Webwoven Sash',6,13,0,16,1,0,'Barrow Deeps','Khalith the Dreadspinner',4],
 [280453,'Manaflare Pants',7,21,20,17,0,0,'Offen','Token-Boss noch nicht bestätigt',3],
 [19595,'Dryad’s Wrist Bindings',9,22,8,8,0,0,'Ruf','Silverwing Sentinels · Ehrfürchtig (Allianz)',3]
];
effects.raid278304='Proc · Natur- oder Arkanschaden, dreifach gegen Elfen.';
effects.raid278395='Zusätzlich bis zu 12 Zauberschaden gegen Dämonen.';
effects.raid280454='4 Zauberdurchdringung';
effects.raid280453='5 Zauberdurchdringung';
effects.set226934='3 Zauberdurchdringung';
effects.set226932='5 Zauberdurchdringung';
effects.set16685='1 Zauberdurchdringung';
effects.set16683='2 Zauberdurchdringung';
const raidItems=[];
for(const [id,name,n,sp,int,sta,hit,crit,type,boss,impact] of raidData){
 const k='raid'+id;
 catalog[k]={id,q:4,sp,int,sta,hit,crit,arcane:0,frost:0};
 itemIcons[k]=textures[id];
 if((frostMage?[280450,278210,278389,17067]:[278659,280453,19595]).includes(id))continue;
 const token=tokenTasks[id];
 const g={id:k,name,slot:slotNames[n],type,boss,impact,effort:type==='Onyxia'?3:type==='Offen'?5:4,
  why:token?'Manaflare · 2 Teile geben 1 % Trefferchance, 4 Teile zusätzlich 14 Zaubermacht.':'Raid-Ziel aus dem '+(frostMage?'Frost':'Arkan')+'-Guide. Vergleiche vor dem Wechsel auch Trefferchance und Setboni.',
  how:boss+(token?' · Corrupted '+token[0]+' of the Warden sichern. Bei Loren Ravenlock in Hyjal (68.6, 47.6) „'+token[1]+'“ annehmen. Zielgebiet '+token[2]+'. Anschließend zu Loren zurückkehren.':''),
  url:token?tierOneGuide:type==='Offen'||type==='Ruf'?gearGuide:raidDrops};
 upgrades.push(g);raidItems.push(g);
}
const keepIds=frostMage?['archrobe','elemental','weak','ring']:['sage','archbelt','emblem','ring'];
raidItems.push(...preItems.filter(g=>keepIds.includes(g.id)));
const stageLists={gear:preItems,sets:setItems,'raid-gear':raidItems};
const stageNames={gear:'Pre-BiS',sets:'Dungeonsets','raid-gear':'Raid-BiS'};
let stage='gear';
const stageItems=()=>stageLists[stage];
const slotOrder=g=>Object.values(slotNames).indexOf(g.slot);
function detected(key){
 if(!profile)return false;
 if(key.startsWith('step:ony:'))return profile.onyxia===true;
 const ids=routeItems.get(key)||[catalog[key.slice(5)]?.id];
 return ids.some(id=>profile.owned?.includes(id));
}
function inferredStep(key){
 if(key==='gear:set16686')return progress['step:magister:0']===true;
 if(key==='gear:set16683')return progress['step:magister:1']===true;
 if(!key.startsWith("step:magister:"))return false;
 return routeItems.get(key)?.some(id=>progress[t0Keys.get(id)]===true);
}
function chooseStage(next){
 if(stage!==next){
  stage=next;
  byId('search').value='';byId('hide').checked=false;
  expandedItem='';
 }
 const options=byId('filter'), old=options.value;
 const types=[...new Set(stageItems().map(g=>g.type))].sort();
 options.replaceChildren(new Option('Alle Quellen','all'),...types.map(t=>new Option(t,t)));
 if(types.includes(old))options.value=old;
 document.querySelectorAll('.stages a').forEach(a=>{
  if(a.hash==='#'+stage)a.setAttribute('aria-current','page');
  else a.removeAttribute('aria-current');
 });
 byId('list-title').textContent=stageNames[stage];
 byId('meter-name').textContent=stageNames[stage];
 refreshProfile();buildGear();
}
function updateContext(){
 const onRaid=stage==='raid-gear';
 const equipped=profile?.items||[];
 const count=fn=>equipped.filter(i=>fn(i.id)).length;
 const mana=count(id=>tokenTasks[id]);
 const t0=count(id=>t0Keys.has(id));
 const t05=count(id=>id>=226929&&id<=226936);
 byId('stage-note').innerHTML=onRaid?
  '<a href="#raids">Raidroute öffnen →</a> '+(profile?mana+'× Manaflare angelegt · ':'')+'2 Teile +1 % Hit · 4 Teile +14 SP':
  stage==='sets'?'<a href="#route-magister">T0 farmen →</a> <a href="#route-tier">T0.5 freischalten →</a> '+(profile?t0+'× T0 und '+t05+'× T0.5 angelegt · ':'')+'3× T0 +18 SP · 6× T0.5 +23 SP':'';
 const first=onRaid?'raids':'route-magister';
 byId('shortcut').hidden=false;
 byId('shortcut').innerHTML='<a href="#'+first+'">'+icon(onRaid?'inv_misc_head_dragon_black':'inv_crown_02')+'<span><small>'+ (onRaid?'RAIDROUTE':'DUNGEONSET · '+routeDone(routes.find(r=>r.id==='magister'))+'/3')+'</small>'+(onRaid?'Onyxia & Hyjal':'Magister’s Regalia')+'</span> →</a>';
 if(document.documentElement.dataset.view==='raids'){
  const tasks=raidStops.flatMap(r=>r.tasks);
  const done=tasks.filter(([id])=>completed('raid:'+id)).length;
  byId('shortcut').innerHTML='<a href="#raid-gear">'+icon(itemIcons.raid280455)+'<span><small>RAIDSCHRITTE · '+done+'/'+tasks.length+'</small>Raid-BiS vergleichen</span> →</a>';
 }
}
const onyRoute=routes.find(r=>r.id==='ony');
const raidStops=[
 {title:'Onyxia’s Lair',size:40,area:'Düstermarschen · 56, 71',page:'onyxias-lair',source:'Onyxia',
 intro:'Nimm das Drakefire Amulet im Gepäck mit. Als Magier würfelst du auf den Helm des Wardens.'+(frostMage?'':' Das Draconic Infused Emblem aus UBRS ist hier besonders stark.'),
 tasks:[['token','Corrupted Helm of the Warden bei Onyxia erbeuten'],
 ['eyes','Loren Ravenlock in Hyjal (68.6, 47.6) aufsuchen und „The Eyes of the Spire“ annehmen'],
 ['ubrs','In UBRS die Augen von Warchief Rend Blackhand und General Drakkisath looten'],
 ['turn','Mit Token und beiden Augen zu Loren zurückkehren und die Manaflare Crown abholen']]},
 {title:'Hyjal Summit',size:20,area:'Mount Hyjal · 89, 32',page:'hyjal-summit',source:'Hyjal',
 intro:'Fliege zum Summit of Eternity (68.6, 44.0) und reite nach Nordosten. Priorisiere Kathris und Tracker Stillwind für den Zweier- und Viererbonus.',
 tasks:[['shoulder','Kathris the Haunted für Corrupted Pauldrons of the Warden besiegen'],
 ['strat','Bei Loren „The Weight of the World“ annehmen. Dathrohan und Rivendare in Stratholme plündern und zu Loren zurückkehren'],
 ['feet','Boots-Token von Tracker Stillwind zu Loren bringen und „The Path of Frost“ in Scholomance erledigen'],
 ...(!frostMage?[['robes','Chestguard-Token vom Wild King zu Loren bringen und „Heart of Flesh, Heart of Stone“ in Shaper’s Terrace erledigen']]:[])]},
 {title:'The Barrow Deeps',size:10,area:'Mount Hyjal · Höhle bei 70, 62',page:'barrow-deeps',source:'Barrow Deeps',
 intro:'Die ersten fünf Bosse sind frei zugänglich. '+(frostMage?'Plane Khalith für den Gürtel ein.':'Für Arkan ist das eine optionale Route für Ruf und weitere Bosse.'),
 tasks:[['first','Von den ersten fünf Bossen je ein Fragment sammeln'],
 ['brooch','Ruf bei The Watchers sammeln und die Brooch of the Wardens herstellen'],
 ['door','Die verschlossene Tür öffnen und die letzten drei Bosse angehen']]}
];
function renderRaids(){
 const access=routeDone(onyRoute)===onyRoute.steps.length;
 const focused=document.activeElement?.closest('#raids [data-mark]')?.dataset.mark;
 byId('raids').innerHTML='<div class="heading">'+svg('raid')+'<h2>Raidroute</h2><a href="#raid-gear">Raid-BiS →</a></div>'+
 dashboard()+raidStops.map((r,i)=>{
  const loot=raidItems.filter(g=>g.type===r.source);
  const done=r.tasks.filter(([key])=>completed('raid:'+key)).length;
  const checklist=r.tasks.map(([id,label])=>'<label class="raid-task">'+checkbox('raid:'+id,label)+'<span>'+label+'</span></label>').join('');
  return '<article class="raid-stop" tabindex="-1" id="raid-stop-'+i+'"><header><b>0'+(i+1)+'</b><div><h3>'+r.title+'</h3><small>'+r.size+' Spieler · '+r.area+'</small></div><small class="raid-count">'+done+' / '+r.tasks.length+'</small></header>'+
   (i===0?'<div class="access"><label>'+checkbox('access:ony','Onyxia-Zugang abgeschlossen')+' '+(access?'Zugang abgeschlossen':'Zugang bereits abgeschlossen?')+'</label><a href="#route-ony">Questreihe →</a></div>':'')+
   '<p>'+r.intro+'</p><div class="spoils">'+loot.map(g=>'<a data-loot="'+g.id+'" href="#loot-'+g.id+'">'+icon(itemIcons[g.id])+'<span>'+g.name+'<small>'+(completed(gearKey(g.id))?'✓ Erhalten · ':'')+g.boss+'</small></span></a>').join('')+'</div>'+
   '<div class="tasks">'+checklist+'</div><div class="links">'+external('Raidguide ↗',wow+'guide/raids/'+r.page+'-overview')+(i<2?external('Token-Quests ↗',tierOneGuide):'')+'</div></article>';
 }).join('')+'<p class="footnote">Die Reihenfolge ist eine Empfehlung. Alle drei Raids sind unabhängig voneinander. Die Haken halten deinen ersten Durchlauf fest. '+external('Loottabellen ↗',raidDrops)+'</p>';
 if(focused)byId('raids').querySelector('[data-mark="'+focused+'"]')?.focus({preventScroll:true});
}
function setStats(items){
 const count=test=>items.filter(i=>test(i.id)).length;
 const t0=count(id=>t0Keys.has(id)),t05=count(id=>id>=226929&&id<=226936);
 const t1=count(id=>tokenTasks[id]);
 return {sp:(t0>=3?18:0)+(t05>=6?23:0)+(t1>=4?14:0),hit:t1>=2?1:0};
}

