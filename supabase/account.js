import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from './config.js';
const root=document.getElementById('argusAccount');
const status=root.querySelector('[role=status]');
const form=root.querySelector('form');
const email=root.querySelector('[type=email]');
const password=root.querySelector('[type=password]');
const buttons=[...root.querySelectorAll('button')];
const redirect=location.origin+location.pathname;
let client, recovery=false, activeUser=null, profileEpoch=0;
const profile=document.createElement('div'); profile.hidden=true; profile.className='argus-cloud-profile'; profile.innerHTML=`<div class="argus-profile-head"><strong data-initials>AP</strong><div><h3 data-display>My profile</h3><p data-joined></p></div></div><label>Display name <input data-name maxlength="100" autocomplete="name"></label><button type="button" data-profile-save>Save cloud profile</button><p data-profile-status role="status"></p>`; root.append(profile);
const shortcut=document.createElement('button');shortcut.type='button';shortcut.className='argus-account-shortcut';shortcut.textContent='Account';shortcut.onclick=()=>{location.hash='settings';root.scrollIntoView({block:'start'});};(document.querySelector('header')||document.querySelector('main')).prepend(shortcut);
const change=document.createElement('button');change.type='button';change.textContent='Change password';profile.append(change);change.onclick=()=>{recovery=true;password.value='';password.autocomplete='new-password';show({user:activeUser});password.focus();};
const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancel password change';cancel.hidden=true;root.append(cancel);cancel.onclick=()=>{recovery=false;password.value='';show({user:activeUser});};
const nameInput=profile.querySelector('[data-name]'), profileStatus=profile.querySelector('[data-profile-status]'), saveProfile=profile.querySelector('[data-profile-save]');
function paintName(name){profile.querySelector('[data-display]').textContent=name||'My profile';profile.querySelector('[data-initials]').textContent=(name.trim().split(/\s+/).map(s=>s[0]).join('').slice(0,2)||'AP').toUpperCase();}
async function loadProfile(user,epoch){saveProfile.disabled=true;profileStatus.textContent='Loading cloud profile…';try{const {data,error}=await client.from('argus_profiles').select('display_name').eq('user_id',user.id).maybeSingle();if(epoch!==profileEpoch)return;if(error)throw error;nameInput.value=data?.display_name||'';paintName(nameInput.value);profileStatus.textContent='Cloud profile ready';saveProfile.disabled=false;}catch(e){if(epoch===profileEpoch)profileStatus.textContent=e.message||'Profile unavailable';}}
saveProfile.onclick=async()=>{const user=activeUser,epoch=profileEpoch;if(!user)return;saveProfile.disabled=true;try{const name=nameInput.value.trim();const {error}=await client.from('argus_profiles').upsert({user_id:user.id,display_name:name,updated_at:new Date().toISOString()});if(epoch!==profileEpoch)return;if(error)throw error;paintName(name);profileStatus.textContent='Profile saved to cloud.';}catch(e){if(epoch===profileEpoch)profileStatus.textContent=e.message||'Save failed';}finally{if(epoch===profileEpoch)saveProfile.disabled=false;}};
const cloud=document.createElement('div');cloud.className='argus-cloud-profile';cloud.hidden=true;cloud.innerHTML='<h3>Cloud workout storage</h3><p>Explicitly upload local workouts or download a private cloud backup. Manual backup controls; automatic merge can be enabled below.</p><button type="button" data-upload>Upload local workouts</button><button type="button" data-download>Download cloud workouts</button><p role="status"></p>';root.append(cloud);
const cloudStatus=cloud.querySelector('[role=status]');
async function cloudAction(upload){
 const user=activeUser,epoch=profileEpoch;if(!user||recovery)return;
 const controls=[...cloud.querySelectorAll('button')];controls.forEach(b=>b.disabled=true);
 try{
 if(upload){
 const rows=JSON.parse(localStorage.getItem(window.argusWorkoutKey())||'[]');
 if(!Array.isArray(rows)||rows.some(x=>!x||typeof x.id!=='string'||!x.id||x.id.length>200))throw Error('Invalid local workout IDs. Export a local backup first.');
 if(!rows.length){cloudStatus.textContent='No local workouts to upload.';return;}
 if(!confirm('Upload '+rows.length+' local workouts to '+user.email+'? Existing cloud records with the same ID will be left unchanged.'))return;
 let count=0;
 for(let i=0;i<rows.length;i+=20){
 if(epoch!==profileEpoch)return;
 const batch=rows.slice(i,i+20).map(x=>({user_id:user.id,workout_id:x.id,payload:x}));
 const {error}=await client.from('argus_workouts').upsert(batch,{onConflict:'user_id,workout_id',ignoreDuplicates:true});if(error)throw error;count+=batch.length;
 }
 if(epoch===profileEpoch)cloudStatus.textContent=count+' workouts processed. Existing cloud IDs were skipped.';
 }else{
 const records=[];for(let i=0;;i+=100){if(epoch!==profileEpoch)return;const {data,error}=await client.from('argus_workouts').select('payload').eq('user_id',user.id).eq('deleted',false).order('workout_id').range(i,i+99);if(error)throw error;records.push(...data.map(x=>x.payload));if(data.length<100)break;}
 if(epoch!==profileEpoch)return;
 const blob=new Blob([JSON.stringify(records,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='argus-cloud-workouts.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);cloudStatus.textContent=records.length+' cloud workouts downloaded.';
 }
 }catch(e){if(epoch===profileEpoch)cloudStatus.textContent=(e.message||'Cloud request failed')+' — an upload may have partially completed; retry is safe.';}
 finally{controls.forEach(b=>b.disabled=false);}
}
cloud.querySelector('[data-upload]').onclick=()=>cloudAction(true);
cloud.querySelector('[data-download]').onclick=()=>cloudAction(false);
const syncPanel=document.createElement('div');syncPanel.hidden=true;syncPanel.className='argus-cloud-profile';syncPanel.innerHTML='<h3>Workout sync</h3><p>Revision-aware sync: edits and deletions are tracked after the first successful sync. Conflicts require review.</p><button type="button">Sync now</button><p role="status"></p>';root.append(syncPanel);
const syncButton=syncPanel.querySelector('button'),syncStatus=syncPanel.querySelector('[role=status]');
const migrate=document.createElement('button');migrate.type='button';migrate.textContent='Copy existing guest workouts';syncPanel.append(migrate);
migrate.onclick=()=>{if(!activeUser||recovery)return;try{const guest=JSON.parse(localStorage.getItem('argus-workouts-v1')||'[]'),key=window.argusWorkoutKey(),own=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(guest)||!Array.isArray(own)||[...guest,...own].some(x=>!x||typeof x.id!=='string'||!x.id))throw Error('Invalid workout data');if(!confirm('Copy guest workouts into '+activeUser.email+'? Only continue if they belong to you. Guest originals remain unchanged.'))return;const ids=new Set(own.map(x=>x.id)),extra=guest.filter(x=>{if(ids.has(x.id))return false;ids.add(x.id);return true;});localStorage.setItem(key,JSON.stringify([...own,...extra]));window.dispatchEvent(new Event('argus:cloud-workouts'));syncStatus.textContent=extra.length+' guest workouts copied.';}catch(e){syncStatus.textContent=e.message||'Copy failed';}};

const autoLabel=document.createElement('label');autoLabel.style.display='flex';autoLabel.style.alignItems='center';autoLabel.innerHTML='<input type="checkbox" style="width:auto"> Enable automatic sync on this device';syncPanel.prepend(autoLabel);const auto=autoLabel.querySelector('input');
let syncTimer, syncing=false, queued=false;
const autoKey=()=> 'argus-auto-sync:'+activeUser?.id;
function scheduleSync(){if(!startupReady)return;if(!activeUser||recovery||!auto.checked)return;clearTimeout(syncTimer);syncTimer=setTimeout(()=>runSync(false),1500);}
auto.onchange=()=>{if(!activeUser)return;if(auto.checked&&!confirm('Enable automatic upload and download of new workout IDs for '+activeUser.email+' on this device? Edits and deletions are tracked after the first successful sync.')){auto.checked=false;return;}localStorage.setItem(autoKey(),auto.checked?'yes':'no');if(auto.checked)scheduleSync();else clearTimeout(syncTimer);};
window.addEventListener('argus:workouts-changed',scheduleSync);
window.addEventListener('online',scheduleSync);
syncButton.onclick=()=>runSync(true);
const conflictPanel=document.createElement('div');conflictPanel.className='argus-cloud-profile';conflictPanel.hidden=true;root.append(conflictPanel);
function displayWorkoutConflicts(items,user,epoch){
 conflictPanel.replaceChildren();conflictPanel.hidden=!items.length;
 if(!items.length)return;
 const h=document.createElement('h3');h.textContent='Workout conflicts';conflictPanel.append(h);
 for(const {id,l,r} of items){const row=document.createElement('div'),label=document.createElement('p');label.textContent=(l?.Name||r?.payload?.Name||id)+' — '+(r?.deleted?'Deleted in cloud':'Different local and cloud versions');row.append(label);
 for(const choice of ['Keep cloud version','Keep local as a new workout']){if(choice.startsWith('Keep local')&&!l)continue;const b=document.createElement('button');b.type='button';b.textContent=choice;b.onclick=()=>{if(epoch!==profileEpoch||activeUser?.id!==user.id||syncing)return;if(!confirm(choice+'?'))return;try{const key=window.argusWorkoutKey(),records=JSON.parse(localStorage.getItem(key)||'[]'),current=records.find(x=>x.id===id);if(JSON.stringify(current)!==JSON.stringify(l))throw Error('Local workout changed. Sync again first.');const next=records.filter(x=>x.id!==id);if(r&&!r.deleted)next.push(r.payload);if(choice.startsWith('Keep local'))next.push({...l,id:crypto.randomUUID()});localStorage.setItem(key,JSON.stringify(next));window.dispatchEvent(new Event('argus:cloud-workouts'));row.remove();if(!conflictPanel.querySelector('button'))conflictPanel.hidden=true;syncStatus.textContent='Conflict resolved locally. Run sync again.';}catch(e){syncStatus.textContent=e.message;}};row.append(b);}conflictPanel.append(row);}
}
async function runSync(manual){
 const user=activeUser,epoch=profileEpoch;if(!user||recovery)return;
 if(syncing){queued=true;return;}if(!navigator.onLine){syncStatus.textContent='Offline — workouts remain saved locally.';return;}
 if(manual&&!confirm('Merge workouts on this browser with '+user.email+'? Confirm all local workouts belong to you. Account workouts are stored separately on this browser.'))return;
 syncing=true;syncButton.disabled=true;
 const key=window.argusWorkoutKey();
 const valid=x=>x&&typeof x.id==='string'&&x.id.length>0&&x.id.length<=200&&typeof x.Date==='string'&&typeof x.Sport==='string'&&Number.isFinite(x.seconds)&&x.seconds>0&&Number.isFinite(x.km)&&x.km>=0;
 try{
 const raw=localStorage.getItem(key),local=JSON.parse(raw||'[]');if(!Array.isArray(local)||!local.every(valid))throw Error('Invalid local workout data');
 const metaKey='account-revisions:'+user.id;
 const base=JSON.parse(localStorage.getItem(metaKey)||'{}');
 const remote=new Map();
 for(let i=0;;i+=100){const {data,error}=await client.from('argus_workouts').select('workout_id,payload,revision,deleted').eq('user_id',user.id).order('workout_id').range(i,i+99);if(error)throw error;if(epoch!==profileEpoch)return;for(const row of data){if(!valid(row.payload)||row.payload.id!==row.workout_id||!Number.isSafeInteger(row.revision))throw Error('Invalid cloud workout');remote.set(row.workout_id,row);}if(data.length<100)break;}
 const own=new Map(local.map(x=>[x.id,x])),next=[],meta=Object.create(null);let changes=0,conflicts=0;const conflictItems=[];
 for(const id of new Set([...own.keys(),...remote.keys(),...Object.keys(base)])){
 if(epoch!==profileEpoch)return;
 const l=own.get(id),r=remote.get(id),b=Object.prototype.hasOwnProperty.call(base,id)?base[id]:null;
 const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
 const same=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
 const dirty=b&&!b.deleted?(!l||!same(l,b.payload)):!!l;
 if(r?.deleted){if(l&&dirty){conflicts++;conflictItems.push({id,l,r});next.push(l);if(b)meta[id]=b;continue;}meta[id]=r;continue;}
 if(r&&l&&same(l,r.payload)){meta[id]=r;next.push(l);continue;}
 if(r&&b&&dirty&&r.revision!==b.revision){conflicts++;conflictItems.push({id,l,r});if(l)next.push(l);meta[id]=b;continue;}
 if(r&&!b&&l&&!same(l,r.payload)){conflicts++;conflictItems.push({id,l,r});next.push(l);continue;}
 if(r&&b&&dirty||!r&&l){
 const payload=l||r.payload,deleted=!l;
 const {data,error}=await client.rpc('argus_apply_workout',{p_id:id,p_expected:r?.revision||0,p_payload:payload,p_deleted:deleted});if(error)throw error;if(epoch!==profileEpoch)return;
 if(!data){conflicts++;conflictItems.push({id,l,r});if(l)next.push(l);if(b)meta[id]=b;continue;}
 meta[id]={workout_id:id,payload,revision:(r?.revision||0)+1,deleted};if(l)next.push(l);changes++;continue;
 }
 if(r){meta[id]=r;next.push(r.payload);}else if(l)next.push(l);
 }
 if(epoch!==profileEpoch)return;if(localStorage.getItem(key)!==raw)throw Error('Local workouts changed during sync; retry');
 const oldMeta=localStorage.getItem(metaKey);try{localStorage.setItem(key,JSON.stringify(next));localStorage.setItem(metaKey,JSON.stringify(meta));}catch(e){if(raw===null)localStorage.removeItem(key);else localStorage.setItem(key,raw);if(oldMeta===null)localStorage.removeItem(metaKey);else localStorage.setItem(metaKey,oldMeta);throw e;}if(JSON.stringify(next)!==JSON.stringify(local))window.dispatchEvent(new Event('argus:cloud-workouts'));
 displayWorkoutConflicts(conflictItems,user,epoch);
 syncStatus.textContent='Sync completed '+new Date().toLocaleString()+' — '+changes+' changes submitted; '+conflicts+' conflicts (review before retrying).';
 }catch(e){if(epoch===profileEpoch)syncStatus.textContent=(e.message||'Sync failed')+'; retry safely. Cloud upload may be partial.';}finally{syncing=false;syncButton.disabled=false;if(queued){queued=false;scheduleSync();}}
}
const prefPanel=document.createElement('div');prefPanel.hidden=true;prefPanel.className='argus-cloud-profile';prefPanel.innerHTML='<h3>Cloud preferences</h3><p>Save or restore your theme, goals, units, weekly schedule and preferred weather location. Local preferences are shared on this browser; upload only your own settings.</p><button type="button" data-pref-upload>Save preferences to cloud</button><button type="button" data-pref-download>Restore cloud preferences</button><p role="status"></p>';root.append(prefPanel);
const prefStatus=prefPanel.querySelector('[role=status]');
const prefKeys=['argus-theme','argus-profileName','argus-profileGoal','argus-profileUnits','argus-weeklyGoal','argus-customSchedule','argus-weather-preset','argus-waterGoal','argus-exercise-visual-mode'];
function validPreference(k,v){
 if(typeof v!=='string'||v.length>2000)return false;
 if(k==='argus-theme')return ['original','navy','arctic','midnight','red','gold','purple','forest','graphite','ice','cream','orange'].includes(v);
 if(k==='argus-profileUnits')return ['km','mi'].includes(v);
 if(k==='argus-customSchedule'){try{const a=JSON.parse(v);return Array.isArray(a)&&a.length===7&&a.every(x=>typeof x==='string'&&x.length<=100);}catch(e){return false;}}
 if(k==='argus-weeklyGoal')return Number.isFinite(Number(v))&&Number(v)>=0&&Number(v)<=300;
 if(k==='argus-weather-preset')return /^\d+$/.test(v)&&Number(v)<=10;
 if(k==='argus-waterGoal')return v===''||(Number.isFinite(Number(v))&&Number(v)>0&&Number(v)<=5000);
 return true;
}
const prefAutoLabel=document.createElement('label');prefAutoLabel.innerHTML='<input type="checkbox" style="width:auto"> Automatically sync preferences on this device';prefPanel.prepend(prefAutoLabel);const prefAuto=prefAutoLabel.querySelector('input');
let prefTimer,prefBusy=false,prefBaseline=null,prefRemote=null;
const prefOpt=()=> 'account-pref-auto:'+activeUser?.id;
function prefSnapshot(){const p={};for(const k of prefKeys){const v=localStorage.getItem(k);if(v!==null){if(!validPreference(k,v))throw Error('Invalid preference: '+k);p[k]=v;}}return p;}
const prefEqual=(a,b)=>JSON.stringify(Object.entries(a||{}).sort())===JSON.stringify(Object.entries(b||{}).sort());
async function autoPreferences(){
 if(!legacyOwnerMatches())return;
 const user=activeUser,epoch=profileEpoch;if(!user||recovery||!prefAuto.checked||prefBusy||!navigator.onLine)return;
 prefBusy=true;
 try{
 const local=prefSnapshot();
 const {data,error}=await client.from('argus_preferences').select('payload,updated_at').eq('user_id',user.id).maybeSingle();if(error)throw error;if(epoch!==profileEpoch||!prefAuto.checked)return;
 const remote=data?.payload||{};if(!Object.entries(remote).every(([k,v])=>prefKeys.includes(k)&&validPreference(k,v)))throw Error('Invalid cloud preferences');
 if(!prefEqual(local,prefSnapshot()))return;
 if(prefBaseline===null){prefBaseline=local;prefRemote=remote;if(data&&!prefEqual(local,remote)){prefStatus.textContent='Cloud and local preferences differ. Choose Save or Restore manually before automatic sync.';prefAuto.checked=false;localStorage.setItem(prefOpt(),'no');return;}}
 if(data&&!prefEqual(remote,prefRemote)&&prefEqual(local,prefBaseline)&&legacyOwnerMatches()){if(confirm('Cloud preferences changed while local data is unchanged. Restore the cloud version now?')){for(const k of prefKeys){if(k in remote)localStorage.setItem(k,remote[k]);else localStorage.removeItem(k);}location.reload();return;}}
 if(!prefEqual(remote,prefRemote)){prefStatus.textContent='Cloud preferences changed on another device. Restore or save manually to resolve.';prefAuto.checked=false;localStorage.setItem(prefOpt(),'no');return;}
 if(!data||!prefEqual(local,prefBaseline)){
 const updated_at=new Date().toISOString();
 const result=data?await client.from('argus_preferences').update({payload:local,updated_at}).eq('user_id',user.id).eq('updated_at',data.updated_at).select('user_id'):await client.from('argus_preferences').insert({user_id:user.id,payload:local,updated_at}).select('user_id');
 if(result.error)throw result.error;if(epoch!==profileEpoch)return;if(!result.data?.length)throw Error('Cloud preferences changed; use manual restore or save.');
 prefBaseline=local;prefRemote=local;prefStatus.textContent='Preferences automatically saved '+new Date().toLocaleTimeString();
 }
 }catch(e){if(epoch===profileEpoch)prefStatus.textContent=e.message||'Automatic preference sync failed.';}finally{prefBusy=false;}
}
function startPrefAuto(){clearInterval(prefTimer);prefBaseline=null;prefRemote=null;prefAuto.checked=legacyOwnerMatches()&&localStorage.getItem(prefOpt())==='yes';if(prefAuto.checked){prefTimer=setInterval(autoPreferences,15000);setTimeout(autoPreferences,0);}}
prefAuto.onchange=()=>{if(!legacyOwnerMatches()){prefAuto.checked=false;return;}if(prefAuto.checked&&!confirm('Automatically upload changes to saved preferences for this account? Local settings are shared on this browser. Cloud conflicts require manual review.'))prefAuto.checked=false;localStorage.setItem(prefOpt(),prefAuto.checked?'yes':'no');startPrefAuto();};
window.addEventListener('online',autoPreferences);
async function preferenceAction(upload){
 if(!legacyOwnerMatches())return;
 const user=activeUser,epoch=profileEpoch;if(!user||recovery)return;
 const controls=[...prefPanel.querySelectorAll('button')];controls.forEach(b=>b.disabled=true);
 try{
 if(upload){
 const payload={};for(const k of prefKeys){const v=localStorage.getItem(k);if(v!==null){if(!validPreference(k,v))throw Error('Invalid preference: '+k);payload[k]=v;}}
 if(!confirm('Replace cloud preferences for '+user.email+' with the saved settings on this browser?'))return;
 const {error}=await client.from('argus_preferences').upsert({user_id:user.id,payload,updated_at:new Date().toISOString()});if(error)throw error;
 if(epoch===profileEpoch){prefBaseline=payload;prefRemote=payload;prefStatus.textContent='Preferences saved to cloud.';}
 }else{
 const {data,error}=await client.from('argus_preferences').select('payload').eq('user_id',user.id).maybeSingle();if(error)throw error;if(epoch!==profileEpoch)return;
 if(!data){prefStatus.textContent='No cloud preferences saved yet.';return;}
 const entries=Object.entries(data.payload);if(!entries.every(([k,v])=>prefKeys.includes(k)&&validPreference(k,v)))throw Error('Invalid cloud preferences');
 if(!confirm('Restore '+entries.length+' saved cloud preferences? This replaces matching local settings and reloads the page.'))return;
 const old=entries.map(([k])=>[k,localStorage.getItem(k)]);
 try{for(const [k,v] of entries)localStorage.setItem(k,v);}catch(e){for(const [k,v] of old){if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}throw e;}
 location.reload();
 }
 }catch(e){if(epoch===profileEpoch)prefStatus.textContent=e.message||'Preference sync failed.';}finally{controls.forEach(b=>b.disabled=false);}
}
prefPanel.querySelector('[data-pref-upload]').onclick=()=>preferenceAction(true);
prefPanel.querySelector('[data-pref-download]').onclick=()=>preferenceAction(false);
const calPanel=document.createElement('div');calPanel.hidden=true;calPanel.className='argus-cloud-profile';calPanel.innerHTML='<h3>Cloud training calendar</h3><p>Back up planned and completed sessions. Restoring replaces the local calendar. Local calendar data is shared on this browser.</p><button type="button" data-cal-save>Save calendar to cloud</button><button type="button" data-cal-restore>Restore cloud calendar</button><p role="status"></p>';root.append(calPanel);
const calStatus=calPanel.querySelector('[role=status]');
function validCalendar(p){return p&&typeof p==='object'&&!Array.isArray(p)&&Object.keys(p).length<=10000&&Object.entries(p).every(([k,v])=>/^\d{4}-\d{2}-\d{2}$/.test(k)&&v&&typeof v.name==='string'&&v.name.length<=1000&&typeof v.done==='boolean');}
const calAutoLabel=document.createElement('label');calAutoLabel.innerHTML='<input type="checkbox" style="width:auto"> Automatically upload calendar changes';calPanel.prepend(calAutoLabel);const calAuto=calAutoLabel.querySelector('input');
let calTimer,calBusy=false,calBase=null,calRemote=null;
const calOpt=()=> 'account-calendar-auto:'+activeUser?.id;
const calSnapshot=()=>{const p=JSON.parse(localStorage.getItem('argus-calendar-v1')||'{}');if(!validCalendar(p))throw Error('Invalid local calendar');return p;};
const calEqual=(a,b)=>JSON.stringify(Object.keys(a||{}).sort().map(k=>[k,a[k].name,a[k].done]))===JSON.stringify(Object.keys(b||{}).sort().map(k=>[k,b[k].name,b[k].done]));
function stopCalConflict(message){calAuto.checked=false;localStorage.setItem(calOpt(),'no');clearInterval(calTimer);calStatus.textContent=message;}
async function autoCalendar(){
 if(!legacyOwnerMatches())return;
 const user=activeUser,epoch=profileEpoch;if(!user||recovery||!calAuto.checked||calBusy||!navigator.onLine)return;
 calBusy=true;
 try{
 const local=calSnapshot();
 const {data,error}=await client.from('argus_calendars').select('payload,updated_at').eq('user_id',user.id).maybeSingle();if(error)throw error;if(epoch!==profileEpoch||!calAuto.checked)return;
 const remote=data?.payload||{};if(!validCalendar(remote))throw Error('Invalid cloud calendar');
 if(!calEqual(local,calSnapshot()))return;
 if(calBase===null){calBase=local;calRemote=remote;if(data&&!calEqual(local,remote)){stopCalConflict('Local and cloud calendars differ. Save or restore manually before enabling automatic uploads.');return;}}
 if(data&&!calEqual(remote,calRemote)&&calEqual(local,calBase)&&legacyOwnerMatches()){if(confirm('Cloud calendar changed while local data is unchanged. Restore the cloud version now?')){localStorage.setItem('argus-calendar-v1',JSON.stringify(remote));location.reload();return;}}
 if(!calEqual(remote,calRemote)){stopCalConflict('Calendar changed on another device. Review using manual save or restore.');return;}
 if(!data||!calEqual(local,calBase)){
 const updated_at=new Date().toISOString();
 const result=data?await client.from('argus_calendars').update({payload:local,updated_at}).eq('user_id',user.id).eq('updated_at',data.updated_at).select('user_id'):await client.from('argus_calendars').insert({user_id:user.id,payload:local,updated_at}).select('user_id');
 if(epoch!==profileEpoch)return;if(result.error)throw result.error;if(!result.data?.length){stopCalConflict('Calendar changed during upload. Review manually.');return;}
 calBase=local;calRemote=local;calStatus.textContent='Calendar automatically saved '+new Date().toLocaleTimeString();
 }
 }catch(e){if(epoch===profileEpoch)calStatus.textContent=e.message||'Automatic calendar upload failed.';}finally{calBusy=false;}
}
function startCalAuto(){clearInterval(calTimer);calBase=null;calRemote=null;calAuto.checked=legacyOwnerMatches()&&localStorage.getItem(calOpt())==='yes';if(calAuto.checked){calTimer=setInterval(autoCalendar,15000);setTimeout(autoCalendar,0);}}
calAuto.onchange=()=>{if(!legacyOwnerMatches()){calAuto.checked=false;return;}if(calAuto.checked&&!confirm('Automatically upload this browser’s calendar to your account? Local calendar data is shared on this browser.'))calAuto.checked=false;localStorage.setItem(calOpt(),calAuto.checked?'yes':'no');startCalAuto();};
window.addEventListener('online',autoCalendar);
async function calendarAction(upload){
 if(!legacyOwnerMatches())return;
 const user=activeUser,epoch=profileEpoch;if(!user||recovery||calBusy)return;
 calBusy=true;
 const controls=[...calPanel.querySelectorAll('button')];controls.forEach(b=>b.disabled=true);
 try{
 const key='argus-calendar-v1';
 if(upload){const payload=JSON.parse(localStorage.getItem(key)||'{}');if(!validCalendar(payload))throw Error('Invalid local calendar');if(!confirm('Replace the cloud calendar for '+user.email+' with '+Object.keys(payload).length+' local sessions?'))return;
 const {error}=await client.from('argus_calendars').upsert({user_id:user.id,payload,updated_at:new Date().toISOString()});if(error)throw error;if(epoch===profileEpoch){calBase=payload;calRemote=payload;calStatus.textContent='Calendar saved to cloud.';}
 }else{const {data,error}=await client.from('argus_calendars').select('payload').eq('user_id',user.id).maybeSingle();if(error)throw error;if(epoch!==profileEpoch)return;if(!data){calStatus.textContent='No cloud calendar saved yet.';return;}if(!validCalendar(data.payload))throw Error('Invalid cloud calendar');if(!confirm('Replace your local calendar with '+Object.keys(data.payload).length+' cloud sessions? Back up local data first. The page will reload.'))return;localStorage.setItem(key,JSON.stringify(data.payload));location.reload();}
 }catch(e){if(epoch===profileEpoch)calStatus.textContent=e.message||'Calendar sync failed.';}finally{calBusy=false;controls.forEach(b=>b.disabled=false);}
}
calPanel.querySelector('[data-cal-save]').onclick=()=>calendarAction(true);
calPanel.querySelector('[data-cal-restore]').onclick=()=>calendarAction(false);
const logPanel=document.createElement('div');logPanel.hidden=true;logPanel.className='argus-cloud-profile';logPanel.innerHTML='<h3>Cloud training logs</h3><p>Back up running, rowing and gym histories. Local histories are shared on this browser. Restore replaces all three histories.</p><button type="button" data-log-save>Save training logs to cloud</button><button type="button" data-log-restore>Restore cloud training logs</button><p role="status"></p>';root.append(logPanel);
const logStatus=logPanel.querySelector('[role=status]'),logKeys=['runLogs','rowLogs','strengthLogs'];
function validLogs(p){return p&&typeof p==='object'&&!Array.isArray(p)&&Object.keys(p).length===3&&logKeys.every(k=>Array.isArray(p[k])&&p[k].length<=20000&&p[k].every(x=>x&&typeof x==='object'&&!Array.isArray(x)&&typeof x.date==='string'&&Number.isFinite(Date.parse(x.date))&&(k==='strengthLogs'?typeof x.name==='string'&&Number.isFinite(x.weight)&&Number.isInteger(x.set)&&Number.isInteger(x.amount):Number.isFinite(x.s)&&x.s>0&&(k==='rowLogs'?Number.isFinite(x.m)&&x.m>0:Number.isFinite(x.km)&&x.km>0))));}
const logAutoLabel=document.createElement('label');logAutoLabel.innerHTML='<input type="checkbox" style="width:auto"> Automatically upload training logs changes';logPanel.prepend(logAutoLabel);const logAuto=logAutoLabel.querySelector('input');
let logTimer,logBusy=false,logBase=null,logRemote=null;
const logOpt=()=> 'account-training-logs-auto:'+activeUser?.id;
const logSnapshot=()=>{const p=Object.fromEntries(logKeys.map(k=>[k,JSON.parse(localStorage.getItem('argus-'+k)||'[]')]));if(!validLogs(p))throw Error('Invalid local training logs');return p;};
const logCanonical=x=>Array.isArray(x)?x.map(logCanonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,logCanonical(x[k])])):x;
const logEqual=(a,b)=>JSON.stringify(logCanonical(a))===JSON.stringify(logCanonical(b));
function stopLogConflict(message){logAuto.checked=false;localStorage.setItem(logOpt(),'no');clearInterval(logTimer);logStatus.textContent=message;}
async function autoLogs(){
 if(!legacyOwnerMatches())return;
 const user=activeUser,epoch=profileEpoch;if(!user||recovery||!logAuto.checked||logBusy||!navigator.onLine)return;
 logBusy=true;
 try{
 const local=logSnapshot();
 const {data,error}=await client.from('argus_training_logs').select('payload,updated_at').eq('user_id',user.id).maybeSingle();if(error)throw error;if(epoch!==profileEpoch||!logAuto.checked)return;
 const remote=data?.payload||Object.fromEntries(logKeys.map(k=>[k,[]]));if(!validLogs(remote))throw Error('Invalid cloud training logs');
 if(!logEqual(local,logSnapshot()))return;
 if(logBase===null){logBase=local;logRemote=remote;if(data&&!logEqual(local,remote)){stopLogConflict('Local and cloud training logss differ. Save or restore manually before enabling automatic uploads.');return;}}
 if(data&&!logEqual(remote,logRemote)&&logEqual(local,logBase)&&legacyOwnerMatches()){if(confirm('Cloud training logs changed while local data is unchanged. Restore the cloud version now?')){for(const k of logKeys)localStorage.setItem('argus-'+k,JSON.stringify(remote[k]));location.reload();return;}}
 if(!logEqual(remote,logRemote)){stopLogConflict('Training logs changed on another device. Review using manual save or restore.');return;}
 if(!data||!logEqual(local,logBase)){
 const updated_at=new Date().toISOString();
 const result=data?await client.from('argus_training_logs').update({payload:local,updated_at}).eq('user_id',user.id).eq('updated_at',data.updated_at).select('user_id'):await client.from('argus_training_logs').insert({user_id:user.id,payload:local,updated_at}).select('user_id');
 if(epoch!==profileEpoch)return;if(result.error)throw result.error;if(!result.data?.length){stopLogConflict('Training logs changed during upload. Review manually.');return;}
 logBase=local;logRemote=local;logStatus.textContent='Training logs automatically saved '+new Date().toLocaleTimeString();
 }
 }catch(e){if(epoch===profileEpoch)logStatus.textContent=e.message||'Automatic training logs upload failed.';}finally{logBusy=false;}
}
function startLogAuto(){clearInterval(logTimer);logBase=null;logRemote=null;logAuto.checked=legacyOwnerMatches()&&localStorage.getItem(logOpt())==='yes';if(logAuto.checked){logTimer=setInterval(autoLogs,15000);setTimeout(autoLogs,0);}}
logAuto.onchange=()=>{if(!legacyOwnerMatches()){logAuto.checked=false;return;}if(logAuto.checked&&!confirm('Automatically upload this browser’s training logs to your account? Local training logs data is shared on this browser.'))logAuto.checked=false;localStorage.setItem(logOpt(),logAuto.checked?'yes':'no');startLogAuto();};
window.addEventListener('online',autoLogs);
async function logAction(upload){
 if(!legacyOwnerMatches())return;
 const user=activeUser,epoch=profileEpoch;if(!user||recovery||logBusy)return;
 logBusy=true;
 const controls=[...logPanel.querySelectorAll('button')];controls.forEach(b=>b.disabled=true);
 try{
 if(upload){const payload=Object.fromEntries(logKeys.map(k=>[k,JSON.parse(localStorage.getItem('argus-'+k)||'[]')]));if(!validLogs(payload))throw Error('Invalid local training logs');if(!confirm('Replace cloud training logs for '+user.email+'?'))return;const {error}=await client.from('argus_training_logs').upsert({user_id:user.id,payload,updated_at:new Date().toISOString()});if(error)throw error;if(epoch===profileEpoch){logBase=payload;logRemote=payload;logStatus.textContent='Training logs saved to cloud.';}}
 else{const {data,error}=await client.from('argus_training_logs').select('payload').eq('user_id',user.id).maybeSingle();if(error)throw error;if(epoch!==profileEpoch)return;if(!data){logStatus.textContent='No cloud training logs saved yet.';return;}if(!validLogs(data.payload))throw Error('Invalid cloud training logs');if(!confirm('Replace local running, rowing and gym histories? Back up local data first. The page will reload.'))return;const old=logKeys.map(k=>[k,localStorage.getItem('argus-'+k)]);try{for(const k of logKeys)localStorage.setItem('argus-'+k,JSON.stringify(data.payload[k]));}catch(e){for(const [k,v] of old){if(v===null)localStorage.removeItem('argus-'+k);else localStorage.setItem('argus-'+k,v);}throw e;}location.reload();}
 }catch(e){if(epoch===profileEpoch)logStatus.textContent=e.message||'Training log sync failed.';}finally{logBusy=false;controls.forEach(b=>b.disabled=false);}
}
logPanel.querySelector('[data-log-save]').onclick=()=>logAction(true);
logPanel.querySelector('[data-log-restore]').onclick=()=>logAction(false);
const wellnessPanel=document.createElement('div');wellnessPanel.hidden=true;wellnessPanel.className='argus-cloud-profile';wellnessPanel.innerHTML='<h3>Cloud wellness</h3><p>Optional backup of recovery, hydration, food diaries, targets, saved foods and meals, supplements, intake history, routines, stock and purchases, bodyweight history and shopping lists. This includes personal health information. Data is scoped to the active account on this browser. Hydration goal is backed up under Cloud preferences.</p><button type="button" data-well-save>Save wellness to cloud</button><button type="button" data-well-restore>Restore cloud wellness</button><p role="status"></p>';root.append(wellnessPanel);
const wellnessStatus=wellnessPanel.querySelector('[role=status]');
const nutritionKeys=['argus-foodDiary-v1','argus-foodTargets-v1','argus-foodDayTypes-v1','argus-foodLibrary-v1','argus-foodWeights-v1'];
const nutritionFields=['Kcal','Protein','Carbs','Fat'],nutritionMeals=['Breakfast','Lunch','Dinner','Snacks'];
const nutritionDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d));
const nutritionObject=x=>x&&typeof x==='object'&&!Array.isArray(x);
const nutritionEntry=x=>nutritionObject(x)&&typeof x.id==='string'&&x.id.length>0&&x.id.length<=200&&nutritionDate(x.date)&&nutritionMeals.includes(x.meal)&&typeof x.name==='string'&&x.name.length<=120&&Number.isFinite(x.amount)&&x.amount>0&&x.amount<=100000&&['servings','g','ml'].includes(x.unit)&&nutritionFields.every(k=>x[k]===null||Number.isFinite(x[k])&&x[k]>=0&&x[k]<=100000);
function validNutrition(k,v){try{const a=JSON.parse(v);if(k===nutritionKeys[0])return Array.isArray(a)&&a.length<=20000&&a.every(nutritionEntry)&&new Set(a.map(x=>x.id)).size===a.length;if(k===nutritionKeys[3])return Array.isArray(a)&&a.length<=5000&&a.every(t=>nutritionObject(t)&&typeof t.id==='string'&&t.id.length<=200&&typeof t.name==='string'&&t.name.length<=120&&Array.isArray(t.items)&&t.items.length>0&&t.items.length<=20000&&t.items.every(nutritionEntry));if(!nutritionObject(a)||Object.keys(a).length>20000)return false;if(k===nutritionKeys[1])return Object.entries(a).every(([d,t])=>['training','rest'].includes(d)&&nutritionObject(t)&&Object.entries(t).every(([f,n])=>nutritionFields.includes(f)&&Number.isFinite(n)&&n>0&&n<=20000));if(k===nutritionKeys[2])return Object.entries(a).every(([d,t])=>nutritionDate(d)&&['training','rest'].includes(t));if(k===nutritionKeys[4])return Object.entries(a).every(([d,w])=>nutritionDate(d)&&Number.isFinite(w)&&w>=20&&w<=400);return false}catch(e){return false}}
const supplementKeys=['argus-supplements-v1','argus-supplementIntake-v1','argus-supplementStacks-v1','argus-supplementDays-v1','argus-supplementStock-v1'];
const supplementId=x=>typeof x==='string'&&x.length>0&&x.length<=200;
const supplementQty=x=>Number.isFinite(x)&&x>0;
const supplementProduct=x=>nutritionObject(x)&&supplementId(x.id)&&typeof x.name==='string'&&nutritionDate(x.start)&&(!x.quantity||supplementQty(x.quantity))&&(!x.weekdays||Array.isArray(x.weekdays)&&x.weekdays.every(d=>Number.isInteger(d)&&d>=0&&d<=6))&&(!x.days||['all','training','rest'].includes(x.days));
function validSupplement(k,v){try{const a=JSON.parse(v);if(k===supplementKeys[3])return nutritionObject(a)&&Object.keys(a).length<=20000&&Object.entries(a).every(([d,t])=>nutritionDate(d)&&['training','rest'].includes(t));if(!Array.isArray(a)||a.length>20000)return false;if(k===supplementKeys[0])return a.every(supplementProduct)&&new Set(a.map(x=>x.id)).size===a.length;if(k===supplementKeys[1])return a.every(x=>nutritionObject(x)&&supplementId(x.id)&&nutritionDate(x.date)&&typeof x.name==='string'&&(x.quantity===undefined||supplementQty(x.quantity)))&&new Set(a.map(x=>JSON.stringify([x.id,x.date]))).size===a.length;if(k===supplementKeys[2])return a.every(x=>nutritionObject(x)&&supplementId(x.id)&&typeof x.name==='string'&&Array.isArray(x.items)&&x.items.every(supplementProduct))&&new Set(a.map(x=>x.id)).size===a.length;if(k===supplementKeys[4])return a.every(x=>nutritionObject(x)&&supplementId(x.id)&&nutritionDate(x.date)&&typeof x.unit==='string'&&Number.isFinite(x.quantity)&&typeof x.kind==='string'&&(x.price==null||Number.isFinite(x.price)&&x.price>=0));return false}catch(e){return false}}
const wellnessKey=k=>supplementKeys.includes(k)||nutritionKeys.includes(k)||['argus-recoveryLogs','argus-shopping','argus-nutritionWeight'].includes(k)||/^argus-water:\d{4}-\d{1,2}-\d{1,2}$/.test(k);
function wellnessSnapshot(){return Object.fromEntries(Object.keys(localStorage).filter(wellnessKey).map(k=>[k,localStorage.getItem(k)]));}
function validWellness(p){if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).length>10000)return false;return Object.entries(p).every(([k,v])=>{if(!wellnessKey(k)||typeof v!=='string'||v.length>2000000)return false;if(supplementKeys.includes(k))return validSupplement(k,v);if(nutritionKeys.includes(k))return validNutrition(k,v);if(k==='argus-nutritionWeight')return v===''||(Number.isFinite(Number(v))&&Number(v)>0&&Number(v)<=1000);try{const a=JSON.parse(v);if(!Array.isArray(a)||a.length>20000)return false;if(k==='argus-shopping')return a.every(x=>x&&typeof x.name==='string'&&typeof x.done==='boolean');if(k==='argus-recoveryLogs')return a.every(x=>x&&typeof x.date==='string'&&Number.isFinite(Date.parse(x.date))&&['recovery','hr','hrv','sleep'].every(m=>x[m]===undefined||Number.isFinite(x[m])));return a.every(x=>Number.isFinite(x)&&x>0);}catch(e){return false;}});}
const wellAutoLabel=document.createElement('label');wellAutoLabel.innerHTML='<input type="checkbox" style="width:auto"> Automatically sync wellness, nutrition and supplement changes';wellnessPanel.prepend(wellAutoLabel);const wellAuto=wellAutoLabel.querySelector('input');
let wellTimer,wellBusy=false,wellBase=null,wellRemote=null;
const wellOpt=()=> 'account-wellness-auto:'+activeUser?.id;
const wellSnapshot=()=>{const p=wellnessSnapshot();if(!validWellness(p))throw Error('Invalid local wellness data');return p;};
const wellCanonical=x=>Array.isArray(x)?x.map(wellCanonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,wellCanonical(x[k])])):x;
const wellEqual=(a,b)=>JSON.stringify(wellCanonical(a))===JSON.stringify(wellCanonical(b));
function stopWellConflict(message){wellAuto.checked=false;localStorage.setItem(wellOpt(),'no');clearInterval(wellTimer);wellnessStatus.textContent=message;}
async function autoWellness(){
 if(!legacyOwnerMatches())return;
 const user=activeUser,epoch=profileEpoch;if(!user||recovery||!wellAuto.checked||wellBusy||!navigator.onLine)return;
 wellBusy=true;
 try{
 const local=wellSnapshot();
 const {data,error}=await client.from('argus_wellness').select('payload,updated_at').eq('user_id',user.id).maybeSingle();if(error)throw error;if(epoch!==profileEpoch||!wellAuto.checked)return;
 const remote=data?.payload||{};if(!validWellness(remote))throw Error('Invalid cloud wellness data');
 if(!wellEqual(local,wellSnapshot()))return;
 if(wellBase===null){wellBase=local;wellRemote=remote;if(data&&!wellEqual(local,remote)){stopWellConflict('Local and cloud wellness data differ. Save or restore manually before enabling automatic uploads.');return;}}
 if(data&&!wellEqual(remote,wellRemote)&&wellEqual(local,wellBase)&&legacyOwnerMatches()){if(confirm('Cloud wellness and nutrition changed while local data is unchanged. Restore the cloud version now?')){const old=wellnessSnapshot();try{for(const k of Object.keys(old))if(!(k in remote))localStorage.removeItem(k);for(const [k,v] of Object.entries(remote))localStorage.setItem(k,v);}catch(e){for(const k of Object.keys(wellnessSnapshot()))localStorage.removeItem(k);for(const [k,v] of Object.entries(old))localStorage.setItem(k,v);throw e;}location.reload();return;}}
 if(!wellEqual(remote,wellRemote)){stopWellConflict('Wellness data changed on another device. Review using manual save or restore.');return;}
 if(!data||!wellEqual(local,wellBase)){
 const updated_at=new Date().toISOString();
 const result=data?await client.from('argus_wellness').update({payload:local,updated_at}).eq('user_id',user.id).eq('updated_at',data.updated_at).select('user_id'):await client.from('argus_wellness').insert({user_id:user.id,payload:local,updated_at}).select('user_id');
 if(epoch!==profileEpoch)return;if(result.error)throw result.error;if(!result.data?.length){stopWellConflict('Wellness data changed during upload. Review manually.');return;}
 wellBase=local;wellRemote=local;wellnessStatus.textContent='Wellness data automatically saved '+new Date().toLocaleTimeString();
 }
 }catch(e){if(epoch===profileEpoch)wellnessStatus.textContent=e.message||'Automatic wellness data upload failed.';}finally{wellBusy=false;}
}
function startWellAuto(){clearInterval(wellTimer);wellBase=null;wellRemote=null;wellAuto.checked=legacyOwnerMatches()&&localStorage.getItem(wellOpt())==='yes';if(wellAuto.checked){wellTimer=setInterval(autoWellness,15000);setTimeout(autoWellness,0);}}
wellAuto.onchange=()=>{if(!legacyOwnerMatches()){wellAuto.checked=false;return;}if(wellAuto.checked&&!confirm('Automatically upload personal health, nutrition and wellness information to your cloud account?'))wellAuto.checked=false;localStorage.setItem(wellOpt(),wellAuto.checked?'yes':'no');startWellAuto();};
window.addEventListener('online',autoWellness);
async function wellnessAction(upload){
 if(!legacyOwnerMatches())return;
 const user=activeUser,epoch=profileEpoch;if(!user||recovery||wellBusy)return;
 wellBusy=true;
 const controls=[...wellnessPanel.querySelectorAll('button')];controls.forEach(b=>b.disabled=true);
 try{
 if(upload){const payload=wellnessSnapshot();if(!validWellness(payload))throw Error('Invalid local wellness data');if(!confirm('Upload personal wellness information and replace the cloud wellness backup for '+user.email+'?'))return;const {error}=await client.from('argus_wellness').upsert({user_id:user.id,payload,updated_at:new Date().toISOString()});if(error)throw error;if(epoch===profileEpoch){wellBase=payload;wellRemote=payload;wellnessStatus.textContent='Wellness data saved to cloud.';}}
 else{const {data,error}=await client.from('argus_wellness').select('payload').eq('user_id',user.id).maybeSingle();if(error)throw error;if(epoch!==profileEpoch)return;if(!data){wellnessStatus.textContent='No cloud wellness backup yet.';return;}if(!validWellness(data.payload))throw Error('Invalid cloud wellness data');if(!confirm('Replace local recovery, hydration, food diaries, targets, saved meals, bodyweight history and shopping list? Back up local data first. The page will reload.'))return;const old=wellnessSnapshot();try{for(const k of Object.keys(old))if(!(k in data.payload))localStorage.removeItem(k);for(const [k,v] of Object.entries(data.payload))localStorage.setItem(k,v);}catch(e){for(const k of Object.keys(wellnessSnapshot()))localStorage.removeItem(k);for(const [k,v] of Object.entries(old))localStorage.setItem(k,v);throw e;}location.reload();}
 }catch(e){if(epoch===profileEpoch)wellnessStatus.textContent=e.message||'Wellness sync failed.';}finally{wellBusy=false;controls.forEach(b=>b.disabled=false);}
}
wellnessPanel.querySelector('[data-well-save]').onclick=()=>wellnessAction(true);
wellnessPanel.querySelector('[data-well-restore]').onclick=()=>wellnessAction(false);
// Shared legacy data must never be automatically uploaded under a different account.
const legacyOwnerKey='account-legacy-owner';
function legacyOwnerMatches(){return !!activeUser&&localStorage.getItem(legacyOwnerKey)===activeUser.id&&localStorage.getItem('account-legacy-scope')===activeUser.id;}
const legacyNotice=document.createElement('div');legacyNotice.className='argus-cloud-profile';legacyNotice.hidden=true;legacyNotice.innerHTML='<h3>Local data ownership</h3><p>Legacy training, calendar and wellness data is shared on this browser. Automatic uploads are blocked until you confirm ownership. Do not claim data belonging to someone else.</p><button type="button">Confirm local data belongs to me</button>';root.append(legacyNotice);
legacyNotice.querySelector('button').onclick=()=>{if(!activeUser)return;if(!confirm('Confirm that all shared local preferences, calendar, training and wellness records belong to your account. This does not transfer or erase data.'))return;localStorage.setItem(legacyOwnerKey,activeUser.id);legacyNotice.hidden=true;startPrefAuto();startCalAuto();startLogAuto();startWellAuto();};
// Switch legacy snapshots before rendering another account.
window.addEventListener('storage',e=>{if(e.key==='account-legacy-scope'){document.querySelector('main').hidden=true;document.querySelector('nav').hidden=true;location.reload();}});
function switchLegacyScope(user){
 const target=user?.id||'guest',scopeKey='account-legacy-scope',previous=localStorage.getItem(scopeKey)||localStorage.getItem(legacyOwnerKey)||'guest';
 if(previous===target){localStorage.setItem(scopeKey,target);if(user)localStorage.setItem(legacyOwnerKey,target);return false;}
 const keys=()=>Object.keys(localStorage).filter(k=>k.startsWith('argus-')&&k!=='argus-workouts-v1'&&!k.startsWith('argus-auto-sync:'));
 const snapshot=Object.fromEntries(keys().map(k=>[k,localStorage.getItem(k)]));
 const destination=JSON.parse(localStorage.getItem('account-legacy-data:'+target)||'{}');
 if(!destination||typeof destination!=='object'||Array.isArray(destination)||!Object.entries(destination).every(([k,v])=>k.startsWith('argus-')&&k!=='argus-workouts-v1'&&!k.startsWith('argus-auto-sync:')&&typeof v==='string'))throw Error('Invalid account storage');
 localStorage.setItem('account-legacy-data:'+previous,JSON.stringify(snapshot));
 try{for(const k of keys())localStorage.removeItem(k);for(const [k,v] of Object.entries(destination))localStorage.setItem(k,v);localStorage.setItem(scopeKey,target);if(user)localStorage.setItem(legacyOwnerKey,target);else localStorage.removeItem(legacyOwnerKey);}
 catch(e){for(const k of keys())localStorage.removeItem(k);for(const [k,v] of Object.entries(snapshot))localStorage.setItem(k,v);localStorage.setItem(scopeKey,previous);throw e;}
 return true;
}
// Export only the active account, including its separately stored central workouts.
const secureBackup=document.createElement('button');secureBackup.type='button';secureBackup.textContent='Download account backup';root.append(secureBackup);
secureBackup.onclick=()=>{if(!activeUser||!legacyOwnerMatches())return;const values=Object.fromEntries(Object.keys(localStorage).filter(k=>prefKeys.includes(k)||wellnessKey(k)||k==='argus-calendar-v1'||logKeys.some(x=>k==='argus-'+x)||/^argus-(week|check[0-7][0-3])$/.test(k)).map(k=>[k,localStorage.getItem(k)]));const payload={format:'argus-account-backup',version:1,created:new Date().toISOString(),values,workouts:JSON.parse(localStorage.getItem(window.argusWorkoutKey())||'[]')};const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='argus-account-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
const restoreAccount=document.createElement('input');restoreAccount.type='file';restoreAccount.accept='.json,application/json';restoreAccount.hidden=true;root.append(restoreAccount);
const restoreAccountButton=document.createElement('button');restoreAccountButton.type='button';restoreAccountButton.textContent='Restore account backup';root.append(restoreAccountButton);
restoreAccountButton.onclick=()=>restoreAccount.click();
restoreAccount.onchange=async()=>{const user=activeUser,epoch=profileEpoch,file=restoreAccount.files[0];if(!user||!legacyOwnerMatches()||!file)return;
try{if(file.size>25000000)throw Error('Backup too large');const p=JSON.parse(await file.text());if(epoch!==profileEpoch||!legacyOwnerMatches())return;
const allowed=k=>prefKeys.includes(k)||wellnessKey(k)||k==='argus-calendar-v1'||logKeys.some(x=>k==='argus-'+x)||/^argus-(week|check[0-7][0-3])$/.test(k);
if(p.format!=='argus-account-backup'||p.version!==1||!p.values||typeof p.values!=='object'||Array.isArray(p.values)||!Object.entries(p.values).every(([k,v])=>allowed(k)&&typeof v==='string'))throw Error('Unsupported backup contents');
for(const [k,v] of Object.entries(p.values)){if(prefKeys.includes(k)&&!validPreference(k,v))throw Error('Invalid preference');if(wellnessKey(k)&&!validWellness({[k]:v}))throw Error('Invalid wellness data');if(k==='argus-calendar-v1'&&!validCalendar(JSON.parse(v)))throw Error('Invalid calendar');}
const logs=Object.fromEntries(logKeys.map(k=>[k,JSON.parse(p.values['argus-'+k]||'[]')]));if(!validLogs(logs))throw Error('Invalid training logs');
if(!Array.isArray(p.workouts)||!p.workouts.every(x=>x&&typeof x.id==='string'&&x.id.length>0&&x.id.length<=200&&typeof x.Date==='string'&&typeof x.Sport==='string'&&Number.isFinite(x.seconds)&&x.seconds>0&&Number.isFinite(x.km)&&x.km>=0))throw Error('Invalid workouts');
if(syncing||prefBusy||calBusy||logBusy||wellBusy)throw Error('Wait for cloud sync to finish');
if(!confirm('Restore backup into '+user.email+'? Existing workouts are preserved by ID; matching local settings and histories are replaced. Automatic uploads will be disabled.'))return;
const key=window.argusWorkoutKey(),existing=JSON.parse(localStorage.getItem(key)||'[]'),merged=new Map(existing.map(x=>[x.id,x]));for(const x of p.workouts)if(!merged.has(x.id))merged.set(x.id,x);
const updates={...p.values,[key]:JSON.stringify([...merged.values()]),[autoKey()]:'no',[prefOpt()]:'no',[calOpt()]:'no',[logOpt()]:'no',[wellOpt()]:'no'};
const old=Object.entries(updates).map(([k])=>[k,localStorage.getItem(k)]);try{for(const [k,v] of Object.entries(updates))localStorage.setItem(k,v);}catch(e){for(const [k,v] of old){if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}throw e;}location.reload();
}catch(e){alert(e.message||'Backup restoration failed');}finally{restoreAccount.value='';}};

// First-device restoration: only populate categories without meaningful local data.
async function restoreNewDevice(user,epoch){
 const marker='account-initial-restore:'+user.id;
 if(localStorage.getItem(marker)==='yes'||!legacyOwnerMatches())return false;
 const specs=[
 ['argus_preferences',prefKeys.every(k=>localStorage.getItem(k)===null),p=>p&&typeof p==='object'&&!Array.isArray(p)&&Object.entries(p).every(([k,v])=>prefKeys.includes(k)&&validPreference(k,v)),p=>p],
 ['argus_calendars',!Object.keys(JSON.parse(localStorage.getItem('argus-calendar-v1')||'{}')).length,validCalendar,p=>({'argus-calendar-v1':JSON.stringify(p)})],
 ['argus_training_logs',logKeys.every(k=>JSON.parse(localStorage.getItem('argus-'+k)||'[]').length===0),validLogs,p=>Object.fromEntries(logKeys.map(k=>['argus-'+k,JSON.stringify(p[k])]))]
 ];
 const next={};
 for(const [table,empty,validate,convert] of specs){
 if(!empty)continue;
 const {data,error}=await client.from(table).select('payload').eq('user_id',user.id).maybeSingle();
 if(error)throw error;if(data){if(!validate(data.payload))throw Error('Invalid cloud snapshot: '+table);Object.assign(next,convert(data.payload));}
 }
 if(epoch!==profileEpoch||activeUser?.id!==user.id||switching)return false;
 const old=Object.fromEntries(Object.keys(next).map(k=>[k,localStorage.getItem(k)]));
 try{for(const [k,v] of Object.entries(next))localStorage.setItem(k,v);localStorage.setItem(marker,'yes');}
 catch(e){for(const [k,v] of Object.entries(old)){if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}throw e;}
 return Object.keys(next).length>0;
}
async function retrieveInitialWellness(user,epoch){
 const marker='account-wellness-restored:'+user.id;
 if(localStorage.getItem(marker)==='yes'||!legacyOwnerMatches())return;
 const before=wellnessSnapshot();
 if(Object.keys(before).length)return;
 const {data,error}=await client.from('argus_wellness').select('payload').eq('user_id',user.id).maybeSingle();
 if(error)throw error;
 if(epoch!==profileEpoch||activeUser?.id!==user.id||switching||Object.keys(wellnessSnapshot()).length)return;
 if(!data)return;
 if(!validWellness(data.payload))throw Error('Invalid cloud wellness snapshot');
 if(!confirm('Restore your saved recovery, hydration, nutrition and shopping data to this device?'))return;
 const written=[];
 try{for(const [k,v] of Object.entries(data.payload)){localStorage.setItem(k,v);written.push(k);}localStorage.setItem(marker,'yes');}
 catch(e){for(const k of written)localStorage.removeItem(k);throw e;}
}
async function retrieveInitialWorkouts(user,epoch){
 const key='account-workouts:'+user.id, metaKey='account-revisions:'+user.id;
 const raw=localStorage.getItem(key), oldMeta=localStorage.getItem(metaKey);
 if(JSON.parse(raw||'[]').length||oldMeta!==null)return;
 const rows=[],meta=Object.create(null);
 for(let i=0;;i+=100){
 const {data,error}=await client.from('argus_workouts').select('workout_id,payload,revision,deleted').eq('user_id',user.id).order('workout_id').range(i,i+99);
 if(error)throw error;
 if(epoch!==profileEpoch||switching)return;
 for(const row of data){const p=row.payload;if(!p||typeof p.id!=='string'||p.id!==row.workout_id||!Number.isSafeInteger(row.revision)||typeof p.Date!=='string'||typeof p.Sport!=='string'||!Number.isFinite(p.seconds)||p.seconds<=0||!Number.isFinite(p.km)||p.km<0)throw Error('Invalid cloud workout');meta[p.id]=row;if(!row.deleted)rows.push(p);}
 if(data.length<100)break;
 }
 if(epoch!==profileEpoch||activeUser?.id!==user.id||switching||localStorage.getItem(key)!==raw||localStorage.getItem(metaKey)!==oldMeta)return;
 if(!Object.keys(meta).length)return;
 try{localStorage.setItem(key,JSON.stringify(rows));localStorage.setItem(metaKey,JSON.stringify(meta));}catch(e){if(raw===null)localStorage.removeItem(key);else localStorage.setItem(key,raw);localStorage.removeItem(metaKey);throw e;}
}
const allPanel=document.createElement('div');allPanel.className='argus-cloud-profile';allPanel.hidden=true;allPanel.innerHTML='<h3>Cloud synchronisation</h3><button type="button">Sync Everything</button><p role="status">Ready</p>';syncPanel.before(allPanel);
const allButton=allPanel.querySelector('button'),allStatus=allPanel.querySelector('p');
const lastSync=document.createElement('p');allPanel.append(lastSync);
function paintLastSync(user){const t=user&&localStorage.getItem('account-last-full-sync:'+user.id);lastSync.textContent=t?'Last successful full sync: '+new Date(t).toLocaleString():'Last successful full sync: not yet recorded';}
allButton.onclick=async()=>{
 const user=activeUser,epoch=profileEpoch;if(!user||!legacyOwnerMatches()||syncing||recovery||allButton.disabled)return;
 if(!navigator.onLine){allStatus.textContent='Offline — your local data is safe. Reconnect and retry.';return;}
 if(!confirm('Sync workouts and check all cloud backups, including wellness information? Existing differing snapshots will not be overwritten.'))return;
 allButton.disabled=true;allStatus.textContent='Synchronising…';const results=[];
 try{
 await runSync(false);if(epoch!==profileEpoch)return;results.push('Workouts: '+syncStatus.textContent);
 const specs=[
 ['Preferences','argus_preferences',prefSnapshot,p=>p&&typeof p==='object'&&!Array.isArray(p)&&Object.entries(p).every(([k,v])=>prefKeys.includes(k)&&validPreference(k,v))],
 ['Calendar','argus_calendars',()=>JSON.parse(localStorage.getItem('argus-calendar-v1')||'{}'),validCalendar],
 ['Training logs','argus_training_logs',()=>Object.fromEntries(logKeys.map(k=>[k,JSON.parse(localStorage.getItem('argus-'+k)||'[]')])),validLogs],
 ['Wellness','argus_wellness',wellnessSnapshot,validWellness]];
 const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
 for(const [label,table,snapshot,valid] of specs){
 if(epoch!==profileEpoch||switching)return;
 try{const local=snapshot();if(!valid(local))throw Error('Invalid local data');
 const {data,error}=await client.from(table).select('payload').eq('user_id',user.id).maybeSingle();if(error)throw error;if(epoch!==profileEpoch||switching)return;
 if(JSON.stringify(canonical(local))!==JSON.stringify(canonical(snapshot())))throw Error('Local data changed during sync; retry');
 if(data&&!valid(data.payload))throw Error('Invalid cloud snapshot; no changes made');
 if(!data){const {error}=await client.from(table).insert({user_id:user.id,payload:local});if(error)throw error;results.push(label+': backed up');}
 else results.push(label+': '+(JSON.stringify(canonical(local))===JSON.stringify(canonical(data.payload))?'up to date':'different — review individual controls'));
 }catch(e){results.push(label+': '+e.message);}
 }
 if(epoch===profileEpoch){allStatus.textContent=results.join(' | ');if(results.some(x=>x.includes('different —')))advancedSync.open=true;if(results.length===5&&/Sync completed .*; 0 conflicts/.test(results[0])&&results.slice(1).every(x=>x.endsWith(': up to date')||x.endsWith(': backed up'))){localStorage.setItem('account-last-full-sync:'+user.id,new Date().toISOString());paintLastSync(user);}}
 }catch(e){if(epoch===profileEpoch)allStatus.textContent=e.message;}finally{allButton.disabled=false;}
};
const advancedSync=document.createElement('details');advancedSync.className='argus-cloud-profile';const advancedTitle=document.createElement('summary');advancedTitle.textContent='Advanced cloud settings';advancedSync.append(advancedTitle);allPanel.after(advancedSync);for(const panel of [syncPanel,cloud,prefPanel,calPanel,logPanel,wellnessPanel])advancedSync.append(panel);
let startupReady=false, switching=false;
function lockDashboard(){document.body.classList.remove("account-ready");document.getElementById("accountStartupNotice").hidden=false;}
function show(session){
 if(switching)return;
 advancedSync.hidden=!session?.user||recovery;allPanel.hidden=!session?.user||recovery;paintLastSync(session?.user);if(session?.user?.id!==activeUser?.id)allStatus.textContent='Ready';
 if(session?.user?.id!==activeUser?.id)lockDashboard();
 if(session?.user?.id!==activeUser?.id){conflictPanel.hidden=true;conflictPanel.replaceChildren();}
 restoreAccountButton.hidden=!session?.user||recovery;

 secureBackup.hidden=!session?.user||recovery;

 try{if(switchLegacyScope(session?.user)){switching=true;lockDashboard();location.reload();return;}}catch(e){switching=true;lockDashboard();document.querySelector('main').hidden=true;document.querySelector('nav').hidden=true;alert('Account storage could not be switched safely. Close this page and retain your backups.');return;}

 legacyNotice.hidden=!session?.user||localStorage.getItem(legacyOwnerKey)===session.user.id;

 wellnessPanel.hidden=!session?.user||recovery;if(session?.user?.id!==activeUser?.id)wellnessStatus.textContent='';

 logPanel.hidden=!session?.user||recovery;if(session?.user?.id!==activeUser?.id)logStatus.textContent='';

 calPanel.hidden=!session?.user||recovery;if(session?.user?.id!==activeUser?.id)calStatus.textContent='';

 prefPanel.hidden=!session?.user||recovery;if(session?.user?.id!==activeUser?.id)prefStatus.textContent='';

 syncPanel.hidden=!session?.user||recovery;if(session?.user?.id!==activeUser?.id)syncStatus.textContent='';
 cloud.hidden=!session?.user||recovery;cloudStatus.textContent='';
 cancel.hidden=!recovery;password.autocomplete=recovery?'new-password':'current-password';shortcut.textContent=session?.user?'My account':'Account';
 const user=session?.user||null; profile.hidden=!user||recovery;
 if(user?.id!==activeUser?.id){clearTimeout(syncTimer);activeUser=user;startWellAuto();startLogAuto();startCalAuto();startPrefAuto();auto.checked=!!user&&localStorage.getItem(autoKey())==='yes';const epoch=++profileEpoch;window.argusWorkoutUser=user?.id||null;window.dispatchEvent(new Event('argus:cloud-workouts'));nameInput.value='';paintName('');profileStatus.textContent='';profile.querySelector('[data-joined]').textContent=user?'Member since '+new Date(user.created_at).toLocaleDateString():'';if(user)setTimeout(()=>{if(epoch===profileEpoch){loadProfile(user,epoch);scheduleSync();}},0);}

 root.querySelector('[data-account-user]').textContent=session?.user?.email||'Guest mode';
 root.querySelector('[data-signout]').hidden=!session;
 form.hidden=!!session&&!recovery;
 root.querySelector('[data-reset-save]').hidden=!recovery;
 for(const b of form.querySelectorAll('button:not([data-reset-save])')) b.hidden=recovery;
 email.required=!recovery; email.hidden=recovery;
 if(startupReady&&!switching){document.body.classList.add('account-ready');document.getElementById('accountStartupNotice').hidden=true;}
}
async function act(action){
 if(!client)return;
 buttons.forEach(b=>b.disabled=true);
 try{
 let result;
 if(action==='out'){result=await client.auth.signOut();if(result.error)throw result.error;recovery=false;show(null);}
 else if(action==='reset'){if(!email.reportValidity())return;result=await client.auth.resetPasswordForEmail(email.value,{redirectTo:redirect});}
 else if(action==='save'){if(password.value.length<8)throw Error('Use at least 8 characters.');result=await client.auth.updateUser({password:password.value});}
 else {if(!form.reportValidity())return;const credentials={email:email.value,password:password.value};result=action==='signup'?await client.auth.signUp({...credentials,options:{emailRedirectTo:redirect}}):await client.auth.signInWithPassword(credentials);}
 if(result.error)throw result.error;
 if(action==='save'){recovery=false;show((await client.auth.getSession()).data.session);}
 status.textContent=action==='signup'?'Registration submitted. Check your email if confirmation is required.':action==='reset'?'If eligible, a recovery email has been requested.':action==='out'?'Signed out. Guest workout history restored.':action==='save'?'Password updated.':'Signed in.';
 password.value='';
 }catch(e){status.textContent=e.message||'Account request failed.';}
 finally{buttons.forEach(b=>b.disabled=false);}
}
form.addEventListener('submit',e=>{e.preventDefault();act(recovery?'save':'login');});
root.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',()=>act(b.dataset.action)));
try{
 const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm');
 client=createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
 client.auth.onAuthStateChange((event,session)=>{if(event==='PASSWORD_RECOVERY')recovery=true;show(session);});
 const initial=await client.auth.getSession();if(initial.error)throw initial.error;show(initial.data.session);
 if(!switching){if(activeUser){try{await retrieveInitialWorkouts(activeUser,profileEpoch);await restoreNewDevice(activeUser,profileEpoch);await retrieveInitialWellness(activeUser,profileEpoch);}catch(e){status.textContent='Initial cloud restore failed: '+e.message;}}if(!switching){await window.argusStartApp();startupReady=true;show(initial.data.session);scheduleSync();}}
 if(!status.textContent.startsWith('Initial cloud restore failed:'))status.textContent='Account service ready. Cloud workout storage available. Automatic sync is optional.';
 buttons.forEach(b=>b.disabled=false);
}catch(e){lockDashboard();document.getElementById('accountStartupNotice').textContent='Account session could not be verified. Reconnect to the internet and reload to protect your stored data.';status.textContent='Account service unavailable.';}
