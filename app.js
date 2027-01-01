"use strict";
(()=>{
const C=window.BuddyCore,root=document.querySelector("#app"),modalRoot=document.querySelector("#modal-root"),toastRoot=document.querySelector("#toast-root"),fileInput=document.querySelector("#import-file");
const E=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $=id=>document.getElementById(id);
const ICONS={copy:"M8 8h13v13H8zM16 8V3H3v13h5",logout:"M10 17l5-5-5-5m5 5H3m10-9h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6",home:"M3 12l9-9 9 9M5 10v11h5v-7h4v7h5V10",live:"M2 12h4l3-8 5 16 3-8h5",clock:"M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zm0-16v6l4 2",calendar:"M3 5h18v16H3zM8 2v6m8-6v6M3 10h18",wallet:"M3 5h16v14H3zM19 9h3v6h-7V9zM3 5V3h15",users:"M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9v-3a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v3m1-16a4 4 0 0 1 0 7m3 9v-3a5 5 0 0 0-3-5",chat:"M21 11a9 9 0 0 1-9 9H3l2-5a9 9 0 1 1 16-4zM8 11h.01m4 0h.01m4 0h.01",check:"M5 12l4 4L19 6",clipboard:"M8 4H4v18h16V4h-4M8 2h8v5H8zM8 14l3 3 5-6",chart:"M3 3v18h18M7 17v-6m5 6V5m5 12V9",target:"M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zm0-5a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0-5h.01",gift:"M3 8h18v5H3zM5 13v9h14v-9M12 8v14M12 8c-5 0-7-5-3-5 2 0 3 5 3 5zm0 0c5 0 7-5 3-5-2 0-3 5-3 5z",shield:"M12 2l8 4v6c0 5-4 9-8 10-4-1-8-5-8-10V6l8-4zm-4 10l3 3 5-6",gear:"M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0-6v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2",notes:"M5 3h14v18H5zM8 8h8m-8 4h8m-8 4h5",download:"M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",upload:"M12 16V4m-5 5 5-5 5 5M4 18v3h16v-3",chevron:"M9 6l6 6-6 6",left:"M15 6l-6 6 6 6",plus:"M12 5v14M5 12h14",search:"M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm6-2 6 6",bell:"M5 17h14l-2-3V8a5 5 0 0 0-10 0v6l-2 3zm5 3h4",menu:"M4 6h16M4 12h16M4 18h16",x:"M6 6l12 12M6 18L18 6",play:"M8 5l12 7-12 7z",stop:"M6 6h12v12H6z",moon:"M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11",sun:"M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2",edit:"M3 21l6-1L21 8l-5-5L4 15zM13 6l5 5",trash:"M6 7l1 14h10l1-14M3 7h18M9 7V3h6v4M10 11v6m4-6v6",alert:"M12 2l10 19H2zM12 9v5m0 3h.01",brief:"M3 7h18v14H3zM8 7V3h8v4M3 13h18m-11-2v4h4v-4",file:"M5 2h9l5 5v15H5zm9 0v6h5M8 12h8m-8 4h8",send:"M22 2l-8 20-4-9-8-4zM10 13L22 2",device:"M7 2h10v20H7zM10 18h4",swap:"M3 7h18l-4-4m4 4-4 4M21 17H3l4-4m-4 4 4 4",lock:"M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4",cloud:"M6 18a5 5 0 0 1-1-10 7 7 0 0 1 13-2 6 6 0 0 1 0 12zM9 13l2 2 4-4",dots:"M5 12h.01m7 0h.01m7 0h.01",wifi:"M2 8a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0m-11 4a5 5 0 0 1 8 0m-4 4h.01"};
function icon(name,size=19){return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(ICONS[name]||ICONS.dots)+'"/></svg>'}
const adminNav=[["Overview","home"],["Live board","live"],["Time records","clock"],["Requests","clipboard"],["Schedules","calendar"],["Campaigns","brief"],["Payroll","wallet"],["Incentives","gift"],["Reports","chart"],["Metrics","target"],["Buddies","users"],["Buddy portal","users"],["Messages","chat"],["Data exchange","cloud"],["Audit log","shield"],["Settings","gear"]];
const buddyNav=[["Today","home"],["Calendar","calendar"],["My pay","wallet"],["My metrics","target"],["Messages","chat"],["Data exchange","cloud"],["Vault & notes","notes"],["Settings","gear"]];
const palette=["#6958d7","#168f81","#e79a41","#3887cb","#d76291","#9858c4"];
const H=window.BuddyCloud;
const Z=window.BuddyTimeZone;
const Theme=window.BuddyTheme;
let displayZone=Z.load();
const zoneLabel=()=>displayZone===Z.EASTERN?"Eastern Time (ET)":"Philippine Time (PHT)";
const displayTime=value=>E(Z.timestamp(value,displayZone));
const displayShift=shift=>Z.shift(shift,displayZone);
function timezoneSelect(compact=false){return select("displayTimezone",[[Z.EASTERN,compact?"ET":"Eastern Time (ET)"],[Z.MANILA,compact?"PHT":"Philippine Time (PHT)"]],displayZone,'data-filter="display-timezone" aria-label="Display time zone" '+(compact?'class="timezone-switch" title="Switch displayed time zone"':""))}
function timezoneSettings(){return '<div class="settingsrow"><div><strong>Display time zone</strong><p>Switch the clock, attendance timestamps and shift previews. Eastern Time is the default and adjusts for daylight saving automatically. Work dates, schedules, payroll cutoffs and manual entry use Eastern Time (ET).</p></div>'+timezoneSelect()+'</div><div class="settingsrow"><div><strong>Payroll currency</strong><p>Philippine pesos (PHP)</p></div>'+badge("PHP")+'</div>'}
let cloud={rev:-1,queue:[],busy:false,error:"",loaded:false,loginNote:"",authMode:"login",accounts:[],pendingAdmin:null,pushEnabled:false,lastSync:0,lastAttempt:0,retryAt:0,failures:0,viewDirty:false,connecting:false,discarding:false};
let storageError="",storageReady=true,state=C.empty(),previous;
let remembered=H.session;
if(remembered?.user.role==="buddy"&&!remembered.user.forceChange&&remembered.expires>Date.now()){
 try{const cached=H.data();if(cached.state){state=C.validateState(cached.state);cloud.rev=cached.rev;cloud.queue=cached.queue||[];cloud.loaded=true}}catch{}
}
function signedIn(){return !!H.session&&H.session.expires>Date.now()&&!H.session.user.forceChange&&cloud.loaded}
function authForm(){
 Theme.apply(ui.theme);updateNativeAppearance();
 const connected=!!H.url,session=H.session,expired=session&&session.expires<=Date.now(),change=session?.user.forceChange&&!expired,setup=cloud.authMode==="setup"&&!change;
 const label=(name,html)=>'<label class="field"><span>'+name+'</span>'+html+'</label>';
 let controls=change?label("Temporary password",'<input name="current" type="password" autocomplete="current-password" required>')+label("New password",'<input name="password" type="password" minlength="12" maxlength="128" autocomplete="new-password" required>')+label("Confirm password",'<input name="confirm" type="password" minlength="12" autocomplete="new-password" required>'):
  (setup?label("Private setup key",'<input name="secret" type="password" required autocomplete="off">')+label("Your display name",'<input name="name" required maxlength="80" placeholder="Administrator">'):"")+
 label("Username",'<input name="username" required minlength="3" maxlength="40" autocapitalize="none" autocomplete="username" placeholder="Your username">')+
 label(setup?"Create your admin password":"Password",'<div class="password-wrap"><input name="password" type="password" required '+(setup?'minlength="12" maxlength="128" autocomplete="new-password"':'autocomplete="current-password"')+' placeholder="'+(setup?"At least 12 characters":"Your password")+'"><button type="button" class="password-toggle" data-action="reveal-password" aria-label="Show password">Show</button></div>');
 root.innerHTML='<main class="auth-shell"><section class="auth-intro"><div class="brand"><div class="brandmark">b<span>.</span></div><div><strong>buddyhub<span>.</span></strong><small>WFH BUDDIES</small></div></div><div class="auth-copy"><span class="auth-eyebrow">YOUR TEAM, CONNECTED</span><h1>Every shift. Every Buddy.</h1><p>Timekeeping, schedules, payroll and team conversations, together in one secure workspace.</p><div class="auth-features"><span>'+icon("shield")+' Private Buddy accounts</span><span>'+icon("clock")+' Offline attendance</span><span>'+icon("bell")+' Shift reminders</span></div></div><small>BuddyHub · WFH Buddies</small></section><section class="auth-main"><div class="auth-card"><div class="auth-mobile-brand"><div class="brandmark">b<span>.</span></div><strong>buddyhub.</strong></div><h1>'+E(change?"Change your temporary password":setup?"Create administrator account":session&&!expired&&!cloud.loaded?"Connect to your workspace":"Welcome back")+'</h1><p>'+E(change?"Your administrator assigned a temporary password. Choose a private password before continuing.":setup?"First-time setup only. Use the private key you configured in Cloudflare.":"Sign in to access your work schedule, time records and pay.")+'</p>'+(cloud.loginNote?'<div class="notice danger-notice">'+E(cloud.loginNote)+'</div>':"")+
 (session&&!expired&&!change&&!cloud.loaded?'<button class="btn primary" data-action="cloud-reconnect">Connect to workspace</button><button class="btn secondary" data-action="cloud-abandon">Return to sign in</button>':'<form id="cloud-auth" data-mode="'+(change?"change":setup?"setup":"login")+'">'+controls+'<button class="btn primary auth-submit" type="submit">'+(change?"Set new password":setup?"Create admin":"Sign in")+'</button></form>')+
 (!change&&!session?'<div class="auth-links"><button class="link" data-action="cloud-setup">'+(setup?"Back to sign in":"First-time administrator setup")+'</button></div>':change?'<button class="link" data-action="cloud-abandon">Return to sign in</button>':"")+
 '<p class="auth-foot">First sign-in requires an internet connection.</p><div class="auth-theme">'+ib("Toggle theme","toggle-theme",Theme.dark?"sun":"moon")+'</div></div></section></main>';
}
async function signInForm(form){
 const f=Object.fromEntries(new FormData(form)),mode=form.dataset.mode,button=form.querySelector("button[type=submit]");button.disabled=true;cloud.loginNote="";
 try{
  if(mode==="change"){
   if(f.password!==f.confirm)throw Error("Passwords do not match.");let session=await H.changePassword(f.current,f.password);H.saveSession(session);await connectWorkspace();return
  }
  if(androidApp())await stopNative();if(H.session)H.abandon();await H.api("/health",undefined,false);
  if(mode==="setup"){await H.api("/setup",{secret:f.secret,username:f.username,name:f.name,...await H.newPassword(f.password)},false);cloud.authMode="login";}
  const session=await H.api("/login",{username:f.username,...await H.existingPassword(f.username,f.password)},false);H.saveSession(session);
  if(session.user.forceChange){cloud.loaded=false;render();return}
  await connectWorkspace()
 }catch(err){cloud.loginNote=err.message;render()}finally{button.disabled=false}
}
async function connectWorkspace(){
 if(!H.session||H.session.user.forceChange){render();return}
 if(cloud.connecting||cloud.busy)return;const session=H.session;cloud.connecting=true;
 try{
  let res=await H.api("/state");
  if(H.session!==session)return;cloud.lastSync=Date.now();cloud.lastAttempt=cloud.lastSync;cloud.retryAt=0;cloud.failures=0;
  cloud.rev=res.rev;cloud.error="";cloud.loaded=true;cloud.pendingAdmin=null;
  if(H.session.user.role==="buddy"){const cache=H.data();cloud.queue=cache.queue||[];state=H.overlay(C.validateState(res.state),cloud.queue);H.store({state,queue:cloud.queue,rev:cloud.rev})}
  else{state=C.validateState(res.state);cloud.queue=[]}
  acceptProfilePhotos(res.photos);cloud.loginNote="";resetUI();const requested=new URL(location.href).searchParams.get("page");if(requested&&(manager()?adminNav:buddyNav).some(x=>x[0]===requested))nav(requested);cloud.connecting=false;if(cloud.queue.length)await syncCloud(true);await refreshPush();
 }catch(err){if(H.session!==session)return;cloud.loginNote=err.message;cloud.error=err.message;if(err.status===401||err.status===403){H.abandon();void stopNative();cloud.loaded=false;cloud.queue=[];state=C.empty()}render()}finally{cloud.connecting=false;renderStatus()}
}
function saveCloud(next){
 if(ui.page==="Buddy portal")throw Error("Buddy portal is read-only. Return to an admin page to make changes.");
 C.validateState(next);next.updatedAt=C.iso();
 if(!signedIn())throw Error("Sign in first.");
 if(H.session.user.role==="admin"){
  if(!navigator.onLine)throw Error("Admin changes require an internet connection.");
  if(cloud.pendingAdmin||cloud.connecting||cloud.discarding)throw Error("Wait for the current change to finish and try again.");
  cloud.pendingAdmin={op:C.id(),rev:cloud.rev,state:next};state=next;cloud.error="";queueMicrotask(()=>syncCloud(true));return
 }
 const changes=H.changes(state,next);
 if(!changes.length){state=next;return}
 if(cloud.discarding)throw Error("Wait for pending record review to finish.");
 if(cloud.queue.length>=500)throw Error("Too many unsynchronized changes. Connect to sync, or export a backup.");
 const queue=[...cloud.queue,{op:C.id(),changes}];
 try{H.store({state:next,queue,rev:cloud.rev})}catch{throw Error("Device storage is full. Export a backup and sync before continuing.")}
 cloud.queue=queue;state=next;cloud.error="";cloud.retryAt=0;queueMicrotask(()=>syncCloud(true))
}
// Poll independent of UI focus; only defer replacing form DOM, not receiving records.
function safeCloudRender(){return !modal&&!document.activeElement?.matches('textarea,input:not([type="date"]):not([type="checkbox"]):not([type="radio"]):not([type="button"]),[contenteditable="true"]')}
function refreshCloudView(){if(cloud.viewDirty&&safeCloudRender()){cloud.viewDirty=false;render()}else renderStatus()}
function syncFailure(message){const different=cloud.error!==message;cloud.error=message;cloud.failures++;cloud.retryAt=Date.now()+Math.min(60000,3000*2**Math.min(cloud.failures-1,5));if(different)toast("Sync needs attention: "+message,true)}
function acceptCloudState(res,queue=cloud.queue){
 if(res.rev===cloud.rev&&queue===cloud.queue){cloud.lastSync=Date.now();return}
 const next=H.overlay(C.validateState(res.state),queue);
 // Commit the local queue and snapshot together BEFORE removing acknowledged operations.
 if(H.session.user.role==="buddy")H.store({state:next,queue,rev:res.rev});
 if(res.rev!==cloud.rev||queue!==cloud.queue)cloud.viewDirty=true;
 state=next;cloud.queue=queue;cloud.rev=res.rev;cloud.lastSync=Date.now();
}
function opKeys(op){return op.changes.map(c=>c.key+":"+c.id)}
function punchOnly(op){return op.changes.length===1&&op.changes[0].key==="punches"?op.changes[0]:null}
function attendanceBatch(op,queue){
 const first=punchOnly(op);
 if(!first||first.before||!first.after||first.after.out)return {request:op,ids:[op.op]};
 // If an offline clock-in and its clock-out are both waiting, submit the
 // complete interval. A provisional open interval would overlap every
 // subsequent server record, even when the actual completed shift did not.
 const following=queue.slice(queue.indexOf(op)+1).find(o=>o.changes.some(ch=>ch.key==="punches"&&ch.id===first.id));
 const last=following&&punchOnly(following);
 if(!last||last.id!==first.id||!last.after?.out||last.after.in!==first.after.in||last.after.campaignId!==first.after.campaignId)return {request:op,ids:[op.op]};
 // Use the clock-out operation's stable ID, not an already acknowledged
 // clock-in ID. Replaying a lost response is idempotent.
 return {request:{op:following.op,changes:[{...first,after:last.after}]},ids:[op.op,following.op]}
}
function recordSyncIssue(ids,message){
 if(!cloud.queue.some(o=>ids.includes(o.op)&&o.issue!==message))return;
 const next=cloud.queue.map(o=>ids.includes(o.op)?{...o,issue:message}:o);
 // Preserve originals and diagnostics on this phone; do not change the punch.
 H.store({state,queue:next,rev:cloud.rev});cloud.queue=next;cloud.viewDirty=true
}
function confirmPunchReceipt(res,request){
 for(const ch of request.changes.filter(x=>x.key==="punches")){
  const actual=res.state?.punches?.find(x=>x.id===ch.id),expected=ch.after;
  if(!actual||!expected||actual.buddyId!==expected.buddyId||actual.campaignId!==expected.campaignId||Date.parse(actual.in)!==Date.parse(expected.in)||actual.legacyMissingOut||expected.out&&Date.parse(actual.out)!==Date.parse(expected.out)){
   throw Object.assign(Error("Server did not confirm the original clock timestamp. Your record is retained for review."),{status:409})
  }
 }
}
function pendingPunches(){
 const byId=new Map();
 for(const op of cloud.queue)for(const ch of op.changes)if(ch.key==="punches"&&ch.after){
  const prior=byId.get(ch.id);
  byId.set(ch.id,{p:ch.after,issue:op.issue||prior?.issue||"",count:(prior?.count||0)+1})
 }
 return byId
}
function clockReceipt(p){
 if(!p)return {label:"Not clocked in",tone:"neutral",detail:""};
 const pending=pendingPunches().get(p.id);
 if(pending)return {label:pending.issue?"Needs review":p.out?"Clock-out pending":"Clock-in pending",tone:"amber",detail:pending.issue||"Saved on this device; not yet received by Admin."};
 return {label:p.out?"Clock-out confirmed":"Clock-in confirmed",tone:"green",detail:"Recorded on the shared server."}
}
function pendingAttendancePanel(){
 if(manager())return "";
 const pending=[...pendingPunches().values()];
 if(!pending.length)return "";
 return panel("Attendance waiting for upload",pending.length+" record(s) retained on this device",table(["Campaign","Work date","Clock in","Clock out","Upload status"],pending.map(({p,issue})=>[tag(p.campaignId),C.shortDate(p.date),displayTime(p.in),displayTime(p.out),status(issue?"Needs review":"Pending upload")+(issue?'<small class="sync-issue-detail">'+E(issue)+'</small>':"")]))+'<div class="panelpad muted">New independent clock-ins will still upload. Do not discard these records; ask Admin to review rejected entries.</div>')
}
function retryable(err){return !err.status||err.status===429||err.status>=500||/workspace is busy/i.test(err.message)}
async function syncCloud(force=false){
 if(cloud.busy){if(force)cloud.lastAttempt=0;return}
 if(cloud.connecting||cloud.discarding||!signedIn()||!navigator.onLine||(!force&&Date.now()<cloud.retryAt))return;
 const session=H.session,admin=session.user.role==="admin",sameSession=()=>H.session===session;
 cloud.busy=true;cloud.lastAttempt=Date.now();renderStatus();
 let rejected="",authRead=false,drained=new Set(),initialIds=new Set(cloud.queue.map(o=>o.op));
 try{
  if(admin&&cloud.pendingAdmin){
   const op=cloud.pendingAdmin,res=await H.api("/mutate",{...op,workDateZone:C.TZ});if(!sameSession())return;
   cloud.pendingAdmin=null;acceptCloudState(res,[]);cloud.viewDirty=true;toast("Saved to shared workspace");
  }else if(!admin){
   const blocked=new Set();
   // Preserve rejected records, but isolate each punch ID. A rejected
   // previous-day punch must not block a valid new shift. The server still
   // rejects overlapping intervals and enforces ownership.
   while(cloud.queue.length){
    const op=cloud.queue.find(o=>!drained.has(o.op)&&!opKeys(o).some(k=>blocked.has(k)));if(!op)break;
    const batch=attendanceBatch(op,cloud.queue);
    for(const id of batch.ids)drained.add(id);
    let res;try{
     res=await H.api("/mutate",{op:batch.request.op,changes:batch.request.changes,workDateZone:C.TZ});
     if(!sameSession())return;
     confirmPunchReceipt(res,batch.request)
    }catch(err){
     if(!sameSession())return;
     if(err.status===401||err.status===428||retryable(err))throw err;
     rejected ||= err.message;for(const key of opKeys(op))blocked.add(key);recordSyncIssue(batch.ids,err.message);continue
    }
    if(!sameSession())return;
    acceptCloudState(res,cloud.queue.filter(o=>!batch.ids.includes(o.op)));
    if(batch.request.changes.some(ch=>ch.key==="punches"))toast(batch.request.changes.some(ch=>ch.key==="punches"&&ch.after?.out)?"Clock-out confirmed by server":"Clock-in confirmed by server");
   }
  }
  authRead=true;
  const res=await H.api("/state");if(!sameSession())return;
  const oldPhotos=profilePhotos;acceptProfilePhotos(res.photos);
  if(oldPhotos.size!==profilePhotos.size||[...profilePhotos].some(([id,p])=>oldPhotos.get(id)!==p))cloud.viewDirty=true;
  // An admin edit may have been entered during this GET. Let its original
  // revision be checked by the server rather than replacing the unsent edit.
  if(!cloud.pendingAdmin)acceptCloudState(res);
  if(rejected)syncFailure(rejected);else{cloud.error="";cloud.failures=0;cloud.retryAt=0}
 }catch(err){
  if(!sameSession())return;
  if(err.status===401||err.status===428||(authRead&&err.status===403)){
   toast("Session ended. Sign in again to sync any pending work.",true);H.abandon();void stopNative();cloud.loaded=false;cloud.pendingAdmin=null;state=C.empty();cloud.loginNote=err.message;cloud.error=err.message;cloud.viewDirty=true;
  }else if(admin&&cloud.pendingAdmin&&!authRead){
   // Never silently overwrite remote punches during an admin edit conflict.
   cloud.pendingAdmin=null;toast("Change not confirmed: "+err.message+" Refresh before repeating.",true);
   try{const res=await H.api("/state");if(!sameSession())return;acceptCloudState(res);cloud.viewDirty=true}catch{cloud.loaded=false;cloud.loginNote="Connect again to verify whether your last edit was saved."}
   cloud.error=err.message;
  }else syncFailure(err.message);
 }finally{
  cloud.busy=false;
  if(!sameSession()){if(!signedIn())render();else renderStatus()}
  else if(!signedIn())render();else refreshCloudView();
  // A new punch might arrive while the GET or the last POST is in flight.
  // Kick immediately instead of waiting for the foreground timer.
  if(sameSession()&&signedIn()&&navigator.onLine&&((!cloud.retryAt&&(cloud.pendingAdmin||cloud.queue.some(o=>!drained.has(o.op))))||cloud.queue.some(o=>!initialIds.has(o.op)&&!drained.has(o.op))))queueMicrotask(()=>syncCloud(true))
 }
}
function cloudDiffStatus(){return !signedIn()?"Sign in":!navigator.onLine?"Offline · device copy":cloud.queue.length?cloud.queue.length+" pending change(s)"+(cloud.error?" · needs attention":""):cloud.error?"Sync needs attention":cloud.pendingAdmin?"Saving to server…":cloud.busy||cloud.connecting?"Synchronizing…":cloud.lastSync?"Server confirmed":"Awaiting server confirmation"}
function syncDetail(){const confirmed=cloud.lastSync?"Last confirmed "+Z.clock(new Date(cloud.lastSync),displayZone)+" "+Z.abbreviation(new Date(cloud.lastSync),displayZone):"Not yet confirmed by server";return cloudDiffStatus()+" · "+confirmed+(cloud.error?" · "+cloud.error:"")}
function syncStrip(){return '<div class="attendance-sync-strip"><div class="attendance-sync-info">'+icon("cloud",19)+'<span data-sync-detail role="status">'+E(syncDetail())+'</span></div>'+btn("Sync now","cloud-sync","swap","secondary")+'</div>'}
const androidVersion=(navigator.userAgent.match(/BuddyHubAndroid\/([0-9.]+)/)||[])[1]||"";
const androidApp=()=>!!androidVersion;
if(androidApp()&&Number(androidVersion)<1.4)document.documentElement.dataset.nativeLegacy="true";
const androidBridge=()=>window.BuddyHubAndroid?.postMessage;
let nativePending=new Map(),nativeBusy=false;
if(androidBridge())window.BuddyHubAndroid.onmessage=event=>{
 try{const m=JSON.parse(event.data),p=nativePending.get(m.id);if(!p)return;nativePending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(Error(m.error)):p.resolve(m.result)}catch{}
};
function nativeCall(op,extra={}){
 if(!androidBridge())return Promise.reject(Error("Update Android System WebView and reopen BuddyHub to enable native notifications."));
 return new Promise((resolve,reject)=>{
  const id=crypto.randomUUID(),timer=setTimeout(()=>{nativePending.delete(id);reject(Error("Android notification request timed out. Try again."))},op==="prepare"?120000:25000);
  nativePending.set(id,{resolve,reject,timer});
  try{window.BuddyHubAndroid.postMessage(JSON.stringify({id,op,...extra}))}catch(e){clearTimeout(timer);nativePending.delete(id);reject(e)}
 })
}
let nativeAppearance="";
function updateNativeAppearance(){
 if(!androidBridge()||Number(androidVersion)<1.8||nativeAppearance===Theme.resolved)return;
 nativeAppearance=Theme.resolved;
 void nativeCall("theme",{theme:nativeAppearance}).catch(()=>{nativeAppearance=""});
}
function updateThemeButtons(){
 document.querySelectorAll?.('[data-action="toggle-theme"]').forEach(el=>{el.innerHTML=icon(Theme.dark?"sun":"moon");el.setAttribute("aria-label",Theme.dark?"Switch to light theme":"Switch to dark theme");el.title=Theme.dark?"Switch to light theme":"Switch to dark theme"});
}
window.addEventListener("buddyhub-theme",()=>{updateNativeAppearance();updateThemeButtons()});
async function stopNative(){if(androidBridge())try{await nativeCall("deactivate")}catch{}cloud.pushEnabled=false}
async function registerNative(st,lease){
 const session=H.session;if(!session||session.expires<=Date.now())throw Error("Sign in first.");
 let res;
 try{res=await H.api("/push/native/subscribe",{device:st.device,token:st.token,lease})}
 catch(err){if(err.status===404)throw Error("Your Cloudflare Worker is running the old notification backend. Deploy the updated Worker before enabling alerts.");throw err}
 if(H.session?.token!==session.token)throw Error("Your account changed. Sign in and enable notifications again.");
 await nativeCall("activate",{lease,account:session.user.id,expires:res.expires});
 cloud.pushEnabled=true;
}
async function refreshNative(){
 if(nativeBusy||!signedIn()||!androidBridge())return;nativeBusy=true;
 try{
  const st=await nativeCall("status"),session=H.session;
  if(!st.lease||st.account!==session.user.id||st.expires<=Date.now()){if(st.lease)await stopNative();cloud.pushEnabled=false;return}
  if(!st.allowed){cloud.pushEnabled=false;return}
  if(!navigator.onLine){cloud.pushEnabled=true;return}
  const device=await nativeCall("token");
  // Upsert on foreground for token rotation; keeps same lease and installation.
  await registerNative(device,st.lease);
 }catch(e){cloud.pushEnabled=false;console.warn("BuddyHub native notification registration needs attention:",e.message)}
 finally{nativeBusy=false;if(signedIn()&&ui.page==="Settings"&&!modal)render();}
}
async function setNative(enable){
 if(nativeBusy)throw Error("Notification setup is already in progress.");
 nativeBusy=true;
 try{
  if(enable){
   const health=await H.api("/health",undefined,false);
   if(!Object.prototype.hasOwnProperty.call(health,"nativePush"))throw Error("Notification server update required. The administrator must deploy the updated Cloudflare Worker.");
   if(!health.nativePush)throw Error(health.nativePushStatus==="wrong_project"?"Firebase is connected to the wrong project. Ask your administrator to correct the Cloudflare credential.":health.nativePushStatus?.startsWith("invalid_")?"Firebase credentials are invalid. Ask the administrator to replace the service-account JSON in Cloudflare.":"Firebase server credentials are missing. Ask the administrator to set FCM_SERVICE_ACCOUNT.");
   const st=await nativeCall("prepare");
   const lease=crypto.randomUUID().replace(/-/g,"");
   await registerNative(st,lease);toast("Android notifications enabled. Send a test notification.");
  }else{
   const st=await nativeCall("status");
   await stopNative();await H.api("/push/unsubscribe",{endpoint:"fcm:"+st.device});
   toast("Notifications disabled on this phone.");
  }
 }finally{nativeBusy=false;if(signedIn())render()}
}
async function refreshPush(){if(androidApp())return refreshNative();if(!("PushManager" in window)||!("serviceWorker" in navigator))return;try{const reg=await navigator.serviceWorker.ready;const sub=await reg.pushManager.getSubscription();cloud.pushEnabled=!!sub&&!!(await H.api("/push/status",{endpoint:sub.endpoint})).enabled;}catch{}if(signedIn()&&ui.page==="Settings"&&!modal)render();else if(signedIn())renderStatus()}
async function setPush(enable){if(!navigator.onLine)throw Error("Connect to the internet to manage notifications.");if(androidApp())return setNative(enable);if(!("Notification" in window)||!("serviceWorker" in navigator)||!("PushManager" in window))throw Error("This browser does not support web push. Use Android Chrome.");
 if(enable){let perm=await Notification.requestPermission();if(perm!=="granted")throw Error("Allow notifications in Chrome and Android settings first.")}
 let reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();
 if(enable){let key=(await H.api("/push/key")).publicKey;let raw=Uint8Array.from(atob(key.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-key.length%4)%4)),c=>c.charCodeAt(0));
  if(sub&&sub.options.applicationServerKey&&Array.from(new Uint8Array(sub.options.applicationServerKey)).join(",")!==Array.from(raw).join(",")){await sub.unsubscribe();sub=null}
  if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:raw});await H.api("/push/subscribe",sub.toJSON());cloud.pushEnabled=true;toast("Notifications enabled on this device.");
 }else{if(sub){await H.api("/push/unsubscribe",{endpoint:sub.endpoint});await sub.unsubscribe()}cloud.pushEnabled=false;toast("Notifications disabled.")}
 render();
}
async function testPush(){if(androidApp()){const st=await nativeCall("status");if(!cloud.pushEnabled||!st.lease||!st.allowed)throw Error("Enable Android notifications first.");await H.api("/push/test",{endpoint:"fcm:"+st.device});toast("Test sent to Firebase. Check this phone.");return}const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();if(!sub)throw Error("Enable notifications first.");await H.api("/push/test",{endpoint:sub.endpoint});toast("Test notification accepted by push service. Check your phone.")}
async function cloudLogout(){if(cloud.busy||cloud.pendingAdmin||cloud.queue.length)throw Error("Sync pending changes before signing out. Use Sync Center to export unresolved records.");if(!navigator.onLine)throw Error("Connect to the internet before signing out so your session and notifications can be revoked.");let sub,endpoint=null;if(androidApp()){if(nativeBusy)throw Error("Wait for notification setup to finish.");if(androidBridge()){const st=await nativeCall("status");endpoint="fcm:"+st.device;await stopNative()}}else{try{sub=await (await navigator.serviceWorker.ready).pushManager?.getSubscription();endpoint=sub?.endpoint||null}catch{}}
 await H.api("/logout",{endpoint});if(sub)try{await sub.unsubscribe()}catch{}H.clear();state=C.empty();cloud.loaded=false;cloud.pushEnabled=false;cloud.loginNote="";ui.notesUnlocked=false;ui.notesKey="";ui.notes=[];ui.chatDrafts={};ui.scheduleClip=null;ui.scheduleTarget=null;closeModal();render()
}
async function openAccount(id){if(!manager())throw Error("Administrator access required.");if(cloud.pendingAdmin||cloud.busy)throw Error("Wait until the Buddy profile is synchronized.");
 let res=await H.api("/accounts"),a=res.accounts.find(x=>x.id===id),b=buddy(id);if(!b)throw Error("Buddy profile not found.");
 saveModal(a?"Manage "+b.name+"'s login":"Create "+b.name+"'s login",field("Username",input("username",a?.username||"","text",'required minlength="3" maxlength="40" autocapitalize="none" autocomplete="off"'))+field(a?"New temporary password":"Temporary password",input("password","","password",'required minlength="12" maxlength="128" autocomplete="new-password"'))+'<p class="muted">Share the temporary password privately. The Buddy must change it on their first sign-in. Resetting the password revokes existing sessions.</p>'+(a?'<div class="actions">'+btn(a.enabled?"Disable login":"Enable login","cloud-account-toggle","shield","secondary",{id,enabled:a.enabled?"0":"1"})+'</div>':""),async f=>{await H.api("/accounts",{id,username:f.username,...await H.newPassword(f.password)});toast("Buddy login saved. Share the username and temporary password privately.");return true},a?"Reset login":"Create login")
}
function cloudSettings(){
 return heading("Settings","Manage your account, notifications and app preferences.")+
 panel("Your account","",'<div class="profile account-profile">'+myAvatar(46)+'<div class="account-identity"><h2>'+E(actor())+'</h2><p>'+E(H.session.user.username)+' · '+(manager()?"Administrator":"Buddy")+'</p></div>'+btn("Log out","cloud-logout","logout","logout-btn")+'</div>'+profilePhotoSettings()+'<div class="settingsrow"><div><strong>Change password</strong><p>Choose a new private password.</p></div>'+btn("Change password","cloud-change-password","lock")+'</div><div class="settingsrow"><div><strong>Appearance</strong><p>Choose how BuddyHub looks.</p></div>'+select("theme",[["Light","Light"],["Dark","Dark"],["Midnight","Midnight"],["Ocean","Ocean"],["Paper","Paper"],["Auto","Auto"]],ui.theme,'data-filter="theme"')+'</div>'+timezoneSettings()+'')+
 panel("Notifications",androidApp()?"Reminders and updates on this phone.":"Allow browser notifications on this device.",'<div class="settingsrow"><div><strong>Shift reminders</strong><p>Alerts before shifts, missed clock-ins and clock-outs. Internet and notification permission required.</p></div>'+btn(cloud.pushEnabled?"Disable notifications":"Enable notifications","cloud-push","bell",cloud.pushEnabled?"secondary":"primary",{enable:cloud.pushEnabled?"0":"1"})+'</div><div class="settingsrow"><div><strong>Test notification</strong><p>Enable notifications, then send a test alert.</p></div>'+btn("Send test","cloud-test-push","bell","secondary",{},!cloud.pushEnabled)+'</div>')+
 panel("Install & offline","",'<div class="settingsrow"><div><strong>Web interface v1.17</strong><p>Check for the latest app improvements without clearing your records.</p></div>'+btn("Refresh app","refresh-app","swap","secondary")+'</div>'+(androidApp()?'<div class="settingsrow"><div><strong>BuddyHub Android</strong><p>Installed app · Native notifications</p></div>'+badge("v"+androidVersion,"green")+'</div>':'<div class="settingsrow"><div><strong>Install BuddyHub on Android</strong><p>Open in Chrome and choose Install app or Add to Home screen.</p></div>'+btn("Install app","install","device","primary")+'</div>')+'<div class="settingsrow"><div><strong>Offline status</strong><p id="offline-detail"></p></div>'+badge(ui.offlineReady?"Ready":"Check connection",ui.offlineReady?"green":"amber")+'</div>')+
 panel("Data and backups","",'<div class="settingsrow"><div><strong>Shared workspace</strong><p>'+E(H.url)+'</p></div>'+btn("Sync center","nav","cloud","secondary",{page:"Data exchange"})+'</div><div class="settingsrow"><div><strong>Download backup</strong><p>Exports '+(manager()?"your workspace records, not user passwords":"only your scoped Buddy records")+'. Keep this file private.</p></div>'+btn("Backup JSON","backup","download","primary")+'</div>'+(manager()?'<div class="settingsrow"><div><strong>Restore old backup</strong><p>Replace the shared records after confirmation. Accounts must be created or reconnected by the admin. Back up first.</p></div>'+btn("Restore backup","import-backup","upload")+'</div><div class="settingsrow"><div><strong>Share login link</strong><p>Copy the app link and send it to your Buddies.</p></div>'+btn("Copy link","cloud-share","swap")+'</div><div class="settingsrow"><div><strong>Original offline data on this browser</strong><p>Download your pre-upgrade local records if you have them.</p></div>'+btn("Export old data","cloud-old-backup","download")+'</div>':""))+
 panel("Privacy","",'<div class="panelpad"><p>Your records are private to your role. Keep your device locked. Offline punches require admin review.</p></div><div class="settingsrow"><div><strong>Log out of BuddyHub</strong><p>Sync pending records before leaving this device.</p></div>'+btn("Log out","cloud-logout","logout","logout-btn")+'</div>')
}
function cloudExchange(){
 return heading("Sync center","Attendance and work records are synchronized automatically.")+syncStrip()+
 panel("Connection status","",'<div class="panelpad"><div class="notice">'+icon("cloud",24)+' <span data-sync-detail>'+E(syncDetail())+'</span></div>'+'<p>'+E(manager()?"Admin changes need an online connection.": "Your clock records, messages and requests are saved on this phone and uploaded when you reconnect and open BuddyHub.")+'</p></div>')+
 pendingAttendancePanel()+panel("Protect your data","",'<div class="panelpad actions">'+btn("Download backup","backup","download","secondary")+(cloud.queue.length?btn("Export pending changes","cloud-export-queue","download")+btn("Discard pending changes","cloud-discard-queue","trash"):"")+'</div><div class="panelpad"><p>Do not discard pending records until you have downloaded them and discussed any rejected time entries with your administrator.</p></div>')
}
let ui={metricDate:C.dateKey(),chatDrafts:{},page:state.mode==="buddy"?"Today":"Overview",preview:"",drawer:false,search:"",campaign:"all",buddy:"all",range:C.rangeFor(C.dateKey()),payMode:"cycles",week:scheduleWeekStart(C.dateKey()),schedulePage:0,scheduleInsightsOpen:null,scheduleClip:null,scheduleTarget:null,month:C.dateKey().slice(0,7),selectedDate:C.dateKey(),chatTo:"team",chatTab:"Team",clockCampaign:"",theme:Theme.load(state.settings?.theme),offlineReady:false,installPrompt:null,importKind:"",notesKey:"",notesUnlocked:false,notes:[]};
let modal=null,toastTimer;
let portal=null;
const portalTabs=[["Today","home"],["Calendar","calendar"],["My pay","wallet"],["My metrics","target"],["Messages","chat"]];
const manager=()=>H.session?.user.role==="admin"&&state.mode==="admin";
const me=()=>C.find(state.buddies,state.selfId);
const actor=()=>manager()?state.owner.name:me()?.name||"Buddy";
const buddies=()=>state.buddies.filter(b=>b.active);
const buddy=id=>C.find(state.buddies,id);
const camp=id=>C.find(state.campaigns,id);
const name=id=>id==="admin"?state.owner.name:buddy(id)?.name||state.contacts?.find(x=>x.id===id)?.name||"Buddy";
const campName=id=>camp(id)?.name||"Unassigned";
const allowedCamps=()=>state.campaigns.filter(c=>me()?.campaigns?.includes(c.id));
const today=()=>C.dateKey();
const currRange=()=>ui.range;
const formatMode=x=>({hourly:"Hourly",daily:"Daily",shift:"Per shift","semi-monthly":"Semi-monthly",weekly:"Weekly",biweekly:"Biweekly",monthly:"Monthly",work:"Work",off:"Day off",leave:"Leave",day:"Per day",hour:"Per hour",week:"Per week",none:"Tracked only"}[x]||x);
const safeColor=c=>/^#[0-9a-f]{6}$/i.test(c)?c:"#6958d7";
const m=C.money, h=C.hour;
function save(next){saveCloud(next)}
function tx(fn,success="Saved"){try{if(ui.page==="Buddy portal")throw Error("Buddy portal is read-only.");const next=structuredClone(state);const value=fn(next);save(next);render();if(success)toast(manager()?"Sending to shared workspace…":navigator.onLine?"Saved on device · syncing…":"Saved offline · sync when online");return {ok:true,value}}catch(e){toast(e.message,true);renderStatus();return {ok:false}}}
function toast(message,error=false){clearTimeout(toastTimer);toastRoot.innerHTML='<div class="toast '+(error?"error":"")+'">'+icon(error?"alert":"check",20)+'<span>'+E(message)+'</span><button class="iconbtn" data-action="dismiss-toast" aria-label="Dismiss">'+icon("x",16)+'</button></div>';toastTimer=setTimeout(()=>toastRoot.innerHTML="",4500)}
function nav(page){if(signedIn()&&!(manager()?adminNav:buddyNav).some(x=>x[0]===page))return;if(ui.page==="Buddy portal"&&page!=="Buddy portal"){portal=null;closeModal()}ui.page=page;ui.drawer=false;ui.search="";ui.buddy="all";ui.campaign="all";if(page==="My pay"){ui.payMode="cycles";ui.range=C.rangeFor(today())}if(page==="Payroll"){ui.range=[C.dayAdd(today(),-35),today()]}if(page==="Time records"||page==="Overview"){ui.range=C.rangeFor(today());if(page==="Time records"&&ui.range[0]===today())ui.range[0]=C.dayAdd(today(),-1)}render();window.scrollTo({top:0,behavior:"instant"})}
function avatar(n,i=0,size=36,photo=null){const color=palette[Math.abs(Number(i)||0)%palette.length],valid=C.validProfilePhoto(photo);return '<span class="avatar'+(valid?' avatar-photo':'')+'" style="--avatar:'+color+';width:'+size+'px;height:'+size+'px">'+(valid?'<img src="'+E(photo)+'" alt="" decoding="async">':E(C.initials(n)))+'</span>'}
// Photos are read from the server's separate thumbnail store, not payroll or backup data.
let photoAccount="",photoFeature=false,profilePhotos=new Map();
function acceptProfilePhotos(list){
 const account=H.session?.user?.id||"";
 photoAccount=account;photoFeature=!!account&&Array.isArray(list);
 profilePhotos=new Map(photoFeature?list.filter(x=>x&&typeof x.id==="string"&&C.validProfilePhoto(x.photo)).map(x=>[x.id,x.photo]):[]);
}
function photoFor(id){return id&&photoAccount===H.session?.user?.id?profilePhotos.get(id):undefined}
function profileAvatar(id,size=36){return avatar(name(id),buddy(id)?.color||0,size,photoFor(id))}
function myAvatar(size=46){return manager()?avatar(actor(),0,size):profileAvatar(me()?.id,size)}
function profilePhotoSettings(){
 if(manager())return "";
 const has=!!photoFor(me()?.id);
 return '<div class="settingsrow profile-photo-row"><div><strong>Display picture</strong><p>Choose a profile photo visible to signed-in teammates.</p></div>'+btn(has?"Change picture":"Add picture","profile-photo","edit","secondary",{},!photoFeature)+(photoFeature?"":'<small class="muted">Connect to the updated server to change your picture.</small>')+'</div>';
}
async function prepareProfilePhoto(file){
 C.assert(file&&file.size>0&&file.size<=12000000,"Choose a photo up to 12 MB.");
 C.assert(["image/jpeg","image/png","image/webp"].includes(file.type)||(!file.type&&/\.(jpe?g|png|webp)$/i.test(file.name||"")),"Choose a JPG, PNG or WebP photo.");
 const url=URL.createObjectURL(file);
 try{
  const img=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error("This image could not be opened. Choose another photo."));im.src=url});
  const w=img.naturalWidth,h=img.naturalHeight;
  C.assert(w>0&&h>0&&w*h<=50000000,"The photo is too large to process. Choose a smaller one.");
  const canvas=document.createElement("canvas");canvas.width=canvas.height=192;
  const ctx=canvas.getContext("2d");C.assert(ctx,"This device cannot prepare the photo.");
  ctx.fillStyle="#ffffff";ctx.fillRect(0,0,192,192);const side=Math.min(w,h);
  ctx.drawImage(img,(w-side)/2,(h-side)/2,side,side,0,0,192,192);
  for(const quality of [.87,.76,.64,.50,.35,.22]){const data=canvas.toDataURL("image/jpeg",quality);if(C.validProfilePhoto(data))return data}
  throw Error("Could not make a small profile photo. Try another image.");
 }finally{URL.revokeObjectURL(url)}
}
function renderPhotoPreview(){
 const draft=modal?.photoDraft,node=$("photo-preview"),status=$("photo-status"),form=$("modal-form");
 if(!draft||!node||!status||!form)return;
 node.innerHTML=avatar(actor(),me()?.color||0,104,draft.photo);
 status.textContent=draft.loading?"Preparing picture…":draft.error||(!draft.photo?"Your initials will be displayed.":"Your new picture is ready to save.");
 const submit=form.querySelector('button[type="submit"]');if(submit)submit.disabled=draft.loading||draft.saving||!!draft.error;
}
function openProfilePhoto(){
 C.assert(signedIn()&&!manager()&&me()&&photoFeature,"Connect to BuddyHub to configure your display picture.");
 const original=photoFor(me().id)||null,account=H.session.user.id;
 saveModal("Display picture",'<div class="photo-preview" id="photo-preview">'+avatar(actor(),me()?.color||0,104,original)+'</div><p class="photo-help">Choose a photo from your device. The center is cropped to a square and the thumbnail is shared only with signed-in teammates.</p><label class="field"><span>Choose a photo</span><input type="file" id="profile-photo-file" accept="image/jpeg,image/png,image/webp"></label><p class="muted photo-status" id="photo-status" role="status">'+(original?"Your current picture.":"Your initials will be displayed.")+'</p>'+btn("Remove picture","profile-photo-remove","trash","secondary"),async()=>{
  const current=modal,d=current?.photoDraft;
  C.assert(d&&!d.loading&&!d.saving&&!d.error&&H.session?.user?.id===d.account&&signedIn(),"Wait for the photo or sign in again.");
  if(d.photo===d.original)return true;
  C.assert(navigator.onLine,"Connect to the internet to save your display picture.");
  d.saving=true;renderPhotoPreview();
  try{
   const res=await H.api("/profile/photo",{photo:d.photo});
   C.assert(res.photo===null||C.validProfilePhoto(res.photo),"The server could not confirm your picture.");
   if(H.session?.user?.id===d.account&&photoAccount===d.account){if(res.photo===null)profilePhotos.delete(d.account);else profilePhotos.set(d.account,res.photo);render();toast(res.photo===null?"Display picture removed":"Display picture saved")}
   return true;
  }finally{d.saving=false;if(modal===current)renderPhotoPreview()}
 },"Save picture");
 modal.photoDraft={original,photo:original,account,loading:false,saving:false,error:"",sequence:0};
}
async function selectProfilePhoto(file){
 const current=modal,d=current?.photoDraft;if(!file||!d||d.saving)return;
 const seq=++d.sequence;d.loading=true;d.error="";renderPhotoPreview();
 try{const result=await prepareProfilePhoto(file);if(modal===current&&seq===d.sequence)d.photo=result}
 catch(e){if(modal===current&&seq===d.sequence)d.error=e.message}
 finally{if(modal===current&&seq===d.sequence){d.loading=false;renderPhotoPreview()}}
}
function removeProfilePhotoDraft(){
 const d=modal?.photoDraft;if(!d||d.saving)return;
 d.sequence++;d.loading=false;d.error="";d.photo=null;const input=$("profile-photo-file");if(input)input.value="";renderPhotoPreview();
}
function person(id){const b=buddy(id);return '<div class="person">'+profileAvatar(id)+'<div><strong>'+E(name(id))+'</strong><small>'+E(b?.email||"WFH Buddy")+'</small></div></div>'}
function tag(id){return '<span class="campaign"><i style="background:'+safeColor(camp(id)?.color)+'"></i>'+E(campName(id))+'</span>'}
const badge=(t,color="neutral")=>'<span class="badge '+color+'">'+E(t)+'</span>';
function status(v){let col=["On the clock","Clocked in late","Clock-in confirmed","Clock-out confirmed","Done today","Complete","Approved","Paid","Active","Sent","Delivered"].includes(v)?"green":["Late / absent","Missing clock-out","Overlap","Declined","Inactive"].includes(v)?"red":["Pending","Pending upload","Needs review","No clock-in received","Clock-in pending","Clock-out pending","Not in yet","Draft","Unscheduled","Unscheduled · review","Check schedule","Outside shift","Awaiting server"].includes(v)?"amber":"neutral";return '<span class="badge '+col+'"><i></i>'+E(v)+'</span>'}
function btn(t,action,iconName="",cls="secondary",data={},disabled=false){return '<button type="button" class="btn '+cls+'" data-action="'+E(action)+'" '+Object.entries(data).map(([k,v])=>'data-'+k+'="'+E(v)+'"').join(" ")+' '+(disabled?"disabled":"")+'>'+(iconName?icon(iconName,17):"")+E(t)+'</button>'}
function ib(t,action,iconName,data={}){return '<button type="button" class="iconbtn" title="'+E(t)+'" aria-label="'+E(t)+'" data-action="'+E(action)+'" '+Object.entries(data).map(([k,v])=>'data-'+k+'="'+E(v)+'"').join(" ")+'>'+icon(iconName,18)+'</button>'}
function link(t,action,data={}){return '<button type="button" class="link" data-action="'+E(action)+'" '+Object.entries(data).map(([k,v])=>'data-'+k+'="'+E(v)+'"').join(" ")+'>'+E(t)+'</button>'}
function heading(t,sub,actions=""){return '<div class="pageheading"><div><h1>'+E(t)+'</h1><p>'+E(sub)+'</p></div>'+(actions?'<div class="actions">'+actions+'</div>':"")+'</div>'+(signedIn()&&ui.page===t&&["Overview","Live board","Time records","Schedules"].includes(t)?syncStrip():"")}
function panel(t,sub,html,action=""){return '<section class="panel"><div class="panelhead"><div><h2>'+E(t)+'</h2>'+(sub?'<p>'+E(sub)+'</p>':"")+'</div>'+action+'</div>'+html+'</section>'}
function table(headers,rows,emptyTitle="Nothing here yet"){return rows.length?'<div class="tablewrap"><table><thead><tr>'+headers.map(t=>'<th>'+E(t)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>':empty(emptyTitle,"New records will appear here.")}
function empty(title="Nothing here yet",message="New records will appear here."){return '<div class="empty"><div class="emptyicon">'+icon("clipboard",24)+'</div><h3>'+E(title)+'</h3><p>'+E(message)+'</p></div>'}
function stats(cards){return '<div class="stats">'+cards.map(([label,val,desc,ico,color])=>'<div class="stat"><div class="stat-top"><span>'+E(label)+'</span><span class="staticon '+color+'">'+icon(ico,21)+'</span></div><div class="stat-value">'+E(val)+'</div><div class="stat-caption">'+E(desc)+'</div></div>').join("")+'</div>'}
function select(name,opts,value,extra=""){return '<select name="'+E(name)+'" '+extra+'>'+opts.map(([v,t])=>'<option value="'+E(v)+'" '+(String(v)===String(value)?"selected":"")+'>'+E(t)+'</option>').join("")+'</select>'}
const field=(t,content)=>'<label class="field"><span>'+E(t)+'</span>'+content+'</label>';
function input(name,value="",type="text",extra=""){return '<input name="'+E(name)+'" type="'+type+'" value="'+E(value)+'" '+extra+'>'}
const textArea=(name,value="",extra="")=>'<textarea name="'+E(name)+'" '+extra+'>'+E(value)+'</textarea>';
function campaignOpts(bid=null,all=false){return [...(all?[["all","All campaigns"]]:[]),...state.campaigns.filter(c=>!bid||buddy(bid)?.campaigns.includes(c.id)).map(c=>[c.id,c.name])]}
function buddyOpts(all=false){return [...(all?[["all","All buddies"]]:[]),...buddies().map(b=>[b.id,b.name])]}
function payCampaignOpts(){let b=me();return [["all","All campaigns"],...state.campaigns.filter(c=>b?.campaigns.includes(c.id)||state.punches.some(p=>p.buddyId===b?.id&&p.campaignId===c.id)).map(c=>[c.id,c.name])]}
function filterbar(includeBuddy=true){return '<div class="rangebar">'+field("From",input("from",ui.range[0],"date",'data-filter="from"'))+field("To",input("to",ui.range[1],"date",'data-filter="to"'))+select("campaign",!manager()&&ui.page==="My pay"?payCampaignOpts():campaignOpts(manager()?null:me()?.id,true),ui.campaign,'data-filter="campaign" aria-label="Campaign filter"')+(manager()&&includeBuddy?select("buddy",buddyOpts(true),ui.buddy,'data-filter="buddy" aria-label="Buddy filter"'):"")+'</div>'}
function scopedBuddies(){return (manager()?buddies():[me()].filter(Boolean)).filter(b=>ui.buddy==="all"||b.id===ui.buddy).filter(b=>!ui.search||b.name.toLowerCase().includes(ui.search.toLowerCase()))}
function rowScope(){return scopedBuddies().flatMap(b=>C.payRows(state,b.id,ui.range[0],ui.range[1],ui.campaign))}
function totals(){let p=scopedBuddies().map(b=>C.payroll(state,b.id,ui.range[0],ui.range[1],ui.campaign));return {hours:p.reduce((a,b)=>a+b.hours,0),net:C.round(p.reduce((a,b)=>a+b.net,0)),basic:C.round(p.reduce((a,b)=>a+b.basic,0)),earned:C.round(p.reduce((a,b)=>a+b.earned,0)),adjust:C.round(p.reduce((a,b)=>a+b.adjust,0)),...C.adjustmentTotals(p.flatMap(x=>x.adjustments)),paid:C.round(p.reduce((a,b)=>a+(b.paid||0),0)),unpaidNet:C.round(p.reduce((a,b)=>a+(b.unpaidNet||0),0)),count:p.length}}
let viewportMax=0,viewportWidth=0,nativeIme=false;
function updateVisibleViewport(){
 const v=window.visualViewport,w=Math.round(window.innerWidth),h=Math.max(100,Math.round(Math.min(window.innerHeight||9999,v?.height||9999)));
 if(Math.abs(w-viewportWidth)>40){viewportWidth=w;viewportMax=h}
 const focused=document.activeElement?.matches("input,textarea,[contenteditable=true]");
 if(!focused&&!nativeIme)viewportMax=Math.max(viewportMax,h);
 const keyboard=nativeIme||!!focused&&((viewportMax-h)>120||(window.innerHeight-(v?.height||window.innerHeight))>120);
 document.documentElement.style.setProperty("--visible-height",h+"px");
 document.documentElement.dataset.keyboard=String(keyboard);
 document.documentElement.dataset.composing=String(!!document.activeElement?.closest("#message-form")&&!!focused);
}
window.addEventListener("resize",updateVisibleViewport,{passive:true});
window.visualViewport?.addEventListener("resize",updateVisibleViewport,{passive:true});
window.visualViewport?.addEventListener("scroll",updateVisibleViewport,{passive:true});
window.addEventListener("buddyhub-keyboard",e=>{nativeIme=e.detail===true;updateVisibleViewport()});
document.addEventListener("focusin",()=>{updateVisibleViewport();requestAnimationFrame(updateVisibleViewport)});
document.addEventListener("focusout",()=>requestAnimationFrame(()=>{updateVisibleViewport();refreshCloudView()}));
function renderStatus(){const el=$("network-status");if(el)el.innerHTML='<span class="networkdot '+(!navigator.onLine||cloud.error?"offline":"")+'"></span>'+E(cloud.error?"Sync issue":!navigator.onLine?"Offline":cloud.queue.length?"Pending sync":cloud.busy?"Syncing…":cloud.lastSync?"Synced":"Connecting");let s=$("storage-status");if(s)s.textContent=cloudDiffStatus();let o=$("offline-detail");if(o)o.textContent=ui.offlineReady?"Offline ready · app shell cached":location.protocol==="file:"?"Open via HTTPS to enable installation and offline cache":"Caching app files…";document.querySelectorAll?.("[data-sync-detail]").forEach(el=>{el.textContent=syncDetail();el.closest?.(".attendance-sync-strip")?.classList.toggle("sync-attention",!!cloud.error||!navigator.onLine||!!cloud.queue.length)})}
function render(){
 cloud.viewDirty=false;
 const oldScheduleCell=document.activeElement?.closest?.("[data-schedule-cell]");
 const oldComposer=document.getElementById("message-form"),oldInput=oldComposer?.elements?.body,oldMessages=document.getElementById("messages");
 const oldThread=oldComposer?.dataset.thread,oldScroll=oldMessages?.scrollTop||0,oldNearBottom=!oldMessages||oldMessages.scrollHeight-oldMessages.scrollTop-oldMessages.clientHeight<70;
 const oldFocused=oldInput&&document.activeElement===oldInput;
 if(oldThread&&oldInput)ui.chatDrafts[oldThread]=oldInput.value;
 if(!signedIn()){delete document.documentElement.dataset.page;authForm();return}
 document.documentElement.dataset.page=ui.page==="Messages"?"messages":ui.page==="Settings"?"settings":ui.page==="Schedules"?"schedules":"workspace";
 Theme.apply(ui.theme);updateNativeAppearance();
 const navs=manager()?adminNav:buddyNav, pending=state.requests.filter(r=>r.status==="Pending"&&(manager()||r.buddyId===me()?.id)).length;
 const sections=navs.map(([l,i],n)=>((manager()&&[0,5,10,14].includes(n))||!manager()&&n===0?'<div class="navgroup">'+(manager()?({0:"WORKSPACE",5:"MANAGEMENT",10:"TEAM",14:"PREFERENCES"}[n]):"MY WORKSPACE")+'</div>':"")+'<button class="navitem '+(ui.page===l?"active":"")+'" data-action="nav" data-page="'+E(l)+'">'+icon(i,19)+'<span>'+E(l==="Data exchange"?"Sync center":l)+'</span>'+(l==="Requests"&&pending?'<b>'+pending+'</b>':"")+'</button>').join("");
 const title=manager()?state.owner.name:me()?.name||"Buddy";
 const mobile=manager()?[["Overview","home","Home"],["Live board","live","Live"],["Payroll","wallet","Pay"],["Data exchange","cloud","Sync"]]:[["Today","home","Today"],["Calendar","calendar","Calendar"],["My pay","wallet","Pay"],["Messages","chat","Chat"]];
 root.innerHTML='<div class="app-shell '+(ui.page==="Messages"?"chat-page":ui.page==="Settings"?"settings-page":ui.page==="Schedules"?"schedule-page":"")+'">'+(ui.drawer?'<div class="mobile-overlay" data-action="drawer-close"></div>':"")+'<aside class="sidebar '+(ui.drawer?"draweropen":"")+'"><div class="brand"><div class="brandmark">b<span>.</span></div><div><strong>buddyhub<span>.</span></strong><small>WFH BUDDIES</small></div>'+ib("Close menu","drawer-close","x")+'</div><div class="workspace"><div class="workspaceicon">'+icon("brief",20)+'</div><div><strong>WFH Buddies</strong><small>'+E(manager()?"Admin workspace":"Buddy workspace")+'</small></div></div><div class="navscroll">'+sections+'</div><div class="sidebarfoot">'+''+'<button class="usercard" data-action="nav" data-page="Settings">'+myAvatar(39)+'<div><strong>'+E(title)+'</strong><small>'+E(manager()?"Administrator":"Buddy")+'</small></div>'+icon("dots",17)+'</button><div class="local-save">'+icon("shield",14)+'<span id="storage-status">'+(storageReady?cloudDiffStatus():"Storage error")+'</span></div>'+btn("Log out","cloud-logout","logout","logout-btn sidebar-logout")+'</div></aside><div class="main"><header class="topbar">'+ib("Open navigation","drawer","menu")+'<div class="breadcrumb"><span>Workspace</span>'+icon("chevron",14)+'<strong>'+E(ui.page==="Data exchange"?"Sync center":ui.page)+'</strong></div><div class="topactions">'+(ui.preview?badge("Buddy preview","amber"):"")+'<span class="network" id="network-status"></span>'+timezoneSelect(true)+(ui.page==="Settings"?btn("Log out","cloud-logout","logout","logout-btn header-logout"):ib("Toggle theme","toggle-theme",Theme.dark?"sun":"moon"))+(androidApp()?"":ib("Install app","install","device"))+'<span class="topdivider"></span><button class="topprofile" data-action="nav" data-page="Settings">'+myAvatar(34)+'<span>'+E(title.split(" ")[0])+'</span></button></div></header><main class="maincontent">'+(storageError?'<div class="notice danger-notice">'+icon("alert",20)+'<span>'+E(storageError)+'</span>'+btn("Download backup","backup","download")+'</div>':"")+(state.demo&&manager()?'<div class="demo-banner"><span class="demobadge">DEMO</span><span>Explore with sample data. Create a real workspace when you are ready.</span>'+link("Start fresh","start-fresh")+'</div>':"")+(state.mode==="buddy"?'<div class="local-banner">'+icon("swap",17)+' <span>Your personal Buddy workspace · changes sync when connected.</span></div>':"")+pageContent()+'</main><footer class="footer"><span>BuddyHub · WFH Buddies</span><span>Web app · v1.17</span></footer></div><nav class="bottomnav">'+mobile.map(([l,i,t])=>'<button class="'+(ui.page===l?"active":"")+'" data-action="nav" data-page="'+E(l)+'">'+icon(i,21)+'<span>'+E(t)+'</span></button>').join("")+'<button data-action="drawer">'+icon("menu",21)+'<span>More</span></button></nav></div>';
 updateThemeButtons();renderStatus();updateClock();renderPaymentQRs();
 if(ui.page==="Schedules"&&!modal&&oldScheduleCell)requestAnimationFrame(()=>{if(!modal&&ui.page==="Schedules")selectScheduleTarget(oldScheduleCell.dataset.buddy,oldScheduleCell.dataset.date,true)});
 if(ui.page==="Messages"){
  const form=document.getElementById("message-form"),scroller=document.getElementById("messages");
  if(scroller)requestAnimationFrame(()=>{scroller.scrollTop=oldThread===form?.dataset.thread&&!oldNearBottom?oldScroll:scroller.scrollHeight});
  if(oldFocused&&oldThread===form?.dataset.thread)requestAnimationFrame(()=>form?.elements.body?.focus({preventScroll:true}));
 }
 updateVisibleViewport();
}
function pageContent(){
 const page=ui.page;
 if(page==="Overview")return overview();
 if(page==="Live board")return live();
 if(page==="Time records")return records();
 if(page==="Requests")return requests();
 if(page==="Schedules")return schedules();
 if(page==="Campaigns")return campaigns();
 if(page==="Payroll")return payrollPage();
 if(page==="Incentives")return incentives();
 if(page==="Reports")return reports();
 if(page==="Metrics"||page==="My metrics")return metrics();
 if(page==="Buddies")return team();
 if(page==="Buddy portal")return buddyPortal();
 if(page==="Messages")return messages();
 if(page==="Data exchange")return cloudExchange();
 if(page==="Audit log")return audit();
 if(page==="Today")return buddyToday();
 if(page==="Calendar")return calendar();
 if(page==="My pay")return myPay();
 if(page==="Vault & notes")return notes();
 return cloudSettings();
}
function overview(){
 const t=totals(),active=buddies(),on=active.filter(b=>C.currentStatus(state,b).startsWith("On the clock")||C.currentStatus(state,b)==="Clocked in late").length,pend=state.requests.filter(r=>r.status==="Pending");
 const d=today(),days=Array.from({length:7},(_,i)=>C.dayAdd(d,i-6)),vals=days.map(day=>active.flatMap(b=>C.payRows(state,b.id,day,day)).reduce((s,r)=>s+r.hours,0)),max=Math.max(8,...vals);
 const chart='<div class="chart"><div class="chart-y">'+[1,.75,.5,.25,0].map(n=>'<span>'+Math.round(n*max)+'h</span>').join("")+'</div><div class="chart-area"><div class="gridlines">'+Array(5).fill("<i></i>").join("")+'</div><div class="bars">'+days.map((day,i)=>'<div class="barcol"><div class="bartrack"><div class="bar '+(i===6?"current":"")+'" style="height:'+Math.max(2,vals[i]/max*100)+'%" title="'+h(vals[i])+'"></div></div><span>'+C.weekday(day)+'</span></div>').join("")+'</div></div></div><div class="chartlegend"><i></i> Payable hours <b>'+h(vals.reduce((a,b)=>a+b,0))+'</b> this week</div>';
 const rr=rowScope(),breakdown='<div class="campaign-breakdown">'+state.campaigns.map(c=>{let hours=rr.filter(r=>r.campaignId===c.id).reduce((a,r)=>a+r.hours,0);return '<div><div class="break-label">'+tag(c.id)+'<strong>'+h(hours)+'</strong></div><div class="progress"><i style="width:'+(t.hours?hours/t.hours*100:0)+'%;background:'+safeColor(c.color)+'"></i></div></div>'}).join("")+'</div>';
 return heading("Overview","Here’s what’s happening with your team today.",btn("Export report","export-payroll","download")+btn("Add time record","edit-punch","plus","primary"))+
 '<div class="date-banner">'+icon("calendar",18)+'<strong>'+C.fmtDate(ui.range[0])+' – '+C.fmtDate(ui.range[1])+'</strong><span>Selected reporting window (all campaigns)</span>'+link("View payroll","nav",{page:"Payroll"})+'</div>'+
 stats([["Active buddies",active.length,"Across "+state.campaigns.length+" campaigns","users","lilac"],["On the clock",on,"Across your workspace","live","mint"],["Payable hours",h(t.hours),"Reporting window","clock","blue"],["Net earnings",m(t.net),"Reporting window · all campaigns","wallet","gold"]])+
 '<div class="dashboardgrid">'+panel("Time & attendance","Payable hours over the last 7 days",chart,badge("This week"))+panel("Campaign breakdown","Hours by campaign",breakdown+'<div class="soft-note">'+icon("brief",18)+'<span>Manage rates and assignments by campaign.</span>'+link("Manage","nav",{page:"Campaigns"})+'</div>')+'</div>'+
 '<div class="dashboardgrid">'+panel("Live attendance",C.fmtDate(d),table(["Buddy","Campaign","Status"],active.slice(0,5).flatMap(b=>liveRows(b,d).map(r=>[person(b.id),r.id?tag(r.id):"—",status(r.flag)])),"No Buddies yet"),link("View all","nav",{page:"Live board"}))+panel("Needs attention","Review these before payroll",pend.length?'<div class="attention">'+pend.slice(0,4).map(r=>'<button class="attention-item" data-action="nav" data-page="Requests"><span class="attention-icon">'+icon("alert",21)+'</span><span><strong>'+E(r.type)+'</strong><small>'+E(name(r.buddyId))+' · '+C.shortDate(r.date)+'</small></span>'+icon("chevron",17)+'</button>').join("")+'</div>'+btn("Review all requests","nav","clipboard","wide",{page:"Requests"}):empty("You’re all caught up","No pending requests."),badge(pend.length+" pending","amber"))+'</div>';
}
function liveRows(b,d=today(),cid="all"){
 const now=Date.now(),match=x=>x.buddyId===b.id&&(cid==="all"||x.campaignId===cid);
 const punches=state.punches.filter(p=>match(p)&&(p.date===d||(!p.out&&!p.legacyMissingOut)||p.out&&C.dateKey(new Date(p.out))===d));
 const planned=state.shifts.filter(s=>match(s)&&s.kind==="work"&&(s.date===d||s.date===C.dayAdd(d,-1)&&attendanceSpan(s)?.[1]>now));
 const dates=[...new Set([d,...punches.map(p=>p.date),...planned.map(s=>s.date)])],rows=[];
 const add=(date,id,pp,sh=null)=>{
  const ordered=pp.slice().sort((a,b)=>Date.parse(b.in)-Date.parse(a.in)),p=ordered.find(p=>!p.out&&!p.legacyMissingOut)||ordered[0],span=sh&&attendanceSpan(sh);
  const flag=p?!p.out&&!p.legacyMissingOut?(span&&Date.parse(p.in)>span[0]+300000?"Clocked in late":"On the clock"):p.out?"Done today":"Missing clock-out":span&&now>span[0]+300000?(!navigator.onLine||cloud.error?"Awaiting server":"No clock-in received"):"Not in yet";
  rows.push({id,p,sh,flag,date});
 };
 for(const date of dates){
  const pp=punches.filter(p=>p.date===date);
  const shifts=state.shifts.filter(s=>match(s)&&s.kind==="work"&&s.date===date&&(planned.includes(s)||pp.some(p=>p.campaignId===s.campaignId)));
  const a=scheduleAttendance(b.id,date,shifts,now,pp);
  for(const entry of a.byShift.values())if(entry.punches.length||planned.includes(entry.shift))add(date,entry.shift.campaignId,entry.punches,entry.shift);
  for(const [id,extra] of a.extra)add(date,id,extra);
 }
 const active=r=>r.flag==="On the clock"||r.flag==="Clocked in late";
 return rows.length?rows.sort((a,b)=>Number(active(b))-Number(active(a))||b.date.localeCompare(a.date)||(a.sh?.start||"").localeCompare(b.sh?.start||"")):[{id:null,p:null,sh:null,flag:"Off today",date:d}]
}
function live(){const bs=buddies(),d=today(),f=bs.filter(b=>ui.campaign==="all"||b.campaigns.includes(ui.campaign)||state.punches.some(p=>p.buddyId===b.id&&p.campaignId===ui.campaign&&(p.date===d||!p.out&&!p.legacyMissingOut))),groups=f.map(b=>({b,rows:liveRows(b,d,ui.campaign)})),active=row=>["On the clock","Clocked in late"].includes(row.flag),n=groups.filter(g=>g.rows.some(active)).length,missing=groups.filter(g=>!g.rows.some(active)&&g.rows.some(r=>r.flag==="No clock-in received")).length,done=groups.filter(g=>!g.rows.some(active)&&g.rows.some(r=>r.flag==="Done today")&&!g.rows.some(r=>["No clock-in received","Awaiting server","Not in yet"].includes(r.flag))).length;
 return heading("Live board","Only confirmed server records are shown · Work date ET",btn("Add time record","edit-punch","plus","primary"))+stats([["On the clock",n,"Confirmed active Buddies","live","mint"],["No clock-in received",missing,"Past scheduled start · check device sync","alert","gold"],["Done today",done,"Completed recorded shifts","check","blue"],["Buddies",f.length,"Active team · selected campaign","users","lilac"]])+panel("Today's attendance",C.fmtDate(d)+" · Includes active overnight shifts",'<div class="panelpad muted live-sync-note">No clock-in received means no matching record has reached the shared server. It does not prove absence.</div>'+table(["Buddy","Campaign","Work date (ET)","Shift","Clock in","Clock out","Status","Payment QR"],groups.flatMap(({b,rows})=>rows.map(({id,p,sh,flag,date},i)=>[person(b.id),id?tag(id):"—",id?E(C.shortDate(date)):"—",sh?E(displayShift(sh)):"—",displayTime(p?.in),displayTime(p?.out),status(flag),i===0?btn(state.qr[b.id]?.data?"View QR":"Upload QR","qr","file","secondary",{id:b.id}):"—"])), "No Buddies match this campaign"),select("campaign",campaignOpts(null,true),ui.campaign,'data-filter="campaign" aria-label="Campaign filter"'))}
function punchDisplayFlag(p){if(p.out||p.legacyMissingOut)return p.flag;const sh=state.shifts.find(s=>s.buddyId===p.buddyId&&s.campaignId===p.campaignId&&s.date===p.date&&s.kind==="work");return sh&&Date.parse(p.in)>C.shiftSpan(sh)[0]+300000?"Clocked in late":"On the clock"}
function payableNotes(p){
 const notes=[];
 if(p.lunchMinutes>0.01)notes.push("Lunch −"+wkHours(p.lunchMinutes/60));
 if(p.outsideMinutes>0.01)notes.push("Outside schedule −"+wkHours(p.outsideMinutes/60));
 if(p.overlapMinutes>0.01)notes.push("Overlap −"+wkHours(p.overlapMinutes/60));
 if(p.cappedMinutes>0.01)notes.push("Previous rule −"+wkHours(p.cappedMinutes/60));
 return notes.map(n=>'<small class="pay-cap-note">'+E(n)+'</small>').join("")
}
function payableDisplay(p){return '<span>'+h(p.hours)+'</span>'+payableNotes(p)}
function records(){let rr=rowScope().sort((a,b)=>b.in.localeCompare(a.in));return heading("Time records","Review punches and payable time. Pay only within scheduled hours; deduct 1 hour for lunch when a campaign’s scheduled total exceeds 8 hours.",btn("Add punch","edit-punch","plus","primary"))+filterbar()+panel("Punch history",rr.length+" time records · Work dates ET · Times "+zoneLabel(),table(["Buddy","Campaign","Date","Clock in","Clock out","Actual","Payable","Status","Actions"],rr.map(p=>[person(p.buddyId),tag(p.campaignId),C.shortDate(p.date),displayTime(p.in),displayTime(p.out),p.out?h(p.actual):"—",payableDisplay(p),status(punchDisplayFlag(p)),'<div class="actions">'+ib("Edit punch","edit-punch","edit",{id:p.id})+ib("Delete punch","delete-punch","trash",{id:p.id})+'</div>'])),btn("Export CSV","export-punches","download"))}
function requests(){let r=state.requests.slice().sort((a,b)=>(a.status==="Pending"?0:1)-(b.status==="Pending"?0:1));return heading("Requests","Review punch fixes, schedule changes and leave.")+panel("Request inbox",r.filter(r=>r.status==="Pending").length+" pending",r.length?'<div class="requestlist">'+r.map(x=>'<div class="request"><div class="requesttop">'+person(x.buddyId)+status(x.status)+'</div><h3>'+E(x.legacyPayrollReview?"Payroll discrepancy":x.type)+' · '+C.fmtDate(x.date)+'</h3><p>'+tag(x.campaignId)+' '+E(x.start?displayShift(x):"")+'</p><p>'+E(x.note)+'</p>'+(x.decision?'<p class="muted">Decision: '+E(x.decision)+'</p>':"")+(x.status==="Pending"?'<div class="actions">'+btn("Decline","review-request","","secondary",{id:x.id,approve:"false"})+btn(x.legacyPayrollReview?"Mark reviewed":"Approve","review-request","check","primary",{id:x.id,approve:"true"})+'</div>':"")+'</div>').join("")+'</div>':empty("No requests"))}
/* The schedule always uses a Monday–Sunday ET work week. The time display may
   use PHT, but the work date and all persisted shift fields remain ET. */
function scheduleWeekStart(d){const dow=new Date(d+"T12:00:00Z").getUTCDay();return C.dayAdd(d,-((dow+6)%7))}
function scheduleShifts(bid,date){return state.shifts.filter(s=>s.buddyId===bid&&s.date===date).slice().sort((a,b)=>(a.start||"").localeCompare(b.start||"")||String(a.campaignId).localeCompare(String(b.campaignId)))}
function scheduleShortName(b){const n=b.name.trim().split(/\s+/),first=n[0]||"Buddy";return buddies().filter(x=>x.name.trim().split(/\s+/)[0]===first).length>1&&n.length>1?first+" "+n[n.length-1][0]+".":first}
function scheduleTime(s){
 if(s.kind!=="work")return null;
 try{
  const span=C.shiftSpan(s);
  if(!span.every(Number.isFinite))return null;
  const formatter=new Intl.DateTimeFormat("en-GB",{timeZone:displayZone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
  return span.map(t=>{const p=Object.fromEntries(formatter.formatToParts(new Date(t)).map(x=>[x.type,x.value])),d=p.year+"-"+p.month+"-"+p.day,offset=Math.round((Date.parse(d+"T00:00:00Z")-Date.parse(s.date+"T00:00:00Z"))/86400000);return {time:p.hour+":"+p.minute,offset}});
 }catch{return null}
}
function scheduleTimeMarkup(s){
 const ts=scheduleTime(s);
 if(!ts)return s.kind==="work"?'<span class="wk-time wk-invalid">Check time</span>':"";
 const t=x=>E(x.time)+(x.offset?'<sup title="'+E(x.offset>0?"Next day":"Previous day")+'">'+(x.offset>0?"+":"")+x.offset+'</sup>':"");
 return '<span class="wk-time"><span>'+t(ts[0])+'</span><span class="wk-dash">–</span><span>'+t(ts[1])+'</span></span>';
}
function scheduleShiftLabel(s){return s.kind==="work"?campName(s.campaignId):s.kind==="off"?"Day off":s.kind==="leave"?"Leave":formatMode(s.kind)}
// Use the stored Eastern work date, not the local display date. Every record
// is matched only to its Buddy + campaign + work date, and never counted twice.
const attendanceGraceMs=5*60*1000;
function attendanceSpan(s){
 try{const span=C.shiftSpan(s);return span.every(Number.isFinite)&&span[1]>span[0]?span:null}catch{return null}
}
function attendancePunchTimes(p){
 const start=p.in?+new Date(p.in):NaN,end=p.out?+new Date(p.out):null;
 return {start,end,valid:Number.isFinite(start)&&(end===null||Number.isFinite(end)&&end>=start)};
}
function scheduleAttendance(bid,d,shifts=scheduleShifts(bid,d),now=Date.now(),dayPunches){
 const byShift=new Map(shifts.map(s=>[s.id,{shift:s,span:s.kind==="work"?attendanceSpan(s):null,punches:[],shared:false}]));
 const extra=new Map(),records=(dayPunches||state.punches.filter(p=>p.buddyId===bid&&p.date===d)).filter(p=>p.buddyId===bid&&p.date===d);
 const addExtra=p=>{const arr=extra.get(p.campaignId)||[];arr.push(p);extra.set(p.campaignId,arr)};
 for(const p of records){
  const candidates=[...byShift.values()].filter(x=>x.shift.kind==="work"&&x.shift.campaignId===p.campaignId);
  if(!candidates.length){addExtra(p);continue}
  if(candidates.length===1){candidates[0].punches.push(p);continue}
  const t=attendancePunchTimes(p);
  if(!t.valid){addExtra(p);continue}
  // Legacy missing clock-outs are not active sessions. Do not extend them
  // into later shifts. An active punch is considered only through "now".
  const end=t.end??(p.legacyMissingOut?t.start:Math.max(t.start,now));
  const matches=candidates.filter(x=>x.span&&(t.start>=x.span[0]&&t.start<x.span[1]||Math.min(end,x.span[1])>Math.max(t.start,x.span[0])));
  if(!matches.length){addExtra(p);continue}
  // Prefer the interval containing the actual clock-in, then greatest overlap.
  // If a record spans more than one shift, show a review marker on every
  // affected shift, with the actual punch displayed only on its primary shift.
  const overlap=x=>Math.max(0,Math.min(end,x.span[1])-Math.max(t.start,x.span[0]));
  const inside=x=>Number(t.start>=x.span[0]&&t.start<x.span[1]);
  matches.sort((x,y)=>inside(y)-inside(x)||overlap(y)-overlap(x)||x.span[0]-y.span[0]||x.shift.id.localeCompare(y.shift.id));
  matches[0].punches.push(p);
  if(matches.length>1)for(const x of matches)x.shared=true;
 }
 return {byShift,extra,records};
}
function attendanceStatus(entry,now=Date.now()){
 const {shift,span,punches,shared}=entry,ordered=punches.slice().sort((a,b)=>+new Date(a.in)-+new Date(b.in));
 const valid=ordered.filter(p=>attendancePunchTimes(p).valid),complete=valid.filter(p=>p.out&&!p.legacyMissingOut),incomplete=valid.filter(p=>!p.out||p.legacyMissingOut);
 const first=valid[0]?.in||null,last=complete.length===valid.length&&valid.length?complete.reduce((a,p)=>+new Date(a.out)>+new Date(p.out)?a:p).out:null;
 const late=!!(span&&first&&+new Date(first)>span[0]+attendanceGraceMs);
 const flags={first,last,count:ordered.length,late};
 const result=(code,label,short,tone,detail="")=>({...flags,code,label,short,tone,detail});
 if(shared)return result("review","Shared record · review","Shared log","warning","One attendance record overlaps multiple shifts in this campaign. Open the day to inspect it; the record is shown only once.");
 if(shift&&shift.kind!=="work")return result("off","No work scheduled","Off","neutral");
 if(shift&&!span)return result("review","Invalid schedule time","Review","warning","Scheduled time could not be resolved.");
 if(valid.length!==ordered.length||valid.some(p=>+new Date(p.in)>now||p.out&&+new Date(p.out)>now))return result("review","Check attendance time","Review","warning","An attendance timestamp is invalid or later than the current time.");
 if(!ordered.length){
  if(!shift)return result("review","Unmatched record","Review","warning");
  if(now<span[0])return result("upcoming","Upcoming","Upcoming","neutral");
  if(now<=span[0]+attendanceGraceMs)return result("waiting","Awaiting clock-in","Waiting","neutral");
  return result("no-in","No clock-in","No in","danger","No matching clock-in after the five-minute grace period.");
 }
 if(incomplete.some(p=>p.legacyMissingOut))return result("missing-out","Missing clock-out","No out","warning","Imported record is missing its clock-out; it is not an active session.");
 if(incomplete.length){
  if(span&&now>=span[1])return result("missing-out","Missing clock-out","No out","warning","The scheduled end passed; the clock-in remains open.");
  return result("active",late?"On the clock · late":"On the clock",late?"Active · late":"Active","active");
 }
 if(span&&valid.some(p=>+new Date(p.in)>=span[1]||+new Date(p.out)<=span[0]))return result("review","Outside scheduled time","Review","warning","Recorded attendance falls outside the scheduled interval.");
 return result("complete",late?"Completed · late":"Completed",late?"Done · late":"Done",late?"warning":"success");
}
function attendanceTime(value,d){
 if(!value)return "—";
 try{
  const parts=Object.fromEntries(new Intl.DateTimeFormat("en-GB",{timeZone:displayZone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date(value)).map(p=>[p.type,p.value]));
  const off=Math.round((Date.parse(parts.year+"-"+parts.month+"-"+parts.day+"T00:00:00Z")-Date.parse(d+"T00:00:00Z"))/86400000);
  return parts.hour+":"+parts.minute+(off?(off>0?"+":"")+off:"");
 }catch{return "—"}
}
function attendanceBadge(a){return '<span class="wk-att-state wk-att-'+E(a.tone)+'" title="'+E(a.label)+'"><span class="wk-att-dot" aria-hidden="true"></span><span class="wk-att-long">'+E(a.label)+'</span><span class="wk-att-short" aria-hidden="true">'+E(a.short)+'</span></span>'}
function attendanceMarkup(a,d){
 const times=a.count?'<span class="wk-att-times"><span><b>In</b> '+E(attendanceTime(a.first,d))+'</span><span><b>Out</b> '+E(attendanceTime(a.last,d))+'</span></span>':"";
 return '<span class="wk-att" data-attendance="'+E(a.code)+'">'+attendanceBadge(a)+times+(a.count>1?'<span class="wk-att-count">'+a.count+' records</span>':"")+'</span>';
}
function scheduleCell(b,d,now=Date.now(),dayPunches){
 const shifts=scheduleShifts(b.id,d),attendance=scheduleAttendance(b.id,d,shifts,now,dayPunches);
 const descriptions=shifts.map(s=>{const a=s.kind==="work"?attendanceStatus(attendance.byShift.get(s.id),now):null;return scheduleShiftLabel(s)+(s.kind==="work"?" "+displayShift(s)+", "+a.label+(a.count?", in "+attendanceTime(a.first,d)+", out "+attendanceTime(a.last,d):""):"")});
 for(const [cid,punches] of attendance.extra){const a=attendanceStatus({shift:null,span:null,punches,shared:false},now);descriptions.push(campName(cid)+", no matching scheduled shift, "+a.label+", in "+attendanceTime(a.first,d)+", out "+attendanceTime(a.last,d))}
 const aria=b.name+", "+C.fmtDate(d)+": "+(descriptions.join("; ")||"No shift; add shift");
 const selected=ui.scheduleTarget?.buddyId===b.id&&ui.scheduleTarget?.date===d;
 const cellAttrs=' data-schedule-cell="true" data-selected="'+(selected?"true":"false")+'" aria-keyshortcuts="Meta+C Control+C Meta+V Control+V"';
 if(!shifts.length&&!attendance.extra.size)return '<button type="button" class="wk-slot wk-empty"'+cellAttrs+' data-action="'+(ui.scheduleClip?"schedule-day":"edit-shift")+'" data-buddy="'+E(b.id)+'" data-date="'+E(d)+'" title="'+E(ui.scheduleClip?aria+" · Paste available":aria)+'" aria-label="'+E(ui.scheduleClip?aria+" · Paste available":aria)+'">'+icon("plus",15)+'</button>';
 // Each campaign card remains separate; an unmatched punch is visible even
 // if no shift was scheduled. The day dialog shows the original time records.
 const items=shifts.map(s=>{
  const short=scheduleShiftLabel(s).replace(/^Project\s+/i,""),kind=s.kind==="work"?"wk-work":"wk-nonwork";
  const a=s.kind==="work"?attendanceStatus(attendance.byShift.get(s.id),now):null;
  return '<span class="wk-shift '+kind+'" style="--wk-color:'+safeColor(camp(s.campaignId)?.color)+'" data-shift-id="'+E(s.id)+'"><span class="wk-camp">'+E(short)+'</span>'+scheduleTimeMarkup(s)+(a?attendanceMarkup(a,d):"")+'</span>';
 }).join("")+[...attendance.extra].map(([cid,punches])=>{
  const a=attendanceStatus({shift:null,span:null,punches,shared:false},now);
  return '<span class="wk-shift wk-unscheduled" style="--wk-color:'+safeColor(camp(cid)?.color)+'"><span class="wk-camp">'+E(campName(cid).replace(/^Project\s+/i,""))+'</span><span class="wk-unscheduled-label">Unscheduled</span>'+attendanceMarkup(a,d)+'</span>';
 }).join("");
 return '<button type="button" class="wk-slot wk-filled'+(shifts.length+attendance.extra.size>1?" wk-multiple":"")+'"'+cellAttrs+' data-action="schedule-day" data-buddy="'+E(b.id)+'" data-date="'+E(d)+'" title="'+E(aria)+'" aria-label="'+E(aria)+'">'+items+'</button>';
}
function scheduleDayHeading(d){return '<span class="wk-dayname">'+E(C.weekday(d))+'</span><span class="wk-daydate">'+E(C.shortDate(d))+'</span>'}
function attendanceDuration(punches){
 const intervals=punches.filter(p=>p.out&&!p.legacyMissingOut&&attendancePunchTimes(p).valid).map(p=>[+new Date(p.in),+new Date(p.out)]).sort((a,b)=>a[0]-b[0]);
 let ms=0,start=null,end=null;
 for(const [a,z] of intervals){if(start===null){start=a;end=z}else if(a<=end)end=Math.max(end,z);else{ms+=end-start;start=a;end=z}}
 return (ms+(start===null?0:end-start))/3600000;
}
function attendanceDetails(entry,d,now){
 const a=attendanceStatus(entry,now),ps=entry.punches.slice().sort((x,y)=>+new Date(x.in)-+new Date(y.in));
 const duration=entry.span?'<span>Scheduled <b>'+E(wkHours((entry.span[1]-entry.span[0])/3600000))+'</b></span>':"";
 const recorded='<span>Closed-record duration <b>'+E(wkHours(attendanceDuration(ps)))+'</b></span>';
 return '<div class="wk-detail-attendance">'+attendanceBadge(a)+(a.detail?'<p>'+E(a.detail)+'</p>':"")+'<div class="wk-detail-hours">'+duration+recorded+'</div>'+
 (ps.length?'<div class="wk-punch-list">'+ps.map(p=>{const t=attendancePunchTimes(p);return '<div class="wk-punch-line"><div><span><b>In</b> '+displayTime(p.in)+'</span><span><b>Out</b> '+(p.legacyMissingOut?"Missing":p.out?displayTime(p.out):"Not recorded")+'</span></div><div>'+E(t.valid&&t.end!==null&&!p.legacyMissingOut?wkHours((t.end-t.start)/3600000):p.legacyMissingOut?"Imported · review":"Open")+'</div></div>'}).join("")+'</div>':'<p>No separate attendance record matched to this shift.</p>')+'</div>';
}
function schedulePayableSummary(bid,d,shifts){
 const b=buddy(bid),rows=C.payRows(state,bid,d,d),ids=[...new Set([...shifts.filter(s=>s.kind==="work").map(s=>s.campaignId),...rows.map(r=>r.campaignId)])];
 if(!ids.length)return "";
 const items=ids.map(cid=>{
  const work=shifts.filter(s=>s.kind==="work"&&s.campaignId===cid);
  const planned=C.scheduledMinutes(work)/60,plannedPayable=C.plannedPayableMinutes(work)/60;
  const rr=rows.filter(r=>r.campaignId===cid),earned=rr.reduce((n,r)=>n+r.hours,0),lunch=rr.reduce((n,r)=>n+(r.lunchMinutes||0)/60,0),outside=rr.reduce((n,r)=>n+(r.outsideMinutes||0)/60,0);
  return '<div class="wk-pay-line"><strong>'+E(campName(cid))+'</strong><div><span>Scheduled '+E(wkHours(planned))+'</span><span>Planned payable '+E(wkHours(plannedPayable))+'</span><b>Recorded payable '+E(wkHours(earned))+'</b></div>'+(lunch>0.01?'<small>Unpaid lunch '+E(wkHours(lunch))+'</small>':'')+(outside>0.01?'<small>Outside schedule '+E(wkHours(outside))+'</small>':'')+'</div>';
 }).join("");
 return '<div class="wk-pay-summary"><h3>Payable hours by campaign</h3><p>Pay is limited to scheduled time, minus one hour of lunch for each campaign scheduled over eight hours per ET work date. Paid snapshots remain locked.</p>'+items+'</div>';
}
function scheduleDay(bid,d){
 const b=buddy(bid);C.assert(manager()&&b&&C.validDate(d),"Choose a Buddy and date.");selectScheduleTarget(bid,d);
 const shifts=scheduleShifts(bid,d),now=Date.now(),{byShift,extra}=scheduleAttendance(bid,d,shifts,now);
 const scheduled=shifts.map(s=>'<div class="wk-detail-item"><div><strong>'+E(scheduleShiftLabel(s))+'</strong><small>'+E(s.kind==="work"?displayShift(s):"No work scheduled")+'</small>'+(s.kind==="work"?attendanceDetails(byShift.get(s.id),d,now):"")+'</div><div class="wk-detail-item-actions">'+btn("Copy","schedule-copy-shift","copy","secondary",{id:s.id})+btn("Edit","edit-shift","edit","secondary",{id:s.id})+'</div></div>').join("");
 const unmatched=[...extra].map(([cid,punches])=>'<div class="wk-detail-item"><div><strong>'+E(campName(cid))+'</strong><small>Unscheduled / unmatched attendance</small>'+attendanceDetails({shift:null,span:null,punches,shared:false},d,now)+'</div></div>').join("");
 dialog("Daily schedule & attendance",'<div class="wk-detail-header">'+person(bid)+'<p>'+E(C.fmtDate(d))+' · Work date ET · '+E(zoneLabel())+'</p><p>Attendance is based on synced records. Closed-record durations are actual elapsed time, not payable hours.</p><p class="wk-key-hint">⌘/Ctrl+C copies this day · ⌘/Ctrl+V pastes here</p></div>'+
 schedulePayableSummary(bid,d,shifts)+(scheduled||unmatched?'<div class="wk-detail-list">'+scheduled+unmatched+'</div>':empty("No shifts or attendance recorded"))+
 '<div class="wk-detail-actions">'+(shifts.length?btn("Copy entire day","schedule-copy-day","copy","secondary",{buddy:bid,date:d}):"")+(ui.scheduleClip?btn("Paste here","schedule-paste","clipboard","primary",{buddy:bid,date:d}):"")+btn("Add shift","edit-shift","plus",ui.scheduleClip?"secondary":"primary",{buddy:bid,date:d})+'</div>',null,{scheduleTarget:{buddyId:bid,date:d}});
}
function scheduleClipboardNotice(){
 const clip=ui.scheduleClip;if(!clip)return "";
 return '<div class="wk-clipboard" role="status"><div>'+icon("clipboard",16)+'<strong>'+E(clip.rows.length+" "+(clip.rows.length===1?"shift":"shifts")+" copied")+'</strong><span>'+E(name(clip.buddyId)+" · "+C.shortDate(clip.date))+' · Choose a destination cell, then press ⌘/Ctrl+V or tap Paste here.</span></div>'+btn("Clear","schedule-copy-clear","x","secondary")+'</div>'
}
function selectScheduleTarget(bid,date,focus=false){
 ui.scheduleTarget={buddyId:bid,date};
 const cells=Array.from(root.querySelectorAll?.("[data-schedule-cell]")||[]);
 for(const cell of cells){
  const active=cell.dataset.buddy===bid&&cell.dataset.date===date;
  cell.dataset.selected=active?"true":"false";
 }
 if(focus){const cell=cells.find(c=>c.dataset.selected==="true"&&c.getClientRects?.().length);cell?.focus({preventScroll:true})}
}
function copySchedule(bid,date,shiftId,keyboard=false){
 C.assert(manager(),"Only administrators can copy schedules.");
 const rows=scheduleShifts(bid,date).filter(s=>!shiftId||s.id===shiftId);
 C.assert(rows.length,"No shifts to copy.");ui.scheduleClip={buddyId:bid,date,rows:C.scheduleTemplate(rows)};
 selectScheduleTarget(bid,date);
 if(keyboard)closeModal();
 render();if(keyboard)selectScheduleTarget(bid,date,true);else scheduleDay(bid,date);
 toast(rows.length+" "+(rows.length===1?"shift":"shifts")+" copied. Choose a destination and paste.")
}
function openSchedulePaste(bid,date){
 const clip=ui.scheduleClip,b=buddy(bid);C.assert(manager()&&clip&&b&&C.validDate(date),"Copy a schedule and choose a destination.");
 const list=clip.rows.map(r=>'<div class="shiftlist"><div><strong>'+E(scheduleShiftLabel(r))+'</strong><small>'+E(r.kind==="work"?r.start+" – "+r.end+" ET":"No work scheduled")+'</small></div>'+tag(r.campaignId)+'</div>').join("");
 dialog("Paste schedule",'<p><strong>From:</strong> '+E(name(clip.buddyId)+" · "+C.fmtDate(clip.date))+'</p><p><strong>To:</strong> '+E(b.name+" · "+C.fmtDate(date))+'</p>'+list+'<p class="muted">Only planned shifts are copied. Identical shifts are skipped. Overlapping work shifts are allowed and flagged in schedule review. Paid dates, recorded attendance, conflicting leave/day-off entries for the same campaign and unassigned campaigns remain protected. Existing shifts are never overwritten.</p><div class="modalfoot inline">'+btn("Cancel","schedule-day","","secondary",{buddy:bid,date})+btn("Paste "+clip.rows.length+" "+(clip.rows.length===1?"shift":"shifts"),"schedule-paste-confirm","clipboard","primary",{buddy:bid,date})+'</div>',null,{scheduleTarget:{buddyId:bid,date}})
}
function pasteCopiedSchedule(bid,date,keyboard=false){
 const clip=ui.scheduleClip;if(!clip)return;
 const result=tx(s=>{const r=C.pasteSchedule(s,bid,date,clip.rows);if(r.added)C.addAudit(s,actor(),"Paste schedule",name(bid)+" · "+date,null,r.shifts);return r},false);
 if(result.ok){
  const r=result.value;
  if(keyboard){closeModal();selectScheduleTarget(bid,date,true)}else scheduleDay(bid,date);
  toast(r.added+" pasted · "+r.skipped+" identical skipped"+(r.overlapping?" · "+r.overlapping+" overlapping (review)":""));
 }
 return result
}
function scheduleShortcut(e){
 if(e.defaultPrevented||e.isComposing||e.altKey||e.shiftKey||!(e.metaKey||e.ctrlKey)||ui.page!=="Schedules"||!manager())return false;
 const k=String(e.key||"").toLowerCase();if(k!=="c"&&k!=="v")return false;
 // Do not intercept the OS clipboard inside inputs, other dialogs, or selected text.
 const el=e.target;if(el?.isContentEditable||el?.closest?.('input,textarea,select,[contenteditable="true"],[role="textbox"]')||String(window.getSelection?.()||"").trim())return false;
 const cell=el?.closest?.("[data-schedule-cell]");
 const target=modal?modal.scheduleTarget:cell?{buddyId:cell.dataset.buddy,date:cell.dataset.date}:null;
 if(!target||!buddy(target.buddyId)||!C.validDate(target.date))return false;
 if(k==="c"&&!scheduleShifts(target.buddyId,target.date).length)return false;
 if(k==="v"&&!ui.scheduleClip)return false;
 e.preventDefault();if(e.repeat)return true;
 try{
  if(k==="c")copySchedule(target.buddyId,target.date,null,true);
  else pasteCopiedSchedule(target.buddyId,target.date,true)
 }catch(err){toast(err.message,true)}
 return true
}
function scheduleOptions(){
 dialog("Schedule options",'<div class="wk-option-list">'+btn("Go to date","week-jump","calendar","secondary")+btn("Copy week","copy-week","calendar","secondary")+btn("Export week","export-schedule","download","secondary")+'</div>',null);
}
// Planned durations are measured from the ET schedule instants, including overnight
// and DST transitions. They are not payroll hours and do not change any records.
function weeklyScheduleSummary(team,days){
 const people=new Map(team.map(b=>[b.id,{buddy:b,hours:0,days:new Set(),shifts:0}]));
 const campaigns=new Map(state.campaigns.map(c=>[c.id,{id:c.id,name:c.name,color:c.color,hours:0,buddies:new Set(),shifts:0}]));
 const daily=days.map(date=>({date,working:new Set(),off:new Set(),slots:new Set()})),byDay=new Map(daily.map(d=>[d.date,d]));
 const start=days[0],end=days[days.length-1],adjacentStart=C.dayAdd(start,-1),adjacentEnd=C.dayAdd(end,1);
 const valid=[],issues=new Map();
 let hours=0,workShifts=0,offDays=0,unscheduled=0,invalidCount=0;
 function flag(s,reason){if(!byDay.has(s.date))return;let issue=issues.get(s.id);if(!issue){issue={shift:s,reasons:new Set()};issues.set(s.id,issue)}issue.reasons.add(reason)}
 for(const s of state.shifts){
  const person=people.get(s.buddyId);if(!person||s.date<adjacentStart||s.date>adjacentEnd)continue;
  const day=byDay.get(s.date);
  if(day){day.slots.add(s.buddyId);if(s.kind==="off"||s.kind==="leave")day.off.add(s.buddyId)}
  if(s.kind!=="work")continue;
  const campaign=campaigns.get(s.campaignId)||{id:s.campaignId,name:campName(s.campaignId),color:"#70778a",hours:0,buddies:new Set(),shifts:0};
  if(!campaigns.has(s.campaignId))campaigns.set(s.campaignId,campaign);
  if(day){workShifts++;person.shifts++;person.days.add(s.date);campaign.shifts++;campaign.buddies.add(s.buddyId);day.working.add(s.buddyId)}
  let span;try{span=C.shiftSpan(s)}catch{span=null}
  if(!span||!span.every(Number.isFinite)||span[1]<=span[0]){if(day){invalidCount++;flag(s,"Invalid or missing time")}continue}
  valid.push({s,start:span[0],end:span[1]});
  if(!day)continue;
  const duration=(span[1]-span[0])/3600000;hours+=duration;person.hours+=duration;campaign.hours+=duration;
  if(duration>=12)flag(s,"Shift is 12 hours or longer");
 }
 // Compare real time intervals across adjacent work dates, allowing consecutive
 // nonoverlapping split shifts. Only flag shifts in the selected week.
 const intervals=new Map();
 for(const row of valid){if(!intervals.has(row.s.buddyId))intervals.set(row.s.buddyId,[]);intervals.get(row.s.buddyId).push(row)}
 for(const rows of intervals.values()){
  rows.sort((a,b)=>a.start-b.start||a.end-b.end);
  for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length&&rows[j].start<rows[i].end;j++){
   flag(rows[i].s,"Overlapping work shifts");flag(rows[j].s,"Overlapping work shifts");
  }
 }
 for(const day of daily){
  offDays+=[...day.off].filter(id=>!day.working.has(id)).length;
  unscheduled+=Math.max(0,team.length-day.slots.size);
 }
 return {hours,workShifts,offDays,unscheduled,invalidCount,team:team.length,daily,people:[...people.values()],campaigns:[...campaigns.values()].sort((a,b)=>b.hours-a.hours||a.name.localeCompare(b.name)),issues:[...issues.values()].sort((a,b)=>a.shift.date.localeCompare(b.shift.date)||String(a.shift.start||"").localeCompare(String(b.shift.start||"")))};
}
const wkHours=n=>metricFmt(C.round(n))+"h";
function wkMeter(value,max,color="var(--accent)"){
 const width=max>0?Math.max(0,Math.min(100,value/max*100)):0;
 return '<span class="wki-meter" aria-hidden="true"><span style="width:'+width+'%;background:'+color+'"></span></span>';
}
function scheduleReview(){
 const days=Array.from({length:7},(_,i)=>C.dayAdd(ui.week,i)),summary=weeklyScheduleSummary(buddies(),days);
 if(!summary.issues.length){toast("No schedule review items for this week.");return}
 dialog("Review scheduled shifts",'<p class="muted">These are checks for long shifts (12h or more), overlaps and invalid times. Review them before changing the schedule; no records are automatically modified.</p><div class="wk-detail-list">'+summary.issues.map(({shift:s,reasons})=>'<div class="wk-detail-item"><div><strong>'+E(name(s.buddyId))+' · '+E(scheduleShiftLabel(s))+'</strong><small>'+E(C.fmtDate(s.date))+' · '+E(displayShift(s))+'</small><small class="wki-review-reason">'+E([...reasons].join(" · "))+'</small></div>'+btn("Edit","edit-shift","edit","secondary",{id:s.id})+'</div>').join("")+'</div>',null);
}
function scheduleInsights(team,days){
 if(!team.length)return "";
 const v=weeklyScheduleSummary(team,days),personMax=Math.max(1,...v.people.map(p=>p.hours)),campaignMax=Math.max(1,...v.campaigns.map(c=>c.hours)),open=ui.scheduleInsightsOpen===null?window.innerWidth>=1100:ui.scheduleInsightsOpen;
 const people=v.people.map(p=>'<div class="wki-person"><div class="wki-person-name">'+profileAvatar(p.buddy.id,24)+'<div><strong>'+E(p.buddy.name)+'</strong><small>'+p.days.size+' work day'+(p.days.size===1?"":"s")+' · '+p.shifts+' shift'+(p.shifts===1?"":"s")+'</small></div></div><b class="wki-hours">'+E(wkHours(p.hours))+'</b>'+wkMeter(p.hours,personMax)+'</div>').join("");
 const campaigns=v.campaigns.map(c=>'<div class="wki-campaign"><div class="wki-campaign-name"><span class="wki-dot" style="background:'+safeColor(c.color)+'"></span><span>'+E(c.name.replace(/^Project\s+/i,""))+'</span></div><b class="wki-hours">'+E(wkHours(c.hours))+'</b>'+wkMeter(c.hours,campaignMax,safeColor(c.color))+'</div>').join("");
 const coverage='<div class="wki-staff-chart" role="list" aria-label="Buddies with scheduled work by ET work date">'+v.daily.map(d=>'<div class="wki-staff-day '+(d.date===today()?"wki-current":"")+'" role="listitem" aria-label="'+E(C.fmtDate(d.date)+": "+d.working.size+" of "+v.team+" Buddies scheduled")+'"><strong>'+d.working.size+'</strong><div class="wki-staff-track"><span style="height:'+(d.working.size/Math.max(1,v.team)*100)+'%"></span></div><span>'+E(C.weekday(d.date))+'</span></div>').join("")+'</div>';
 const long=v.issues.filter(x=>x.reasons.has("Shift is 12 hours or longer")).length,overlap=v.issues.filter(x=>x.reasons.has("Overlapping work shifts")).length;
 const reviewParts=[long?long+" long shift"+(long===1?"":"s")+" (12h+)":"",overlap?overlap+" overlapping shift"+(overlap===1?"":"s"):"",v.invalidCount?v.invalidCount+" invalid time"+(v.invalidCount===1?"":"s"):""].filter(Boolean);
 const review=v.issues.length?'<div class="wki-review"><span class="wki-review-icon">'+icon("alert",18)+'</span><div><strong>Schedule review</strong><p>'+E(reviewParts.join(" · "))+'</p></div>'+btn("Review","schedule-review","chevron","secondary")+'</div>':'';
 return '<details class="wk-insights" id="wk-insights" '+(open?"open":"")+'><summary class="wki-heading"><div class="wki-heading-text"><h2>Week at a glance</h2><span>Scheduled durations, not payroll hours</span></div><div class="wki-heading-values"><span><b>'+E(wkHours(v.hours))+'</b> planned</span><span><b>'+v.workShifts+'</b> work shifts</span></div><span class="wki-chevron">'+icon("chevron",18)+'</span></summary><div class="wki-content"><div class="wki-grid"><article class="wki-card"><div class="wki-card-title"><h3>Buddy workload</h3><span>Planned hours</span></div>'+people+'</article><article class="wki-card"><div class="wki-card-title"><h3>Campaign allocation</h3><span>Planned hours</span></div>'+(campaigns||'<p class="muted">No campaigns.</p>')+'</article><article class="wki-card wki-coverage"><div class="wki-card-title"><h3>Daily staffing</h3><span>'+v.team+' active Buddies</span></div>'+coverage+'<div class="wki-coverage-footer"><div><b>'+v.offDays+'</b><span>Off / leave slots</span></div><div><b>'+v.unscheduled+'</b><span>Unscheduled slots</span></div></div></article></div>'+review+'</div></details>';
}
function attendanceLegend(){
 const items=[["success","Done"],["active","On the clock"],["warning","Late / missing out / review"],["danger","No clock-in"],["neutral","Upcoming / waiting"]];
 return '<div class="wk-att-legend" aria-label="Attendance status key">'+items.map(([tone,label])=>'<span class="wk-att-state wk-att-'+tone+'"><i class="wk-att-dot" aria-hidden="true"></i>'+E(label)+'</span>').join("")+'<span class="wk-att-sync" data-sync-detail role="status">'+E(syncDetail())+'</span></div>';
}
function schedules(){
 const all=buddies(),pageSize=4,maxPage=Math.max(0,Math.ceil(all.length/pageSize)-1);
 ui.schedulePage=Math.max(0,Math.min(maxPage,ui.schedulePage||0));
 const visible=all.slice(ui.schedulePage*pageSize,(ui.schedulePage+1)*pageSize),start=ui.week=scheduleWeekStart(ui.week),days=Array.from({length:7},(_,i)=>C.dayAdd(start,i)),dateNow=today();
 const range= C.shortDate(days[0])+" – "+C.fmtDate(days[6]),dateClass=d=>d===dateNow?"wk-today":"";
 const now=Date.now(),punchIndex=new Map(),visibleIds=new Set(visible.map(b=>b.id)),dayKeys=new Set(days);
 for(const p of state.punches)if(visibleIds.has(p.buddyId)&&dayKeys.has(p.date)){const key=JSON.stringify([p.buddyId,p.date]),list=punchIndex.get(key)||[];list.push(p);punchIndex.set(key,list)}
 const cells=Object.fromEntries(visible.map(b=>[b.id,Object.fromEntries(days.map(d=>[d,scheduleCell(b,d,now,punchIndex.get(JSON.stringify([b.id,d]))||[])]))]));
 const desk='<table class="wk-grid wk-desktop" aria-label="Weekly schedule by Buddy"><colgroup><col class="wk-namecol">'+days.map(()=>'<col>').join("")+'</colgroup><thead><tr><th scope="col">Buddy</th>'+days.map(d=>'<th scope="col" class="'+dateClass(d)+'">'+scheduleDayHeading(d)+'</th>').join("")+'</tr></thead><tbody>'+visible.map(b=>'<tr><th scope="row" class="wk-person">'+profileAvatar(b.id)+'<span title="'+E(b.name)+'">'+E(b.name)+'</span></th>'+days.map(d=>'<td class="'+dateClass(d)+'">'+cells[b.id][d]+'</td>').join("")+'</tr>').join("")+'</tbody></table>';
 const narrow='<table class="wk-grid wk-mobile" aria-label="Weekly schedule by day"><colgroup><col class="wk-datecol">'+visible.map(()=>'<col>').join("")+'</colgroup><thead><tr><th scope="col">Day</th>'+visible.map(b=>'<th scope="col" title="'+E(b.name)+'"><span class="wk-shortname">'+E(scheduleShortName(b))+'</span></th>').join("")+'</tr></thead><tbody>'+days.map(d=>'<tr><th scope="row" class="'+dateClass(d)+'">'+scheduleDayHeading(d)+'</th>'+visible.map(b=>'<td class="'+dateClass(d)+'">'+cells[b.id][d]+'</td>').join("")+'</tr>').join("")+'</tbody></table>';
 const pager=all.length>pageSize?'<div class="wk-people-nav">'+btn("Previous","schedule-people-prev","left","secondary",{},ui.schedulePage===0)+'<span>'+String(ui.schedulePage*pageSize+1)+'–'+String(Math.min(all.length,(ui.schedulePage+1)*pageSize))+' of '+all.length+' Buddies</span>'+btn("Next","schedule-people-next","chevron","secondary",{},ui.schedulePage===maxPage)+'</div>':"";
 return '<section class="wk-calendar" aria-label="Admin weekly schedule"><div class="wk-toolbar"><div class="wk-title"><h1>Weekly schedule</h1><p>ET work dates · '+E(displayZone===Z.MANILA?"PHT":"ET")+' times'+" · +1 = next day"+' <span class="wk-key-hint">· ⌘/Ctrl+C / V</span></p></div><div class="wk-tools">'+btn("Add shift","edit-shift","plus","primary",{date:days.includes(dateNow)?dateNow:days[0]})+btn("Copy week","copy-week","copy","secondary")+btn("Sync now","cloud-sync","swap","secondary")+ib("Schedule options","schedule-options","dots")+'</div></div><div class="wk-weeknav">'+ib("Previous week","week-prev","left")+'<button type="button" class="wk-range" data-action="week-jump" title="Choose a date">'+icon("calendar",16)+'<span>'+E(range)+'</span></button>'+ib("Next week","week-next","chevron")+btn("Today","week-today","","secondary")+'</div>'+scheduleClipboardNotice()+attendanceLegend()+pager+(visible.length?desk+narrow:'<div class="wk-no-buddies">'+empty("No active Buddies. Add a Buddy to start scheduling.")+'</div>')+'</section>'+scheduleInsights(all,days);
}
function campaigns(){return heading("Campaigns","Set rates, pay cycles and performance targets.",btn("New campaign","edit-campaign","plus","primary"))+'<div class="campaign-grid">'+state.campaigns.map(c=>'<div class="campaign-card"><div class="campaign-card-top"><span class="campaignlogo" style="--campaign:'+safeColor(c.color)+'">'+icon("brief",24)+'</span>'+ib("Edit campaign","edit-campaign","edit",{id:c.id})+'</div><h2>'+E(c.name)+'</h2><p>'+buddies().filter(b=>b.campaigns.includes(c.id)).length+' assigned Buddies</p><div class="rate">'+m(c.rate)+'<span> / '+E(c.type==="hourly"?"hour":c.type)+'</span></div><div class="cardmeta"><span>Pay cycle <b>'+E(C.campaignPayPolicy(c).label)+'</b></span><span>Payday <b>'+E(C.campaignPayPolicy(c).payLabel)+'</b></span><span>Target <b>'+E(C.metricConfig(c).enabled?(C.metricConfig(c).dailyTarget?metricFmt(C.metricConfig(c).dailyTarget)+' '+C.metricConfig(c).unit+' / day':C.metricConfig(c).weeklyTarget?metricFmt(C.metricConfig(c).weeklyTarget)+' '+C.metricConfig(c).unit+' / week':'Tracked only'):'Not configured')+'</b></span></div>'+btn("Manage campaign","edit-campaign","","secondary",{id:c.id})+'</div>').join("")+'<button class="newcard" data-action="edit-campaign">'+icon("plus",28)+'<strong>Create a campaign</strong></button></div>'}
function campaignPayrollRegister(){
 const people=state.buddies.filter(b=>(ui.buddy==="all"||b.id===ui.buddy)&&(!ui.search||b.name.toLowerCase().includes(ui.search.toLowerCase()))),groups=[];
 for(const c of state.campaigns.filter(c=>ui.campaign==="all"||ui.campaign===c.id)){
  const ps=C.campaignPeriods(c,...ui.range);
  for(const period of ps){
   const rows=people.map(b=>{
    const p=C.payroll(state,b.id,period.start,period.end,c.id);
    const saved=state.slips.filter(s=>s.buddyId===b.id&&s.campaignId===c.id&&s.start===period.start&&s.end===period.end);
    const draft=saved.find(s=>s.campaignStatement===true&&!s.paid),paid=saved.filter(s=>s.paid).slice().reverse();
    return {b,c,period,p,draft,paid}
   }).filter(x=>x.p.rows.length||x.p.adjustments.length||x.p.basic||x.draft||x.paid.length);
   if(rows.length)groups.push({c,period,rows})
  }
 }
 return groups.sort((a,b)=>a.period.dueDate.localeCompare(b.period.dueDate)||a.c.name.localeCompare(b.c.name))
}
function campaignStatementActions(row){
 const {b,c,period,p,draft,paid}=row;
 if(draft)return '<div class="actions">'+statementStatus(draft)+btn("View payslip","view-slip","file","secondary",{id:draft.id})+'</div>';
 if(p.unpaidNet!==0)return btn(paid.length?"Generate balance":"Generate payslip","generate-slip","file","secondary",{buddy:b.id,campaign:c.id,date:period.start});
 return paid.length?btn("View paid","view-slip","file","secondary",{id:paid[0].id}):badge(p.paid||p.paidAdjust?"Paid / settled":"No payment due",p.paid||p.paidAdjust?"green":"neutral")
}
function payrollPage(){
 let groups;try{groups=campaignPayrollRegister()}catch(err){return heading("Payroll","Separate payments per campaign.")+filterbar()+empty("Choose a valid date range",err.message)}
 const all=groups.flatMap(g=>g.rows),sum=(key)=>C.round(all.reduce((n,r)=>n+(r.p[key]||0),0));
 const saved=state.slips.filter(s=>s.start<=ui.range[1]&&s.end>=ui.range[0]&&(ui.buddy==="all"||s.buddyId===ui.buddy)&&(ui.campaign==="all"||s.campaignId==="all"||s.campaignId===ui.campaign));
 const cards=groups.map(g=>panel(g.c.name+" · "+C.shortDate(g.period.start)+" – "+C.fmtDate(g.period.end),"Payday "+C.fmtDate(g.period.dueDate)+" · "+g.period.policy.label,table(["Buddy","Hours","Earned","Bonuses","Deductions","Recorded paid","Balance to pay","Payslip"],g.rows.map(row=>{const {b,p}=row,a=C.adjustmentTotals(p.adjustments);return [person(b.id),h(p.hours),m(p.earned),m(a.bonuses),m(-a.deductions),m(C.round(p.paid+p.paidAdjust)),('<strong>'+m(p.unpaidNet)+'</strong>'),campaignStatementActions(row)]})),badge(g.period.dueDate<today()?"Past payday":g.period.dueDate===today()?"Payday today":"Upcoming payday",g.period.dueDate<=today()?"amber":"neutral"))).join("");
 return heading("Payroll","Separate cutoffs, paydays and payslips for every campaign. Amounts are recorded, not transferred.",btn("Export CSV","export-payroll","download")+btn("Add deduction","edit-adjustment","plus","primary",{kind:"deduction"}))+filterbar()+stats([["Net earnings",m(sum("net")),"Whole cutoffs displayed","wallet","lilac"],["Payable hours",h(sum("hours")),"Completed time records","clock","blue"],["Recorded paid",m(sum("paid")+sum("paidAdjust")),"Historical and new payments","check","mint"],["Remaining pay",m(sum("unpaidNet")),"Across displayed cutoffs","wallet","gold"]])+('<div class="soft-note payroll-period-note">'+icon("calendar",18)+'<span>Dates select whole campaign cutoffs, not partial dates. Fountain month-end work carries into the next 1–14 cutoff so no earnings disappear. Change the range to review older unpaid balances.</span></div>')+(cards||empty("No campaign earnings or schedules for these dates"))+panel("Saved pay statements","Original and paid statements are preserved. Generate new statements from a campaign cutoff above.",table(["Buddy","Campaign","Period","Payday","Amount","Status",""],saved.slice().reverse().map(s=>[person(s.buddyId),s.campaignId==="all"?"All campaigns · historical":tag(s.campaignId),C.shortDate(s.start)+" – "+C.fmtDate(s.end),s.dueDate?C.fmtDate(s.dueDate):"—",m(s.net),statementStatus(s),btn("View payslip","view-slip","file","secondary",{id:s.id})]),"No payslips generated yet"))
}
function incentives(){let a=state.adjustments.filter(r=>r.date>=ui.range[0]&&r.date<=ui.range[1]&&(ui.campaign==="all"||r.campaignId===ui.campaign)&&(ui.buddy==="all"||r.buddyId===ui.buddy)).slice().sort((x,y)=>y.date.localeCompare(x.date)),t=C.adjustmentTotals(a);return heading("Incentives & deductions","Record bonuses and deductions by Buddy, campaign and ET work date.",btn("Add bonus","edit-adjustment","plus","secondary",{kind:"bonus"})+btn("Add deduction","edit-adjustment","plus","primary",{kind:"deduction"}))+filterbar()+stats([["Bonuses",m(t.bonuses),"Selected period","gift","mint"],["Deductions",m(t.deductions),"Subtracted from earnings","wallet","gold"],["Net adjustments",m(t.adjust),"Bonuses minus deductions","check","lilac"]])+panel("Payroll adjustments","Paid statement entries are locked. Unpaid entries can be edited or removed.",table(["Buddy","Campaign","Date","Type","Description","Amount",""],a.map(x=>[person(x.buddyId),tag(x.campaignId),C.shortDate(x.date),badge(x.amount<0?"Deduction":"Bonus",x.amount<0?"amber":"green"),E(x.reason),'<strong class="'+(x.amount<0?"textred":"textgreen")+'">'+m(x.amount)+'</strong>',C.adjustmentLocked(state,x)?badge("Paid · locked","neutral"):ib("Edit","edit-adjustment","edit",{id:x.id})+ib("Delete","delete-adjustment","trash",{id:x.id})]),"No adjustments in this period"))}

function reports(){let t=totals(),rr=rowScope();return heading("Reports","Summaries for the selected date range.",btn("Backup","backup","download")+btn("Export CSV","export-payroll","download","primary"))+filterbar()+stats([["Hours",h(t.hours),"Payable hours","clock","blue"],["Total pay",m(t.net),"Including adjustments","wallet","mint"],["Buddies",t.count,"Selected team","users","lilac"],["Time records",rr.length,"Selected records","clipboard","gold"]])+panel("By Buddy","",table(["Buddy","Days worked","Hours","Earnings","Net pay"],scopedBuddies().map(b=>{let p=C.payroll(state,b.id,...ui.range,ui.campaign);return[person(b.id),new Set(p.rows.filter(r=>r.hours>0).map(r=>r.date)).size,h(p.hours),m(p.earned),m(p.net)]})))+panel("By campaign","",table(["Campaign","Hours","Earnings"],state.campaigns.filter(c=>ui.campaign==="all"||c.id===ui.campaign).map(c=>{let r=rr.filter(x=>x.campaignId===c.id);return[tag(c.id),h(r.reduce((a,b)=>a+b.hours,0)),m(r.reduce((a,b)=>a+b.amount,0))]})))+panel("Daily summary","",table(["Date","Hours","Earnings"],[...new Set(rr.map(x=>x.date))].sort().reverse().map(d=>{let a=rr.filter(x=>x.date===d);return[C.fmtDate(d),h(a.reduce((a,b)=>a+b.hours,0)),m(a.reduce((a,b)=>a+b.amount,0))]})))}
function metricFmt(n){return new Intl.NumberFormat("en-PH",{maximumFractionDigits:2}).format(n||0)}
function metricProgress(label,actual,target,unit){
 const goal=target!==null&&target!==undefined&&target>0;
 return '<div class="metric-progress"><div class="metric-progress-label"><span>'+E(label)+'</span><strong>'+E(metricFmt(actual))+(goal?' <span>/ '+E(metricFmt(target))+'</span>':'')+' '+E(unit)+'</strong></div>'+(goal?'<div class="metric-track" role="progressbar" aria-label="'+E(label)+'" aria-valuemin="0" aria-valuemax="'+E(target)+'" aria-valuenow="'+E(Math.min(actual,target))+'"><i style="width:'+Math.min(100,actual/target*100)+'%"></i></div>':'')+'</div>';
}
function metricHeader(c,bid,d){
 const cfg=C.metricConfig(c),[start,end]=C.metricWeek(d),day=C.metricTotals(state,bid,c.id,d,d,cfg.unit),week=C.metricTotals(state,bid,c.id,start,end,cfg.unit);
 return '<div class="metric-summary">'+metricProgress("Daily total",day.value,cfg.dailyTarget,cfg.unit)+metricProgress("Weekly total",week.value,cfg.weeklyTarget,cfg.unit)+'<div class="metric-caption">'+E(C.shortDate(start)+" – "+C.shortDate(end))+' · '+week.days+' of '+cfg.workingDays+' expected workdays reported</div></div>';
}
function metricCard(c,bid){
 const cfg=C.metricConfig(c),who=bid?buddy(bid):null;
 const desc=cfg.items.filter(x=>x.active).map(x=>x.label+(cfg.unit==="points"||x.weight!==1?" × "+metricFmt(x.weight):"")).join(" · ");
 return '<article class="campaign-card metric-card"><div class="metric-card-head"><span class="campaignlogo" style="--campaign:'+safeColor(c.color)+'">'+icon("target",22)+'</span><div><h2>'+E(c.name)+'</h2><p>'+E(cfg.enabled?desc:"Metrics not enabled")+'</p></div></div>'+
 (cfg.enabled?(who?metricHeader(c,bid,ui.metricDate):'<div class="metric-summary"><div class="metric-caption">'+E(cfg.dailyTarget?metricFmt(cfg.dailyTarget)+" "+cfg.unit+" / day":"No daily target")+' · '+E(cfg.weeklyTarget?metricFmt(cfg.weeklyTarget)+" "+cfg.unit+" / week":"No weekly target")+'</div><div class="metric-caption">'+cfg.workingDays+' expected workdays · '+E(cfg.prompt?"Prompt on clock-out":"Manual reporting")+'</div></div>'):"")+
 '<div class="metric-card-actions">'+(manager()?btn("Configure","metric-config","gear","secondary",{id:c.id})+(cfg.enabled?btn("Log report","metric-select","plus","secondary",{campaign:c.id}):""):(cfg.enabled?btn("Log / edit report","metric-select","plus","primary",{campaign:c.id}):""))+'</div></article>';
}
function metricFilteredRows(){
 const [start,end]=C.metricWeek(ui.metricDate),bid=manager()?ui.buddy:me()?.id;
 return state.metrics.filter(x=>(bid==="all"||x.buddyId===bid)&&(ui.campaign==="all"||x.campaignId===ui.campaign)&&x.date>=start&&x.date<=end).slice().sort((a,b)=>b.date.localeCompare(a.date)||name(a.buddyId).localeCompare(name(b.buddyId)));
}
function metrics(){
 let cs=(manager()?state.campaigns:allowedCamps()).filter(c=>ui.campaign==="all"||ui.campaign===c.id);
 if(manager()&&ui.buddy!=="all")cs=cs.filter(c=>buddy(ui.buddy)?.campaigns.includes(c.id));
 let bid=manager()?(ui.buddy==="all"?null:ui.buddy):me()?.id,[start,end]=C.metricWeek(ui.metricDate),logs=metricFilteredRows();
 let filters='<div class="metric-filters">'+field("Week containing",input("metricDate",ui.metricDate,"date",'data-filter="metric-date" max="'+today()+'"'))+field("Campaign",select("campaign",campaignOpts(manager()?null:me()?.id,true),ui.campaign,'data-filter="campaign"'))+(manager()?field("Buddy",select("buddy",buddyOpts(true),ui.buddy,'data-filter="buddy"')):"")+'</div>';
 let groups=manager()&&ui.buddy==="all"?cs.filter(c=>C.metricConfig(c).enabled).flatMap(c=>buddies().filter(b=>b.campaigns.includes(c.id)).map(b=>{let cfg=C.metricConfig(c),w=C.metricTotals(state,b.id,c.id,start,end,cfg.unit);return '<div class="metric-person-row">'+person(b.id)+'<div><strong>'+E(c.name)+'</strong>'+metricProgress("Weekly",w.value,cfg.weeklyTarget,cfg.unit)+'<small>'+w.days+' / '+cfg.workingDays+' workdays reported</small></div>'+btn("Report","metric-select","edit","secondary",{buddy:b.id,campaign:c.id})+'</div>'})):[];
 let rows=logs.map(r=>'<div class="metric-log"><div class="metric-log-head"><div><strong>'+E(campName(r.campaignId))+'</strong><small>'+E(C.fmtDate(r.date))+(manager()?' · '+E(name(r.buddyId)):'')+'</small></div><div class="metric-log-value"><strong>'+E(metricFmt(r.value))+'</strong><small>'+E(r.name)+'</small></div></div>'+
 (C.isDailyMetric(r)?'<div class="metric-breakdown">'+r.entries.map(e=>'<span>'+E(e.label)+' <b>'+E(metricFmt(e.count))+'</b>'+((r.name==="points"||e.weight!==1)?' · '+E(metricFmt(C.metricRound(e.count*e.weight)))+' '+E(r.name):"")+'</span>').join("")+'</div>':'<p class="metric-caption">Earlier metric entry</p>')+
 '<div class="metric-log-foot">'+btn("Edit","edit-metric","edit","secondary",{id:r.id})+(manager()?btn("Delete","metric-delete","trash","secondary",{id:r.id}):"")+'</div></div>').join("");
 return heading(manager()?"Performance metrics":"My metrics",C.shortDate(start)+" – "+C.fmtDate(end)+" · Eastern work dates",btn("Log report","metric-select","plus","primary")+(manager()?btn("Export CSV","metric-export","download"):""))+filters+
 '<div class="campaign-grid metric-grid">'+(cs.length?cs.map(c=>metricCard(c,bid)).join(""):empty("No campaigns available","Create or assign a campaign to start tracking."))+'</div>'+
 (groups.length?panel("Buddy performance","Weekly progress by assigned campaign",'<div class="metric-people">'+groups.join("")+'</div>'):"")+
 panel("Daily reports",logs.length+" "+(logs.length===1?"report":"reports")+" this week",rows||empty("No reports for this week","Log your counts after a shift or select an earlier work date."));
}
function metricConfigRow(x,isNew=false){
 return '<div class="metric-def-row" data-metric-row="'+E(x.id)+'" data-new="'+(isNew?"true":"false")+'"><div class="metric-def-inputs">'+field("Activity",input("label_"+x.id,x.label,"text",'required maxlength="80" placeholder="e.g. Direct emails"'))+field("Points / count",input("weight_"+x.id,x.weight,"number",'required min="0" max="1000" step="0.01"'))+'</div><div class="metric-def-foot"><label class="metric-check"><input type="checkbox" name="active_'+E(x.id)+'" '+(x.active?"checked":"")+'> Active</label>'+(isNew?btn("Remove","metric-remove-row","trash","secondary",{id:x.id}):'<small>Uncheck to archive without deleting history.</small>')+'</div></div>';
}
function openMetricConfig(cid){
 C.assert(manager(),"Administrator access required.");const c=camp(cid);if(!c)return;
 const cfg=structuredClone(C.metricConfig(c));
 if(!c.metricConfig&&!cfg.enabled)cfg.enabled=true;
 saveModal("Configure metrics",'<p class="metric-modal-lead">'+E(c.name)+'</p>'+field("Tracking",select("enabled",[["yes","Enabled"],["no","Disabled"]],cfg.enabled?"yes":"no"))+field("Clock-out prompt",select("prompt",[["yes","Prompt after clock-out"],["no","Log manually only"]],cfg.prompt?"yes":"no"))+
 field("Total unit",input("unit",cfg.unit,"text",'maxlength="40" required placeholder="points, emails, transfers…"'))+'<div class="formgrid metric-target-fields">'+field("Daily target (optional)",input("dailyTarget",cfg.dailyTarget??"","number",'min="0.01" max="1000000" step="0.01" placeholder="No target"'))+field("Weekly target (optional)",input("weeklyTarget",cfg.weeklyTarget??"","number",'min="0.01" max="1000000" step="0.01" placeholder="No target"'))+field("Expected workdays / week",input("workingDays",cfg.workingDays,"number",'required min="1" max="7" step="1"'))+'</div>'+
 '<div class="metric-def-head"><h3>Reporting fields</h3>'+btn("Add field","metric-add-row","plus","secondary")+'</div><p class="muted">Set a weight of 1 for normal counts. Use decimal weights for a point system. Previous reports keep their saved weights.</p><div id="metric-def-list">'+cfg.items.map(x=>metricConfigRow(x)).join("")+'</div>',(f,form)=>tx(s=>{
  C.assert(manager(),"Administrator access required.");let next=structuredClone(camp(cid)),items=[...form.querySelectorAll("[data-metric-row]")].map(row=>{let id=row.dataset.metricRow;return {id,label:String(f["label_"+id]||"").trim(),weight:Number(f["weight_"+id]),active:f["active_"+id]==="on"}});
  const nextCfg={enabled:f.enabled==="yes",prompt:f.prompt==="yes",unit:f.unit.trim(),dailyTarget:f.dailyTarget===""?null:Number(f.dailyTarget),weeklyTarget:f.weeklyTarget===""?null:Number(f.weeklyTarget),workingDays:Number(f.workingDays),items};
  C.validateMetricConfig(nextCfg);next.metricConfig=nextCfg;C.upsert(s.campaigns,next);C.addAudit(s,actor(),"Configure metrics",next.name,c.metricConfig||null,nextCfg)
 }).ok,"Save metrics",true);
}
function openReportSelector(opts={}){
 const b=manager()?buddy(opts.buddy)||buddy(ui.buddy)||buddies().find(x=>x.campaigns.includes(opts.campaign))||buddies()[0]:me();
 if(!b){toast("Add a Buddy first.",true);return}
 let cs=campaignOpts(b.id).filter(([id])=>C.metricConfig(camp(id)).enabled||state.metrics.some(r=>C.isDailyMetric(r)&&r.buddyId===b.id&&r.campaignId===id));
 if(!cs.length&&!manager()){toast("Your admin has not enabled metrics for your campaigns.",true);return}
 let selected=cs.some(([id])=>id===opts.campaign)?opts.campaign:cs[0]?.[0];
 saveModal("Choose report",(manager()?chooseBuddy(b.id):"")+field("Campaign",select("campaignId",cs,selected,'required data-modal="metric-campaign"'))+field("Work date (ET)",input("date",opts.date||(["Metrics","My metrics"].includes(ui.page)?ui.metricDate:today()),"date",'required max="'+today()+'"'))+'<p class="muted">One daily total per campaign. The report will reopen existing counts, so multiple shifts do not double-count.</p>',f=>{const bid=manager()?f.buddyId:b.id;C.assert(f.campaignId&&C.validDate(f.date)&&f.date<=today(),"Choose a campaign and work date.");openDailyReport(bid,f.campaignId,f.date);return false},"Continue");
 modal.metricSelector=true;
}
function openDailyReport(bid,cid,d,clockout=false){
 const b=buddy(bid),c=camp(cid);C.assert(b&&c&&b.campaigns.includes(cid),"Choose an assigned campaign.");
 const cfg=C.metricConfig(c),old=C.dailyMetric(state,bid,cid,d);
 C.assert(old||cfg.enabled,"Metrics are not enabled for this campaign.");
 const items=C.metricFields(c,old),unit=old?.name||cfg.unit,[start,end]=C.metricWeek(d),week=C.metricTotals(state,bid,cid,start,end,unit),other=C.metricRound(week.value-(old?.value||0));
 const sameUnit=unit===cfg.unit;
 saveModal(clockout?"Shift completed · log metrics":"Daily performance",'<div class="metric-report-context"><strong>'+E(c.name)+'</strong><span>'+E(C.fmtDate(d))+' · '+E(b.name)+'</span>'+(clockout?'<small>Clock-out saved. Enter your total counts for this work date, or report later from My metrics.</small>':"")+'</div>'+
 items.map(x=>field(x.label+(unit==="points"||x.weight!==1?' ('+metricFmt(x.weight)+' '+unit+' each)':''),input("count_"+x.id,old?.entries.find(e=>e.id===x.id)?.count??0,"number",'required min="0" max="1000000" step="1" inputmode="numeric" data-metric-count="'+E(x.id)+'"'))).join("")+
 '<div id="metric-report-preview"></div>'+(old?'<p class="muted">Saving updates the existing daily totals. Original weights are preserved.</p>':"")+(clockout?btn("Report later","modal-close","clock","secondary"):""),f=>tx(s=>{
   const counts=Object.fromEntries(items.map(x=>[x.id,Number(f["count_"+x.id])]));const r=C.makeDailyMetric(s,bid,cid,d,counts);
   if(manager())C.addAudit(s,actor(),"Save daily metrics",name(bid)+" · "+c.name+" · "+d,old||null,r);
 }).ok,"Save daily report");
 modal.metricPreview={items,unit,other,dailyTarget:sameUnit?cfg.dailyTarget:null,weeklyTarget:sameUnit?cfg.weeklyTarget:null,start,end};updateMetricPreview();
}
function updateMetricPreview(){
 const p=modal?.metricPreview,box=$("metric-report-preview"),form=$("modal-form");
 if(!p||!box||!form)return;
 const v=C.metricRound(p.items.reduce((sum,x)=>sum+Math.max(0,Number(form.elements["count_"+x.id]?.value)||0)*x.weight,0));
 box.innerHTML='<div class="metric-summary metric-preview">'+metricProgress("Daily total",v,p.dailyTarget,p.unit)+metricProgress("Week after saving",C.metricRound(p.other+v),p.weeklyTarget,p.unit)+'<div class="metric-caption">'+E(C.shortDate(p.start)+" – "+C.shortDate(p.end))+'</div></div>';
}


// This is an admin-only preview, never a login or token switch.
// Keep the projection and the selected page's filters separate from the admin workspace.
function newPortal(id){
 const date=today();
 return {id,view:"Today",month:date.slice(0,7),selectedDate:date,metricDate:date,range:C.rangeFor(date),payMode:"cycles",campaign:"all",buddy:"all",search:"",clockCampaign:"",messageChannel:"admin"};
}
function portalMember(){
 if(!manager())return null;
 if(!portal||!buddy(portal.id))portal=state.buddies.length?newPortal(state.buddies.find(b=>b.active)?.id||state.buddies[0].id):null;
 return portal?buddy(portal.id):null;
}
function portalOpen(id){
 if(!manager()||!signedIn())return;
 const b=buddy(id);if(!b)throw Error("Buddy profile not found.");
 closeModal();portal=newPortal(b.id);nav("Buddy portal");
}
function portalProjection(){
 const b=portalMember();C.assert(b,"No Buddy selected.");
 const snapshot=C.buddyPacket(state,b.id).state;
 // Match the Buddy /state response, except encrypted vaults and device preferences are excluded.
 snapshot.events=state.events.filter(x=>x.buddyId===b.id);
 // Show only conversations the administrator participates in (or the team can see).
 snapshot.messages=snapshot.messages.filter(x=>x.to==="team"||x.from==="admin"&&x.to===b.id||x.from===b.id&&x.to==="admin");
 return snapshot;
}
function withPortalView(fn){
 const snapshot=portalProjection(),adminState=state,adminUI=ui;
 // The existing Buddy renderers are synchronous. Restore the admin state even if rendering fails.
 try{state=snapshot;ui={...portal,page:portal.view,theme:adminUI.theme};return fn(snapshot)}
 finally{state=adminState;ui=adminUI}
}
const portalReadActions=new Set(["nav","month-prev","month-next","month-today","day-select","view-cycle","pay-current","pay-custom","view-slip"]);
function readonlyPortalMarkup(html){
 // All interpolated user values are HTML-escaped by the existing renderers.
 // Allow only navigation and inspection; disable every other rendered button.
 return html.replace(/<button\b[^>]*>/g,tag=>{
  const action=tag.match(/\bdata-action="([^"]+)"/)?.[1];
  if(action&&portalReadActions.has(action))return tag.replace('data-action="'+action+'"','data-action="portal-'+action+'"');
  return tag.replace(/\sdata-action="[^"]+"/g,"").replace(/>$/,' disabled aria-disabled="true">');
 }).replace(/data-filter="([^"]+)"/g,(_,k)=>'data-filter="portal-'+k+'"');
}
function portalMessages(){
 const id=me()?.id,channel=portal.messageChannel;
 const rows=state.messages.filter(x=>channel==="team"?x.to==="team":x.from==="admin"&&x.to===id||x.from===id&&x.to==="admin");
 return heading("Messages","Read-only team and administrator conversations.")+
 panel(channel==="team"?"Team lounge":"Administrator conversation",rows.length+" messages",rows.length?'<div class="portal-conversation">'+rows.slice().sort((a,b)=>a.at.localeCompare(b.at)).map(x=>'<div class="portal-message"><div class="person">'+profileAvatar(x.from,32)+'<div><strong>'+E(name(x.from))+'</strong><small>'+displayTime(x.at)+'</small></div></div><div class="portal-message-body">'+E(x.body)+slipAttachment(x).replace('data-action="view-slip"','data-action="portal-view-slip"')+'</div></div>').join("")+'</div>':empty("No messages in this conversation","Shared messages will appear here."),'<div class="actions">'+btn("Admin","portal-message-channel","chat",channel==="admin"?"primary":"secondary",{channel:"admin"})+btn("Team","portal-message-channel","users",channel==="team"?"primary":"secondary",{channel:"team"})+'</div>');
}
function buddyPortal(){
 if(!manager())return empty("Administrator access required");
 const b=portalMember();
 if(!b)return heading("Buddy portal","Preview any Buddy's workspace.")+empty("No Buddies yet","Add a Buddy to open their portal.");
 const headings=heading("Buddy portal","Inspect the shared records as a Buddy sees them.",btn("Back to Buddies","nav","left","secondary",{page:"Buddies"}));
 const picker='<section class="portal-toolbar"><div class="portal-person">'+profileAvatar(b.id,44)+'<div><strong>'+E(b.name)+'</strong><small>'+E(b.active?"Active Buddy":"Inactive Buddy")+' · Read-only preview</small></div></div>'+field("Viewing Buddy",select("portalBuddy",state.buddies.map(x=>[x.id,x.name+(x.active?"":" (inactive)")]),b.id,'data-filter="portal-member"'))+'</section>';
 const tabs='<nav class="portal-tabs" aria-label="Buddy portal pages">'+portalTabs.map(([label,ic])=>'<button type="button" class="portal-tab '+(portal.view===label?"active":"")+'" data-action="portal-tab" data-view="'+E(label)+'" '+(portal.view===label?'aria-current="page"':"")+'>'+icon(ic,18)+'<span>'+E(label)+'</span></button>').join("")+'</nav>';
 const content=withPortalView(()=>portal.view==="Messages"?portalMessages():readonlyPortalMarkup(({Today:buddyToday,Calendar:calendar,"My pay":myPay,"My metrics":metrics}[portal.view]||buddyToday)()));
 return headings+picker+'<div class="portal-notice">'+icon("lock",17)+'<span>Read-only. You are still signed in as administrator. Device settings and private vaults are not included.</span></div>'+tabs+'<div class="portal-content">'+content+'</div>';
}
function portalNavigate(view){
 if(!portalTabs.some(x=>x[0]===view))return;
 portal.view=view;portal.campaign="all";if(view==="My pay"){portal.payMode="cycles";portal.range=C.rangeFor(today())}closeModal();render();
}
function portalAction(action,d){
 if(!manager()||ui.page!=="Buddy portal"||!portalMember())return;
 switch(action){
 case "portal-tab":portalNavigate(d.view);return;
 case "portal-nav":portalNavigate(d.page);return;
 case "portal-month-prev":portal.month=C.dayAdd(portal.month+"-01",-1).slice(0,7);break;
 case "portal-month-next":portal.month=C.dayAdd(portal.month+"-01",32).slice(0,7);break;
 case "portal-month-today":portal.month=today().slice(0,7);portal.selectedDate=today();break;
 case "portal-day-select":if(C.validDate(d.date))portal.selectedDate=d.date;break;
 case "portal-view-cycle":{const c=camp(d.id);if(!c||!buddy(portal.id)?.campaigns.includes(c.id))return;portal.range=C.campaignPeriod(c,today()).range;portal.campaign=c.id;portal.payMode="cycles";break}
 case "portal-pay-current":portal.payMode="cycles";portal.campaign="all";break;
 case "portal-pay-custom":portal.payMode="custom";portal.range=C.rangeFor(today());break;
 case "portal-view-slip":{
  const body=withPortalView(s=>{const slip=C.find(s.slips,d.id);return slip?slipMarkup(slip):null});
  if(body)dialog("Payslip · read-only",body+btn("Close","modal-close"),null,{},true);
  else toast("This payslip is not visible to the selected Buddy.",true);
  return;
 }
 case "portal-message-channel":if(["admin","team"].includes(d.channel))portal.messageChannel=d.channel;break;
 default:return;
 }
 render();
}
function portalFilter(k,v){
 if(!manager()||ui.page!=="Buddy portal"||!portalMember())return;
 switch(k){
 case "portal-member":if(buddy(v)){closeModal();portal=newPortal(v)}break;
 case "portal-campaign":if(v==="all"||buddy(portal.id)?.campaigns.includes(v)||portal.payMode==="custom"&&state.punches.some(p=>p.buddyId===portal.id&&p.campaignId===v)){portal.campaign=v;}break;
 case "portal-from":if(C.validDate(v)){portal.range[0]=v;portal.payMode="custom"}break;
 case "portal-to":if(C.validDate(v)){portal.range[1]=v;portal.payMode="custom"}break;
 case "portal-metric-date":if(C.validDate(v)&&v<=today())portal.metricDate=v;break;
 case "portal-clock-campaign":if(buddy(portal.id)?.campaigns.includes(v))portal.clockCampaign=v;break;
 default:return;
 }
 if(portal.range[0]>portal.range[1])portal.range[1]=portal.range[0];render();
}

function team(){let bs=state.buddies.filter(b=>b.name.toLowerCase().includes(ui.search.toLowerCase()));return heading("Buddies","Manage profiles, campaign assignments, rates and seats.",btn("Add Buddy","edit-buddy","plus","primary"))+panel("Team directory",bs.length+" Buddies",table(["Buddy","Campaigns & rates","Status","Actions"],bs.map(b=>[person(b.id),b.campaigns.map(c=>'<div class="assignment">'+tag(c)+'<small>'+m(b.rates?.[c]??camp(c)?.rate??0)+'</small></div>').join(""),status(b.active?"Active":"Inactive"),'<div class="actions">'+btn("Edit","edit-buddy","edit","secondary",{id:b.id})+btn("View portal","portal-open","device","primary",{id:b.id})+btn("Login account","cloud-account","lock","secondary",{id:b.id})+'</div>'])), '<div class="searchfield">'+icon("search",17)+input("search",ui.search,"search",'data-filter="search" placeholder="Find a Buddy"')+'</div>')+panel("Seat plan","Assign seats in Buddy profiles.",'<div class="seats">'+bs.filter(b=>b.seat).map(b=>'<div class="seat"><span>'+E(b.seat)+'</span>'+profileAvatar(b.id)+'<strong>'+E(b.name)+'</strong></div>').join("")+'</div>',btn(state.seatVisible?"Hide from Buddies":"Show to Buddies","seat-toggle"))}
function audit(){return heading("Audit log","Local administrative changes with timestamps and before/after values.",btn("Export CSV","export-audit","download"))+panel("Activity history","",table(["Timestamp","Actor","Event","Detail","Changes"],state.audit.slice(0,300).map(a=>[E(a.at.slice(0,19).replace("T"," ")+" UTC"),E(a.actor),E(a.action),E(a.detail),a.before||a.after?btn("Details","audit-detail","file","secondary",{id:a.id}):"—"]),"No changes recorded"))}
function buddyToday(){let b=me();if(!b)return heading("Today","Select a Buddy from View as.")+empty("No Buddy selected");const d=today(),open=state.punches.find(p=>p.buddyId===b.id&&!p.out&&!p.legacyMissingOut),latest=open||state.punches.filter(p=>p.buddyId===b.id&&p.date===d&&!p.legacyMissingOut).sort((a,b)=>Date.parse(b.in)-Date.parse(a.in))[0],receipt=clockReceipt(latest),shifts=state.shifts.filter(s=>s.buddyId===b.id&&s.date===d),punches=C.payRows(state,b.id,d,d),pay=C.currentPayroll(state,b.id,d),assigned=allowedCamps();if(!assigned.some(c=>c.id===ui.clockCampaign))ui.clockCampaign=(assigned.find(c=>c.id===b.legacyEmployee?.default_campaign_id)||assigned[0])?.id||"";const greeting=Number(Z.clock(new Date(),displayZone).slice(0,2))<12?"Good morning":Number(Z.clock(new Date(),displayZone).slice(0,2))<18?"Good afternoon":"Good evening";
 return heading(greeting+", "+b.name.split(" ")[0]+"!",C.fmtDate(d)+" · Eastern work date")+syncStrip()+
 '<div class="buddy-grid"><div class="clockcard"><div class="clockhead"><span>'+icon("clock",18)+' TIME CLOCK</span>'+badge(receipt.label,receipt.tone)+'</div><div class="clocktime" id="current-clock">--:--:--</div><p id="current-clock-zone">'+E(zoneLabel())+'</p><div class="clockinner">'+field("Campaign",select("clockCampaign",assigned.map(c=>[c.id,c.name]),open?.campaignId||ui.clockCampaign,'data-filter="clock-campaign" '+(open?"disabled":"")))+(open?btn("Clock out","clock-out","stop","stop"):btn("Clock in","clock-in","play","clockin",{},!assigned.length))+'<div class="clock-receipt">'+(latest?'<strong>'+E(receipt.label)+' · '+displayTime(latest.out||latest.in)+'</strong><small>'+E(receipt.detail)+'</small>': '<small>Clock in to record your shift.</small>')+'</div><div class="clockrunning"><span>'+E(open?"Elapsed time":"Today’s payable hours")+'</span><strong id="elapsed-clock">'+(open?"00:00:00":h(punches.reduce((s,p)=>s+p.hours,0)))+'</strong></div></div></div>'+
 panel("Current pay cycles","Earned to date · each campaign’s own cut-off",'<div class="earningbig">'+m(pay.net)+'</div><div class="earningstrip"><div><span>Planned cycle pay</span><strong>'+m(pay.basic)+'</strong></div><div><span>Earned pay</span><strong>'+m(pay.earned)+'</strong></div><div><span>Bonuses</span><strong>'+m(C.adjustmentTotals(pay.adjustments).bonuses)+'</strong></div><div><span>Deductions</span><strong>'+m(-C.adjustmentTotals(pay.adjustments).deductions)+'</strong></div><div><span>Payable hours</span><strong>'+h(pay.hours)+'</strong></div></div>'+payCycleRows(pay.cycles,false)+'<div class="panelpad">'+btn("See earnings & payslips","nav","wallet","secondary",{page:"My pay"})+'</div>',badge("Estimated"))+'</div>'+
 '<div class="buddy-grid">'+panel("Today's schedule",C.fmtDate(d)+" · Work date ET",shifts.length?shifts.map(s=>'<div class="shiftlist"><span class="campaignlogo small" style="--campaign:'+safeColor(camp(s.campaignId)?.color)+'">'+icon("brief",18)+'</span><div><strong>'+E(campName(s.campaignId))+'</strong><small>'+E(displayShift(s))+'</small></div>'+badge(formatMode(s.kind))+'</div>').join(""):empty("No scheduled shifts today","Clock in to an assigned campaign when you are ready."),link("Calendar","nav",{page:"Calendar"}))+panel("Today's time records","Work date ET · Times "+zoneLabel(),table(["Campaign","Clock in","Clock out","Hours","Upload"],punches.map(p=>[tag(p.campaignId),displayTime(p.in),displayTime(p.out),payableDisplay(p),status(clockReceipt(p).label)]),"No punches yet"),link("Fix punch","request-new",{date:d}))+'</div>'+(assigned.some(c=>C.metricConfig(c).enabled)?panel("Today’s performance","Report your activity and track your weekly progress.",'<div class="metric-today">'+assigned.filter(c=>C.metricConfig(c).enabled).map(c=>{let r=C.dailyMetric(state,b.id,c.id,d);return '<div class="metric-today-row"><div><strong>'+E(c.name)+'</strong><small>'+E(r?metricFmt(r.value)+' '+r.name+' reported':'No report yet')+'</small></div>'+btn(r?'Edit report':'Log report','metric-select','target','secondary',{campaign:c.id,date:d})+'</div>'}).join('')+'</div>',link("My metrics","nav",{page:"My metrics"})):"");
}
function calendar(){let b=me();if(!b)return empty("No Buddy selected");let first=ui.month+"-01",offset=C.at(first,"12:00").getUTCDay(),base=C.dayAdd(first,-offset),days=Array.from({length:42},(_,i)=>C.dayAdd(base,i)),dd=ui.selectedDate,ss=state.shifts.filter(s=>s.buddyId===b.id&&s.date===dd),pr=C.payRows(state,b.id,dd,dd),events=state.events.filter(s=>s.buddyId===b.id&&s.date===dd),req=state.requests.filter(r=>r.buddyId===b.id);
 let cal='<div class="calendar">'+["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d=>'<div class="weekday">'+d+'</div>').join("")+days.map(d=>'<button class="calcell '+(d===dd?"selected ":"")+(d.startsWith(ui.month)?"":"other")+'" data-action="day-select" data-date="'+d+'"><strong>'+Number(d.slice(-2))+'</strong>'+state.shifts.filter(s=>s.buddyId===b.id&&s.date===d).map(s=>'<small style="--campaign:'+safeColor(camp(s.campaignId)?.color)+'">'+E(s.kind==="work"?campName(s.campaignId):formatMode(s.kind))+'</small>').join("")+(state.punches.some(p=>p.buddyId===b.id&&p.date===d)?'<i class="caldot"></i>':"")+(req.some(r=>r.date===d&&r.status==="Pending")?'<i class="caldot amber"></i>':"")+state.events.filter(e=>e.date===d&&e.buddyId===b.id).map(e=>'<small class="eventlabel">'+E(e.title)+'</small>').join("")+'</button>').join("")+'</div>';
 let details=ss.map(s=>'<div class="shiftlist">'+tag(s.campaignId)+'<span>'+E(displayShift(s))+'</span></div>').join("")+pr.map(p=>'<div class="shiftlist"><div><strong>'+displayTime(p.in)+' – '+displayTime(p.out)+'</strong><small>'+h(p.hours)+' · '+m(p.amount)+'</small></div>'+status(punchDisplayFlag(p))+'</div>').join("")+events.map(ev=>'<div class="shiftlist"><span>'+E(ev.title+" "+ev.time+" PHT")+'</span>'+ib("Delete event","delete-event","trash",{id:ev.id})+'</div>').join("");
 return heading("My calendar","Shifts, pay, correction requests and personal events.",btn("New request","request-new","plus","primary",{date:dd}))+'<div class="calendargrid">'+panel(new Intl.DateTimeFormat("en-PH",{timeZone:C.TZ,month:"long",year:"numeric"}).format(C.at(first,"12:00")),"",cal,'<div class="actions">'+ib("Previous month","month-prev","left")+btn("Today","month-today")+ib("Next month","month-next","chevron")+'</div>')+panel(C.fmtDate(dd),"Work date ET · Times "+zoneLabel(),(details||empty("Nothing scheduled"))+'<div class="verticalactions">'+btn("Fix a punch","request-new","clock","secondary",{date:dd,type:"Fix punch"})+btn("Change schedule / leave","request-new","calendar","secondary",{date:dd,type:"Different hours"})+btn("Add personal event","event-new","plus","secondary",{date:dd})+'</div>')+'</div>'+panel("My requests","New requests must be exported to your admin.",table(["Date","Request","Reason","Status",""],req.map(r=>[C.shortDate(r.date),E(r.type),E(r.note),status(r.status),r.status==="Pending"?btn("Withdraw","withdraw","x","secondary",{id:r.id}):"—"]),"No requests yet"))}
function payCycleRows(cycles,actions=true){
 return cycles.length?'<div class="pay-cycle-list">'+cycles.map(c=>'<div class="shiftlist pay-cycle-row"><div>'+tag(c.campaignId)+'<small>'+E(C.shortDate(c.range[0])+' – '+C.fmtDate(c.range[1]))+'</small><small>Payday '+E(C.fmtDate(c.dueDate))+'</small></div><div class="pay-cycle-value"><strong>'+m(c.unpaidNet)+'</strong><small>'+h(c.hours)+' payable · balance to pay</small></div>'+(actions?btn("View","view-cycle","","secondary",{id:c.campaignId}):"")+'</div>').join("")+'</div>':empty("No campaign pay cycles","Ask your administrator to assign a campaign.")
}
function payScopeControls(){
 return '<div class="rangebar pay-scope"><div class="actions">'+btn("Current pay cycles","pay-current","calendar",ui.payMode==="custom"?"secondary":"primary")+btn("Custom date range","pay-custom","calendar",ui.payMode==="custom"?"primary":"secondary")+'</div>'+(ui.payMode==="custom"?'<div>'+filterbar(false)+'</div>':select("campaign",campaignOpts(me()?.id,true),ui.campaign,'data-filter="campaign" aria-label="Campaign filter"'))+'</div>'
}
function myPay(){
 let b=me();if(!b)return empty("No Buddy selected");
 const custom=ui.payMode==="custom",current=C.currentPayroll(state,b.id,today(),ui.campaign),p=custom?C.payroll(state,b.id,...ui.range,ui.campaign):current;
 const periods=custom?[{campaignId:ui.campaign,range:ui.range}]:current.cycles;
 const slips=state.slips.filter(s=>s.buddyId===b.id&&(s.sent||s.paid||s.legacyImported)&&periods.some(c=>s.start<=c.range[1]&&s.end>=c.range[0]&&(c.campaignId==="all"||s.campaignId==="all"||s.campaignId===c.campaignId)));
 const subtitle=custom?C.fmtDate(ui.range[0])+" – "+C.fmtDate(ui.range[1]):"Includes each selected campaign’s current pay cycle";
 return heading("My pay","Earnings from completed time records and adjustments, calculated using the same rules as administrator payroll.")+
 payScopeControls()+stats([["Net earnings",m(p.net),"After bonuses and deductions","wallet","lilac"],["Payable hours",h(p.hours),"Completed time records","clock","blue"],["Scheduled basic",m(p.basic),"Planned cycle pay","calendar","mint"],["Deductions",m(C.adjustmentTotals(p.adjustments).deductions),"Subtracted from earnings","wallet","gold"]])+
 (!custom?panel("Current campaign pay cycles","Different campaigns can have different cut-off dates.",payCycleRows(current.cycles)): "")+
 panel("Pay breakdown",subtitle,'<div class="earningstrip"><div><span>Scheduled basic pay</span><strong>'+m(p.basic)+'</strong></div><div><span>Future scheduled earnings</span><strong>'+m(p.future)+'</strong></div><div><span>Earned pay</span><strong>'+m(p.earned)+'</strong></div><div><span>Bonuses</span><strong>'+m(C.adjustmentTotals(p.adjustments).bonuses)+'</strong></div><div><span>Deductions</span><strong>'+m(-C.adjustmentTotals(p.adjustments).deductions)+'</strong></div><div><span>Recorded paid earnings</span><strong>'+m(p.paid)+'</strong></div><div><span>Remaining calculated pay</span><strong>'+m(p.unpaidNet)+'</strong></div><div><span>Net earnings</span><strong>'+m(p.net)+'</strong></div></div>')+
 panel("Daily earnings","ET work dates · completed shifts · scheduled time only · 1h lunch if scheduled over 8h",table(["Date","Campaign","Actual","Payable","Status","Earned"],p.rows.map(r=>[C.shortDate(r.date),tag(r.campaignId),h(r.actual),payableDisplay(r),status(r.flag)+(r.legacyRecalculated?badge("Recalculated import","amber"):""),m(r.amount)]),"No earnings yet"))+
 panel("Bonuses & deductions","Adjustments applied within your selected pay periods.",table(["Date","Campaign","Type","Description","Amount"],p.adjustments.map(a=>[C.shortDate(a.date),tag(a.campaignId),badge(a.amount<0?"Deduction":"Bonus",a.amount<0?"amber":"green"),E(a.reason),m(a.amount)]),"No bonuses or deductions"))+
 panel("Pay statements","Saved historical and administrator-issued statements are separate from live earnings.",table(["Period","Campaign","Payday","Net pay","Status",""],slips.map(s=>[C.shortDate(s.start)+" – "+C.fmtDate(s.end),s.campaignId==="all"?"All campaigns · historical":tag(s.campaignId),s.dueDate?C.fmtDate(s.dueDate):"—",m(s.net),statementStatus(s),btn("View","view-slip","file","secondary",{id:s.id})]),"No received payslips")+(state.qr[b.id]?.data?'<div class="qrpreview" data-payment-qr="'+E(b.id)+'" aria-live="polite"></div>':""))
}

function safeImage(data){return typeof data==="string"&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(data)?'<img src="'+E(data)+'" alt="Payment QR code" decoding="async">':""}
const qrCache=new Map();
function extractQR(source){
 if(typeof source==="string"&&qrCache.has(source))return qrCache.get(source);
 const pending=Promise.resolve().then(()=>window.BuddyPaymentQR.crop(source));
 if(typeof source==="string"){
  qrCache.set(source,pending);while(qrCache.size>12)qrCache.delete(qrCache.keys().next().value);
  pending.catch(()=>qrCache.delete(source));
 }
 return pending
}
function renderPaymentQRs(){
 root.querySelectorAll?.("[data-payment-qr]").forEach(node=>{
  const source=state.qr[node.dataset.paymentQr]?.data;
  if(!source)return;
  // Never attach the original screenshot to the DOM, including legacy uploads.
  void extractQR(source).then(data=>{if(node.isConnected&&state.qr[node.dataset.paymentQr]?.data===source)node.innerHTML=safeImage(data)})
   .catch(()=>{if(node.isConnected)node.textContent="Payment QR unavailable. Ask your administrator to upload a clear QR."});
 });
}
function renderQRDraft(){
 const d=modal?.qrDraft,form=$("modal-form"),preview=$("payment-qr-preview"),status=$("payment-qr-status");if(!d||!form||!preview||!status)return;
 const remove=form.querySelector('[name="remove"]'),submit=form.querySelector('button[type="submit"]');
 preview.innerHTML=d.data&&!remove?.checked?safeImage(d.data):"";
 status.textContent=remove?.checked?"The saved QR will be removed.":d.loading?"Extracting and verifying QR code…":d.error||(!d.data?"Choose a screenshot containing one QR code.":"");
 if(submit)submit.disabled=d.loading||d.saving||(!remove?.checked&&(!d.data||!!d.error));
}
async function prepareQRDraft(source){
 const current=modal,d=current?.qrDraft;if(!d)return;
 const seq=++d.sequence;d.loading=true;d.error="";d.data="";const remove=$("modal-form")?.querySelector('[name="remove"]');if(remove)remove.checked=false;renderQRDraft();
 try{const data=await extractQR(source);if(modal===current&&seq===d.sequence)d.data=data}
 catch(e){if(modal===current&&seq===d.sequence)d.error=e.message}
 finally{if(modal===current&&seq===d.sequence){d.loading=false;renderQRDraft()}}
}
function openPaymentQR(id){
 C.assert(manager()&&buddy(id),"Buddy not found.");
 const original=state.qr[id]?.data||"",account=H.session.user.id;
 saveModal("Payment QR",'<div class="qrpreview" id="payment-qr-preview"></div><p class="muted qr-status" id="payment-qr-status" role="status"></p>'+field(original?"Replace screenshot":"Upload screenshot",'<input type="file" id="qrfile" accept="image/png,image/jpeg,image/webp,image/gif">')+(original?'<label class="smallcheck"><input name="remove" type="checkbox"> Remove saved QR</label>':""),async(f,form)=>{
  const d=modal?.qrDraft;
  C.assert(d&&!d.loading&&!d.saving&&signedIn()&&manager()&&H.session.user.id===d.account,"Wait for the QR to be verified.");
  C.assert(f.remove||d.data&&!d.error,"Upload one readable QR code first.");
  d.saving=true;renderQRDraft();
  try{return tx(s=>{if(f.remove)delete s.qr[id];else s.qr[id]={label:"Payment QR",data:d.data}}, "Payment QR updated").ok}
  finally{d.saving=false;renderQRDraft()}
 },"Save QR");
 modal.qrDraft={data:"",original,account,sequence:0,loading:false,saving:false,error:""};
 if(original)void prepareQRDraft(original);else renderQRDraft()
}
function messages(){let who=manager()?"admin":me()?.id,contacts=[...(manager()?[]:[{id:"admin",name:state.owner.name}]),...state.buddies.filter(b=>b.active&&b.id!==who),...(state.mode==="buddy"?state.contacts||[]:[])],tab=ui.chatTab,to=ui.chatTo,visible=state.messages.filter(m=>m.to==="team"||m.from===who||m.to===who),items=to==="team"?visible.filter(m=>m.to==="team"):visible.filter(m=>m.from===who&&m.to===to||m.from===to&&m.to===who);let contact=to==="team"?"Team lounge":name(to);
 const side='<div class="chat-tabs">'+["Team","Direct","Members","Badges"].map(t=>'<button class="'+(t===tab?"active":"")+'" data-action="chat-tab" data-tab="'+t+'">'+t+'</button>').join("")+'</div><div class="chatcontacts">'+(tab==="Team"?'<button class="chatcontact selected" data-action="chat-contact" data-id="team"><span class="channel">#</span><span><strong>Team lounge</strong><small>Team conversation</small></span></button>':contacts.map((b,i)=>'<button class="chatcontact '+(b.id===to?"selected":"")+'" data-action="chat-contact" data-id="'+E(b.id)+'">'+avatar(b.name,i,36,photoFor(b.id))+'<span><strong>'+E(b.name)+'</strong><small>'+E(b.id==="admin"?"Administrator":"Buddy")+'</small></span></button>').join(""))+'</div>';
 const main=tab==="Badges"?'<div class="badgeview"><h2>Team shoutouts</h2>'+visible.filter(m=>m.badge).map(m=>'<div class="shiftlist"><span>🏅 '+E(m.badge)+'</span><strong>'+E(name(m.to))+'</strong><small>From '+E(name(m.from))+'</small></div>').join("")+btn("Give a shoutout","shoutout","gift","primary")+'</div>':'<header class="chatheader"><div class="person">'+(to==="team"?'<span class="channel">#</span>':profileAvatar(to))+'<div><strong>'+E(contact)+'</strong><small>Messages sync when online</small></div></div>'+(manager()&&to!=="team"?btn("Attach payslip","attach-slip","file","secondary"):"")+btn("Shoutout","shoutout","gift")+'</header><div class="messages" id="messages">'+(items.length?items.map(msg=>'<div class="message '+(msg.from===who?"mine":"")+'">'+profileAvatar(msg.from,32)+'<div class="message-content"><div class="message-meta"><strong>'+E(name(msg.from))+'</strong><small>'+displayTime(msg.at)+'</small></div><div class="bubble">'+(msg.badge?'<strong class="shoutout">🏅 '+E(msg.badge)+'</strong>':"")+E(msg.body)+slipAttachment(msg)+'</div><div class="reactions">'+Object.entries(msg.reactions||{}).map(([em,ids])=>'<button data-action="react-message" data-id="'+E(msg.id)+'" data-emoji="'+E(em)+'">'+E(em)+" "+ids.length+'</button>').join("")+(msg.from===who?ib("Edit message","edit-message","edit",{id:msg.id})+ib("Delete message","delete-message","trash",{id:msg.id}):"")+ib("React","react-picker","gift",{id:msg.id})+'</div></div></div>').join(""):empty("Start a conversation","Send a message to start this conversation."))+'</div><form class="composer" id="message-form" data-thread="'+E(to)+'"><textarea name="body" rows="1" required maxlength="5000" placeholder="Write a message…" aria-label="Message">'+E(ui.chatDrafts[to]||"")+'</textarea><button type="submit" class="btn primary send-message" aria-label="Send message">'+icon("send",19)+'<span>Send</span></button></form>';
 return '<div class="chatpanel"><aside class="chatnav">'+side+'</aside><div class="chatmain">'+main+'</div></div>'}
function exchange(){return heading("Data exchange","Send and receive records without a server or a paid service.")+'<div class="notice">'+icon("shield",20)+'<span>Files contain private work and payroll data. Share only with the intended Buddy or admin. Import submissions for review before payroll.</span></div>'+
 (manager()?'<div class="exchangegrid"><div class="exchange-card"><div class="staticon lilac">'+icon("download",24)+'</div><h2>Send Buddy package</h2><p>Send assigned campaigns, current schedules, approved requests, messages and marked-as-sent payslips to a Buddy.</p>'+field("Select Buddy",select("exchangeBuddy",buddyOpts(),buddies()[0]?.id||"", 'id="exchange-buddy"'))+btn("Download Buddy package","export-selected-buddy","download","primary",{},!buddies().length)+'</div><div class="exchange-card"><div class="staticon mint">'+icon("upload",24)+'</div><h2>Receive Buddy submission</h2><p>Import time records, requests, metrics and outgoing messages from their phone. Existing reviewed punches and paid statements are protected from overwrite.</p>'+btn("Import submission","import-submission","upload","primary")+'<small>Review imported times in Time records.</small></div></div>':'<div class="exchangegrid"><div class="exchange-card"><div class="staticon lilac">'+icon("upload",24)+'</div><h2>Receive admin package</h2><p>Update your assigned campaigns, schedules, approvals, messages and sent payslips. Your pending records stay on your device when the workspace matches.</p>'+btn("Import Buddy package","import-buddy","upload","primary")+'</div><div class="exchange-card"><div class="staticon mint">'+icon("download",24)+'</div><h2>Send work records</h2><p>Download a submission with your own time records, requests, metric logs and messages. Share the file with your administrator.</p>'+btn("Download submission","export-submission","download","primary")+'</div></div>')+
 panel("How it works","A portable workflow for offline teams.",'<div class="steps"><div><span>1</span><strong>Admin exports a Buddy package</strong><p>Each file contains one Buddy’s work records only.</p></div><div><span>2</span><strong>Buddy imports, works, and exports</strong><p>Clock in/out offline, log metrics and prepare requests.</p></div><div><span>3</span><strong>Admin imports and reviews</strong><p>Review payroll, create pay statements, then send an updated package.</p></div></div>')+
 panel("Back up this device","Backups are separate from Buddy exchange files.",'<div class="panelpad actions">'+btn("Download full backup","backup","download")+btn("Restore backup","import-backup","upload")+'</div>')}
function settings(){return heading("Settings","Manage storage, installation and your workspace.")+
 panel("Your workspace","",'<div class="profile">'+myAvatar(60)+'<div><h2>'+E(actor())+'</h2><p>'+E(manager()?"Administrator · Local workspace":"Buddy · Local workspace")+'</p></div></div><div class="settingsrow"><div><strong>Appearance</strong><p>Choose how BuddyHub looks.</p></div>'+select("theme",[["Light","Light"],["Dark","Dark"],["Midnight","Midnight"],["Ocean","Ocean"],["Paper","Paper"],["Auto","Auto"]],ui.theme,'data-filter="theme"')+'</div>'+timezoneSettings()+''+
 (manager()?'<div class="settingsrow"><div><strong>Administrator display name</strong><p>Used for local audit and messages.</p></div>'+btn("Edit name","owner-name","edit")+'</div>':""))+
 panel("Install & offline","",'<div class="settingsrow"><div><strong>Install BuddyHub on Android</strong><p>Use Chrome to open the deployed app. Tap Install app or Add to Home screen.</p></div>'+btn("Install app","install","device","primary")+'</div><div class="settingsrow"><div><strong>Offline status</strong><p id="offline-detail"></p></div>'+badge(ui.offlineReady?"Ready":"Check connection",ui.offlineReady?"green":"amber")+'</div>')+
 panel("Backup and restore","Your application files and work data are stored separately.",'<div class="settingsrow"><div><strong>Download full backup</strong><p>Includes your profiles, campaigns, time records, payroll, messages, and encrypted notes.</p></div>'+btn("Backup JSON","backup","download","primary")+'</div><div class="settingsrow"><div><strong>Restore from a backup</strong><p>Replaces the workspace on this device. A confirmation is required.</p></div>'+btn("Restore JSON","import-backup","upload")+'</div><div class="settingsrow"><div><strong>Import a Buddy package</strong><p>Set up a Buddy’s phone from their administrator’s export.</p></div>'+btn("Import package","import-buddy","upload")+'</div><div class="settingsrow"><div><strong>Local storage</strong><p>Saved automatically. Browser data clearing can erase records — export backups regularly.</p></div>'+badge(storageReady?"Saved locally":"Storage error",storageReady?"green":"red")+'</div><div class="settingsrow"><div><strong>Start a new workspace</strong><p>Clear this device and start with a blank admin workspace. Back up first.</p></div>'+btn("Start fresh","start-fresh","trash")+'</div>')+
 (state.mode==="buddy"&&state.seats?.length?panel("Seat plan","Shared by your admin.",'<div class="seats">'+state.seats.map(b=>'<div class="seat"><span>'+E(b.seat)+'</span>'+profileAvatar(b.id)+'<strong>'+E(b.name)+'</strong></div>').join("")+'</div>'):"")+panel("Privacy & limits","",'<div class="panelpad"><p>This edition runs entirely in your browser, without paid services or APIs. Admin/Buddy views are local workflow modes, not a server-enforced security boundary. Use separate Buddy packages for separate phones, review imports and keep backups in a secure place. No tax, overtime/legal payroll rules or payments are automated.</p></div>')
}
const enc=b=>btoa(String.fromCharCode(...new Uint8Array(b))),dec=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function keyFor(pass,salt){return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:180000,hash:"SHA-256"},await crypto.subtle.importKey("raw",new TextEncoder().encode(pass),"PBKDF2",false,["deriveKey"]),{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}
function vaultId(){return "vault-"+(me()?.id||"admin")}
async function unlockVault(pass){C.assert(crypto.subtle,"Use HTTPS or localhost to unlock encrypted notes.");C.assert(pass.length>=8,"Use a passphrase of at least 8 characters.");const stored=C.find(state.notes,vaultId());let notes=[];if(stored){const key=await keyFor(pass,dec(stored.salt)),plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:dec(stored.iv)},key,dec(stored.data));notes=JSON.parse(new TextDecoder().decode(plain))}ui.notesUnlocked=true;ui.notesKey=pass;ui.notes=notes;render()}
async function saveVault(notes){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await keyFor(ui.notesKey,salt),data=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,new TextEncoder().encode(JSON.stringify(notes)));const r=tx(s=>C.upsert(s.notes,{id:vaultId(),salt:enc(salt),iv:enc(iv),data:enc(data)}),"Encrypted vault saved");if(r.ok){ui.notes=notes;render()}return r.ok}
function notes(){return heading("Vault & notes","Passphrase-encrypted records stored on this device.")+panel(ui.notesUnlocked?"Private workspace":"Unlock your vault",ui.notesUnlocked?"Keep your passphrase safe.":"The passphrase cannot be recovered.",ui.notesUnlocked?'<div class="panelpad actions">'+btn("New note","new-note","plus")+btn("New login","new-login","plus","primary")+btn("Lock","lock-vault","lock")+'</div>'+(ui.notes.length?ui.notes.map(n=>'<div class="note"><div>'+badge(n.kind)+'<h3>'+E(n.title)+'</h3>'+(n.kind==="Note"?'<p>'+E(n.body)+'</p>':'<p>'+E(n.username)+'</p><p>•••••••• '+link("Copy password","copy-password",{id:n.id})+'</p><p>'+E(n.url)+'</p>')+'</div>'+ib("Delete","delete-note","trash",{id:n.id})+'</div>').join(""):empty("Nothing saved yet")):'<form class="vaultlogin" id="vault-unlock">'+icon("lock",35)+field("Private passphrase",input("pass","","password",'required minlength="8" autocomplete="off" placeholder="At least 8 characters"'))+'<button class="btn primary" type="submit">Unlock or create vault</button></form>')}
function updateClock(){let el=$("current-clock");if(el){const now=new Date();el.textContent=Z.clock(now,displayZone);let label=$("current-clock-zone");if(label)label.textContent=Z.fullDate(now,displayZone)+" · "+Z.abbreviation(now,displayZone);}let t=$("elapsed-clock");if(t){let p=state.punches.find(p=>p.buddyId===(ui.page==="Buddy portal"?portal?.id:me()?.id)&&!p.out&&!p.legacyMissingOut);if(p){let s=Math.max(0,Math.floor((Date.now()-+new Date(p.in))/1000));t.textContent=[Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,"0")).join(":")}}}
function prettyOptions(items){return items.map(v=>[v,formatMode(v)])}
function dialog(title,body,submit="Save changes",data={},wide=false){modal={...data,title};modalRoot.innerHTML='<div class="modalback" data-action="modal-back"><section class="modal '+(wide?"wide":"")+'" role="dialog" aria-modal="true" aria-label="'+E(title)+'"><div class="modalhead"><h2>'+E(title)+'</h2>'+ib("Close","modal-close","x")+'</div>'+(submit?'<form id="modal-form"><div class="modalbody">'+body+'</div><div class="modalfoot">'+btn("Cancel","modal-close")+'<button type="submit" class="btn primary">'+E(submit)+'</button></div></form>':'<div class="modalbody">'+body+'</div>')+'</section></div>';requestAnimationFrame(()=>modalRoot.querySelector("input,select,textarea,button")?.focus())}
function closeModal(){modal=null;modalRoot.innerHTML="";queueMicrotask(refreshCloudView)}
function saveModal(title,body,handler,submit="Save changes",wide=false){dialog(title,body,submit,{handler},wide)}
function confirmModal(title,body,handler,submit="Confirm"){saveModal(title,'<p>'+E(body)+'</p>',handler,submit)}
const formValues=form=>Object.fromEntries(new FormData(form).entries());
function def(){let b=buddies()[0];return {buddyId:b?.id||"",campaignId:b?.campaigns[0]||"",date:today(),start:"09:00",end:"17:00",kind:"work"}}
function chooseBuddy(bid){return field("Buddy",select("buddyId",buddyOpts(),bid,'required data-modal="buddy"'))}
function chooseCampaign(bid,cid,all=false){return field("Campaign",select("campaignId",campaignOpts(bid,all),cid,'required data-modal="campaign"'))}
function openCampaign(id){
 const c=camp(id)||{name:"",rate:180,type:"hourly",cutoff:"semi-monthly",delay:0,color:palette[0],metric:"Tasks completed",goal:0,goalType:"day"},policy=C.campaignPayPolicy(c);
 const known=["curbside","fountain","glow","blanket","clearwater"].includes(c.name.trim().toLowerCase().replace(/^project\s+/,""));
 const cycle=known?field("Pay cycle",input("cycleLabel",policy.label,"text","readonly")):field("Pay cycle",select("cutoff",prettyOptions(["semi-monthly","weekly","biweekly","monthly"]),c.cutoff));
 const payday=policy.rule?field("Payday",input("payLabel",policy.payLabel,"text","readonly")):field("Pay delay (days after cutoff)",input("delay",policy.delay??c.delay??0,"number",'min="0" max="365" required'));
 const anchor=(["weekly","biweekly"].includes(policy.type))?field("Cycle anchor (first work date)",input("anchor",policy.anchor||(policy.type==="biweekly"?"2026-01-05":C.campaignPeriod(c,today()).start),"date","required")):"";
 saveModal(id?"Edit campaign":"Create campaign",field("Campaign name",input("name",c.name,"text",'required maxlength="80"'))+'<div class="formgrid">'+field("Rate (PHP)",input("rate",c.rate,"number",'required min="0" step="0.01"'))+field("Rate type",select("type",prettyOptions(["hourly","daily","shift"]),c.type))+cycle+payday+anchor+'</div>'+field("Campaign color",input("color",safeColor(c.color),"color"))+(policy.rule==="fountain"?'<p class="muted">Month-end work rolls into the next 1–14 cutoff.</p>':"")+(id?'<p class="muted">Configure performance fields and goals in Metrics.</p>'+btn("Configure metrics","metric-config","target","secondary",{id:c.id}):'<p class="muted">Configure performance fields after creating this campaign.</p>'),f=>tx(s=>{
 C.assert(f.name.trim(),"Campaign name required.");const cutoff=known?policy.type:f.cutoff,delay=policy.rule?c.delay??0:+f.delay;
 C.assert(Number.isFinite(delay)&&delay>=0&&delay<=365,"Choose a valid payment delay.");
 const n={...c,id:id||C.id(),name:f.name.trim(),rate:+f.rate,type:f.type,cutoff,legacyCutoff:f.anchor?{...c.legacyCutoff,type:cutoff,anchor:f.anchor,payDelay:delay}:cutoff===c.cutoff?{...c.legacyCutoff,payDelay:delay}:undefined,delay,color:safeColor(f.color)};
 C.upsert(s.campaigns,n);C.addAudit(s,actor(),"Save campaign",n.name,id?c:null,n)
 }).ok)
}
function openBuddy(id){let b=buddy(id)||{name:"",email:"",active:true,campaigns:[],rates:{},limit:8,seat:""};
 let assigns=state.campaigns.map(c=>'<div class="assignrow"><label><input type="checkbox" name="assigned" value="'+E(c.id)+'" '+(b.campaigns.includes(c.id)?"checked":"")+'>'+E(c.name)+'</label>'+input("rate_"+c.id,b.rates?.[c.id]??"","number",'min="0" step="0.01" placeholder="'+E(c.rate)+'" aria-label="'+E(c.name)+' override"')+'</div>').join("");
 saveModal(id?"Edit Buddy":"Add Buddy",field("Full name",input("name",b.name,"text",'required maxlength="80"'))+field("Email (optional)",input("email",b.email,"email"))+'<div class="formgrid">'+field("Seat number",input("seat",b.seat))+field("Account status",select("active",[["yes","Active"],["no","Inactive"]],b.active?"yes":"no"))+'</div><div class="field"><span>Assigned campaigns and hourly rate overrides</span><div class="assignlist">'+(assigns||'<p>Create a campaign first.</p>')+'</div></div><p class="muted">Payable hours follow the scheduled work intervals, minus one unpaid lunch hour when a campaign is scheduled over eight hours per ET work date. Blank rate overrides use the campaign’s rate. After saving, select Login account to create credentials.</p>',(f,form)=>tx(s=>{C.assert(f.name.trim(),"Name is required.");let cs=new FormData(form).getAll("assigned"),rates={};for(let c of cs)if(f["rate_"+c]!=="")rates[c]=Number(f["rate_"+c]);let n={...b,id:id||C.id(),name:f.name.trim(),email:f.email.trim(),active:f.active==="yes",campaigns:cs,rates,seat:f.seat,color:b.color??s.buddies.length,createdAt:b.createdAt||C.iso()};C.upsert(s.buddies,n);C.addAudit(s,actor(),"Save Buddy",n.name,id?b:null,n)}).ok)
}
function openPunch(id){let p=C.find(state.punches,id),o=p?{...p,start:C.timeKey(p.in),end:p.out?C.timeKey(p.out):""}:def();
 if(!buddies().length){toast("Add a Buddy and assign a campaign first.",true);return}
 saveModal(id?"Edit punch":"Add time record",chooseBuddy(o.buddyId)+chooseCampaign(o.buddyId,o.campaignId)+field("Date",input("date",o.date,"date",'required'))+'<div class="formgrid">'+field("Clock in",input("start",o.start,"time",'required'))+field("Clock out (optional)",input("end",o.end,"time"))+'</div><p class="muted">All times use Eastern Time (ET). An end before the start means the next day. Missing clock-outs count as zero payable hours.</p>',f=>tx(s=>{if(id)C.assert(JSON.stringify(C.find(s.punches,id))===JSON.stringify(p),"This punch changed during synchronization. Close the form and reopen the latest record.");let n=C.savePunch(s,{...f,id});C.addAudit(s,actor(),"Save punch",name(n.buddyId)+" · "+n.date,p||null,n)}).ok)
}
function openShift(id,bid,date){let s0=C.find(state.shifts,id),o=s0||{...def(),buddyId:bid||def().buddyId,campaignId:buddy(bid)?.campaigns[0]||def().campaignId,date:date||today()};
 if(!buddies().length){toast("Add a Buddy first.",true);return}
 saveModal(id?"Edit shift":"Add shift",chooseBuddy(o.buddyId)+chooseCampaign(o.buddyId,o.campaignId)+field("Date",input("date",o.date,"date",'required'))+'<div class="formgrid">'+field("Start (ET)",input("start",o.start,"time",'required'))+field("End (ET)",input("end",o.end,"time",'required'))+'</div>'+field("Shift type",select("kind",prettyOptions(["work","leave","off"]),o.kind))+(id?btn("Delete shift","delete-shift","trash","secondary",{id}):field("Repeat on consecutive days",select("repeat",[1,2,3,4,5,6,7,14,28].map(n=>[n,n+" day"+(n===1?"":"s")]),1)))+'<p class="muted">Enter the shift date, start and end in Eastern Time (ET). Use a separate shift for each campaign on a split day.</p>',f=>tx(s=>{C.checkCampaign(s,f.buddyId,f.campaignId);C.assert(C.validDate(f.date)&&C.validTime(f.start)&&C.validTime(f.end),"Enter valid shift dates and times.");let repeats=id?1:+f.repeat||1;for(let i=0;i<repeats;i++){let n={...s0,id:id||C.id(),buddyId:f.buddyId,campaignId:f.campaignId,date:C.dayAdd(f.date,i),start:f.start,end:f.end,kind:f.kind};C.assert(n.kind!=="work"||C.shiftSpan(n).every(Number.isFinite),"The shift time does not exist on "+n.date+" in Eastern Time. Choose a valid time.");C.assert(!s.shifts.some(x=>x.id!==n.id&&x.buddyId===n.buddyId&&x.campaignId===n.campaignId&&x.date===n.date&&x.start===n.start&&x.end===n.end&&x.kind===n.kind),"An identical shift already exists on "+n.date+".");C.upsert(s.shifts,n)}C.addAudit(s,actor(),"Save shift",name(f.buddyId)+" · "+f.date,s0||null,f)}).ok)
}
function openAdjustment(id,kind,bid,cid,date,slipId){
 const old=C.find(state.adjustments,id),slip=C.find(state.slips,slipId);
 if(!manager())return;if(C.adjustmentLocked(state,old)||slip?.paid){toast("Paid statements are locked.",true);return}
 const b=buddy(old?.buddyId||slip?.buddyId||bid||(ui.buddy!=="all"?ui.buddy:null))||buddies()[0];
 if(!b||!b.campaigns.length){toast("Assign a campaign to a Buddy first.",true);return}
 const wanted=old?.campaignId||slip?.campaignId||cid||ui.campaign,chosen=b.campaigns.includes(wanted)?wanted:b.campaigns[0];
 const start=slip?.start||ui.range[0],end=slip?.end||ui.range[1],d=old?.date||date||(today()>=start&&today()<=end?today():end);
 const type=old?(old.amount<0?"deduction":"bonus"):(kind==="bonus"?"bonus":"deduction");
 const label=type==="deduction"?"deduction":"bonus";
 const scope=slip?'Choose a date within '+C.fmtDate(start)+' – '+C.fmtDate(end)+'. The saved payslip must be refreshed after this change.':'The amount is '+(type==="deduction"?"subtracted from":"added to")+' the chosen campaign’s earnings. Paid periods are locked.';
 saveModal((old?"Edit ":"Add ")+label,chooseBuddy(b.id)+chooseCampaign(b.id,chosen)+field("Date (ET)",input("date",d,"date",'required'+(slip?' min="'+E(start)+'" max="'+E(end)+'"':'')))+
 '<div class="formgrid">'+field(type==="deduction"?"Deduction amount":"Bonus amount",input("amount",old?Math.abs(old.amount):"","number",'required min="0.01" step="0.01" placeholder="0.00"'))+field("Currency",select("currency",[["PHP","PHP"],["USD","USD"]],"PHP"))+'</div>'+
 field("PHP per USD (for USD only)",input("exchange",58,"number",'min="0.01" step="0.01"'))+field("Description / reason",textArea("reason",old?.reason||"",'required maxlength="1000" placeholder="Enter a short description"'))+'<p class="muted">'+E(scope)+'</p>',f=>{
 const result=tx(s=>{if(slip){C.assert(f.buddyId===slip.buddyId&&(slip.campaignId==="all"||f.campaignId===slip.campaignId)&&f.date>=start&&f.date<=end,"Choose the Buddy, campaign and date covered by this payslip.")}
 let n=C.saveAdjustment(s,{...f,id:old?.id,kind:type});C.addAudit(s,actor(),(old?"Edit ":"Add ")+label,n.reason,old||null,n);return n},(old?"Updated ":"Added ")+label);
 if(result.ok&&slip)setTimeout(()=>viewSlip(slip.id),0);return result.ok
 },(old?"Save ":"Add ")+label)
}

function openMetric(id){let r=C.find(state.metrics,id);if(C.isDailyMetric(r)){openDailyReport(r.buddyId,r.campaignId,r.date);return}if(!id){openReportSelector();return}let b=manager()?buddy(r?.buddyId)||buddies()[0]:me();if(!b){toast("Add a Buddy first.",true);return}let o=r||{buddyId:b.id,campaignId:b.campaigns[0],date:today(),name:camp(b.campaigns[0])?.metric||"Tasks completed",value:0};saveModal("Log performance",(manager()?chooseBuddy(b.id):"")+chooseCampaign(b.id,o.campaignId)+field("Date",input("date",o.date,"date",'required'))+field("Metric name",input("name",o.name,"text",'required maxlength="80"'))+field("Value",input("value",o.value,"number",'required min="0" step="0.01"')),f=>tx(s=>{let bid=manager()?f.buddyId:me().id;C.checkCampaign(s,bid,f.campaignId);C.assert(C.validDate(f.date)&&f.name&&Number.isFinite(+f.value)&&+f.value>=0,"Invalid metric.");C.upsert(s.metrics,{id:id||C.id(),buddyId:bid,campaignId:f.campaignId,date:f.date,name:f.name,value:+f.value,updatedAt:C.iso()})}).ok)}
function openRequest(date,type){let b=me();if(!b?.campaigns.length){toast("Your admin needs to assign a campaign first.",true);return}saveModal("Submit request",field("Request type",select("type",["Fix punch","Different hours","Add shift","Day off","Time off"].map(t=>[t,t]),type||"Fix punch"))+field("Date",input("date",date||today(),"date",'required'))+chooseCampaign(b.id,b.campaigns[0])+'<div class="formgrid">'+field("Start time (ET)",input("start","09:00","time",'required'))+field("End time (ET)",input("end","17:00","time",'required'))+'</div>'+field("Reason",textArea("note","",'required maxlength="2000" placeholder="Explain the correction or request"')),f=>tx(s=>{C.checkCampaign(s,b.id,f.campaignId);C.assert(C.validDate(f.date)&&f.note.trim(),"Enter a date and reason.");s.requests.push({id:C.id(),buddyId:b.id,campaignId:f.campaignId,date:f.date,type:f.type,start:f.start,end:f.end,note:f.note,status:"Pending",updatedAt:C.iso()})},"Request saved. Export a submission to deliver.").ok,"Submit request")}
function reviewRequest(id,approve){let r=C.find(state.requests,id);if(!r)return;saveModal(approve?"Approve request":"Decline request",'<p>'+E(name(r.buddyId)+" · "+r.type+" · "+C.fmtDate(r.date))+'</p><p>'+E(r.note)+'</p>'+(approve&&r.legacyPunchId?field("Actual clock-out (ET)",input("correctEnd","","time",'required')):'')+field("Decision note",textArea("reason","")),f=>tx(s=>{let x=C.find(s.requests,id);C.assert(x.status==="Pending","Request has already been reviewed.");if(approve&&!x.legacyPayrollReview){if(x.type==="Fix punch"){let old=x.legacyPunchId?C.find(s.punches,x.legacyPunchId):s.punches.find(p=>p.buddyId===x.buddyId&&p.campaignId===x.campaignId&&p.date===x.date);let end=x.legacyPunchId?f.correctEnd:x.end;C.assert(end,"Enter the actual clock-out time before approving.");C.savePunch(s,{...x,id:old?.id,start:x.start,end})}else{let old=s.shifts.find(p=>p.buddyId===x.buddyId&&p.campaignId===x.campaignId&&p.date===x.date);C.upsert(s.shifts,{id:x.type==="Add shift"?C.id():old?.id||C.id(),buddyId:x.buddyId,campaignId:x.campaignId,date:x.date,start:x.start||"09:00",end:x.end||"17:00",kind:x.type==="Day off"?"off":x.type==="Time off"?"leave":"work"})}}x.status=approve?"Approved":"Declined";x.decision=f.reason;x.updatedAt=C.iso();C.addAudit(s,actor(),"Review request",x.type+" · "+x.status,r,x)}).ok,approve?"Approve":"Decline")}
function openGenerate(bid,cid,date){
 const b=buddy(bid),c=camp(cid);if(!b||!c||!C.validDate(date)){toast("Choose a Buddy and campaign cutoff from the payroll register.",true);return}
 const p=C.campaignPeriod(c,date),q=C.campaignStatementData(state,bid,cid,p.start,p.end);
 saveModal("Generate campaign payslip",'<div class="statement-reconcile"><strong>'+E(b.name)+'</strong><div><span>Campaign</span><b>'+E(c.name)+'</b></div><div><span>Cutoff (ET)</span><b>'+E(C.fmtDate(p.start)+" – "+C.fmtDate(p.end))+'</b></div><div><span>Payday</span><b>'+E(C.fmtDate(p.dueDate))+'</b></div><div><span>Net cycle earnings</span><b>'+m(q.cycleNet)+'</b></div><div><span>Previously recorded paid</span><b>'+m(q.cyclePaid)+'</b></div></div><div class="payhero"><small>REMAINING PAYMENT</small><h1>'+m(q.net)+'</h1><p>Only unpaid attendance and adjustments will appear on this campaign’s payslip.</p></div>',()=>{const r=tx(s=>{const slip=C.generateCampaignSlip(s,bid,cid,date);C.addAudit(s,actor(),"Generate campaign payslip",name(bid)+" · "+c.name+" · "+p.start+" – "+p.end);return slip},"Payslip generated");return r.ok},"Generate payslip")
}
function statementStatus(s){
 if(s.paid)return status("Paid");
 if(s.legacyImported)return badge("Original import","neutral");
 if(!s.campaignStatement)return badge("Historical draft","neutral");
 return C.statementReview(state,s).changed?badge("Needs refresh","amber"):status(s.sent?"Sent":"Draft")
}
function statementComparison(s){
 if(s.paid)return '<p class="muted">Paid snapshot · original payment is locked.</p>';
 if(!s.campaignStatement&&!s.legacyImported)return '<p class="muted">Historical draft · use the campaign payroll register to generate a new statement.</p>';
 const q=C.statementReview(state,s);
 if(!s.legacyImported&&!q.changed)return "";
 return '<div class="statement-reconcile"><strong>'+E(s.legacyImported?"Original imported statement":"Saved statement needs refreshing")+'</strong><div><span>Saved amount</span><b>'+m(s.net)+'</b></div><div><span>Recalculated earnings + adjustments</span><b>'+m(q.net)+'</b></div><div><span>Remaining calculated pay</span><b>'+m(q.unpaidNet)+'</b></div><div><span>Difference from saved amount</span><b>'+m(q.difference)+'</b></div><small>'+E(s.legacyImported?"Original figures are retained for audit. Use a corrected statement for current pay.":"Refresh the statement before sending or recording payment.")+'</small></div>'
}
function slipMarkup(s){
 const issued=s.createdAt||s.updatedAt||s.end,reference=String(s.id).slice(-8).toUpperCase(),hours=Number(s.hours)||0;
 const total=Number(s.net)||0,{bonuses,deductions}=C.adjustmentTotals(s.adjustments),earned=Number.isFinite(s.earned)?s.earned:C.round((s.rows||[]).reduce((n,r)=>n+(Number(r.amount)||0),0)),previous=Number(s.previouslyPaid)||0,remainder=Number.isFinite(s.unpaidNet)?s.unpaidNet:total;
 const lines=(s.rows||[]).filter(r=>r.hours!==0||r.amount!==0).map(r=>'<tr><td>'+E(C.shortDate(r.date))+'</td><td>'+E(r.campaign||campName(r.campaignId))+payableNotes(r)+'</td><td class="slip-number">'+E(h(r.hours))+'</td><td class="slip-number">'+m(r.amount)+'</td></tr>').join("");
 const adjustmentRows=rows=>rows.map(r=>'<tr><td>'+E(C.shortDate(r.date))+'</td><td>'+E(r.reason||"Adjustment")+'<small>'+E(campName(r.campaignId))+'</small></td><td class="slip-number">—</td><td class="slip-number">'+m(r.amount)+'</td></tr>').join("");
 const adjustmentTable=(title,rows)=>rows.length?'<h3 class="slip-section-title">'+title+'</h3><div class="slip-table"><table><thead><tr><th>Date</th><th>Description</th><th class="slip-number">Hours</th><th class="slip-number">Amount</th></tr></thead><tbody>'+adjustmentRows(rows)+'</tbody></table></div>':"";
 const sums=(label,value,extra="")=>'<div class="slip-sum '+extra+'"><span>'+E(label)+'</span><strong>'+m(value)+'</strong></div>';
 return '<article class="slip classic-slip"><header class="slip-header"><div class="slip-brand"><div class="slip-monogram">b.</div><div><strong>BuddyHub</strong><small>WFH Buddies</small></div></div><div class="slip-heading"><h2>PAYSLIP</h2><small>Ref. '+E(reference)+'</small></div></header>'+
 '<div class="slip-info"><div><small>ISSUED TO</small><h3>'+E(name(s.buddyId))+'</h3><p>'+E(s.campaignId==="all"?"All campaigns":campName(s.campaignId))+'</p></div><div><small>PAY PERIOD · EASTERN TIME</small><strong>'+E(C.fmtDate(s.start))+' – '+E(C.fmtDate(s.end))+'</strong><p>Issued '+E(C.fmtDate(issued))+'</p>'+(s.dueDate?'<p>Due '+E(C.fmtDate(s.dueDate))+'</p>':'')+'</div></div>'+
 '<div class="slip-total-band"><div><small>'+E(s.paid?"RECORDED PAYMENT":s.legacyImported?"ORIGINAL STATEMENT TOTAL":"STATEMENT TOTAL")+'</small><div class="slip-amount">'+m(total)+'</div></div><div class="slip-state">'+statementStatus(s)+(s.paidDate?'<small>Paid '+E(C.fmtDate(s.paidDate))+'</small>':'')+'<small>'+E(h(hours))+' payable · PHP</small></div></div>'+
 statementComparison(s)+
 '<h3 class="slip-section-title">Earnings detail</h3><div class="slip-table"><table><thead><tr><th>Date</th><th>Campaign</th><th class="slip-number">Hours</th><th class="slip-number">Amount</th></tr></thead><tbody>'+(lines||'<tr><td colspan="4">No completed payable records</td></tr>')+'</tbody></table></div>'+
 adjustmentTable("Bonuses",(s.adjustments||[]).filter(a=>a.amount>=0))+adjustmentTable("Deductions",(s.adjustments||[]).filter(a=>a.amount<0))+
 '<div class="slip-totals">'+sums("Recorded earnings",earned)+sums("Bonuses",bonuses)+sums("Deductions",-deductions)+sums(s.campaignStatement?"Net pay on this payslip":"Net pay",total,"slip-rule")+(s.campaignStatement?sums("Full cycle earnings",s.cycleNet)+sums("Prior recorded payments",s.cyclePaid):"")+(previous&&!s.paid?sums("Previously recorded paid",-previous):"")+(!s.paid&&!s.legacyImported?sums("Remaining calculated pay",remainder,"slip-grand"):"")+'</div><footer class="slip-footer"><span>Generated by BuddyHub · WFH Buddies</span><span>Confidential · For the named Buddy only</span></footer></article>'
}
function canOpenSlip(s){return !!s&&(manager()||s.buddyId===me()?.id&&(s.sent||s.paid||s.legacyImported))}
function slipAttachment(msg){
 const s=C.find(state.slips,msg.slipId);
 if(!msg.slipId||msg.from!=="admin"||!s||s.buddyId!==msg.to||!canOpenSlip(s))return "";
 return '<div class="chat-payslip"><div class="chat-payslip-icon">'+icon("file",24)+'</div><div><strong>Pay statement</strong><small>'+E(C.shortDate(s.start)+" – "+C.fmtDate(s.end))+'</small><small>'+E(s.campaignId==="all"?"All campaigns":campName(s.campaignId))+'</small></div>'+btn("View payslip","view-slip","file","secondary",{id:s.id})+'</div>'
}
function openSendSlip(id){
 const slip=C.find(state.slips,id);if(!manager()||!slip)return;
 if(!slip.paid&&!slip.campaignStatement){toast("Generate a new campaign-specific payslip before sending.",true);return}
 if(!slip.paid&&C.statementReview(state,slip).changed){toast("Refresh totals or create a corrected statement first.",true);return}
 saveModal("Send payslip via direct message",'<div class="notice">'+icon("lock",18)+'<span>Only '+E(name(slip.buddyId))+' will receive this pay statement.</span></div>'+field("Recipient",input("recipient",name(slip.buddyId),"text","readonly"))+field("Message",'<textarea name="body" rows="3" maxlength="1000">'+E("Hi "+name(slip.buddyId).split(" ")[0]+", your "+(slip.campaignId==="all"?"historical":campName(slip.campaignId))+" payslip for "+C.shortDate(slip.start)+" – "+C.fmtDate(slip.end)+" is ready. Please review the attached statement.")+'</textarea>'),f=>{
  const r=tx(st=>{const s=C.find(st.slips,id);C.assert(s&&s.buddyId===slip.buddyId,"Payslip recipient changed.");C.assert(s.paid||!C.statementReview(st,s).changed,"Refresh this payslip before sending.");s.sent=true;s.updatedAt=C.iso();st.messages.push({id:C.id(),from:"admin",to:s.buddyId,body:String(f.body||"Your payslip is available.").trim()||"Your payslip is available.",at:C.iso(),slipId:s.id});C.addAudit(st,actor(),"Send payslip by direct message",name(s.buddyId))},"Payslip queued for secure direct delivery.");
  if(r.ok){ui.chatTo=slip.buddyId;ui.chatTab="Direct";nav("Messages")}return r.ok
 },"Send direct message","send")
}
function attachSlipToChat(){
 if(!manager()||ui.chatTo==="team")return;
 const bid=ui.chatTo,slips=state.slips.filter(s=>s.buddyId===bid&&(s.paid||s.campaignStatement&&!C.statementReview(state,s).changed)).slice().reverse();
 if(!slips.length){toast("Generate or refresh a payslip for this Buddy first.",true);return}
 saveModal("Attach a payslip",field("Pay statement",select("slipId",slips.map(s=>[s.id,C.shortDate(s.start)+" – "+C.fmtDate(s.end)+" · "+(s.campaignId==="all"?"All campaigns":campName(s.campaignId))+" · "+m(s.net)]),slips[0].id)),f=>{const id=f.slipId;setTimeout(()=>openSendSlip(id),0);return true},"Continue")
}

function viewSlip(id){
 const s=C.find(state.slips,id);if(!canOpenSlip(s)){toast("This payslip is not available to your account.",true);return}
 const mutable=manager()&&!s.paid&&s.campaignStatement===true;
 dialog("Payslip",slipMarkup(s)+'<div class="modalfoot inline wrap">'+btn("Download payslip","download-slip","download","secondary",{id})+btn("Print / Save PDF","print-slip","file","secondary",{id})+(mutable?btn("Add deduction","edit-adjustment","plus","secondary",{kind:"deduction",slip:id})+btn("Record payment","mark-paid","check","secondary",{id},s.net<=0||today()<s.end)+btn("Refresh totals","refresh-slip","clock","secondary",{id}):"")+(manager()&&(s.paid||mutable)?btn(s.sent?"Send again via DM":"Send via direct message","send-slip","send","primary",{id}):"")+'</div>',null,{slipId:id},true)
}
function download(filename,text,mime="application/json"){let url=URL.createObjectURL(new Blob([text],{type:mime}));let a=document.createElement("a");a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)}
const filename=s=>String(s).replace(/[^a-zA-Z0-9_-]+/g,"-").slice(0,60);
const exportJSON=(n,p)=>download(n,JSON.stringify(p,null,2));
function csv(n,rows){const safe=x=>{let s=String(x??"");if(/^[=+@\-\t\r]/.test(s)&&typeof x!=="number")s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};download(n,"\uFEFF"+rows.map(r=>r.map(safe).join(",")).join("\r\n"),"text/csv;charset=utf-8")}
const CLASSIC_SLIP_CSS=".classic-slip{--paper:#fff;--ink:#1d2939;--muted-ink:#536274;--rule:#d7dce2;--fill:#f3f5f8;--navy:#263b54;background:var(--paper);color:var(--ink);border:1px solid var(--rule);border-radius:6px;max-width:820px;margin:auto;padding:clamp(14px,3.5vw,34px);font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.5;box-sizing:border-box}.classic-slip *{box-sizing:border-box}.classic-slip h2,.classic-slip h3,.classic-slip p{margin:0;color:var(--ink)}.classic-slip small{color:var(--muted-ink);display:block;font-size:11px;line-height:1.45}.slip-header{display:flex;justify-content:space-between;gap:14px;align-items:center;padding-bottom:19px;border-bottom:3px solid var(--navy)}.slip-brand{display:flex;align-items:center;gap:10px;min-width:0}.slip-brand strong{font-size:19px;letter-spacing:-.5px}.slip-monogram{width:36px;height:36px;background:var(--navy);color:white;border-radius:7px;display:grid;place-items:center;font-size:23px;font-weight:700;flex:none}.slip-heading{text-align:right}.slip-heading h2{font-family:Georgia,serif;font-size:23px;letter-spacing:1px;font-weight:600;line-height:1.1}.slip-info{display:grid;grid-template-columns:1fr 1fr;gap:16px;padding:20px 0}.slip-info>div{min-width:0}.slip-info small,.slip-total-band small:first-child{font-weight:600;letter-spacing:.5px}.slip-info h3{font-size:18px;overflow-wrap:anywhere}.slip-info strong{display:block;font-size:13px;overflow-wrap:anywhere}.slip-info p{color:var(--muted-ink);font-size:12px}.slip-total-band{border:1px solid var(--rule);border-left:4px solid var(--navy);background:var(--fill);display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border-radius:3px;margin-bottom:16px}.slip-amount{font-family:Georgia,serif;font-size:clamp(24px,4vw,34px);font-weight:700;color:var(--navy);font-variant-numeric:tabular-nums;line-height:1.2}.slip-state{text-align:right}.classic-slip .badge{font-size:11px;white-space:normal;max-width:100%;display:inline-block;color:#263b54;background:#e3e9ef;border:0;border-radius:3px;padding:3px 7px}.slip-section-title{font-size:13px!important;text-transform:uppercase;letter-spacing:.6px;margin:18px 0 8px!important}.slip-table{width:100%;overflow:visible}.slip-table table{width:100%;border-collapse:collapse;table-layout:fixed;white-space:normal!important;background:var(--paper);color:var(--ink);min-width:0!important;font-size:12px}.slip-table th,.slip-table td{padding:8px 6px;border-bottom:1px solid var(--rule);color:var(--ink)!important;text-align:left;white-space:normal!important;overflow-wrap:anywhere;line-height:1.3}.slip-table th{font-size:10px;letter-spacing:.5px;text-transform:uppercase;background:var(--fill)!important}.slip-table th:nth-child(1){width:17%}.slip-table th:nth-child(2){width:40%}.slip-table th:nth-child(3){width:16%}.slip-table th:nth-child(4){width:27%}.slip-table .slip-number{text-align:right;font-variant-numeric:tabular-nums;word-break:normal;overflow-wrap:normal}.slip-totals{margin:14px 0 0 auto;max-width:360px}.slip-sum{display:flex;justify-content:space-between;gap:10px;align-items:start;padding:6px 0;color:var(--ink);font-size:13px}.slip-sum strong{white-space:nowrap;font-variant-numeric:tabular-nums}.slip-rule{border-top:1px solid var(--rule);font-weight:600}.slip-grand{background:var(--navy);color:white;border-radius:3px;padding:10px;font-weight:700}.slip-footer{border-top:1px solid var(--rule);margin-top:22px;padding-top:12px;display:flex;justify-content:space-between;gap:10px;color:var(--muted-ink);font-size:10px;flex-wrap:wrap}.classic-slip .statement-reconcile{background:#f5f6f8;color:#1d2939;border:1px solid #d7dce2;padding:12px;border-radius:4px;margin:12px 0}.classic-slip .statement-reconcile>div{display:flex;justify-content:space-between;gap:8px}.classic-slip .statement-reconcile b{white-space:nowrap}.slip-download{background:#eceef2;padding:20px;margin:0}.chat-payslip{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:10px;padding:10px;border:1px solid var(--line);border-radius:9px;background:var(--surface);color:var(--text);max-width:100%}.chat-payslip-icon{flex:none;color:var(--accent)}.chat-payslip>div:nth-child(2){flex:1 1 125px;min-width:0}.chat-payslip small{display:block;white-space:normal}.chat-payslip button{max-width:100%;white-space:normal}\n@media(max-width:520px){.classic-slip{padding:12px;font-size:12px}.slip-info{grid-template-columns:1fr;gap:12px;padding:14px 0}.slip-brand strong{font-size:16px}.slip-heading h2{font-size:19px}.slip-table table{font-size:11px}.slip-table th,.slip-table td{padding:7px 3px}.slip-table th:nth-child(2){width:34%}.slip-table th:nth-child(4){width:31%}.slip-table th:nth-child(3){width:18%}.slip-total-band{padding:12px 10px}.slip-download{padding:6px}.slip-sum{font-size:12px}.slip-state{max-width:42%}}\n@media print{@page{size:A4;margin:12mm}.classic-slip{max-width:none;border:0;padding:0;color:#1d2939!important;background:#fff!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}.slip-download{background:#fff;padding:0}.slip-header,.slip-info,.slip-total-band,.slip-totals,.slip-footer{break-inside:avoid}.slip-table tr{break-inside:avoid}.slip-table thead{display:table-header-group}.classic-slip .slip-grand{color:#fff!important}.slip-footer{margin-top:14px}.classic-slip .slip-table td,.classic-slip .slip-table th{color:#1d2939!important}}\n";
function downloadSlip(s){if(!canOpenSlip(s))return;const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>WFH Buddies payslip</title><style>'+CLASSIC_SLIP_CSS+'</style></head><body class="slip-download">'+slipMarkup(s)+'</body></html>';download("BuddyHub-Payslip-"+filename(name(s.buddyId))+"-"+s.end+".html",html,"text/html;charset=utf-8")}

function exportBuddy(id){try{let packet=C.buddyPacket(state,id);exportJSON("BuddyHub-Buddy-"+filename(name(id))+"-"+today()+".json",packet);toast("Buddy package downloaded. Share it with "+name(id)+".")}catch(e){toast(e.message,true)}}
function exportBackup(){exportJSON("BuddyHub-Backup-"+today()+".json",C.backup(state));toast("Backup downloaded")}
function importFile(kind){ui.importKind=kind;fileInput.value="";fileInput.click()}
fileInput.addEventListener("change",async()=>{let f=fileInput.files?.[0];if(!f)return;try{C.assert(f.size<=30*1024*1024,"File is too large.");const data=JSON.parse(await f.text());if(ui.importKind==="backup"){C.assert(manager(),"Only admin can restore shared data.");let next=C.restore(data);C.assert(next.mode==="admin"&&!next.demo,"Choose a real admin workspace backup.");confirmModal("Restore workspace?","This replaces shared work records for all Buddies. Your current workspace will be downloaded first. Existing login accounts remain separate.",()=>{try{exportBackup();save(next);resetUI();toast("Backup submitted for server confirmation");return true}catch(e){toast(e.message,true);return false}},"Restore backup")}
 else if(ui.importKind==="buddy"){let next=C.enterBuddy(data,state);confirmModal("Import Buddy package?","Open the Buddy workspace for "+next.buddies[0].name+". Your current data is backed up first; existing pending work is preserved for the same Buddy.",()=>{try{exportBackup();save(next);resetUI();toast("Buddy package imported");return true}catch(e){toast(e.message,true);return false}},"Import package")}
 else if(ui.importKind==="submission"){let test=structuredClone(state),counts=C.mergeSubmission(test,data);confirmModal("Import submission from "+name(data.buddyId)+"?","Review imported records in payroll before paying. "+counts.punches+" punch updates, "+counts.requests+" requests, "+counts.metrics+" metrics, "+counts.messages+" messages. "+counts.skipped+" skipped (duplicates or invalid records).",()=>tx(s=>C.mergeSubmission(s,data),"Submission imported. Review time records.").ok,"Import submission")}
 }catch(e){toast(e.message,true)}});
function resetUI(){ui.week=scheduleWeekStart(today());ui.schedulePage=0;ui.scheduleInsightsOpen=null;ui.scheduleClip=null;ui.scheduleTarget=null;ui.metricDate=today();ui.chatDrafts={};ui.preview="";portal=null;ui.notesUnlocked=false;ui.notesKey="";ui.notes=[];ui.chatTo="team";ui.chatTab="Team";ui.theme=Theme.load(state.settings?.theme);ui.range=C.rangeFor(today());nav(state.mode==="buddy"?"Today":"Overview")}
function openInstall(){if(ui.installPrompt){let p=ui.installPrompt;p.prompt();p.userChoice.then(r=>{ui.installPrompt=null;toast(r.outcome==="accepted"?"BuddyHub installed":"Installation dismissed")}).catch(()=>{});return}dialog("Install BuddyHub on Android",'<div class="installhero"><img src="./icon-192.png" alt="BuddyHub app icon"><div><h2>BuddyHub</h2><p>Web app · WFH Buddies</p></div></div><ol class="guide-list"><li>Open the published HTTPS app in Chrome.</li><li>Tap the three-dot menu in Chrome.</li><li>Choose Install app or Add to Home screen.</li><li>Open BuddyHub once while online, then use it offline.</li></ol><p class="muted">If you are viewing a local file, first upload the ZIP contents to GitHub Pages. Installation requires HTTPS (or localhost).</p>'+btn("Close","modal-close"),null)}
function deleteItem(kind,id,label){const rec=C.find(state[kind],id);if(kind==="punches"&&(rec?.legacyPay||C.paidRowSnapshots(state,rec?.buddyId).has(id))){toast("Imported source and paid time records are locked. Use a correction or adjustment instead.",true);return}confirmModal("Delete "+label+"?","This removes the selected record from your local workspace. Export a backup if you need a copy.",()=>tx(s=>{const old=C.find(s[kind],id);if(kind==="punches"){C.assert(JSON.stringify(old)===JSON.stringify(rec),"This punch changed during synchronization. Close the dialog and review the latest record.");C.assert(!C.paidRowSnapshots(s,old?.buddyId).has(id),"Paid time records are locked.")}s[kind]=s[kind].filter(x=>x.id!==id);C.addAudit(s,actor(),"Delete "+label,id,old)},"Record deleted").ok,"Delete")}
function startFresh(){confirmModal("Start a blank admin workspace?","All current local work records will be replaced. Your current data will be downloaded as a backup first.",()=>{try{exportBackup();save(C.empty(state.owner.name));resetUI();toast("Blank workspace created. Add a campaign and your first Buddy.");return true}catch(e){toast(e.message,true);return false}},"Start fresh")}
async function handleClick(a,d){
 if(a==="cloud-setup"){cloud.authMode=cloud.authMode==="setup"?"login":"setup";cloud.loginNote="";render();return}
 if(a==="cloud-reconnect"){await connectWorkspace();return}
 if(a==="cloud-abandon"){H.abandon();void stopNative();cloud.loaded=false;state=C.empty();cloud.loginNote="";render();return}
 if(a==="refresh-app"){if(cloud.busy||cloud.pendingAdmin||modal){toast("Finish the current change before refreshing.",true);return}if($("message-form")?.elements?.body?.value?.trim()){toast("Send or copy your message draft before refreshing.",true);return}location.reload();return}
 if(a==="dismiss-toast"){toastRoot.innerHTML="";return}
 if(a==="toggle-theme"){
  ui.theme=Theme.save(Theme.dark?"Light":"Dark");
  updateThemeButtons();
  const selector=document.querySelector?.('[data-filter="theme"]');if(selector)selector.value=ui.theme;
  return
 }
 if(!signedIn())return;
 if(a==="portal-open"){portalOpen(d.id);return}
 if(a.startsWith("portal-")){portalAction(a,d);return}
 if(ui.page==="Buddy portal"&&!["nav","drawer","drawer-close","modal-close","dismiss-toast","toggle-theme","cloud-logout","install"].includes(a)){toast("Buddy portal is read-only. Use the admin workspace to make changes.",true);return}
 if(a==="cloud-account"){await openAccount(d.id);return}
 if(a==="cloud-account-toggle"){if(!manager())return;await H.api("/accounts",{id:d.id,action:d.enabled==="1"?"enable":"disable"});closeModal();toast("Login access updated.");return}
 if(a==="cloud-sync"){if(!navigator.onLine){toast("Offline. Pending records are saved on this device.",true);return}await syncCloud(true);if(!cloud.busy&&!cloud.error&&!cloud.queue.length&&cloud.lastSync)toast("Latest server records confirmed");return}
 if(a==="cloud-export-queue"){exportJSON("BuddyHub-Pending-"+today()+".json",{format:"buddyhub-pending",user:H.session.user,changes:cloud.queue});toast("Pending records exported");return}
 if(a==="cloud-discard-queue"){if(cloud.busy||cloud.connecting||cloud.discarding)throw Error("Wait until synchronization finishes.");confirmModal("Discard pending changes?","Download them first. This removes unsynced changes from the device; ask your admin to review exported records.",async()=>{if(cloud.busy||cloud.connecting||cloud.discarding)throw Error("Wait until synchronization finishes.");cloud.discarding=true;try{const res=await H.api("/state");acceptCloudState(res,[]);cloud.error="";cloud.retryAt=0;render();return true}finally{cloud.discarding=false}},"Discard");return}
 if(a==="cloud-push"){await setPush(d.enable==="1");return}
 if(a==="cloud-test-push"){await testPush();return}
 if(a==="cloud-logout"){await cloudLogout();return}
 if(a==="cloud-change-password"){saveModal("Change password",field("Current password",input("current","","password",'required autocomplete="current-password"'))+field("New password",input("password","","password",'required minlength="12" maxlength="128" autocomplete="new-password"'))+field("Confirm password",input("confirm","","password",'required minlength="12" autocomplete="new-password"')),async f=>{C.assert(f.password===f.confirm,"Passwords do not match.");H.saveSession(await H.changePassword(f.current,f.password));if(androidApp())await refreshNative();toast("Password changed.");return true},"Change password");return}
 if(a==="cloud-share"){if(!manager())return;const u=new URL("./",location.href);await navigator.clipboard.writeText(u.href);toast("Buddy login link copied.");return}
 if(a==="cloud-old-backup"){if(!manager())return;let raw=localStorage.getItem(C.STORAGE_KEY);if(!raw)throw Error("No previous offline records on this browser.");let original=C.validateState(JSON.parse(raw));exportJSON("BuddyHub-Original-Offline-"+today()+".json",C.backup(original));toast("Original offline data downloaded.");return}
 if(["start-fresh","import-buddy","import-submission","export-buddy","export-selected-buddy","export-submission"].includes(a)){toast("This edition uses shared accounts instead of file exchange.",true);return}

 const adminActions=["edit-campaign","edit-buddy","edit-punch","edit-shift","delete-shift","delete-punch","edit-adjustment","delete-adjustment","generate-slip","mark-paid","refresh-slip","send-slip","attach-slip","review-request","copy-week","schedule-day","schedule-copy-shift","schedule-copy-day","schedule-copy-clear","schedule-paste","schedule-paste-confirm","schedule-options","schedule-review","schedule-people-prev","schedule-people-next","week-jump","week-prev","week-next","week-today","export-schedule","seat-toggle","qr","export-selected-buddy","export-buddy","import-submission","owner-name"];if(adminActions.includes(a)&&!manager()){toast("Return to the local admin workspace first.",true);return}
 switch(a){
 case "nav":nav(d.page);break;case "drawer":ui.drawer=true;render();break;case "drawer-close":ui.drawer=false;render();break;case "modal-close":closeModal();break;case "install":openInstall();break;

 case "edit-campaign":openCampaign(d.id);break;case "edit-buddy":openBuddy(d.id);break;case "edit-punch":openPunch(d.id);break;case "edit-shift":openShift(d.id,d.buddy,d.date);break;case "edit-adjustment":openAdjustment(d.id,d.kind,d.buddy,d.campaign,d.date,d.slip);break;case "edit-metric":openMetric(d.id);break;
 case "profile-photo":openProfilePhoto();break;
 case "profile-photo-remove":removeProfilePhotoDraft();break;
 case "metric-config":openMetricConfig(d.id);break;
 case "metric-select":openReportSelector(d);break;
 case "metric-add-row":{let list=$("metric-def-list");if(!manager()||!list)return;C.assert(list.children.length<40,"Maximum 40 reporting fields.");list.insertAdjacentHTML("beforeend",metricConfigRow({id:C.id(),label:"",weight:1,active:true},true));list.lastElementChild.querySelector("input")?.focus();break}
 case "metric-remove-row":{if(!manager())return;let row=[...document.querySelectorAll("[data-metric-row]")].find(x=>x.dataset.metricRow===d.id);if(row?.dataset.new==="true")row.remove();break}
 case "metric-delete":{if(!manager())return;let r=C.find(state.metrics,d.id);if(r)confirmModal("Delete this metric report?","This removes the saved performance report, not the attendance record.",()=>tx(s=>{s.metrics=s.metrics.filter(x=>x.id!==r.id);C.addAudit(s,actor(),"Delete metric report",r.date,r,null)}).ok,"Delete report");break}
 case "metric-export":{if(!manager())return;let rows=metricFilteredRows().flatMap(r=>C.isDailyMetric(r)?r.entries.map(x=>[name(r.buddyId),campName(r.campaignId),r.date,x.label,x.count,x.weight,C.metricRound(x.count*x.weight),r.name]):[[name(r.buddyId),campName(r.campaignId),r.date,r.name,r.value,1,r.value,r.name]]);csv("BuddyHub-Metrics-"+C.metricWeek(ui.metricDate)[0]+".csv",[["Buddy","Campaign","Date (PHT)","Activity","Count","Weight","Weighted value","Unit"],...rows]);break}
 case "delete-punch":deleteItem("punches",d.id,"punch");break;case "delete-shift":deleteItem("shifts",d.id,"shift");break;case "delete-adjustment":{const a=C.find(state.adjustments,d.id);if(!a)break;if(C.adjustmentLocked(state,a)){toast("Paid statement entries are locked.",true);break}confirmModal("Remove this payroll adjustment?","The unpaid earnings and net pay will be recalculated. Paid statements will not change.",()=>tx(s=>{const before=C.removeAdjustment(s,d.id);C.addAudit(s,actor(),"Remove adjustment",before.reason,before,null)},"Adjustment removed").ok,"Remove");break}
 case "clock-in":{let b=me();if(!b)return;tx(s=>C.clockIn(s,b.id,ui.clockCampaign),"Clocked in successfully");break}
 case "clock-out":{let b=me();if(!b)return;const result=tx(s=>C.clockOut(s,b.id),"Clocked out successfully");if(result.ok){const p=result.value,c=camp(p.campaignId),cfg=C.metricConfig(c);if(cfg.enabled&&cfg.prompt)openDailyReport(b.id,p.campaignId,p.date,true)}break}
 case "request-new":openRequest(d.date,d.type);break;case "review-request":reviewRequest(d.id,d.approve==="true");break;
 case "withdraw":tx(s=>{let r=C.find(s.requests,d.id);C.assert(r&&r.buddyId===me()?.id&&r.status==="Pending","Request unavailable.");r.status="Withdrawn";r.updatedAt=C.iso()},"Request withdrawn");break;
 case "week-prev":ui.week=C.dayAdd(scheduleWeekStart(ui.week),-7);render();break;case "week-next":ui.week=C.dayAdd(scheduleWeekStart(ui.week),7);render();break;case "week-today":ui.week=scheduleWeekStart(today());render();break;
 case "week-jump":saveModal("Go to week",field("Any date in the week",input("date",ui.week,"date","required")),f=>{C.assert(C.validDate(f.date),"Choose a valid date.");ui.week=scheduleWeekStart(f.date);render();return true},"Go to week");break;
 case "schedule-day":scheduleDay(d.buddy,d.date);break;
 case "schedule-copy-shift":{let sh=C.find(state.shifts,d.id);if(sh)copySchedule(sh.buddyId,sh.date,sh.id);break}
 case "schedule-copy-day":copySchedule(d.buddy,d.date);break;
 case "schedule-copy-clear":ui.scheduleClip=null;render();toast("Schedule clipboard cleared.");break;
 case "schedule-paste":openSchedulePaste(d.buddy,d.date);break;
 case "schedule-paste-confirm":pasteCopiedSchedule(d.buddy,d.date);break;
 case "schedule-options":scheduleOptions();break;case "schedule-review":scheduleReview();break;
 case "schedule-people-prev":ui.schedulePage=Math.max(0,ui.schedulePage-1);render();break;case "schedule-people-next":ui.schedulePage++;render();break;
 case "copy-week":saveModal("Copy week to another date",field("New week start",input("date",C.dayAdd(ui.week,7),"date",'required'))+"<p>Copy shifts for all active Buddies to the Monday of the selected week. Identical shifts are skipped.</p>",f=>tx(s=>{C.assert(C.validDate(f.date),"Choose a date.");f.date=scheduleWeekStart(f.date);for(let n=0;n<7;n++){let old=C.dayAdd(ui.week,n),next=C.dayAdd(f.date,n);for(let sh of state.shifts.filter(x=>x.date===old&&buddy(x.buddyId)?.active)){if(!s.shifts.some(x=>x.date===next&&x.buddyId===sh.buddyId&&x.campaignId===sh.campaignId&&x.start===sh.start&&x.end===sh.end&&x.kind===sh.kind)){let n={id:C.id(),buddyId:sh.buddyId,campaignId:sh.campaignId,date:next,start:sh.start,end:sh.end,kind:sh.kind};C.checkCampaign(s,n.buddyId,n.campaignId);C.assert(n.kind!=="work"||C.shiftSpan(n).every(Number.isFinite),"A copied shift time does not exist on "+next+" in Eastern Time. Choose a valid week.");s.shifts.push(n)}}}C.addAudit(s,actor(),"Copy schedule week",ui.week+" to "+f.date);ui.week=f.date},"Week copied").ok,"Copy week");break;
 case "month-prev":ui.month=C.dayAdd(ui.month+"-01",-1).slice(0,7);render();break;case "month-next":ui.month=C.dayAdd(ui.month+"-01",32).slice(0,7);render();break;case "month-today":ui.month=today().slice(0,7);ui.selectedDate=today();render();break;case "day-select":ui.selectedDate=d.date;render();break;
 case "event-new":saveModal("Personal event",field("Title",input("title","","text",'required maxlength="80"'))+field("Date",input("date",d.date||today(),"date",'required'))+field("Time (optional)",input("time","","time")),f=>tx(s=>{s.events.push({id:C.id(),buddyId:me().id,title:f.title,date:f.date,time:f.time})}).ok);break;
 case "delete-event":tx(s=>s.events=s.events.filter(x=>x.id!==d.id||x.buddyId!==me()?.id),"Event removed");break;
 case "generate-slip":openGenerate(d.buddy,d.campaign,d.date);break;case "view-slip":viewSlip(d.id);break;case "download-slip":{let s=C.find(state.slips,d.id);if(s)downloadSlip(s);break}
 case "print-slip":window.print();break;
 case "mark-paid":{const sl=C.find(state.slips,d.id);if(!sl||sl.paid||!sl.campaignStatement){toast("Only new unpaid campaign statements can be paid.",true);break}
  if(C.statementReview(state,sl).changed){toast("Refresh totals before recording the payment.",true);break}
  confirmModal("Record campaign payment?","Record "+m(sl.net)+" as paid to "+name(sl.buddyId)+" for "+campName(sl.campaignId)+". This records payment status only; no money is transferred.",()=>{const r=tx(st=>{const old=structuredClone(C.find(st.slips,d.id));const p=C.recordCampaignPayment(st,d.id,today());C.addAudit(st,actor(),"Record campaign payment",name(p.buddyId)+" · "+campName(p.campaignId),old,p)},"Payment status updated");return r.ok},"Record payment");break}
 case "refresh-slip":{const sl=C.find(state.slips,d.id);if(!sl||sl.paid||!sl.campaignStatement)break;const period=C.campaignPeriod(camp(sl.campaignId),sl.start);if(period.start!==sl.start||period.end!==sl.end){toast("Cutoff changed. Generate a new statement from the register.",true);break}const r=tx(st=>C.generateCampaignSlip(st,sl.buddyId,sl.campaignId,sl.start),"Payslip recalculated");if(r.ok)viewSlip(r.value.id);break}
 case "send-slip":openSendSlip(d.id);break;
 case "attach-slip":attachSlipToChat();break;
 case "view-cycle":{let c=camp(d.id);if(!c)break;ui.range=C.campaignPeriod(c,today()).range;ui.campaign=c.id;ui.payMode="cycles";render();break}
 case "pay-current":ui.payMode="cycles";ui.campaign="all";render();break;
 case "pay-custom":ui.payMode="custom";ui.range=C.rangeFor(today());render();break;
 case "export-payroll":{let rows;if(ui.page==="Payroll"){try{rows=campaignPayrollRegister().flatMap(g=>g.rows.map(({b,c,p,period})=>[b.name,c.name,period.start,period.end,period.dueDate,C.round(p.hours),p.basic,p.earned,C.adjustmentTotals(p.adjustments).bonuses,-C.adjustmentTotals(p.adjustments).deductions,p.net,C.round(p.paid+p.paidAdjust),p.unpaidNet]))}catch(err){toast(err.message,true);break}}else rows=scopedBuddies().flatMap(b=>state.campaigns.filter(c=>ui.campaign==="all"||ui.campaign===c.id).map(c=>{const p=C.payroll(state,b.id,...ui.range,c.id);return [b.name,c.name,...ui.range,"",C.round(p.hours),p.basic,p.earned,C.adjustmentTotals(p.adjustments).bonuses,-C.adjustmentTotals(p.adjustments).deductions,p.net,C.round(p.paid+p.paidAdjust),p.unpaidNet]}));csv("BuddyHub-Payroll-"+today()+".csv",[["Buddy","Campaign","Start","End","Payday","Hours","Basic","Earned","Bonuses","Deductions","Net pay","Recorded paid","Remaining pay"],...rows]);toast("Payroll CSV downloaded");break}

 case "export-punches":csv("BuddyHub-Time-Records-"+today()+".csv",[["Buddy","Campaign","Work date (ET)","Clock in (UTC)","Clock out (UTC)","Actual hours","Unpaid lunch hours","Outside schedule hours","Overlap hours","Payable hours","Flag"],...rowScope().map(p=>[p.buddy,p.campaign,p.date,p.in,p.out,C.round(p.actual),p.lunchMinutes==null?"":C.round(p.lunchMinutes/60),p.outsideMinutes==null?"":C.round(p.outsideMinutes/60),p.overlapMinutes==null?"":C.round(p.overlapMinutes/60),C.round(p.hours),p.flag])]);break;
 case "export-schedule":if(modal)closeModal();csv("BuddyHub-Schedule-"+ui.week+".csv",[["Buddy","Campaign","Work date (ET)","Start (ET)","End (ET)","Type"],...state.shifts.filter(s=>s.date>=ui.week&&s.date<=C.dayAdd(ui.week,6)).map(s=>[name(s.buddyId),campName(s.campaignId),s.date,s.start,s.end,s.kind])]);break;
 case "export-audit":csv("BuddyHub-Audit-"+today()+".csv",[["UTC timestamp","Actor","Action","Detail","Before","After"],...state.audit.map(x=>[x.at,x.actor,x.action,x.detail,JSON.stringify(x.before),JSON.stringify(x.after)])]);break;
 case "audit-detail":{let x=C.find(state.audit,d.id);dialog("Audit details",'<p>'+E(x.detail)+'</p><h3>Before</h3><pre>'+E(JSON.stringify(x.before,null,2))+'</pre><h3>After</h3><pre>'+E(JSON.stringify(x.after,null,2))+'</pre>'+btn("Close","modal-close"),null,{},true);break}
 case "seat-toggle":tx(s=>{s.seatVisible=!s.seatVisible});break;
 case "qr":openPaymentQR(d.id);break;
 case "chat-tab":ui.chatTab=d.tab;if(d.tab==="Team")ui.chatTo="team";else if(d.tab==="Direct"&&ui.chatTo==="team")ui.chatTo=manager()?buddies()[0]?.id||"team":"admin";render();break;case "chat-contact":ui.chatTo=d.id;ui.chatTab=d.id==="team"?"Team":"Direct";render();break;
 case "shoutout":{let who=manager()?"admin":me()?.id,opts=[...(manager()?[]:[["admin",state.owner.name]]),...buddies().filter(b=>b.id!==who).map(b=>[b.id,b.name]),...(state.mode==="buddy"?(state.contacts||[]).map(b=>[b.id,b.name]):[])];saveModal("Give a shoutout",field("Recipient",select("to",opts,ui.chatTo==="team"?opts[0]?.[0]:ui.chatTo))+field("Badge",select("badge",["Job well done","Team player","Above & beyond","Customer hero","Thank you","Team win"].map(x=>[x,x]),"Job well done"))+field("Message",textArea("body","Great work!",'required')),f=>tx(s=>s.messages.push({id:C.id(),from:who,to:f.to,body:f.body,badge:f.badge,at:C.iso()}),"Shoutout saved locally").ok,"Save shoutout");break}
 case "edit-message":{let x=C.find(state.messages,d.id);saveModal("Edit message",field("Message",textArea("body",x.body,'required maxlength="5000"')),f=>tx(s=>{let m=C.find(s.messages,d.id);C.assert(m.from===(manager()?"admin":me()?.id),"Not your message.");m.body=f.body}).ok);break}
 case "delete-message":confirmModal("Delete local message?","This does not remove copies already exchanged.",()=>tx(s=>s.messages=s.messages.filter(m=>m.id!==d.id||m.from!==(manager()?"admin":me()?.id))).ok,"Delete");break;
 case "react-picker":dialog("Add reaction",'<div class="emojirow">'+["👍","❤️","😂","😮","😢","🎉"].map(em=>'<button data-action="react-message" data-id="'+E(d.id)+'" data-emoji="'+E(em)+'">'+em+'</button>').join("")+'</div>',null);break;
 case "react-message":tx(s=>{let x=C.find(s.messages,d.id),who=manager()?"admin":me()?.id;x.reactions??={};let a=x.reactions[d.emoji]||[];x.reactions[d.emoji]=a.includes(who)?a.filter(x=>x!==who):[...a,who]},"Reaction saved");if(modal)closeModal();break;
 case "backup":exportBackup();break;case "import-backup":importFile("backup");break;case "import-buddy":importFile("buddy");break;case "import-submission":importFile("submission");break;case "export-buddy":exportBuddy(d.id);break;case "export-selected-buddy":{let id=$("exchange-buddy")?.value;if(id)exportBuddy(id);break}
 case "export-submission":try{exportJSON("BuddyHub-Submission-"+filename(actor())+"-"+today()+".json",C.outgoing(state,me()?.id));toast("Submission downloaded. Share it with your admin.")}catch(e){toast(e.message,true)}break;
 case "start-fresh":startFresh();break;
 case "owner-name":saveModal("Administrator name",field("Display name",input("name",state.owner.name,"text",'required maxlength="80"')),f=>tx(s=>{s.owner.name=f.name.trim()}).ok);break;
 case "lock-vault":ui.notesUnlocked=false;ui.notesKey="";ui.notes=[];render();break;
 case "new-note":saveModal("New private note",field("Title",input("title","","text",'required'))+field("Note",textArea("body","",'required')),async f=>saveVault([...ui.notes,{id:C.id(),kind:"Note",title:f.title,body:f.body}]));break;
 case "new-login":saveModal("New private login",field("Service",input("title","","text",'required'))+field("Username",input("username"))+field("Password",input("password","","password",'autocomplete="off"'))+field("Website",input("url")),async f=>saveVault([...ui.notes,{id:C.id(),kind:"Login",...f}]));break;
 case "delete-note":confirmModal("Delete vault record?","This removes the encrypted record from this device.",async()=>saveVault(ui.notes.filter(n=>n.id!==d.id)),"Delete");break;
 case "copy-password":{let n=ui.notes.find(x=>x.id===d.id);if(n){await navigator.clipboard.writeText(n.password);toast("Password copied")}break}
 }
}
function readDataURL(file){return new Promise((resolve,reject)=>{let r=new FileReader();r.onload=()=>resolve(String(r.result));r.onerror=()=>reject(Error("Could not read image"));r.readAsDataURL(file)})}
document.addEventListener("click",async e=>{let el=e.target.closest("[data-action]");if(!el)return;let a=el.dataset.action;if(a==="reveal-password"){const input=el.parentElement.querySelector("input");if(input){const show=input.type==="password";input.type=show?"text":"password";el.textContent=show?"Hide":"Show";el.setAttribute("aria-label",show?"Hide password":"Show password")}return}if(a==="modal-back"){if(e.target===el)closeModal();return}e.preventDefault();try{await handleClick(a,el.dataset)}catch(err){toast(err.message,true)}});
document.addEventListener("change",e=>{let el=e.target;if(el.id==="profile-photo-file"){void selectProfilePhoto(el.files?.[0]);return}if(el.id==="qrfile"){if(el.files?.[0])void prepareQRDraft(el.files[0]);return}if(el.name==="remove"&&modal?.qrDraft){renderQRDraft();return}let k=el.dataset.filter;if(k?.startsWith("portal-")){portalFilter(k,el.value);return}if(k){switch(k){case "metric-date":if(el.value&&el.value<=today())ui.metricDate=el.value;break;case "from":if(el.value){ui.range[0]=el.value;if(ui.page==="My pay")ui.payMode="custom"}break;case "to":if(el.value){ui.range[1]=el.value;if(ui.page==="My pay")ui.payMode="custom"}break;case "campaign":ui.campaign=el.value;break;case "buddy":ui.buddy=el.value;break;case "preview":ui.preview=el.value;ui.notesUnlocked=false;ui.notes=[];ui.notesKey="";ui.chatTab="Team";ui.chatTo="team";ui.clockCampaign="";nav(ui.preview?"Today":"Overview");return;case "clock-campaign":ui.clockCampaign=el.value;break;case "display-timezone":displayZone=Z.save(el.value);render();return;case "theme":ui.theme=Theme.save(el.value);render();return;case "search":ui.search=el.value;break}if(ui.range[0]>ui.range[1])ui.range[1]=ui.range[0];render();return}
 if(el.dataset.modal&&modal){let form=$("modal-form");if(!form)return;let values=formValues(form);if(el.dataset.modal==="buddy"){let c=form.querySelector('[name="campaignId"]');if(c){let all=c.querySelector('option[value="all"]');c.innerHTML=campaignOpts(el.value,!!all).filter(([v])=>!modal.metricSelector||C.metricConfig(camp(v)).enabled||state.metrics.some(r=>C.isDailyMetric(r)&&r.buddyId===el.value&&r.campaignId===v)).map(([v,t])=>'<option value="'+E(v)+'">'+E(t)+'</option>').join("")}}if($("generate-total")){let v=formValues(form);if(el.dataset.modal==="campaign"&&v.campaignId!=="all"){let c=camp(v.campaignId),r=C.campaignPeriod(c,today()).range;form.querySelector('[name="start"]').value=r[0];form.querySelector('[name="end"]').value=r[1];v=formValues(form)}$("generate-total").textContent=m(C.payroll(state,v.buddyId,v.start,v.end,v.campaignId).net)}}
});
document.addEventListener("toggle",e=>{if(e.target.id==="wk-insights"&&e.target.isConnected)ui.scheduleInsightsOpen=e.target.open},true);
document.addEventListener("input",e=>{if(e.target.hasAttribute("data-metric-count"))updateMetricPreview()});
document.addEventListener("focusin",e=>{const cell=e.target?.closest?.("[data-schedule-cell]");if(cell&&ui.page==="Schedules"&&manager())selectScheduleTarget(cell.dataset.buddy,cell.dataset.date)});
document.addEventListener("keydown",e=>{if(scheduleShortcut(e))return;if(e.key==="Escape"&&modal)closeModal();if(e.key==="Enter"&&e.target.dataset.filter==="search"){e.preventDefault();ui.search=e.target.value;render()}});
document.addEventListener("submit",async e=>{e.preventDefault();let form=e.target;try{if(signedIn()&&ui.page==="Buddy portal"){toast("Buddy portal is read-only.",true);return}if(form.id==="cloud-auth"){await signInForm(form);return}if(form.id==="modal-form"&&modal?.handler){let current=modal;let ok=await current.handler(formValues(form),form);if(ok&&modal===current)closeModal()}else if(form.id==="message-form"){let f=formValues(form),who=manager()?"admin":me()?.id;form.elements.body.value="";ui.chatDrafts[ui.chatTo]="";const saved=tx(s=>{C.assert(f.body.trim(),"Enter a message.");s.messages.push({id:C.id(),from:who,to:ui.chatTo,body:f.body.trim(),at:C.iso()})},"Message saved");if(!saved.ok)form.elements.body.value=f.body;else{const next=document.getElementById("message-form");if(next){next.elements.body.focus({preventScroll:true});const list=document.getElementById("messages");if(list)list.scrollTop=list.scrollHeight}}}else if(form.id==="vault-unlock"){let f=formValues(form);try{await unlockVault(f.pass)}catch(e){toast("Could not unlock vault. Check the passphrase or use HTTPS.",true)}}}catch(e){toast(e.message,true)}});
window.addEventListener("online",()=>{renderStatus();if(signedIn()){syncCloud(true);if(androidApp())refreshNative()}else if(H.session&&!H.session.user.forceChange)connectWorkspace()});window.addEventListener("offline",renderStatus);
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();ui.installPrompt=e});window.addEventListener("appinstalled",()=>{ui.installPrompt=null;toast("BuddyHub is installed on this device")});
const APP_BUILD="hybrid33";let appRegistration=null,updateCheckAt=0;
function checkAppUpdate(){
 if(!appRegistration||!navigator.onLine||Date.now()-updateCheckAt<30000)return;
 updateCheckAt=Date.now();void appRegistration.update().catch(()=>{});
}
function showAppUpdate(){
 let box=$("app-update");if(!box)return;
 box.hidden=false;box.innerHTML='<span>BuddyHub update available.</span>'+btn("Refresh app","refresh-app","swap","primary");
}
if("serviceWorker" in navigator&&location.protocol!=="file:"){
 navigator.serviceWorker.register("./sw.js",{scope:"./",updateViaCache:"none"}).then(reg=>{appRegistration=reg;checkAppUpdate();return navigator.serviceWorker.ready}).then(()=>{ui.offlineReady=true;renderStatus()}).catch(()=>{ui.offlineReady=false;renderStatus()});
 navigator.serviceWorker.addEventListener("controllerchange",()=>{navigator.serviceWorker.controller?.postMessage({type:"buddyhub-version-query"})});
 navigator.serviceWorker.addEventListener("message",event=>{if(event.data?.type==="buddyhub-version"&&event.data.build!==APP_BUILD)showAppUpdate()});
 window.addEventListener("focus",checkAppUpdate);
 document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")checkAppUpdate()});
}
// Visible admin attendance pages refresh every five seconds; other pages
// every fifteen. Forms, keyboards and dialogs never block network sync.
setInterval(updateClock,1000);
let attendanceMinute=-1;
function pollCloud(){
 if(document.visibilityState!=="visible"||!signedIn())return;
 const attendance=manager()&&["Overview","Live board","Time records","Schedules"].includes(ui.page),minute=Math.floor(Date.now()/60000);
 if(attendance&&attendanceMinute!==minute){attendanceMinute=minute;cloud.viewDirty=true}
 if(!cloud.busy)refreshCloudView();
 const delay=attendance||cloud.queue.length||cloud.pendingAdmin?5000:15000;
 if(Date.now()-cloud.lastAttempt>=delay)void syncCloud()
}
setInterval(pollCloud,5000);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&signedIn()){syncCloud(true);if(androidApp())refreshNative()}});
window.addEventListener("focus",()=>{if(signedIn()&&Date.now()-cloud.lastAttempt>=3000)syncCloud(true)});
navigator.serviceWorker?.addEventListener("message",event=>{if(event.data?.type==="buddyhub-nav"&&signedIn()){const allowed=(manager()?adminNav:buddyNav).map(x=>x[0]);if(allowed.includes(event.data.page))nav(event.data.page)}});
render();
if(!H.session||H.session.expires<=Date.now()||H.session.user.forceChange)void stopNative();
if(H.session&&H.session.expires>Date.now()&&!H.session.user.forceChange){
 if(navigator.onLine)connectWorkspace();else if(cloud.loaded){render();refreshPush()}
}
})();
