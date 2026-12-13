import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from './config.js';
const root=document.getElementById('argusAccount');
const status=root.querySelector('[role=status]');
const form=root.querySelector('form');
const email=root.querySelector('[type=email]');
const password=root.querySelector('[type=password]');
const buttons=[...root.querySelectorAll('button')];
const redirect=location.origin+location.pathname;
let client, recovery=false;
function show(session){
 root.querySelector('[data-account-user]').textContent=session?.user?.email||'Guest mode';
 root.querySelector('[data-signout]').hidden=!session;
 form.hidden=!!session&&!recovery;
 root.querySelector('[data-reset-save]').hidden=!recovery;
 for(const b of form.querySelectorAll('button:not([data-reset-save])')) b.hidden=recovery;
 email.required=!recovery; email.hidden=recovery;
}
async function act(action){
 if(!client)return;
 buttons.forEach(b=>b.disabled=true);
 try{
 let result;
 if(action==='out'){result=await client.auth.signOut();recovery=false;}
 else if(action==='reset'){if(!email.reportValidity())return;result=await client.auth.resetPasswordForEmail(email.value,{redirectTo:redirect});}
 else if(action==='save'){if(password.value.length<8)throw Error('Use at least 8 characters.');result=await client.auth.updateUser({password:password.value});}
 else {if(!form.reportValidity())return;const credentials={email:email.value,password:password.value};result=action==='signup'?await client.auth.signUp({...credentials,options:{emailRedirectTo:redirect}}):await client.auth.signInWithPassword(credentials);}
 if(result.error)throw result.error;
 if(action==='save'){recovery=false;show((await client.auth.getSession()).data.session);}
 status.textContent=action==='signup'?'Registration submitted. Check your email if confirmation is required.':action==='reset'?'If eligible, a recovery email has been requested.':action==='out'?'Signed out. Local workouts remain on this device.':action==='save'?'Password updated.':'Signed in.';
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
 show((await client.auth.getSession()).data.session);
 status.textContent='Account service ready. Cloud workout sync is not enabled yet.';
 buttons.forEach(b=>b.disabled=false);
}catch(e){status.textContent='Account service unavailable. Guest mode remains available.';}
