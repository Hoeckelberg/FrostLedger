const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

for (const spec of ['arcane','frost']) {
  const html = fs.readFileSync(spec==='arcane'?'website/arcane/index.html':'website/index.html','utf8');
  for (const url of ['https://www.curseforge.com/wow/addons/frost-ledger','https://github.com/Hoeckelberg/FrostLedger']) {
    assert.ok(html.includes('href="'+url+'" target="_blank" rel="noopener noreferrer"'),spec+' missing '+url);
  }
  const sources = ['arcane/magister', spec==='arcane'?'arcane/data':'data',
    spec==='arcane'?'arcane/icons':'draft/icons','items','companion','endgame','app'];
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
    console.log(spec,'gear, imports, icons and set bonuses OK');
  `,{fs,assert,console,document:{documentElement:{dataset:{spec}},querySelectorAll:()=>[]},localStorage:{getItem:()=>null}});
}
