// Character data never leaves this browser unless the player saves a file.
const latestAddon='1.8.0';
const journalKey='ledger-history-v1', versionKey='ledger-installed-v1';
const historyLimit=20;
const statKeys=['sp','arcane','frost','hit','crit','int','sta'];
const languagePair=(en,de)=>document.documentElement.lang==='de'?de:en;
const validVersion=v=>typeof v==='string'&&/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(v);
function needsUpdate(v,latest=latestAddon){
 if(!validVersion(v))return null;
 const current=v.split('.').map(Number),target=latest.split('.').map(Number);
 for(let i=0;i<3;i++)if(current[i]!==target[i])return current[i]<target[i];
 return false;
}
function readLocal(key,fallback){
 const raw=localStorage.getItem(key);
 return raw===null?fallback:JSON.parse(raw);
}
function commitLocal(changes){
 const previous=[];
 try{
   for(const [key,value] of Object.entries(changes)){
     const old=localStorage.getItem(key),next=value===undefined?null:JSON.stringify(value);
     if(old===next)continue;
     if(next===null)localStorage.removeItem(key);else localStorage.setItem(key,next);
     previous.push([key,old]);
   }
   return true;
 }catch{
   for(const [key,old] of previous.reverse()){
     if(old===null)localStorage.removeItem(key);else localStorage.setItem(key,old);
   }
   return false;
 }
}
function currentVersion(){
 try{return readLocal(versionKey,null)}catch{return null}
}
function displayVersion(){
 const installed=currentVersion(),update=needsUpdate(installed),b=byId('addon-check');
 b.classList.toggle('upgrade',update===true);
 b.textContent=update===true?'↑ '+languagePair('Update add-on','Add-on aktualisieren')+' · '+latestAddon:
 update===null?'Add-on '+latestAddon+' · '+languagePair('Check version','Version prüfen'):'✓ Add-on '+installed;
}
function versionDialog(){
 const t=languagePair,installed=currentVersion();
 modal(t('Add-on updates','Add-on-Updates'),'<p>'+t('Available here','Hier verfügbar')+' · <b>Mage Atlas '+latestAddon+'</b></p>'+
 '<p>'+t('Enter the version shown in your add-on manager. Older exports omit the version. Imports with a version number update this check automatically.','Trage die Version aus deinem Add-on-Manager ein. Ältere Exporte enthalten keine Version. Importe mit Versionsnummer aktualisieren die Anzeige automatisch.')+'</p>'+
 '<form id="version-form"><label>'+t('Installed version','Installierte Version')+'<input id="installed" placeholder="1.7.0" maxlength="14" value="'+(validVersion(installed)?installed:'')+'"></label>'+
 '<p id="verdict" aria-live="polite"></p><div class="actions"><button type="submit" class="primary">'+t('Save','Speichern')+'</button>'+
 '<a download href="/MageAtlas-'+latestAddon+'.zip">Download '+latestAddon+'</a>'+external('CurseForge','https://www.curseforge.com/wow/addons/frost-ledger/files/all')+'</div></form>');
 const input=byId('installed');
 function check(){
   const v=input.value.trim(),result=needsUpdate(v);
   byId('verdict').textContent=!v?t('Version unknown','Version unbekannt'):result===null?t('Use a version like 1.7.0.','Format wie 1.7.0 verwenden.'):result?t('Update available','Update verfügbar')+' · '+v+' → '+latestAddon:t('No update needed.','Kein Update nötig.');
   return !v||result!==null;
 }
 input.oninput=check;check();
 byId('version-form').onsubmit=e=>{
   e.preventDefault();
   if(check()&&save(versionKey,input.value.trim()||null)){displayVersion();byId('modal').close()}
 };
}

function snapshot(p){
 return {name:p.name,realm:p.realm,level:p.level,date:p.date,items:p.items};
}
function signature(i){
 return i?[i.slot,i.id,i.two,...statKeys.map(k=>i[k]),!!i.review].join(':'):'';
}
function changedSlots(a,b){
 return Object.keys(slotNames).map(Number).map(slot=>({slot,old:a.items.find(i=>i.slot===slot),next:b.items.find(i=>i.slot===slot)}))
   .filter(row=>signature(row.old)!==signature(row.next));
}
const sameCharacter=(a,b)=>a.name===b.name&&a.realm===b.realm;
function storeGear(next,fromImport=true){
 try{
   const old=readLocal(profileKey,null),updates={[profileKey]:next};
   if(old&&(!next||!sameCharacter(old,next)||changedSlots(old,next).length)){
     updates[journalKey]=[snapshot(old),...readLocal(journalKey,[])].slice(0,historyLimit-1);
     if(next)next.date=Date.now();
   }
   if(fromImport&&next?.addonVersion)updates[versionKey]=next.addonVersion;
   if(commitLocal(updates))return true;
 }catch{}
 alert(languagePair('Unable to save gear. Check browser storage.','Gear konnte nicht gespeichert werden. Prüfe den Browserspeicher.'));
 return false;
}
function shortDate(ms){
 return new Date(ms).toLocaleString(ledgerLocale(),{dateStyle:'short',timeStyle:'medium'});
}
function compareHistory(a,b){
 const t=languagePair,from=totals(a.items),to=totals(b.items);
 const changes=changedSlots(a,b);
 const gear=i=>{
   if(!i)return '—';
   const key=Object.keys(catalog).find(k=>catalog[k].id===i.id);
   return (key&&itemIcons[key]?icon(itemIcons[key]):'')+'<span>'+escape(i.name)+'<small>'+escape(stats(i))+'</small></span>';
 };
 const set=i=>{const s=setStats(i.items);return s.sp+' SP · '+fmt(s.hit)+'% Hit'};
 return (a.items.concat(b.items).some(i=>i.review)?'<p class="pl-warn">'+t('Some item stats need review.','Einige Itemwerte sind ungeprüft.')+'</p>':'')+
 '<table class="journal-table"><thead><tr><th>'+t('Gear stats','Gear-Werte')+'</th><th>'+t('Before','Vorher')+'</th><th>'+t('After','Nachher')+'</th><th>Δ</th></tr></thead><tbody>'+
 ['sp','hit','crit','int'].map(k=>'<tr><td>'+escape(labels[k])+'</td><td>'+fmt(from[k])+unit(k)+'</td><td>'+fmt(to[k])+unit(k)+'</td><td class="'+tone(to[k]-from[k])+'">'+sign(to[k]-from[k])+unit(k)+'</td></tr>').join('')+
 '</tbody></table><p>'+t('Set bonuses included','Enthaltene Setboni')+' · '+set(a)+' → '+set(b)+'</p><small>'+t('SP includes school damage. Passive stats only.','SP enthält Schulschaden. Nur passive Werte.')+'</small>'+
 (changes.length?changes.map(r=>'<section class="gear-change"><strong>'+escape(slotNames[r.slot])+([11,12,13,14].includes(r.slot)?' '+(r.slot%2?1:2):'')+'</strong><div>'+gear(r.old)+'</div><div>'+gear(r.next)+'</div></section>').join(''):'<p>'+t('No gear changes.','Keine Gear-Änderungen.')+'</p>');
}
function showJournal(){
 const t=languagePair;
 let entries;
 try{entries=[readLocal(profileKey,null),...readLocal(journalKey,[])].filter(Boolean)}catch{entries=[]}
 const characters=entries.filter((p,i)=>entries.findIndex(q=>sameCharacter(q,p))===i);
 modal(t('Gear history','Gear-Verlauf'),'<p>'+t('Up to 20 gear snapshots in this browser. Identical imports do not add entries.','Bis zu 20 Gear-Stände in diesem Browser. Identische Importe erzeugen keinen Eintrag.')+'</p>'+
 (!entries.length?'<button id="first-import" class="primary">'+t('Import gear','Gear importieren')+'</button>':
 '<label>'+t('Character','Charakter')+'<select id="who">'+characters.map((p,i)=>'<option value="'+i+'">'+escape(p.name)+' · '+escape(p.realm)+'</option>').join('')+'</select></label><div id="snapshots"></div><div id="comparison" aria-live="polite"></div>'));
 if(!entries.length){byId('first-import').onclick=importGear;return}
 function choose(){
   const list=entries.filter(p=>sameCharacter(p,characters[Number(byId('who').value)]));
   const options=list.map((p,i)=>'<option value="'+i+'">'+(list.length-i)+' · '+shortDate(p.date)+'</option>').join('');
   byId('comparison').innerHTML='';
   if(list.length===1){
     byId('snapshots').innerHTML='<p>'+shortDate(list[0].date)+' · '+list[0].items.length+' Items</p><p>'+t('Import changed gear to see your first comparison.','Importiere geändertes Gear für den ersten Vergleich.')+'</p>';return;
   }
   byId('snapshots').innerHTML='<div class="pl-tools"><label>'+t('Before','Vorher')+'<select id="before">'+options+'</select></label><label>'+t('After','Nachher')+'<select id="after">'+options+'</select></label></div>';
   const before=byId('before'),after=byId('after');
   before.value='1';
   function compareSelected(){byId('comparison').innerHTML=compareHistory(list[before.value],list[after.value])}
   before.onchange=after.onchange=compareSelected;compareSelected();
 }
 byId('who').onchange=choose;choose();
}

// Only Mage Atlas progress belongs in a backup. Preferences and the installed
// version are specific to this browser or machine.
const markKeys=['arcane-ledger-progress-v1','frost-ledger-progress-v1'];
const durationKey='ledger-durations-v1';
const fixedKeys=[...markKeys,runKey,durationKey,profileKey,journalKey];
const prepPattern=/^ledger-prep-v1-(arcane|frost)-\d{4}-\d{1,2}-\d{1,2}$/;
function localData(){
 const data={};
 for(const k of fixedKeys)data[k]=readLocal(k,k===profileKey?null:k===journalKey?[]:{});
 for(let i=0;i<localStorage.length;i++){
   const k=localStorage.key(i);
   if(prepPattern.test(k))data[k]=readLocal(k,[]);
 }
 return data;
}
function requireValid(ok){if(!ok)throw Error('Invalid backup')}
function checkSnapshot(p,active){
 const str=s=>typeof s==='string'&&s.trim().length>0&&s.length<=150&&!/[\x00-\x1f]/.test(s);
 const id=n=>Number.isSafeInteger(n)&&n>0&&n<=9999999;
 requireValid(str(p.name)&&str(p.realm)&&Number.isInteger(p.level)&&p.level>0&&p.level<=60&&Number.isSafeInteger(p.date)&&p.date>0&&p.date<8640000000000000);
 requireValid(Array.isArray(p.items)&&p.items.length>0&&p.items.length<=17);
 const seen=new Set();
 const items=p.items.map(i=>{
   requireValid(Number.isInteger(i.slot)&&slotNames[i.slot]&&!seen.has(i.slot)&&id(i.id)&&str(i.name)&&typeof i.two==='boolean'&&(!i.two||i.slot===16));
   seen.add(i.slot);
   const item={id:i.id,slot:i.slot,name:i.name,two:i.two,review:!!i.review};
   for(const k of statKeys){
     requireValid(Number.isFinite(i[k])&&i[k]>=0&&i[k]<=10000);
     item[k]=i[k];
   }
   return item;
 });
 requireValid(!items.some(i=>i.two)||!seen.has(17));
 const result={...snapshot(p),items};
 if(active){
   requireValid(!p.addonVersion||validVersion(p.addonVersion));
   const owned=p.owned??[];
   requireValid(Array.isArray(owned)&&owned.length<=100&&owned.every(id));
   return {...result,...readLocks(p),owned,onyxia:p.onyxia===true,...(p.addonVersion?{addonVersion:p.addonVersion}:{})};
 }
 return result;
}
function parseBackup(raw){
 requireValid(raw.length<=4000000);
 const b=JSON.parse(raw),d=b.data;
 const record=x=>x&&typeof x==='object'&&!Array.isArray(x);
 requireValid(b.format==='MageAtlas'&&b.version===1&&Number.isSafeInteger(b.saved)&&b.saved>0&&b.saved<8640000000000000&&record(d));
 requireValid(fixedKeys.every(k=>Object.hasOwn(d,k)));
 for(const [key,value] of Object.entries(d)){
   if(key===profileKey){if(value!==null)d[key]=checkSnapshot(value,true)}
   else if(key===journalKey){
     requireValid(Array.isArray(value)&&value.length<historyLimit);
     d[key]=value.map(p=>checkSnapshot(p,false));
   }else if(prepPattern.test(key)){
     requireValid(Array.isArray(value)&&value.length===4&&value.every(x=>typeof x==='boolean'));
   }else{
     requireValid(record(value)&&[...markKeys,runKey,durationKey].includes(key));
     for(const [k,v] of Object.entries(value)){
       requireValid(k.length<=150&&!['__proto__','constructor','prototype'].includes(k));
       if(markKeys.includes(key))requireValid(/^(gear|step|prior|access|raid):[\w:-]+$/.test(k)&&typeof v==='boolean');
       if(key===runKey)requireValid(/^[\w-]+$/.test(k)&&Number.isSafeInteger(v)&&v>=0&&v<=10000000);
       if(key===durationKey)requireValid(Number.isInteger(v)&&v>=5&&v<=180);
     }
   }
 }
 return {saved:b.saved,data:d};
}
function exportProgress(){
 const raw=JSON.stringify({format:'MageAtlas',version:1,saved:Date.now(),data:localData()});
 parseBackup(raw);
 const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
 const a=document.createElement('a');
 a.href=url;a.download='MageAtlas-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json';
 document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function showBackup(){
 const t=languagePair;
 modal(t('Progress backup','Fortschritt sichern'),'<p>'+t('Includes both guides, gear, history, runs, dungeon times and raid preparation. This file contains character and realm names. Keep it private.','Enthält beide Guides, Gear, Verlauf, Runs, Dungeonzeiten und Raidvorbereitung. Die Datei enthält Charakter- und Realmnamen. Bewahre sie privat auf.')+'</p>'+
 '<div class="actions"><button class="primary" id="download-save">'+t('Export JSON','JSON exportieren')+'</button><button id="open-save">'+t('Restore from file','Aus Datei wiederherstellen')+'</button></div><input hidden type="file" id="save-file" accept=".json,application/json"><div role="status" id="restore-preview"></div>');
 const file=byId('save-file'),preview=byId('restore-preview');
 byId('download-save').onclick=()=>{
   try{exportProgress()}catch{preview.textContent=t('Export failed. Check your browser storage.','Export fehlgeschlagen. Prüfe den Browserspeicher.')}
 };
 byId('open-save').onclick=()=>file.click();
 file.onchange=async()=>{
   const selected=file.files[0];file.value='';preview.replaceChildren();
   if(!selected)return;
   try{
     requireValid(selected.size<=4000000);
     const {data,saved}=parseBackup(await selected.text());
     if(!preview.isConnected)return;
     const original=JSON.stringify(localData());
     const p=data[profileKey];
     preview.innerHTML='<hr><h3>'+shortDate(saved)+'</h3><p>'+(p?escape(p.name)+' · '+escape(p.realm):t('No gear','Kein Gear'))+' · '+(data[journalKey].length+Number(!!p))+' '+t('snapshots','Gear-Stände')+'</p>'+
      '<p>'+markKeys.map((k,i)=>(i?'Frost':'Arcane')+' · '+Object.entries(data[k]).filter(([k,v])=>v&&!k.startsWith('prior:')).length+' '+t('checks','Haken')).join(' / ')+'</p>'+
      '<p class="pl-warn">'+t('Replaces progress for both guides in this browser. Export your current progress first if you want to keep it.','Ersetzt den Fortschritt beider Guides in diesem Browser. Exportiere deinen aktuellen Stand vorher, um ihn zu behalten.')+'</p>'+
      '<div class="actions"><button id="restore-go" class="primary">'+t('Replace progress','Fortschritt ersetzen')+'</button><button id="restore-cancel">'+t('Cancel','Abbrechen')+'</button></div>';
     byId('restore-cancel').onclick=()=>preview.replaceChildren();
     byId('restore-go').onclick=()=>{
       try{
         const now=localData();
         requireValid(JSON.stringify(now)===original);
         const remove=Object.fromEntries(Object.keys(now).filter(k=>!Object.hasOwn(data,k)).map(k=>[k,undefined]));
         requireValid(commitLocal({...remove,...data}));
       }catch{preview.textContent=t('Storage changed or unavailable. Check your progress and reopen the file.','Speicher geändert oder nicht verfügbar. Prüfe den Stand und öffne die Datei erneut.');return}
       location.reload();
     };
   }catch{preview.textContent=t('Invalid Mage Atlas backup. No changes made.','Ungültiges Mage-Atlas-Backup. Keine Änderungen vorgenommen.')}
 };
}
function initJournal(){
 byId('addon-check').onclick=versionDialog;
 byId('history-open').onclick=showJournal;
 byId('backup-open').onclick=showBackup;
 displayVersion();
 window.addEventListener('storage',e=>{if(e.key===versionKey||e.key===null)displayVersion()});
 window.addEventListener('ledger-language',displayVersion);
}
