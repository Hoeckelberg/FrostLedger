const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

for (const spec of ['arcane','frost']) {
  const html = fs.readFileSync(spec==='arcane'?'website/arcane/index.html':'website/index.html','utf8');
  for (const url of ['https://www.curseforge.com/wow/addons/frost-ledger','https://github.com/Hoeckelberg/FrostLedger']) {
    assert.ok(html.includes('href="'+url+'" target="_blank" rel="noopener noreferrer"'),spec+' missing '+url);
  }
  const sources = ['language','arcane/magister', spec==='arcane'?'arcane/data':'data',
    spec==='arcane'?'arcane/icons':'draft/icons','items','companion','endgame','planner','app'];
  const code = sources.map(f=>fs.readFileSync('website/'+f+'.js','utf8')).join('\n');
  const start = code.indexOf("byId('route-select').innerHTML =");
  assert.ok(start>0);
  vm.runInNewContext(code.slice(0,start)+`
    assert.equal(raidItems.length,frostMage?16:17);
    assert.equal(setItems.length,16);
    assert.equal(new Set(upgrades.map(g=>g.id)).size,upgrades.length);
    for(const g of upgrades){
      assert.ok(catalog[g.id],g.name);
      assert.ok(fs.existsSync('website/icons/'+itemIcons[g.id]+'.jpg'),g.name);
    }
    const mk=(id,slot)=>({id,slot,name:'Test',two:false,lines:[],loaded:true});
    const sample=items=>validate(JSON.stringify({fl:1,name:'Test',realm:'',level:60,items,locale:'enUS',onyxia:true,owned:[16689]}));
    const find=id=>upgrades.find(g=>catalog[g.id].id===id);
    profile=sample([mk(16686,1),mk(16683,9),mk(16684,10)]);
    assert.equal(compare(find(280455)).power,-2);
    assert.equal(routeDone(onyRoute),onyRoute.steps.length);
    assert.equal(routeDone(routes.find(r=>r.id==='magister')),3);
    profile=sample([mk(280455,1),mk(280452,8),mk(280454,3)]);
    assert.equal(compare(find(280451)).setSP,14);
    profile=sample([mk(280455,1)]);
    assert.equal(compare(find(280454)).setHit,1);
    profile=sample([mk(16686,1),mk(16683,9)]);
    assert.equal(compare(find(16689)).setSP,18);
    assert.throws(()=>validate('invalid'));
    const goals=equipmentGoals();
    const pickGoal=id=>goals.find(i=>i.id===id);
    assert.ok(goals.every(i=>i.slot&&Number.isFinite(bonus(i))));
    const startGear=sample([mk(16686,1),{...mk(1,9),sp:6},{...mk(2,10),sp:13}]).items;
    const optimized=optimize(startGear,[pickGoal(16683),pickGoal(16684)],0);
    assert.equal(totals(optimized).sp,36);
    assert.equal(setStats(optimized).sp,18);
    const staff=sample([{...mk(3,16),sp:100,two:true}]).items;
    const combo=optimize(staff,[pickGoal(22383),pickGoal(18316)],0);
    assert.equal(combo.length,2);
    assert.equal(optimize(staff,[pickGoal(18316)],0).length,1);
    const full=optimize([],goals,10);
    assert.ok(full.length<=17);
    assert.ok(!full.some(i=>i.two)||!full.some(i=>i.slot===17));
    assert.equal(new Set(full.map(i=>i.id)).size,full.length);
    assert.equal(raidStatus(raidStops[0]),'ID unbekannt');
    profile.locks=[{name:'Onyxia',until:5000,done:1,total:1,kills:['<x>']}];
    assert.match(raidStatus(raidStops[0],1000),/1\\/1 Bosse/);
    assert.ok(raidStatus(raidStops[0],1000).includes('&lt;x&gt;'));
    assert.match(raidStatus(raidStops[0],5000000),/Reset vorbei/);
    assert.throws(()=>readLocks({raidTime:3,locks:[{name:'Onyxia',until:-1}]}));
    assert.equal(readLocks({raidTime:3,locks:[]}).locks.length,0);
    assert.ok(farmGroups().some(([z,list])=>z==='Scholomance'&&list.includes(find(16684))));
    const plan=planRoute(farmGroups(),60,'set',times);
    assert.ok(plan.minutes<=60&&plan.score>0);
    assert.ok(plan.picks.every(r=>r.goals.every(g=>t0Keys.has(catalog[g.id].id))));
    assert.equal(planRoute(farmGroups(),5,'value',times).minutes,0);
    assert.equal(ledgerText('Schultern'),'Shoulders');
    assert.equal(ledgerText('Schritt 1 abschließen: General Drakkisath besiegen'),'Complete step 1: Defeat General Drakkisath');
    assert.equal(ledgerText('· LBRS · Firebrand-Zauberwirker oder Zigris. Auch im Auktionshaus.').includes('casters'),true);
    assert.equal(ledgerText('Magister’s Mantle oder Gloves erhalten'),'Magister’s Mantle or Gloves acquired');
    assert.equal(ledgerText('2 Farmziele · 0/2 erhalten'),'2 targets · 0/2 acquired');
    document.documentElement.lang='de';
    assert.equal(ledgerText('Schultern'),'Schultern');
    console.log(spec,'gear, imports, icons and set bonuses OK');
  `,{fs,assert,console,document:{addEventListener:()=>{},documentElement:{dataset:{spec}},querySelectorAll:()=>[]},localStorage:{getItem:()=>null}});
}
