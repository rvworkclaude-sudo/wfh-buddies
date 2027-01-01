/* WFH Buddies – BuddyHub Offline. No libraries or remote services. */
(function(global){
"use strict";
const VERSION=1, STORAGE_KEY="buddyhub-offline-v1:"+((global.location&&new URL("./",global.location.href).pathname)||"/"), PREVIOUS_KEY=STORAGE_KEY+"-previous", TZ="America/New_York";
const id=()=>global.crypto?.randomUUID?.()||Date.now().toString(36)+"-"+Math.random().toString(36).slice(2);
const iso=()=>new Date().toISOString();
const dateFmt=new Intl.DateTimeFormat("en-CA",{timeZone:TZ,year:"numeric",month:"2-digit",day:"2-digit"});
const dateKey=(d=new Date())=>{const p=Object.fromEntries(dateFmt.formatToParts(new Date(d)).map(x=>[x.type,x.value]));return p.year+"-"+p.month+"-"+p.day};
const timeKey=d=>new Intl.DateTimeFormat("en-GB",{timeZone:TZ,hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date(d));
const dayAdd=(d,n)=>{let x=new Date(d+"T12:00:00Z");x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
// Convert a New York wall clock to an instant using the date's actual DST offset.
const wallFmt=new Intl.DateTimeFormat("en-CA",{timeZone:TZ,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});
function at(d,t){const target=Date.parse(d+"T"+t+":00Z");if(!Number.isFinite(target))return new Date(NaN);let ms=target;for(let i=0;i<4;i++){let p=Object.fromEntries(wallFmt.formatToParts(new Date(ms)).map(x=>[x.type,x.value]));let wall=Date.parse(p.year+"-"+p.month+"-"+p.day+"T"+p.hour+":"+p.minute+":"+p.second+"Z");let diff=target-wall;if(!diff)return new Date(ms);ms+=diff}return new Date(NaN)}
const dayDiff=(a,b)=>(Date.parse(a+"T00:00:00Z")-Date.parse(b+"T00:00:00Z"))/86400000;
const fmtDate=d=>new Intl.DateTimeFormat("en-PH",{timeZone:TZ,month:"short",day:"numeric",year:"numeric"}).format(d?.length===10?at(d,"12:00"):new Date(d));
const shortDate=d=>new Intl.DateTimeFormat("en-PH",{timeZone:TZ,month:"short",day:"numeric"}).format(at(d,"12:00"));
const clockFmt=new Intl.DateTimeFormat("en-PH",{timeZone:TZ,hour:"numeric",minute:"2-digit",hour12:true});
const fmtTime=d=>d?clockFmt.format(new Date(d)):"—";
const weekday=d=>new Intl.DateTimeFormat("en-PH",{timeZone:TZ,weekday:"short"}).format(at(d,"12:00"));
const money=n=>new Intl.NumberFormat("en-PH",{style:"currency",currency:"PHP"}).format(Number(n)||0);
const round=n=>Math.round((Number(n)+Number.EPSILON)*100)/100;
const initials=n=>String(n||"Buddy").trim().split(/\s+/).slice(0,2).map(x=>x[0]?.toUpperCase()).join("");
const hour=n=>(Number(n)||0).toFixed(2)+"h";
const validDate=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(+at(d,"00:00"))&&dateKey(at(d,"12:00"))===d;
const validTime=t=>typeof t==="string"&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t);
const validDateTime=t=>typeof t==="string"&&Number.isFinite(+new Date(t));
const assert=(v,m)=>{if(!v)throw Error(m)};
function rangeFor(d,cutoff="semi-monthly",rule=null){
 if(rule){if(rule.since&&rule.prev&&d<rule.since)return rangeFor(d,"semi-monthly",rule.prev);if((rule.type==="weekly"||rule.type==="biweekly")&&validDate(rule.anchor)){const n=rule.type==="weekly"?7:14,days=dayDiff(d,rule.anchor),start=dayAdd(rule.anchor,Math.floor(days/n)*n);return [start,dayAdd(start,n-1)]}
 if(rule.type==="semimonthly"&&rule.a===15&&rule.b===31){let prefix=d.slice(0,7),day=Number(d.slice(8));let last=dayAdd(dayAdd(prefix+"-28",4).slice(0,7)+"-01",-1);if(d===last)return [last,dayAdd(last,15).slice(0,7)+"-14"];if(day<15){let prev=dayAdd(prefix+"-01",-1);return [rule.since&&prev<rule.since?rule.since:prev,prefix+"-14"]}return [prefix+"-15",dayAdd(last,-1)]}
 cutoff=rule.type==="semimonthly"?"semi-monthly":rule.type||cutoff}

 const [y,m,day]=d.split("-").map(Number),prefix=d.slice(0,7),last=new Date(Date.UTC(y,m,0)).getUTCDate();
 if(cutoff==="monthly")return [prefix+"-01",prefix+"-"+last];
 if(cutoff==="weekly"){let wd=at(d,"12:00").getUTCDay();let s=dayAdd(d,-((wd+6)%7));return [s,dayAdd(s,6)]}
 if(cutoff==="biweekly"){const anchor="2026-01-05",days=dayDiff(d,anchor);const start=dayAdd(anchor,Math.floor(days/14)*14);return [start,dayAdd(start,13)]}
 return day<=15?[prefix+"-01",prefix+"-15"]:[prefix+"-16",prefix+"-"+last]
}
// Canonical campaign cutoffs; use civil ET work dates, never elapsed milliseconds.
function campaignPayPolicy(c){
 const name=String(c?.name||"").trim().toLowerCase().replace(/^project\s+/,"");
 const legacy=c?.legacyCutoff||{},delay0=Number(c?.delay??legacy.payDelay??0),delay=Number.isInteger(delay0)&&delay0>=0&&delay0<=365?delay0:0;
 if(name==="fountain")return {type:"semi-monthly",rule:"fountain",label:"1–14 / 15–day before month-end",payLabel:"15th / last day of month"};
 if(name==="clearwater")return {type:"semi-monthly",rule:"clearwater",label:"1–15 / 16–month-end",payLabel:"22nd / 8th of next month"};
 const type=({curbside:"weekly",blanket:"biweekly",glow:"monthly"})[name]||c?.cutoff||"semi-monthly";
 const anchor=(type==="weekly"||type==="biweekly")&&validDate(legacy.anchor)?legacy.anchor:null;
 return {type,anchor,delay,legacyRule:!["curbside","blanket","glow"].includes(name)?c?.legacyCutoff||null:null,label:({weekly:"Weekly",biweekly:"Biweekly",monthly:"Monthly","semi-monthly":"Semi-monthly"})[type]||type,payLabel:delay?delay+" days after cutoff":"Cutoff end date"}
}
function campaignPeriod(c,d){
 assert(validDate(d),"Choose a valid ET work date.");
 const policy=campaignPayPolicy(c),prefix=d.slice(0,7),day=Number(d.slice(8)),next=dayAdd(prefix+"-28",4).slice(0,7),last=dayAdd(next+"-01",-1);
 let start,end,dueDate;
 if(policy.rule==="fountain"){
  // The last work date of each month rolls forward once into the next 1–14 cutoff.
  if(d===last){start=last;end=next+"-14";dueDate=next+"-15"}
  else if(day<=14){start=dayAdd(prefix+"-01",-1);end=prefix+"-14";dueDate=prefix+"-15"}
  else{start=prefix+"-15";end=dayAdd(last,-1);dueDate=last}
 }else if(policy.rule==="clearwater"){
  if(day<=15){start=prefix+"-01";end=prefix+"-15";dueDate=prefix+"-22"}
  else{start=prefix+"-16";end=last;dueDate=next+"-08"}
 }else{
  [start,end]=rangeFor(d,policy.type,policy.legacyRule||(policy.anchor?{type:policy.type,anchor:policy.anchor}:null));
  dueDate=dayAdd(end,policy.delay)
 }
 return {start,end,range:[start,end],dueDate,policy}
}
// Resolve whole cutoffs intersecting the specified window; every work date maps once.
function campaignPeriods(c,from,to){
 assert(validDate(from)&&validDate(to)&&from<=to,"Choose a valid date range.");
 assert(dayDiff(to,from)<=366*2,"Select at most two years of payroll at a time.");
 const periods=[];for(let cursor=from;cursor<=to;){const p=campaignPeriod(c,cursor);periods.push(p);cursor=dayAdd(p.end,1)}
 return periods
}
function shiftSpan(s){let a=at(s.date,s.start),b=at(s.date,s.end);if(b<=a)b=at(dayAdd(s.date,1),s.end);return [+a,+b]}
function overlapMinutes(a,b,intervals){let parts=intervals.map(([x,y])=>[Math.max(a,x),Math.min(b,y)]).filter(([x,y])=>y>x).sort((p,q)=>p[0]-q[0]);let sum=0,end=-Infinity;for(const [x,y] of parts){sum+=Math.max(0,y-Math.max(x,end));end=Math.max(y,end)}return sum/60000}
function normalizeEastern(s){
 if(s.workDateZone===TZ)return s;
 for(const sh of s.shifts){if(sh.legacyDate&&validDate(sh.legacyDate)&&validTime(sh.legacyStart)&&validTime(sh.legacyEnd)){sh.date=sh.legacyDate;sh.start=sh.legacyStart;sh.end=sh.legacyEnd;continue}
  const a=new Date(sh.date+"T"+sh.start+":00+08:00");let b=new Date(sh.date+"T"+sh.end+":00+08:00");if(b<=a)b=new Date(+b+86400000);if(Number.isFinite(+a)&&Number.isFinite(+b)){sh.date=dateKey(a);sh.start=timeKey(a);sh.end=timeKey(b)}
 }
 for(const p of s.punches){if(p.legacyDate){p.date=p.legacyDate;continue}if(validDateTime(p.in)){let day=dateKey(p.in),prior=s.shifts.find(x=>x.buddyId===p.buddyId&&x.campaignId===p.campaignId&&x.kind==="work"&&x.date===dayAdd(day,-1)&&+new Date(p.in)>=shiftSpan(x)[0]&&+new Date(p.in)<shiftSpan(x)[1]);p.date=prior?.date||day}}
 s.workDateZone=TZ;return s
}
function empty(name="Administrator"){return {schema:VERSION,workDateZone:TZ,workspaceId:id(),mode:"admin",selfId:null,owner:{name},campaigns:[],buddies:[],shifts:[],punches:[],requests:[],adjustments:[],slips:[],messages:[],metrics:[],events:[],audit:[],notes:[],seatVisible:false,qr:{},demo:false,settings:{theme:"Light",dailyLimit:8},updatedAt:iso()}}
function seed(){
 const s=empty(),d=dateKey();s.demo=true;
 s.campaigns=[{id:"c1",name:"Customer Care",color:"#6958d7",rate:180,type:"hourly",cutoff:"semi-monthly",delay:0,goal:45,metric:"Tickets resolved",goalType:"day"},{id:"c2",name:"Growth & Outreach",color:"#168f81",rate:220,type:"hourly",cutoff:"weekly",delay:0,goal:30,metric:"Qualified leads",goalType:"day"},{id:"c3",name:"Back Office",color:"#e79a41",rate:150,type:"hourly",cutoff:"monthly",delay:0,goal:25,metric:"Records processed",goalType:"day"}];
 s.buddies=["Alex Santos","Mika Reyes","Jamie Cruz","Paolo Lim","Sam Rivera","Toni Garcia"].map((name,i)=>({id:"b"+i,name,email:"",role:"buddy",active:true,campaigns:i===0?["c1","c2"]:[s.campaigns[i%3].id],rates:{},limit:8,seat:"A"+(i+1),color:i,createdAt:iso()}));
 for(let i=0;i<s.buddies.length;i++){const b=s.buddies[i];for(let j=-18;j<8;j++){const day=dayAdd(d,j);if([0,6].includes(at(day,"12:00").getUTCDay()))continue;const c=s.campaigns.find(c=>c.id===b.campaigns[0]);const a=i===0?"09:00":"09:00",z=i===0?"13:00":"17:00";s.shifts.push({id:"s"+i+"_"+j,buddyId:b.id,campaignId:c.id,date:day,start:a,end:z,kind:"work"});if(j<0){let start=at(day,i===1&&j%3===0?"09:18":a),end=at(day,z);s.punches.push({id:"p"+i+"_"+j,buddyId:b.id,campaignId:c.id,date:day,in:start.toISOString(),out:end.toISOString(),rate:c.rate,type:c.type,source:"demo",updatedAt:iso()})}if(i===0){let c2=s.campaigns[1];s.shifts.push({id:"sx_"+j,buddyId:b.id,campaignId:c2.id,date:day,start:"13:00",end:"17:00",kind:"work"});if(j<0)s.punches.push({id:"px_"+j,buddyId:b.id,campaignId:c2.id,date:day,in:at(day,"13:00").toISOString(),out:at(day,"17:00").toISOString(),rate:c2.rate,type:c2.type,source:"demo",updatedAt:iso()})}}}
 s.requests=[{id:"r1",buddyId:"b1",campaignId:"c2",date:dayAdd(d,-1),type:"Fix punch",start:"09:00",end:"17:00",note:"Forgot to record my clock-out.",status:"Pending",updatedAt:iso()},{id:"r2",buddyId:"b3",campaignId:"c1",date:dayAdd(d,2),type:"Time off",start:"09:00",end:"17:00",note:"Personal appointment",status:"Pending",updatedAt:iso()}];
 s.adjustments=[{id:"a1",buddyId:"b0",campaignId:"c1",date:d,amount:500,reason:"Excellent customer feedback"}];
 s.messages=[{id:"m1",from:"admin",to:"team",body:"Welcome to BuddyHub! Have a great shift, team.",at:iso()},{id:"m2",from:"b0",to:"team",body:"Good morning, Buddies!",at:iso()}];
 return s
}
const find=(a,x)=>a.find(r=>r.id===x);
const upsert=(a,x)=>{let i=a.findIndex(r=>r.id===x.id);if(i<0)a.push(x);else a[i]=x};
function getRate(s,b,c){return b.rates?.[c.id]??c.rate}
// Work dates are Eastern. Each campaign/day has one unpaid lunch hour when
// its scheduled work intervals total more than eight hours. No fixed hourly cap.
function campaignDayKey(date,cid){return JSON.stringify([date,cid])}
function validWorkSpans(shifts){return shifts.map(shiftSpan).filter(([a,z])=>Number.isFinite(a)&&Number.isFinite(z)&&z>a)}
function dayCampaignShifts(s,bid,date,cid){return s.shifts.filter(x=>x.buddyId===bid&&x.date===date&&x.campaignId===cid&&x.kind==="work")}
function scheduledMinutes(shifts){
 const spans=validWorkSpans(shifts);
 return spans.length?overlapMinutes(Math.min(...spans.map(x=>x[0])),Math.max(...spans.map(x=>x[1])),spans):0
}
function lunchBudget(shifts){return scheduledMinutes(shifts)>480+1e-7?60:0}
function plannedPayableMinutes(shifts){return Math.max(0,scheduledMinutes(shifts)-lunchBudget(shifts))}
function paymentKey(type,key,shifts,a,z){return type==="shift"?key+":"+(shifts.find(sh=>overlapMinutes(a,z,validWorkSpans([sh]))>0)?.id||"unscheduled"):key}
function paidRowSnapshots(s,bid){
 const rows=new Map();
 // A released and paid non-imported statement is already a financial snapshot.
 // Prefer a campaign-specific statement if overlapping statements exist.
 const slips=s.slips.filter(sl=>sl.paid&&!sl.legacyImported&&sl.buddyId===bid).slice().sort((a,b)=>Number(a.campaignId==="all")-Number(b.campaignId==="all")||String(b.paidDate||b.updatedAt||"").localeCompare(String(a.paidDate||a.updatedAt||"")));
 for(const sl of slips)for(const r of sl.rows||[])if(r.id&&r.date>=sl.start&&r.date<=sl.end&&(sl.campaignId==="all"||r.campaignId===sl.campaignId)&&Number.isFinite(r.hours)&&r.hours>=0&&Number.isFinite(r.amount)&&!rows.has(r.id))rows.set(r.id,r);
 return rows
}
function slipCovers(sl,r){return sl.buddyId===r.buddyId&&r.date>=sl.start&&r.date<=sl.end&&(sl.campaignId==="all"||sl.campaignId===r.campaignId)}
function importedPaid(s,p){
 if(!p.legacyPay)return false;
 if(s.slips.some(sl=>sl.legacyImported&&sl.paid&&slipCovers(sl,p)))return true;
 if(s.slips.some(sl=>sl.legacyImported&&sl.paymentOverride===true&&!sl.paid&&slipCovers(sl,p)))return false;
 return !!p.legacyPay.paidDay||s.punches.some(r=>r.buddyId===p.buddyId&&r.campaignId===p.campaignId&&r.date===p.date&&r.legacyPay?.paidDay)
}
function payRows(s,bid,start,end,cid){
 const b=find(s.buddies,bid);if(!b)return [];
 // Allocate across the full timeline before filtering, so a neighboring overnight
 // shift cannot be counted differently depending on the report's date range.
 const punches=s.punches.filter(p=>p.buddyId===bid).sort((a,b)=>+new Date(a.in)-+new Date(b.in)||String(a.id).localeCompare(String(b.id)));
 const lunchUsed=new Map(),daily=new Set(),occupied=new Map(),result=[],snapshots=paidRowSnapshots(s,bid),fixed=new Map(),roundedGroups=new Map();
 const reserve=(p,minutes,type,amount,eligibleSpans)=>{
  const key=campaignDayKey(p.date,p.campaignId),a=+new Date(p.in),z=p.out?+new Date(p.out):a;
  if(z>a&&!p.legacyMissingOut){
   for(const [x,y] of eligibleSpans||[[a,z]])if(y>x){
    // Index the eligible intervals by actual ET date, including overnight intervals.
    for(let day=dateKey(x),last=dateKey(y-1);day<=last;day=dayAdd(day,1)){
     const list=occupied.get(day)||[];list.push([x,y]);occupied.set(day,list)
    }
   }
  }
  if(minutes>0||amount!==0)daily.add(paymentKey(type,key,dayCampaignShifts(s,bid,p.date,p.campaignId),a,z))
 };
 const lockedIntervals=p=>{
  const a=+new Date(p.in),z=p.out?+new Date(p.out):a,spans=validWorkSpans(dayCampaignShifts(s,bid,p.date,p.campaignId));
  return (spans.length?spans:[[a,z]]).map(([x,y])=>[Math.max(x,a),Math.min(y,z)]).filter(([x,y])=>y>x)
 };
 const creditLockedLunch=(p,row)=>{
  const shifts=dayCampaignShifts(s,bid,p.date,p.campaignId),budget=lunchBudget(shifts);
  if(!budget||!p.out||p.legacyMissingOut)return;
  const a=+new Date(p.in),z=+new Date(p.out),worked=overlapMinutes(a,z,validWorkSpans(shifts)),key=campaignDayKey(p.date,p.campaignId);
  const prior=Number.isFinite(row.lunchMinutes)?row.lunchMinutes:Math.max(0,worked-row.minutes);
  lunchUsed.set(key,Math.min(budget,(lunchUsed.get(key)||0)+Math.max(0,prior)))
 };
 // Lock paid statement rows and paid legacy daily totals. Unpaid imported
 // attendance is recalculated from actual punches; legacyPay stays immutable.
 for(const p of punches){
  const q=snapshots.get(p.id);
  if(q&&q.date===p.date&&q.campaignId===p.campaignId&&(!q.buddyId||q.buddyId===bid)){
   const row={hours:q.hours,minutes:q.hours*60,amount:q.amount,rate:q.rate??p.rate,type:q.type??p.type,late:q.late||0,flag:q.flag||"Complete",cappedMinutes:q.cappedMinutes||0,...(Number.isFinite(q.lunchMinutes)?{lunchMinutes:q.lunchMinutes}:{}),...(Number.isFinite(q.outsideMinutes)?{outsideMinutes:q.outsideMinutes}:{}),...(Number.isFinite(q.overlapMinutes)?{overlapMinutes:q.overlapMinutes}:{}),paidSnapshot:true};
   fixed.set(p.id,row);creditLockedLunch(p,row);reserve(p,row.minutes,row.type,row.amount,lockedIntervals(p));continue
  }
  if(p.legacyMissingOut||importedPaid(s,p)){
   const q=p.legacyPay||{hours:0,amount:0};
   fixed.set(p.id,{hours:q.hours,minutes:q.hours*60,amount:q.amount,rate:p.rate,type:p.type,late:0,flag:p.legacyMissingOut?"Missing clock-out · review":q.groupPrimary?"Imported · paid (locked)":"Included in paid daily total",cappedMinutes:0});
   creditLockedLunch(p,fixed.get(p.id));reserve(p,q.hours*60,p.type,q.amount,lockedIntervals(p))
  }
 }
 for(const p of punches){
  const c=find(s.campaigns,p.campaignId),a=+new Date(p.in),z=p.out?+new Date(p.out):a,actual=p.out?Math.max(0,(z-a)/60000):0,base={...p,buddy:b.name,campaign:c?.name||"Unknown campaign",actual:actual/60};
  if(fixed.has(p.id)){result.push({...base,...fixed.get(p.id)});continue}
  const shifts=dayCampaignShifts(s,bid,p.date,p.campaignId),spans=validWorkSpans(shifts),explicitOff=s.shifts.some(sh=>sh.buddyId===bid&&sh.campaignId===p.campaignId&&sh.date===p.date&&sh.kind!=="work"),intervals=spans,worked=overlapMinutes(a,z,intervals);
  const prior=[];if(z>a)for(let day=dateKey(a),last=dateKey(z-1);day<=last;day=dayAdd(day,1))prior.push(...(occupied.get(day)||[]));
  const overlap=overlapMinutes(a,z,prior);
  // Subtract only the portion of overlap that was eligible for pay, not time outside the shift.
  const intersections=intervals.flatMap(([x,y])=>prior.map(([u,v])=>[Math.max(x,u),Math.min(y,v)]));
  const eligible=Math.max(0,worked-overlapMinutes(a,z,intersections));
  const key=campaignDayKey(p.date,p.campaignId),lunchRemaining=Math.max(0,lunchBudget(shifts)-(lunchUsed.get(key)||0));
  const lunchMinutes=Math.min(lunchRemaining,eligible),minutes=Math.max(0,eligible-lunchMinutes),outsideMinutes=Math.max(0,actual-worked),overlapExcluded=Math.max(0,worked-eligible);
  lunchUsed.set(key,(lunchUsed.get(key)||0)+lunchMinutes);
  const rate=Number(p.rate??(c?getRate(s,b,c):0))||0,type=p.type??c?.type??"hourly",payKey=paymentKey(type,key,shifts,a,z);
  let amount;
  if(type==="hourly"){
   // Round the cumulative exact campaign/day/rate amount, not each fragment
   // independently. This avoids centavo drift on multiple short punches.
   const group=JSON.stringify([key,rate]),previous=roundedGroups.get(group)||0,next=previous+rate*minutes/60;
   amount=round(round(next)-round(previous));roundedGroups.set(group,next);
  }else amount=minutes>0&&!daily.has(payKey)?rate:0;
  const eligibleSpans=intervals.map(([x,y])=>[Math.max(a,x),Math.min(z,y)]).filter(([x,y])=>y>x);
  reserve(p,minutes,type,amount,eligibleSpans);
  const late=spans.length?Math.max(0,Math.floor((a-Math.min(...spans.map(x=>x[0])))/60000)):0;
  const flag=!p.out?"Missing clock-out":overlap>0?"Overlap":late>5?"Late":explicitOff&&!shifts.length?"Day off · review":!shifts.length?"Unscheduled · review":!spans.length?"Check schedule":worked<actual-.01?"Outside shift":p.edited?"Edited":"Complete";
  result.push({...base,hours:minutes/60,minutes,rate,type,amount:round(amount),late,flag,lunchMinutes,outsideMinutes,overlapMinutes:overlapExcluded,cappedMinutes:0,legacyRecalculated:!!p.legacyPay});
 }
 return result.filter(r=>r.date>=start&&r.date<=end&&(!cid||cid==="all"||r.campaignId===cid))
}
function paidEarning(s,r,snapshots=paidRowSnapshots(s,r.buddyId)){
 const saved=snapshots.get(r.id);
 return !!(saved&&saved.date===r.date&&saved.campaignId===r.campaignId&&(!saved.buddyId||saved.buddyId===r.buddyId))||importedPaid(s,r)
}
function paidAdjustment(s,a){return s.slips.some(sl=>sl.paid&&slipCovers(sl,a)&&(sl.adjustments||[]).some(x=>x.id===a.id&&x.amount===a.amount))}
function payroll(s,bid,start,end,cid){
 const b=find(s.buddies,bid);if(!b)return {rows:[],adjustments:[],hours:0,basic:0,earned:0,net:0,future:0,adjust:0,deduction:0};
 const rows=payRows(s,bid,start,end,cid),adjustments=s.adjustments.filter(a=>a.buddyId===bid&&a.date>=start&&a.date<=end&&(!cid||cid==="all"||a.campaignId===cid));
 let basic=0,future=0;const lunchUsed=new Map(),daily=new Set(),planned=new Map();
 const shifts=s.shifts.filter(x=>x.buddyId===bid&&x.kind==="work"&&x.date>=start&&x.date<=end).slice().sort((a,b)=>a.date.localeCompare(b.date)||a.start.localeCompare(b.start)||a.id.localeCompare(b.id));
 for(const sh of shifts){
  const c=find(s.campaigns,sh.campaignId),span=validWorkSpans([sh])[0];if(!c||!span)continue;
  const [a,z]=span,key=campaignDayKey(sh.date,sh.campaignId),previous=planned.get(key)||[],work=Math.max(0,(z-a)/60000-overlapMinutes(a,z,previous));
  const lunch=Math.min(work,Math.max(0,lunchBudget(dayCampaignShifts(s,bid,sh.date,sh.campaignId))-(lunchUsed.get(key)||0))),min=Math.max(0,work-lunch);
  planned.set(key,[...previous,span]);lunchUsed.set(key,(lunchUsed.get(key)||0)+lunch);
  const rate=sh.legacyRate??getRate(s,b,c),type=sh.legacyRateType??c.type,payKey=type==="shift"?key+":"+sh.id:key,amount=type==="hourly"?min*rate/60:min>0&&!daily.has(payKey)?rate:0;
  if(min>0)daily.add(payKey);
  if(!cid||cid==="all"||sh.campaignId===cid){basic+=amount;if(sh.date>dateKey())future+=amount}
 }
 const earned=round(rows.reduce((a,r)=>a+r.amount,0)),adjust=round(adjustments.reduce((a,r)=>a+r.amount,0));const snapshots=paidRowSnapshots(s,bid);
 const paid=round(rows.filter(r=>paidEarning(s,r,snapshots)).reduce((sum,r)=>sum+r.amount,0));
 // Paid adjustments count only when the paid statement contains the exact
 // adjustment ID and amount. Historical payment status is never guessed.
 const paidAdjust=round(adjustments.filter(a=>paidAdjustment(s,a)).reduce((sum,r)=>sum+r.amount,0));
 return {rows,adjustments,hours:rows.reduce((a,r)=>a+r.hours,0),basic:round(basic),future:round(future),earned,adjust,paid,paidAdjust,unpaidEarnings:round(earned-paid),unpaidNet:round(earned+adjust-paid-paidAdjust),net:round(earned+adjust),deduction:round(Math.max(0,basic-future-earned))}

}
// Each assigned campaign has its own current pay cycle. A combined total is
// a sum of these separate periods, never a single guessed semi-monthly window.
function currentPayroll(s,bid,date=dateKey(),cid="all"){
 const b=find(s.buddies,bid),cycles=(b?.campaigns||[]).filter(id=>cid==="all"||cid===id).map(id=>{
  const c=find(s.campaigns,id);if(!c)return null;const period=campaignPeriod(c,date),range=period.range;
  return {campaignId:id,...period,...payroll(s,bid,...range,id)}
 }).filter(Boolean);
 const out={cycles,rows:cycles.flatMap(x=>x.rows).sort((a,b)=>a.date.localeCompare(b.date)||a.in.localeCompare(b.in)),adjustments:cycles.flatMap(x=>x.adjustments)};
 for(const k of ["hours","basic","future","earned","adjust","paid","paidAdjust","unpaidEarnings","unpaidNet","net","deduction"]){const value=cycles.reduce((sum,c)=>sum+(c[k]||0),0);out[k]=k==="hours"?value:round(value)}
 return out
}
// Deductions use the existing signed adjustment ledger: amounts remain backward compatible.
// Schedule clipboard contains only planned shift fields and never copies attendance,
 // legacy rate overrides, payroll snapshots, or imported record identifiers.
function scheduleTemplate(rows){return rows.map(x=>({campaignId:x.campaignId,start:x.start,end:x.end,kind:x.kind}))}
function pasteSchedule(s,bid,date,template){
 assert(s.mode==="admin","Only administrators can paste schedules.");
 assert(validDate(date)&&Array.isArray(template)&&template.length>0&&template.length<=100,"Copy one or more shifts first.");
 const pending=[];let skipped=0,overlapping=0;
 for(const row of scheduleTemplate(template)){
  checkCampaign(s,bid,row.campaignId);assert(validTime(row.start)&&validTime(row.end)&&["work","off","leave"].includes(row.kind),"The copied schedule contains an invalid shift.");
  const n={id:id(),buddyId:bid,date,...row},existing=[...s.shifts,...pending].filter(x=>x.buddyId===bid);
  if(existing.some(x=>x.date===date&&x.campaignId===n.campaignId&&x.kind===n.kind&&x.start===n.start&&x.end===n.end)){skipped++;continue}
  assert(!s.slips.some(sl=>sl.paid&&slipCovers(sl,n)),"The destination belongs to a paid statement. Choose an unpaid date.");
  assert(!s.punches.some(p=>p.buddyId===bid&&p.date===date&&p.campaignId===n.campaignId),"Attendance already exists for this campaign on the destination date. Edit the schedule manually if needed.");
  const span=n.kind==="work"?shiftSpan(n):null;
  assert(n.kind!=="work"||span.every(Number.isFinite)&&span[1]>span[0],"A pasted shift time does not exist in Eastern Time on the destination date.");
  let overlaps=false;
  for(const e of existing){
   if(e.date===date&&e.campaignId===n.campaignId&&(n.kind!=="work"||e.kind!=="work"))throw Error("The destination already has a conflicting work, leave or day-off entry. Existing schedules were kept.");
   if(span&&e.kind==="work"&&e.date>=dayAdd(date,-1)&&e.date<=dayAdd(date,1)){
    const ex=shiftSpan(e);if(ex.every(Number.isFinite)&&Math.min(span[1],ex[1])>Math.max(span[0],ex[0]))overlaps=true;
   }
  }
  if(overlaps)overlapping++;
  pending.push(n)
 }
 s.shifts.push(...pending);return {added:pending.length,skipped,overlapping,shifts:pending}
}
function adjustmentTotals(rows=[]){
 const bonuses=round(rows.reduce((n,a)=>n+Math.max(0,Number(a.amount)||0),0));
 const deductions=round(rows.reduce((n,a)=>n+Math.max(0,-(Number(a.amount)||0)),0));
 return {bonuses,deductions,adjust:round(bonuses-deductions)}
}
function adjustmentLocked(s,a){return !!a&&s.slips.some(sl=>sl.paid&&(slipCovers(sl,a)||(sl.adjustments||[]).some(x=>x.id===a.id)))}
function saveAdjustment(s,f){
 assert(s.mode==="admin","Only administrators can modify payroll adjustments.");
 const old=f.id?find(s.adjustments,f.id):null;assert(!f.id||old,"Adjustment not found.");
 assert(!adjustmentLocked(s,old),"This adjustment belongs to a paid statement and is locked.");
 checkCampaign(s,f.buddyId,f.campaignId);assert(validDate(f.date),"Choose a valid work date.");
 const amount=Number(f.amount),exchange=f.currency==="USD"?Number(f.exchange):1,reason=String(f.reason||"").trim();
 assert(["bonus","deduction"].includes(f.kind),"Choose a bonus or deduction.");
 assert(reason&&reason.length<=1000,"Enter a description (up to 1,000 characters).");
 assert(Number.isFinite(amount)&&amount>0&&Number.isFinite(exchange)&&exchange>0,"Enter a positive amount and valid exchange rate.");
 const value=round(amount*exchange);assert(Number.isFinite(value)&&value>0&&value<=999999999,"Enter a valid amount of at least ₱0.01.");
 const n={...old,id:old?.id||id(),buddyId:f.buddyId,campaignId:f.campaignId,date:f.date,amount:f.kind==="deduction"?-value:value,reason,updatedAt:iso()};
 assert(!adjustmentLocked(s,n),"This date is covered by a paid statement. Choose an unpaid date.");
 upsert(s.adjustments,n);return n
}
function removeAdjustment(s,id){assert(s.mode==="admin","Only administrators can modify payroll adjustments.");const a=find(s.adjustments,id);assert(a,"Adjustment not found.");assert(!adjustmentLocked(s,a),"This adjustment belongs to a paid statement and is locked.");s.adjustments=s.adjustments.filter(x=>x.id!==id);return a}
// New statements are strictly one campaign, one canonical period, and only unpaid lines.
function campaignStatementData(s,bid,cid,start,end){
 const p=payroll(s,bid,start,end,cid),snapshots=paidRowSnapshots(s,bid);
 const rows=p.rows.filter(r=>r.out&&!paidEarning(s,r,snapshots)),adjustments=p.adjustments.filter(a=>!paidAdjustment(s,a));
 const earned=round(rows.reduce((n,r)=>n+r.amount,0)),adjust=round(adjustments.reduce((n,a)=>n+a.amount,0));
 return {rows,adjustments,hours:rows.reduce((n,r)=>n+r.hours,0),basic:p.basic,earned,adjust,net:round(earned+adjust),cycleNet:p.net,cyclePaid:round(p.paid+p.paidAdjust)}
}
function generateCampaignSlip(s,bid,cid,date){
 assert(s.mode==="admin","Only administrators can generate payslips.");
 const b=find(s.buddies,bid),c=find(s.campaigns,cid);assert(b&&c&&cid!=="all","Choose one Buddy and campaign.");
 const period=campaignPeriod(c,date),{start,end,dueDate}=period,p=campaignStatementData(s,bid,cid,start,end);
 assert(b.campaigns.includes(cid)||p.rows.length||p.adjustments.length,"This campaign is not assigned and has no outstanding records.");
 assert(p.rows.length||p.adjustments.length,"There are no outstanding records for this campaign cutoff.");
 const exact=s.slips.filter(x=>x.campaignStatement===true&&x.buddyId===bid&&x.campaignId===cid&&x.start===start&&x.end===end&&!x.paid);
 const old=exact[0];
 assert(exact.length<=1,"Multiple draft statements need review before creating another.");
 const slip={id:old?.id||id(),campaignStatement:true,buddyId:bid,campaignId:cid,start,end,dueDate,createdAt:old?.createdAt||iso(),...p,previouslyPaid:0,unpaidNet:p.net,paid:false,sent:old?.sent||false,updatedAt:iso()};
 upsert(s.slips,slip);return slip
}
function campaignStatementSignature(rows){
 return JSON.stringify((rows||[]).map(x=>[x.id,x.buddyId||"",x.campaignId,x.date,Number(x.amount),Number(x.hours)||0,x.reason||"",x.in||"",x.out||""]).sort((a,b)=>String(a[0]).localeCompare(String(b[0]))))
}
function recordCampaignPayment(s,slipId,date=dateKey()){
 assert(s.mode==="admin","Only administrators can record payments.");
 const sl=find(s.slips,slipId);assert(sl?.campaignStatement===true&&sl.campaignId!=="all"&&!sl.paid,"Choose an unpaid, campaign-specific statement.");
 assert(validDate(date)&&date>=sl.end,"The cutoff has not ended yet.");
 assert(!s.punches.some(p=>p.buddyId===sl.buddyId&&p.campaignId===sl.campaignId&&p.date>=sl.start&&p.date<=sl.end&&!p.out),"There is a missing clock-out in this period. Resolve it before recording payment.");
 assert(!statementReview(s,sl).changed,"Refresh this statement before recording payment.");
 assert(!(sl.rows||[]).some(r=>r.flag==="Unscheduled · review"||r.flag==="Check schedule"),"Resolve attendance without a valid schedule before recording payment.");
 assert(sl.net>0,"There is no positive amount remaining to pay.");
 sl.paid=true;sl.paidDate=date;sl.updatedAt=iso();return sl
}
function statementReview(s,slip){
 if(slip.campaignStatement===true){
  const p=campaignStatementData(s,slip.buddyId,slip.campaignId,slip.start,slip.end);
  const c=find(s.campaigns,slip.campaignId),period=c?campaignPeriod(c,slip.start):null;
  const periodChanged=!period||period.start!==slip.start||period.end!==slip.end||period.dueDate!==slip.dueDate;
  return {net:p.net,hours:p.hours,unpaidNet:p.net,difference:round(p.net-slip.net),changed:periodChanged||Math.abs(p.net-slip.net)>.005||Math.abs(p.hours-slip.hours)>.005||campaignStatementSignature(p.rows)!==campaignStatementSignature(slip.rows)||campaignStatementSignature(p.adjustments)!==campaignStatementSignature(slip.adjustments)}
 }
 const p=payroll(s,slip.buddyId,slip.start,slip.end,slip.campaignId);
 const signature=xs=>JSON.stringify((xs||[]).map(x=>[x.id,x.buddyId||slip.buddyId,x.campaignId,x.date,Number(x.amount),x.reason||""]).sort((a,b)=>String(a[0]).localeCompare(String(b[0]))));
 return {net:p.net,hours:p.hours,unpaidNet:p.unpaidNet,difference:round(p.net-slip.net),changed:Math.abs(p.net-slip.net)>.005||Math.abs(p.hours-slip.hours)>.005||signature(p.adjustments)!==signature(slip.adjustments)}
}
function addAudit(s,actor,action,detail,before=null,after=null){s.audit.unshift({id:id(),at:iso(),actor,action,detail,before,after});s.audit=s.audit.slice(0,3000)}
function currentStatus(s,b,now=new Date()){const d=dateKey(now);let clock=s.punches.find(p=>p.buddyId===b.id&&!p.out&&!p.legacyMissingOut);if(clock){let shift=s.shifts.find(x=>x.buddyId===b.id&&x.campaignId===clock.campaignId&&x.date===clock.date&&x.kind==="work");return shift&&+new Date(clock.in)>shiftSpan(shift)[0]+300000?"Clocked in late":"On the clock"}let shifts=s.shifts.filter(x=>x.buddyId===b.id&&x.date===d);if(s.punches.some(p=>p.buddyId===b.id&&p.date===d&&p.out))return "Done today";if(shifts.some(x=>x.kind==="leave"))return "On leave";let work=shifts.filter(x=>x.kind==="work").sort((a,b)=>a.start.localeCompare(b.start));if(!work.length)return "Off today";return +now>shiftSpan(work[0])[0]+300000?"Late / absent":"Not in yet"}
function checkCampaign(s,bid,cid){let b=find(s.buddies,bid),c=find(s.campaigns,cid);assert(b&&b.active,"Choose an active Buddy.");assert(c&&b.campaigns.includes(cid),"Select an assigned campaign.");return [b,c]}
function clockIn(s,bid,cid,now=new Date()){const [b,c]=checkCampaign(s,bid,cid);assert(!s.punches.some(p=>p.buddyId===bid&&!p.out&&!p.legacyMissingOut),"Clock out of your active shift first.");let d=dateKey(now);let overnight=s.shifts.find(x=>x.buddyId===bid&&x.campaignId===cid&&x.date===dayAdd(d,-1)&&x.kind==="work"&&+now>=shiftSpan(x)[0]&&+now<shiftSpan(x)[1]);if(overnight)d=overnight.date;const p={id:id(),buddyId:bid,campaignId:cid,date:d,in:now.toISOString(),out:null,rate:s.shifts.find(x=>x.buddyId===bid&&x.campaignId===cid&&x.date===d&&x.kind==="work")?.legacyRate??getRate(s,b,c),type:s.shifts.find(x=>x.buddyId===bid&&x.campaignId===cid&&x.date===d&&x.kind==="work")?.legacyRateType??c.type,source:s.mode==="buddy"?"buddy-device":"local",updatedAt:iso()};s.punches.push(p);return p}
function clockOut(s,bid,now=new Date()){const p=s.punches.find(x=>x.buddyId===bid&&!x.out&&!x.legacyMissingOut);assert(p,"You are not clocked in.");assert(+now>=+new Date(p.in),"Device time is before your clock-in.");p.out=now.toISOString();p.updatedAt=iso();return p}
function savePunch(s,form){let [b,c]=checkCampaign(s,form.buddyId,form.campaignId);assert(validDate(form.date)&&validTime(form.start)&&(!form.end||validTime(form.end)),"Enter valid punch dates and times.");let a=at(form.date,form.start),z=form.end?at(form.date,form.end):null;if(z&&z<=a)z=at(dayAdd(form.date,1),form.end);assert(Number.isFinite(+a)&&(!z||Number.isFinite(+z)),"Time falls in the daylight-saving gap. Choose a valid Eastern time.");let old=find(s.punches,form.id);assert(!old?.legacyPay&&!paidRowSnapshots(s,b.id).has(old?.id),"Imported source and paid punches are locked. Record a separate adjustment or correction if needed.");
 assert(!s.punches.some(p=>p.id!==form.id&&!p.legacyMissingOut&&p.buddyId===b.id&&+new Date(p.in)<(z?+z:Infinity)&&(p.out?+new Date(p.out):Infinity)>+a),"The punch overlaps another time record.");
 const p={...(old?.legacyMissingOut?{legacySourceId:old.legacySourceId,legacyDate:old.legacyDate,legacyTimeZone:old.legacyTimeZone,legacyOriginalIn:old.in,legacyMissingOut:!z}:{}),id:form.id||id(),buddyId:b.id,campaignId:c.id,date:form.date,in:a.toISOString(),out:z?.toISOString()||null,rate:old?.campaignId===c.id?old.rate:getRate(s,b,c),type:old?.campaignId===c.id?old.type:c.type,edited:true,source:"admin",updatedAt:iso()};upsert(s.punches,p);return p}
function generateSlip(s,bid,start,end,cid="all"){assert(validDate(start)&&validDate(end)&&start<=end,"Choose a valid pay period.");const b=find(s.buddies,bid);assert(b,"Choose a Buddy.");if(cid!=="all")assert(b.campaigns.includes(cid),"Campaign not assigned.");const exact=s.slips.filter(x=>x.buddyId===bid&&x.start===start&&x.end===end&&x.campaignId===cid),old=exact.find(x=>!x.legacyImported);assert(!exact.some(x=>x.paid),"Paid payslips are locked. Review source figures separately.");const p=payroll(s,bid,start,end,cid);const slip={id:old?.id||id(),buddyId:bid,campaignId:cid,start,end,dueDate:cid==="all"?null:dayAdd(end,find(s.campaigns,cid)?.delay||0),createdAt:iso(),hours:p.hours,basic:p.basic,earned:p.earned,adjust:p.adjust,net:p.net,previouslyPaid:p.paid+p.paidAdjust,unpaidNet:p.unpaidNet,rows:p.rows,adjustments:p.adjustments,paid:false,sent:old?.sent||false,updatedAt:iso()};upsert(s.slips,slip);return slip}
// Campaign-specific metric definitions, with historical weights kept on each daily report.
const metricNumber=n=>typeof n==="number"&&Number.isFinite(n)&&n>=0&&n<=1000000;
const metricRound=n=>Math.round((n+Number.EPSILON)*100)/100;
const metricItemId=x=>typeof x==="string"&&/^[A-Za-z0-9_-]{1,80}$/.test(x);
function metricPreset(c){
 const label=String(c?.name||"").trim().toLowerCase().replace(/^project\s+/,"");
 let base={enabled:true,prompt:true,unit:"items",dailyTarget:null,weeklyTarget:null,workingDays:5};
 const item=(id,label,weight=1)=>({id,label,weight,active:true});
 if(label==="curbside")return {...base,unit:"points",dailyTarget:3,weeklyTarget:15,items:[item("direct-email","Direct email address",1),item("general-email","General email address",0.2),item("in-person-flyer","In-person flyer",0.1)]};
 if(label==="clearwater")return {...base,unit:"live transfers",items:[item("live-transfer","Live transfers")]};
 if(["glow","fountain"].includes(label))return {...base,unit:"emails",items:[item("emails-sent","Emails sent")]};
 let goal=Number(c?.goal)||0,period=c?.goalType;return {...base,enabled:goal>0&&["day","week"].includes(period),dailyTarget:period==="day"&&goal>0?goal:null,weeklyTarget:period==="week"&&goal>0?goal:null,items:[item("legacy-count",String(c?.metric||"Tasks completed").slice(0,80))]};
}
function metricConfig(c){return c?.metricConfig||metricPreset(c)}
function validateMetricConfig(cfg){
 assert(cfg&&typeof cfg.enabled==="boolean"&&typeof cfg.prompt==="boolean"&&typeof cfg.unit==="string"&&cfg.unit.trim()&&cfg.unit.length<=40,"Invalid metric settings.");
 assert([cfg.dailyTarget,cfg.weeklyTarget].every(n=>n===null||metricNumber(n)&&n>0)&&Number.isInteger(cfg.workingDays)&&cfg.workingDays>=1&&cfg.workingDays<=7,"Invalid metric targets.");
 assert(Array.isArray(cfg.items)&&cfg.items.length<=40&&cfg.items.every(x=>metricItemId(x.id)&&typeof x.label==="string"&&x.label.trim()&&x.label.length<=80&&metricNumber(x.weight)&&x.weight<=1000&&metricRound(x.weight)===x.weight&&typeof x.active==="boolean")&&new Set(cfg.items.map(x=>x.id)).size===cfg.items.length&&(!cfg.enabled||cfg.items.some(x=>x.active)),"Invalid metric fields. Enable at least one field.");
 return cfg;
}
const dailyMetricId=(bid,cid,d)=>"daily:"+bid+":"+cid+":"+d;
const isDailyMetric=r=>r?.kind==="daily";
function dailyMetric(s,bid,cid,d){return s.metrics.find(r=>isDailyMetric(r)&&r.buddyId===bid&&r.campaignId===cid&&r.date===d)}
function metricFields(c,old){return old?.entries?.map(x=>({id:x.id,label:x.label,weight:x.weight,active:true}))||metricConfig(c).items.filter(x=>x.active)}
function metricWeek(d){return rangeFor(d,"weekly")}
function metricTotals(s,bid,cid,start,end,unit){
 const rows=s.metrics.filter(r=>r.buddyId===bid&&r.campaignId===cid&&r.date>=start&&r.date<=end&&isDailyMetric(r)&&(!unit||r.name===unit));
 return {value:metricRound(rows.reduce((sum,r)=>sum+r.value,0)),days:new Set(rows.map(r=>r.date)).size,rows};
}
function validDailyMetric(r){
 return isDailyMetric(r)&&validDate(r.date)&&typeof r.buddyId==="string"&&typeof r.campaignId==="string"&&r.id===dailyMetricId(r.buddyId,r.campaignId,r.date)&&typeof r.name==="string"&&r.name.trim()&&r.name.length<=40&&Array.isArray(r.entries)&&r.entries.length>0&&r.entries.length<=40&&new Set(r.entries.map(x=>x.id)).size===r.entries.length&&r.entries.every(x=>metricItemId(x.id)&&typeof x.label==="string"&&x.label.trim()&&x.label.length<=80&&metricNumber(x.weight)&&x.weight<=1000&&metricRound(x.weight)===x.weight&&Number.isSafeInteger(x.count)&&x.count>=0&&x.count<=1000000)&&r.value===metricRound(r.entries.reduce((sum,x)=>sum+x.count*x.weight,0));
}
function makeDailyMetric(s,bid,cid,d,counts,{allowArchived=false}={}){
 const [,c]=checkCampaign(s,bid,cid);assert(validDate(d)&&d<=dateKey(),"Choose a valid work date, no later than today.");
 const old=dailyMetric(s,bid,cid,d),cfg=metricConfig(c);
 validateMetricConfig(cfg);assert(old||cfg.enabled||allowArchived&&c.metricConfig,"Metrics are not enabled for this campaign.");
 assert(counts&&typeof counts==="object"&&!Array.isArray(counts),"Enter the daily counts.");
 const fields=old?metricFields(c,old):cfg.items.filter(x=>x.active||allowArchived&&Object.hasOwn(counts,x.id));
 assert(fields.length>0,"No metric fields configured.");
 const known=new Set(fields.map(x=>x.id));assert(Object.keys(counts).every(x=>known.has(x)),"Metric fields changed. Open the report again.");
 const entries=fields.map(x=>{let count=Object.hasOwn(counts,x.id)?counts[x.id]:0;assert(Number.isSafeInteger(count)&&count>=0&&count<=1000000,"Enter whole nonnegative counts, up to 1,000,000.");return {id:x.id,label:x.label,weight:x.weight,count}});
 const report={id:dailyMetricId(bid,cid,d),kind:"daily",buddyId:bid,campaignId:cid,date:d,name:old?.name||cfg.unit,value:metricRound(entries.reduce((sum,x)=>sum+x.count*x.weight,0)),entries,updatedAt:iso()};
 assert(validDailyMetric(report),"Invalid daily metric report.");upsert(s.metrics,report);return report;
}

const arrays=["campaigns","buddies","shifts","punches","requests","adjustments","slips","messages","metrics","events","audit","notes"];
function validateState(s){assert(s&&s.schema===VERSION&&typeof s.workspaceId==="string"&&["admin","buddy"].includes(s.mode),"Unsupported backup version or file type.");for(const k of arrays){assert(Array.isArray(s[k]),"Invalid backup: "+k);assert(s[k].length<=100000,"Backup too large.");assert(s[k].every(r=>r&&typeof r.id==="string"),"Invalid record in "+k);assert(new Set(s[k].map(r=>r.id)).size===s[k].length,"Duplicate IDs in "+k)}
 assert(s.owner&&typeof s.owner.name==="string"&&s.settings&&typeof s.settings==="object"&&s.qr&&typeof s.qr==="object","Invalid workspace settings.");assert(s.buddies.every(b=>typeof b.name==="string"&&Array.isArray(b.campaigns)&&Number.isFinite(b.limit)&&b.limit>=0&&b.limit<=24),"Invalid Buddy records.");
 assert(s.campaigns.every(c=>typeof c.name==="string"&&Number.isFinite(c.rate)&&c.rate>=0&&["hourly","daily","shift"].includes(c.type)),"Invalid campaign records.");for(const c of s.campaigns)if(c.metricConfig)validateMetricConfig(c.metricConfig);
 assert(s.shifts.every(x=>validDate(x.date)&&validTime(x.start)&&validTime(x.end)&&["work","leave","off"].includes(x.kind)),"Invalid shifts.");
 assert(s.punches.every(p=>validDate(p.date)&&validDateTime(p.in)&&(p.out===null||validDateTime(p.out)&&+new Date(p.out)>=+new Date(p.in))),"Invalid punch times.");
 assert(s.adjustments.every(a=>validDate(a.date)&&Number.isFinite(a.amount)),"Invalid adjustments.");
 assert(s.slips.every(a=>validDate(a.start)&&validDate(a.end)&&Number.isFinite(a.net)&&Array.isArray(a.rows)&&a.rows.every(r=>validDate(r.date)&&Number.isFinite(r.amount)&&Number.isFinite(r.hours))&&Array.isArray(a.adjustments)&&a.adjustments.every(r=>validDate(r.date)&&Number.isFinite(r.amount))),"Invalid payslips.");assert(s.messages.every(x=>typeof x.from==="string"&&typeof x.to==="string"&&typeof x.body==="string"&&validDateTime(x.at)),"Invalid messages.");assert(s.metrics.every(x=>isDailyMetric(x)?validDailyMetric(x):validDate(x.date)&&Number.isFinite(x.value)),"Invalid metrics.");assert(s.requests.every(x=>validDate(x.date)&&typeof x.note==="string"&&["Pending","Approved","Declined","Withdrawn"].includes(x.status)),"Invalid requests.");assert(s.events.every(x=>validDate(x.date)&&typeof x.title==="string"),"Invalid events.");assert(s.audit.every(x=>validDateTime(x.at)&&typeof x.action==="string"),"Invalid audit log.");
 if(s.mode==="buddy")assert(s.buddies.length===1&&s.buddies[0].id===s.selfId,"Invalid Buddy workspace.");
 return normalizeEastern(s)}
function backup(s){return {format:"buddyhub-backup",version:VERSION,exportedAt:iso(),state:s}}
function restore(p){assert(p?.format==="buddyhub-backup"&&p.version===VERSION,"This is not a BuddyHub backup file.");return validateState(p.state)}
function buddyPacket(s,bid){
 assert(s.mode==="admin","Only the admin workspace can create a Buddy package.");const b=find(s.buddies,bid);assert(b,"Buddy not found.");const target=empty(s.owner.name);target.workspaceId=s.workspaceId;target.mode="buddy";target.selfId=bid;target.buddies=[structuredClone(b)];target.campaigns=s.campaigns.filter(c=>b.campaigns.includes(c.id));target.contacts=s.buddies.filter(x=>x.active&&x.id!==bid).map(x=>({id:x.id,name:x.name}));target.seats=s.seatVisible?s.buddies.filter(x=>x.active&&x.seat).map(x=>({id:x.id,name:x.name,seat:x.seat})):[];for(const k of ["shifts","punches","requests","adjustments","metrics"])target[k]=s[k].filter(r=>r.buddyId===bid);target.slips=s.slips.filter(r=>r.buddyId===bid&&(r.sent||r.paid||r.legacyImported));
 const referenced=new Set([...b.campaigns,...["shifts","punches","adjustments","slips"].flatMap(k=>target[k].map(r=>r.campaignId))]);
 target.campaigns=s.campaigns.filter(c=>referenced.has(c.id));
 target.messages=s.messages.filter(m=>m.to==="team"||m.from===bid||m.to===bid);target.qr=s.qr[bid]?{[bid]:s.qr[bid]}:{};target.updatedAt=iso();target.demo=s.demo;return {format:"buddyhub-buddy-package",version:VERSION,exportedAt:iso(),state:target}}
function enterBuddy(p,old){assert(p?.format==="buddyhub-buddy-package"&&p.version===VERSION,"Choose a Buddy package from your admin.");const next=validateState(p.state);assert(next.mode==="buddy","Invalid Buddy package.");
 if(old?.mode==="buddy"&&old.workspaceId===next.workspaceId&&old.selfId===next.selfId){for(const k of ["punches","requests","metrics","messages"]){for(const r of old[k]){let current=find(next[k],r.id);if(!current)next[k].push(r);else if(k==="punches"&&!current.edited&&!current.out&&r.out)upsert(next[k],r)}}next.notes=old.notes;next.events=old.events;next.settings=old.settings}
 return next
}
function outgoing(s,bid){assert(s.mode==="buddy"||s.buddies.some(b=>b.id===bid),"Buddy not found.");const who=s.mode==="buddy"?s.selfId:bid;return {format:"buddyhub-buddy-submission",version:VERSION,workspaceId:s.workspaceId,buddyId:who,exportedAt:iso(),punches:s.punches.filter(r=>r.buddyId===who&&!r.edited),requests:s.requests.filter(r=>r.buddyId===who&&["Pending","Withdrawn"].includes(r.status)),metrics:s.metrics.filter(r=>r.buddyId===who),messages:s.messages.filter(m=>m.from===who)}}
function mergeSubmission(s,p){
 assert(s.mode==="admin"&&p?.format==="buddyhub-buddy-submission"&&p.version===VERSION&&p.workspaceId===s.workspaceId,"This submission is from a different workspace or has the wrong format.");const b=find(s.buddies,p.buddyId);assert(b?.active,"Buddy is not active in your workspace.");
 const counts={punches:0,requests:0,metrics:0,messages:0,skipped:0};for(const key of ["punches","requests","metrics","messages"])assert(Array.isArray(p[key])&&p[key].length<=20000,"Invalid submission records.");
 for(const r of p.punches){const c=find(s.campaigns,r.campaignId);if(!r||typeof r.id!=="string"||r.buddyId!==b.id||!c||!b.campaigns.includes(c.id)||!validDate(r.date)||!validDateTime(r.in)||(r.out!==null&&(!validDateTime(r.out)||+new Date(r.out)<+new Date(r.in)))){counts.skipped++;continue}let old=find(s.punches,r.id);if(old&&(old.buddyId!==b.id||old.edited||old.out||old.in!==r.in||old.campaignId!==r.campaignId||old.date!==r.date)){counts.skipped++;continue}if(old&&!r.out)continue;let newp={id:r.id,buddyId:b.id,campaignId:c.id,date:r.date,in:r.in,out:r.out,rate:old?.rate??getRate(s,b,c),type:old?.type??c.type,source:"imported",updatedAt:iso()};upsert(s.punches,newp);counts.punches++}
 for(const r of p.requests){if(!r||typeof r.id!=="string"||r.buddyId!==b.id||!b.campaigns.includes(r.campaignId)||!validDate(r.date)||!["Pending","Withdrawn"].includes(r.status)||!["Fix punch","Different hours","Add shift","Day off","Time off"].includes(r.type)||typeof r.note!=="string"){counts.skipped++;continue}if(["Fix punch","Different hours","Add shift"].includes(r.type)&&(!validTime(r.start)||!validTime(r.end))){counts.skipped++;continue}let old=find(s.requests,r.id);if(old&&(old.buddyId!==b.id||old.status!=="Pending"||r.status!=="Withdrawn"))continue;upsert(s.requests,{id:r.id,buddyId:b.id,campaignId:r.campaignId,date:r.date,type:r.type,start:r.start,end:r.end,note:r.note.slice(0,2000),status:r.status,updatedAt:iso()});counts.requests++}
 for(const r of p.metrics){if(isDailyMetric(r)){try{assert(r.buddyId===b.id&&validDailyMetric(r),"Invalid report.");makeDailyMetric(s,b.id,r.campaignId,r.date,Object.fromEntries(r.entries.map(x=>[x.id,x.count])),{allowArchived:true});counts.metrics++}catch{counts.skipped++}continue}if(!r||typeof r.id!=="string"||r.buddyId!==b.id||!validDate(r.date)||!b.campaigns.includes(r.campaignId)||!Number.isFinite(r.value)||r.value<0){counts.skipped++;continue}let old=find(s.metrics,r.id);if(old&&old.buddyId!==b.id)continue;upsert(s.metrics,{id:r.id,buddyId:b.id,campaignId:r.campaignId,date:r.date,name:String(r.name||"Metric").slice(0,80),value:r.value,updatedAt:iso()});counts.metrics++}
 for(const r of p.messages){if(!r||typeof r.id!=="string"||r.from!==b.id||!["team","admin",...s.buddies.map(x=>x.id)].includes(r.to)||!validDateTime(r.at)||typeof r.body!=="string"||find(s.messages,r.id))continue;s.messages.push({id:r.id,from:b.id,to:r.to,body:r.body.slice(0,5000),at:r.at,badge:r.badge?String(r.badge).slice(0,60):undefined});counts.messages++}
 addAudit(s,s.owner.name,"Import Buddy submission",b.name+" · "+JSON.stringify(counts));return counts
}
// Only small, canvas-generated JPEG thumbnails are shared; never accept arbitrary image URLs or SVG.
function validProfilePhoto(v){
 if(typeof v!=="string"||v.length>26000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(v))return false;
 try{
  const base=v.slice(23);if(base.length%4!==0)return false;const b=atob(base);
  const u=i=>b.charCodeAt(i);if(b.length<32||u(0)!==255||u(1)!==216||u(b.length-2)!==255||u(b.length-1)!==217)return false;
  // Check the actual frame header before any image is rendered: a small square raster only.
  for(let i=2;i+3<b.length;){
   if(u(i++)!==255)return false;while(i<b.length&&u(i)===255)i++;const marker=u(i++);
   if(marker===218||marker===217)return false;
   if(marker===0||marker===216||marker>=208&&marker<=215)return false;
   const len=u(i)*256+u(i+1);if(len<2||i+len>b.length)return false;
   if(marker===192||marker===194){if(len<8||u(i+2)!==8)return false;const h=u(i+3)*256+u(i+4),w=u(i+5)*256+u(i+6);return w===h&&w>=96&&w<=256;}
   i+=len;
  }
 }catch{}
 return false;
}
const api={validProfilePhoto,metricPreset,metricConfig,validateMetricConfig,metricRound,dailyMetricId,isDailyMetric,dailyMetric,metricFields,metricWeek,metricTotals,validDailyMetric,makeDailyMetric,VERSION,STORAGE_KEY,PREVIOUS_KEY,TZ,normalizeEastern,id,iso,dateKey,timeKey,at,dayAdd,fmtDate,shortDate,fmtTime,weekday,money,round,initials,hour,validDate,validTime,validDateTime,assert,rangeFor,campaignPayPolicy,campaignPeriod,campaignPeriods,shiftSpan,overlapMinutes,empty,seed,find,upsert,getRate,scheduledMinutes,plannedPayableMinutes,payRows,payroll,currentPayroll,campaignStatementData,generateCampaignSlip,recordCampaignPayment,statementReview,scheduleTemplate,pasteSchedule,adjustmentTotals,adjustmentLocked,saveAdjustment,removeAdjustment,paidRowSnapshots,addAudit,currentStatus,checkCampaign,clockIn,clockOut,savePunch,generateSlip,validateState,backup,restore,buddyPacket,enterBuddy,outgoing,mergeSubmission};
global.BuddyCore=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:window);

const C=globalThis.BuddyCore, te=new TextEncoder(), td=new TextDecoder();
const enc=s=>te.encode(s), b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4)),c=>c.charCodeAt(0));
const rnd=n=>crypto.getRandomValues(new Uint8Array(n));
const sha=async s=>b64(await crypto.subtle.digest('SHA-256',enc(s)));
const eq=(a,b)=>{a=String(a);b=String(b);let r=a.length^b.length;for(let i=0;i<Math.max(a.length,b.length);i++)r|=(a.charCodeAt(i)||0)^(b.charCodeAt(i)||0);return r===0};
const fail=(status,message)=>{throw Object.assign(Error(message),{status})};
const requireThat=(ok,message,status=400)=>{if(!ok)fail(status,message)};
const now=()=>Date.now(), iso=()=>new Date().toISOString();
const db=(e,s,...args)=>e.DB.prepare(s).bind(...args);
const one=(e,s,...args)=>db(e,s,...args).first();
const all=async(e,s,...args)=>(await db(e,s,...args).all()).results;
const run=(e,s,...args)=>db(e,s,...args).run();
const changed=r=>r.meta?.changes===1;
const cleanName=s=>{const u=String(s||'').trim().toLowerCase();requireThat(/^[a-z0-9][a-z0-9._-]{2,39}$/.test(u),'Username must be 3–40 letters, numbers, dots, underscores or hyphens.');return u};
// The browser stretches passwords with PBKDF2-SHA256 (600,000 iterations).
// The Worker stores an HMAC-peppered verifier, not the password or client proof.
// This keeps the expensive derivation within the device, away from the free Worker CPU cap.
async function pepper(e,value){
 requireThat(typeof e.AUTH_PEPPER==='string'&&e.AUTH_PEPPER.length>=32,'Set a private AUTH_PEPPER secret in Cloudflare.',503);
 const key=await crypto.subtle.importKey('raw',enc(e.AUTH_PEPPER),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return new Uint8Array(await crypto.subtle.sign('HMAC',key,enc(value)));
}
function validProof(p){return typeof p==='string'&&/^[A-Za-z0-9_-]{43}$/.test(p)}
async function phash(e,salt,proof){requireThat(validProof(proof),'Invalid password proof.',400);return b64(await pepper(e,'buddyhub-auth-v2|'+salt+'|'+proof))}
async function credentials(e,salt,proof){requireThat(typeof salt==='string'&&/^[A-Za-z0-9_-]{22}$/.test(salt)&&un64(salt).length===16,'Invalid password salt.');return {salt,hash:await phash(e,salt,proof)}}
async function body(req){requireThat(Number(req.headers.get('content-length')||0)<=1600000,'Request too large.',413);const x=await req.text();requireThat(x.length<=1600000,'Request too large.',413);try{return JSON.parse(x)}catch{fail(400,'Invalid JSON.')}}
async function workspace(e){const row=await one(e,'SELECT rev,doc FROM workspace WHERE id=1');requireThat(row,'Run the database setup and create your admin.',503);return {rev:row.rev,state:C.normalizeEastern(JSON.parse(row.doc))}}
async function setState(e,rev,s){C.validateState(s);s.updatedAt=iso();const doc=JSON.stringify(s);requireThat(enc(doc).length<1450000,'Workspace storage limit reached; export and archive older records before adding more.',413);return changed(await run(e,'UPDATE workspace SET doc=?,rev=rev+1 WHERE id=1 AND rev=?',doc,rev))}
async function throttle(e,key,max){let bucket=Math.floor(now()/900000);let r=await db(e,'INSERT INTO throttle(key,bucket,count) VALUES(?,?,1) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN bucket=excluded.bucket THEN count+1 ELSE 1 END,bucket=excluded.bucket RETURNING count',key,bucket).first();requireThat(r.count<=max,'Too many attempts. Try again in 15 minutes.',429)}
function identity(a){return {id:a.id,username:a.username,role:a.role,forceChange:!!a.force_change}}
async function auth(req,e,{allowChange=false,skipActive=false}={}){
 const token=(req.headers.get('authorization')||'').match(/^Bearer ([A-Za-z0-9_-]{43})$/)?.[1];requireThat(token,'Please sign in.',401);
 const a=await one(e,'SELECT a.*,s.expires FROM sessions s JOIN accounts a ON a.id=s.account_id WHERE s.token_hash=?',await sha(token));
 requireThat(a&&a.expires>now()&&a.enabled,'Session expired or account disabled. Sign in again.',401);
 if(a.role==='buddy'&&!skipActive){let w=await workspace(e);requireThat(C.find(w.state.buddies,a.id)?.active,'Your Buddy account is inactive. Contact your admin.',403)}
 requireThat(allowChange||!a.force_change,'Change your temporary password first.',428);return {...a,token};
}
function admin(a){requireThat(a.role==='admin','Administrator access required.',403)}
async function session(e,a){const token=b64(rnd(32)),expires=now()+7*86400000;await run(e,'INSERT INTO sessions VALUES(?,?,?)',await sha(token),a.id,expires);return {token,expires,user:identity(a)}}
function scope(s,a){
 if(a.role==='admin'){const out=structuredClone(s);delete out._ops;delete out._notifications;return out}
 // The only Buddy data received by the browser is this server-filtered projection.
 let out=C.buddyPacket(s,a.id).state;out.events=s.events.filter(x=>x.buddyId===a.id);out.notes=s.notes.filter(x=>x.id==='vault-'+a.id);
 // Do not disclose any other Buddy's rates or private records, including audit.
 return out;
}
function same(a,b){return JSON.stringify(a??null)===JSON.stringify(b??null)}
const fields=['punches','requests','metrics','messages','events','notes'];
function applyBuddy(s,a,ops){
 const bid=a.id,b=C.find(s.buddies,bid);requireThat(b?.active,'Your account is inactive.',403);
 requireThat(Array.isArray(ops)&&ops.length<=100,'Too many changes in one request.');
 for(const ch of ops){
  const k=ch.key,id=ch.id,n=ch.after;
  requireThat(fields.includes(k)&&typeof id==='string'&&id.length<=100&&(!n||n.id===id),'Invalid Buddy change.');const old=C.find(s[k],id);
  const own=()=>requireThat(!old||old.buddyId===bid,'You cannot edit another Buddy’s records.',403);
  if(k==='punches'){
   own();requireThat(n&&n.buddyId===bid,'You cannot delete punches or change the assigned Buddy.',403);
   const inMs=Date.parse(n.in),outMs=n.out===null?null:Date.parse(n.out);requireThat(Number.isFinite(inMs)&&inMs<=now()+120000&&inMs>=now()-7*86400000&& (outMs===null||Number.isFinite(outMs)&&outMs>=inMs&&outMs<=now()+120000&&outMs-inMs<=36*3600000),'Invalid time. Offline records must be synced within seven days, and shifts cannot exceed 36 hours.');
   const c=C.find(s.campaigns,n.campaignId);
   if(old){requireThat(!old.edited&&old.in===n.in&&old.campaignId===n.campaignId&&(!old.out||old.out===n.out),'This record was changed or reviewed by your admin. Ask them to correct it.',409);if(!old.out&&n.out){old.out=new Date(outMs).toISOString();old.updatedAt=iso();old.source='buddy-device / review'};continue}
   requireThat(c&&b.campaigns.includes(c.id),'Campaign not assigned.',403);
   requireThat(!s.punches.some(p=>p.buddyId===bid&&!p.legacyMissingOut&&Date.parse(p.in)<(outMs??Infinity)&&(p.out?Date.parse(p.out):Infinity)>inMs),'Overlapping clock record; ask your admin to review.',409);
   let d=C.dateKey(new Date(inMs));const overnight=s.shifts.find(x=>x.buddyId===bid&&x.campaignId===c.id&&x.date===C.dayAdd(d,-1)&&x.kind==='work'&&inMs>=C.shiftSpan(x)[0]&&inMs<C.shiftSpan(x)[1]);if(overnight)d=overnight.date;
   s.punches.push({id,buddyId:bid,campaignId:c.id,date:d,in:new Date(inMs).toISOString(),out:outMs===null?null:new Date(outMs).toISOString(),rate:s.shifts.find(x=>x.buddyId===bid&&x.campaignId===c.id&&x.date===d&&x.kind==='work')?.legacyRate??C.getRate(s,b,c),type:s.shifts.find(x=>x.buddyId===bid&&x.campaignId===c.id&&x.date===d&&x.kind==='work')?.legacyRateType??c.type,source:'buddy-device / review',updatedAt:iso()});
  } else if(k==='requests'){
   own();requireThat(n&&n.buddyId===bid&&b.campaigns.includes(n.campaignId)&&C.validDate(n.date)&&C.validTime(n.start)&&C.validTime(n.end)&&['Fix punch','Different hours','Add shift','Day off','Time off'].includes(n.type)&&typeof n.note==='string'&&n.note.trim()&&n.note.length<=2000,'Invalid request.');
   if(old){requireThat(old.status==='Pending'&&n.status==='Withdrawn','Only pending requests may be withdrawn.',409);old.status='Withdrawn';old.updatedAt=iso()}
   else{requireThat(n.status==='Pending','New requests must be pending.');s.requests.push({id,buddyId:bid,campaignId:n.campaignId,date:n.date,type:n.type,start:n.start,end:n.end,note:n.note,status:'Pending',updatedAt:iso()})}
  } else if(k==='metrics'){
   own();requireThat(n&&n.buddyId===bid&&b.campaigns.includes(n.campaignId)&&C.validDate(n.date),'Invalid metric.');
   if(C.isDailyMetric(n)){
    requireThat(id===C.dailyMetricId(bid,n.campaignId,n.date)&&(!old||C.isDailyMetric(old))&&Array.isArray(n.entries)&&n.entries.length<=40&&new Set(n.entries.map(x=>x.id)).size===n.entries.length,'Invalid daily metric report.');
    // Never trust the submitted total or point weights. Recalculate from the admin definitions (or the original saved snapshot).
    C.makeDailyMetric(s,bid,n.campaignId,n.date,Object.fromEntries(n.entries.map(x=>[x.id,x.count])),{allowArchived:true});
   }else{
    requireThat(!C.isDailyMetric(old)&&!id.startsWith('daily:')&&Number.isFinite(n.value)&&n.value>=0&&typeof n.name==='string','Invalid legacy metric.');C.upsert(s.metrics,{id,buddyId:bid,campaignId:n.campaignId,date:n.date,name:n.name.slice(0,80),value:n.value,updatedAt:iso()});
   }
  } else if(k==='events'){
   own();if(!n){s.events=s.events.filter(x=>x.id!==id);continue}requireThat(n.buddyId===bid&&C.validDate(n.date)&&(!n.time||C.validTime(n.time))&&typeof n.title==='string','Invalid event.');C.upsert(s.events,{id,buddyId:bid,title:n.title.slice(0,80),date:n.date,time:n.time||''});
  } else if(k==='notes'){
   requireThat(id==='vault-'+bid&&n&&typeof n.data==='string'&&n.data.length<=150000&&typeof n.salt==='string'&&typeof n.iv==='string','Invalid private vault.');C.upsert(s.notes,{id,data:n.data,salt:n.salt,iv:n.iv});
  } else if(k==='messages'){
   if(!old){requireThat(n&&n.from===bid&&['admin','team',...s.buddies.filter(x=>x.active).map(x=>x.id)].includes(n.to)&&typeof n.body==='string'&&n.body.trim()&&n.body.length<=5000,'Invalid message.');s.messages.push({id,from:bid,to:n.to,body:n.body,at:iso(),...(n.badge?{badge:String(n.badge).slice(0,60)}:{})});continue}
   requireThat(old.to==='team'||old.from===bid||old.to===bid,'Message not available.',403);
   if(!n){requireThat(old.from===bid,'Only your own messages can be deleted.',403);s.messages=s.messages.filter(m=>m.id!==id);continue}
   if(n.body!==ch.before?.body){requireThat(old.from===bid&&typeof n.body==='string'&&n.body.trim()&&n.body.length<=5000,'Only your own message can be edited.',403);old.body=n.body}
   // Reactions are applied only for the authenticated Buddy, never for another user.
   if(!same(n.reactions,ch.before?.reactions)){old.reactions??={};for(const em of ['👍','❤️','😂','😮','😢','🎉']){const a0=old.reactions[em]||[],desired=Array.isArray(n.reactions?.[em])&&n.reactions[em].includes(bid);old.reactions[em]=a0.filter(x=>x!==bid);if(desired)old.reactions[em].push(bid)}}
  }
 }
}
function validateAdminState(s,old){
 C.validateState(s);requireThat(s.mode==='admin'&&s.selfId===null,'Invalid admin workspace.');requireThat(!s.demo,'Demo data cannot be uploaded. Start with a real backup.');
 // Restores keep this server’s workspace identity and internal operation history.
 s.workspaceId=old.workspaceId;s._ops=old._ops||[];s._notifications=old._notifications||[];delete s.contacts;delete s.seats;
 for(const b of s.buddies){requireThat(b.id!=='admin'&&b.campaigns.every(id=>C.find(s.campaigns,id)),'Invalid Buddy campaign.');requireThat(Object.values(b.rates||{}).every(v=>Number.isFinite(v)&&v>=0),'Invalid rate override.')}
 // Only administrators can change rates, payroll, schedules, or approve requests.
 return s;
}
async function mutate(req,e,a){
 const data=await body(req),op=data.op;requireThat(data.workDateZone===C.TZ,'Please refresh BuddyHub to use the updated Eastern work dates before saving.',409);requireThat(typeof op==='string'&&op.length<=100,'Missing operation ID.');
 for(let attempt=0;attempt<4;attempt++){
  const w=await workspace(e),prior=w.state,s=structuredClone(prior);
  if(s._ops?.includes(op))return {rev:w.rev,state:scope(s,a)};
  if(a.role==='admin'){requireThat(data.rev===w.rev,'Another device changed the workspace. Refresh and repeat this edit.',409);validateAdminState(data.state,prior);Object.assign(s,data.state);
   const oldShifts=new Map(prior.shifts.map(x=>[x.id,x])),newShifts=new Map(s.shifts.map(x=>[x.id,x])),affected=new Set();
   for(const id of new Set([...oldShifts.keys(),...newShifts.keys()])){let before=oldShifts.get(id),after=newShifts.get(id);if(same(before,after))continue;for(const sh of [before,after])if(sh&&sh.date>=C.dateKey())affected.add(sh.buddyId)}
   s._notifications=[...(prior._notifications||[]).filter(x=>x.at>now()-600000),...[...affected].map(account=>({id:C.id(),account,at:now(),kind:'schedule'}))].slice(-1000)
}
  else applyBuddy(s,a,data.changes);
  s._ops=[...(prior._ops||[]).slice(-999),op];C.addAudit(s,a.username,a.role==='admin'?'Admin sync':'Buddy sync',a.role==='admin'?'Workspace update':'Buddy records synchronized');
  if(await setState(e,w.rev,s))return {rev:w.rev+1,state:scope(s,a)};
  if(a.role==='admin')fail(409,'Another device changed the workspace. Refresh and repeat this edit.');
 }
 fail(409,'Workspace is busy. Retry synchronization.');
}
// RFC 8291 aes128gcm Web Push, with VAPID authentication (RFC 8292).
const concat=(...parts)=>{const out=new Uint8Array(parts.reduce((n,p)=>n+p.byteLength,0));let at=0;for(const p of parts){out.set(new Uint8Array(p),at);at+=p.byteLength}return out};
async function hkdf(ikm,salt,info,length){const key=await crypto.subtle.importKey('raw',ikm,'HKDF',false,['deriveBits']);return new Uint8Array(await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},key,length*8))}
async function vapid(e){
 let r=await one(e,"SELECT value FROM config WHERE key='vapid'");if(r)return JSON.parse(r.value);
 const k=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);if(!('privateKey' in k)||!('publicKey' in k))throw new Error('Expected an ECDSA key pair.');const privateKey=await crypto.subtle.exportKey('jwk',k.privateKey),publicKey=b64(await crypto.subtle.exportKey('raw',k.publicKey));
 await run(e,"INSERT OR IGNORE INTO config VALUES('vapid',?)",JSON.stringify({privateKey,publicKey}));return JSON.parse((await one(e,"SELECT value FROM config WHERE key='vapid'")).value);
}
// Native FCM uses the existing subscription and delivery tables, with a distinct endpoint namespace.
// Service account JSON must live only in the Cloudflare FCM_SERVICE_ACCOUNT Secret.
const FCM_PROJECT='buddyhub-53c63';
const nativeEndpoint=id=>typeof id==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id)?'fcm:'+id.toLowerCase():null;
function fcmCredentialStatus(e){
 if(!e.FCM_SERVICE_ACCOUNT)return 'missing_secret';
 let c;try{c=JSON.parse(e.FCM_SERVICE_ACCOUNT)}catch{return 'invalid_json'}
 if(c?.project_id!==FCM_PROJECT)return 'wrong_project';
 if(c.type!=='service_account'||typeof c.client_email!=='string'||typeof c.private_key!=='string'||!c.private_key.includes('BEGIN PRIVATE KEY'))return 'invalid_service_account';
 return 'ready';
}
function fcmCredentials(e){
 const status=fcmCredentialStatus(e);
 requireThat(status==='ready',status==='missing_secret'?'Firebase credential is missing from Cloudflare.':status==='wrong_project'?'The Firebase service account must belong to buddyhub-53c63.':'Cloudflare requires the full Firebase service-account private key JSON, not google-services.json.',503);
 return JSON.parse(e.FCM_SERVICE_ACCOUNT);
}
let fcmAccess=null;
async function fcmOAuth(e){
 const c=fcmCredentials(e);if(fcmAccess?.email===c.client_email&&fcmAccess.until>now()+120000)return fcmAccess.token;
 const raw=Uint8Array.from(atob(c.private_key.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g,'')),x=>x.charCodeAt(0));
 const key=await crypto.subtle.importKey('pkcs8',raw,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['sign']);
 const t=Math.floor(now()/1000);
 const assertion=b64(enc(JSON.stringify({alg:'RS256',typ:'JWT'})))+'.'+b64(enc(JSON.stringify({iss:c.client_email,scope:'https://www.googleapis.com/auth/firebase.messaging',aud:'https://oauth2.googleapis.com/token',iat:t,exp:t+3600})));
 const jwt=assertion+'.'+b64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',key,enc(assertion)));
 const res=await fetch('https://oauth2.googleapis.com/token',{method:'POST',redirect:'error',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:jwt}).toString()});
 const j=await res.json();requireThat(res.ok&&typeof j.access_token==='string','Firebase server authorization failed. Verify the Cloudflare secret and Firebase service account permissions.',502);
 fcmAccess={email:c.client_email,token:j.access_token,until:now()+Math.min(Number(j.expires_in)||3600,3600)*1000};return j.access_token;
}
async function sendFcm(e,sub,payload,expiry=now()+120000){
 // Session binding stops native delivery after logout, password reset or expiration.
 if(!sub.sessionHash||sub.expires<=now()||!await one(e,'SELECT token_hash FROM sessions WHERE token_hash=? AND account_id=? AND expires>?',sub.sessionHash,sub.account,now()))return new Response(null,{status:410});
 const ttl=Math.max(0,Math.min(120,Math.floor((expiry-now())/1000)));if(!ttl)return new Response(null,{status:204});
 const data={title:String(payload.title||'BuddyHub').slice(0,100),body:String(payload.body||'Open BuddyHub to view your update.').slice(0,200),tag:String(payload.tag||'buddyhub').slice(0,180),page:String(payload.page||'Today'),lease:sub.lease,expiresAt:String(Math.min(expiry,now()+ttl*1000))};
 const access=await fcmOAuth(e);
 const r=await fetch('https://fcm.googleapis.com/v1/projects/'+FCM_PROJECT+'/messages:send',{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+access,'Content-Type':'application/json'},body:JSON.stringify({message:{token:sub.token,data,android:{priority:'HIGH',ttl:ttl+'s'}}})});
 if(r.ok)return r;
 const err=await r.json().catch(()=>({}));
 // Only remove a device for explicitly unregistered tokens; other errors may be misconfiguration.
 if(err?.error?.details?.some(d=>d.errorCode==='UNREGISTERED'))return new Response(null,{status:410});
 if(r.status===401)fcmAccess=null;
 return new Response(null,{status:r.status===404?502:r.status});
}
function validEndpoint(raw){try{const u=new URL(raw);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&['fcm.googleapis.com','android.googleapis.com','updates.push.services.mozilla.com','web.push.apple.com'].includes(u.hostname)}catch{return false}}
async function push(e,subscription,payload,expiry){
 if(subscription.transport==='fcm')return sendFcm(e,subscription,payload,expiry);
 const endpoint=subscription.endpoint;requireThat(validEndpoint(endpoint),'Unsupported push provider.');const va=await vapid(e),u=new URL(endpoint);
 const signing=await crypto.subtle.importKey('jwk',va.privateKey,{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
 const jwt=b64(enc(JSON.stringify({typ:'JWT',alg:'ES256'})))+'.'+b64(enc(JSON.stringify({aud:u.origin,exp:Math.floor(now()/1000)+3600,sub:e.PUSH_CONTACT||'mailto:buddyhub@example.invalid'})));
 const signature=b64(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},signing,enc(jwt)));
 const ua=un64(subscription.keys.p256dh),authSecret=un64(subscription.keys.auth),sender=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);if(!('privateKey' in sender)||!('publicKey' in sender))throw new Error('Expected an ECDH key pair.');const rawPublic=await crypto.subtle.exportKey('raw',sender.publicKey);if(!(rawPublic instanceof ArrayBuffer))throw new Error('Expected raw ECDH public key.');const senderPub=new Uint8Array(rawPublic);
 const client=await crypto.subtle.importKey('raw',ua,{name:'ECDH',namedCurve:'P-256'},false,[]),algorithm={name:'ECDH',public:client},shared=await crypto.subtle.deriveBits(algorithm,sender.privateKey,256),ikm=await hkdf(shared,authSecret,concat(enc('WebPush: info\0'),ua,senderPub),32),salt=rnd(16);
 const cek=await hkdf(ikm,salt,enc('Content-Encoding: aes128gcm\0'),16),nonce=await hkdf(ikm,salt,enc('Content-Encoding: nonce\0'),12);
 const aes=await crypto.subtle.importKey('raw',cek,'AES-GCM',false,['encrypt']),plain=concat(enc(JSON.stringify(payload)),Uint8Array.of(2)),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv:nonce},aes,plain);
 const header=new Uint8Array(21);header.set(salt);new DataView(header.buffer).setUint32(16,4096);header[20]=senderPub.length;
 return fetch(endpoint,{method:'POST',redirect:'error',headers:{Authorization:'vapid t='+jwt+'.'+signature+', k='+va.publicKey,'Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream',TTL:'300',Urgency:'high'},body:concat(header,senderPub,cipher)});
}
function reminderCandidates(s,t=now()){
 const items=[];
 for(const sh of s.shifts){
  if(sh.kind!=='work'||!C.find(s.buddies,sh.buddyId)?.active)continue;
  const [start,end]=C.shiftSpan(sh);if(t<start-300000||t>end||!(t<start+15*60000||t>=end-300000))continue;const p=s.punches.filter(x=>x.buddyId===sh.buddyId&&x.campaignId===sh.campaignId&&x.date===sh.date),active=p.some(x=>!x.out&&!x.legacyMissingOut),clocked=p.some(x=>!x.legacyMissingOut&&Date.parse(x.in)<end&&(x.out?Date.parse(x.out):Infinity)>start);
  let name=C.find(s.campaigns,sh.campaignId)?.name||'your campaign',startLabel=C.fmtTime(new Date(start)),endLabel=C.fmtTime(new Date(end));
  function add(kind,due,expiry,title,body){if(t>=due&&t<expiry)items.push({account:sh.buddyId,key:'shift:'+sh.id+':'+kind+':'+start+':'+end,due,expiry,payload:{title,body,tag:'shift:'+sh.id+':'+kind,page:'Today'}})}
  if(!clocked)add('before',start-300000,start,'Shift starts in 5 minutes',name+' · scheduled at '+startLabel+' PHT. Get ready to clock in.');
  if(!clocked)add('late',start+300000,start+15*60000,'Missed clock-in?',name+' · Your scheduled shift has started. Open BuddyHub to check in.');
  if(active)add('end',end-300000,end,'Shift ends in 5 minutes',name+' · scheduled to end at '+endLabel+' PHT. Remember to clock out.');
 }
 return items;
}
async function dueNotifications(e){
 let t=now(),w=await workspace(e),s=w.state,active=s.buddies.filter(b=>b.active).map(b=>b.id),subs=await all(e,'SELECT s.* FROM subscriptions s JOIN accounts a ON a.id=s.account_id WHERE a.enabled=1 AND a.force_change=0');
 subs=subs.filter(x=>{try{const sub=JSON.parse(x.subscription);return sub.transport!=='fcm'||sub.expires>t}catch{return false}});
 const candidates=reminderCandidates(s,t);
 // New chat messages and released payslips. No confidential payroll values in lock-screen text.
 for(const m of s.messages){let at=Date.parse(m.at);if(at<t-10*60000||at>t+120000)continue;let recipients=m.to==='team'?['admin',...active].filter(x=>x!==m.from):[m.to];for(const account of recipients)candidates.push({account,key:'msg:'+m.id,due:at,expiry:at+10*60000,payload:{title:m.slipId?'New payslip':'New BuddyHub message',body:m.slipId?'Your payslip is available. Sign in to view it.':'Open BuddyHub to read your message.',tag:'message:'+m.id,page:m.slipId?'My pay':'Messages'}})}
 // Schedule changes created by admin are inferred from the recent audit change, including copy-week.
 const changes=(s._notifications||[]).filter(x=>x.kind==='schedule'&&x.at>=t-10*60000);
 for(const x of changes)candidates.push({account:x.account,key:'schedule:'+x.id,due:x.at,expiry:x.at+10*60000,payload:{title:'Your schedule was updated',body:'Open BuddyHub to check your upcoming shifts.',tag:'schedule:'+x.id,page:'Calendar'}});
 const inserts=[];for(const c of candidates)for(const sub of subs.filter(x=>x.account_id===c.account&&(x.account_id==='admin'||active.includes(x.account_id)))){const id=await sha(c.key+'|'+sub.endpoint);inserts.push(db(e,'INSERT OR IGNORE INTO deliveries(id,account_id,endpoint,payload,due,expiry) VALUES(?,?,?,?,?,?)',id,c.account,sub.endpoint,JSON.stringify(c.payload),c.due,c.expiry));if(inserts.length>=40)break}
 if(inserts.length)await e.DB.batch(inserts.slice(0,40));
 // Avoid stale reminders after the schedule changed, the Buddy clocked in, or account was disabled.
 const validIds=new Set();for(const c of candidates)for(const sub of subs.filter(x=>x.account_id===c.account))validIds.add(await sha(c.key+'|'+sub.endpoint));
 const rows=await all(e,"SELECT * FROM deliveries WHERE status='pending' AND due<=? AND expiry>? ORDER BY due LIMIT 5",t,t);
 for(const row of rows){if(!validIds.has(row.id)){await run(e,"UPDATE deliveries SET status='cancelled' WHERE id=?",row.id);continue}
  const sub=subs.find(x=>x.endpoint===row.endpoint&&x.account_id===row.account_id);if(!sub){await run(e,"UPDATE deliveries SET status='cancelled' WHERE id=?",row.id);continue}
  // Claim first to prevent parallel cron events delivering duplicates; retry transient errors.
  if(!changed(await run(e,"UPDATE deliveries SET status='sending',attempts=attempts+1 WHERE id=? AND status='pending'",row.id)))continue;
  try{const r=await push(e,JSON.parse(sub.subscription),JSON.parse(row.payload),row.expiry);if(r.ok)await run(e,"UPDATE deliveries SET status='sent' WHERE id=?",row.id);else if([404,410].includes(r.status)){await run(e,'DELETE FROM subscriptions WHERE endpoint=? AND account_id=? AND subscription=?',row.endpoint,row.account_id,sub.subscription);await run(e,"UPDATE deliveries SET status='expired' WHERE id=?",row.id)}else await run(e,"UPDATE deliveries SET status=?,due=? WHERE id=?",row.attempts>=2?'failed':'pending',t+60000,row.id)}
  catch{await run(e,"UPDATE deliveries SET status=?,due=? WHERE id=?",row.attempts>=2?'failed':'pending',t+60000,row.id)}
 }
 // Recover interrupted claims; prevent unlimited table growth.
 await run(e,"UPDATE deliveries SET status='pending',due=? WHERE status='sending' AND due<? AND expiry>? AND attempts<3",t,t-120000,t);
 await run(e,'DELETE FROM deliveries WHERE expiry<?',t-86400000);
 await run(e,"DELETE FROM subscriptions WHERE endpoint LIKE 'fcm:%' AND json_valid(subscription) AND CAST(json_extract(subscription,'$.expires') AS INTEGER)<=?",t);
 await run(e,'DELETE FROM sessions WHERE expires<?',t);await run(e,'DELETE FROM throttle WHERE bucket<?',Math.floor(t/900000)-2);
}
// Profile photos are separate from the attendance/payroll workspace document and its revision.
// Only signed-in teammates receive permitted, small JPEG thumbnails. No public image URL is exposed.
const PROFILE_PHOTO_PREFIX='profile-photo:';
async function scopedPhotos(e,s,a){
 const allowed=new Set(s.buddies.filter(b=>a.role==='admin'||b.active).map(b=>b.id));
 const rows=await all(e,"SELECT key,value FROM config WHERE key LIKE 'profile-photo:%'");
 return rows.map(r=>({id:r.key.slice(PROFILE_PHOTO_PREFIX.length),photo:r.value})).filter(r=>allowed.has(r.id)&&C.validProfilePhoto(r.photo));
}
async function saveProfilePhoto(req,e,a){
 requireThat(a.role==='buddy','Only Buddies can update their own display picture.',403);
 const x=await body(req);
 requireThat(x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===1&&Object.hasOwn(x,'photo')&&(x.photo===null||C.validProfilePhoto(x.photo)),'Choose a valid small JPEG profile picture.');
 // auth() checks that this logged-in Buddy is active. The client cannot supply a target ID.
 await throttle(e,'profile-photo:'+a.id,20);
 const key=PROFILE_PHOTO_PREFIX+a.id;
 if(x.photo===null)await run(e,'DELETE FROM config WHERE key=?',key);
 else await run(e,'INSERT INTO config(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value',key,x.photo);
 return {photo:x.photo};
}
async function route(req,e,ctx){
 const path=new URL(req.url).pathname.replace(/\/+$/,'')||'/', method=req.method;
 if(path==='/'||path==='/health'){requireThat(e.DB,'Bind a D1 database named DB.',503);const exists=await one(e,"SELECT id FROM accounts WHERE role='admin'");const nativePushStatus=fcmCredentialStatus(e);return {service:'BuddyHub Hybrid',initialized:!!exists,version:2,metricReports:1,profilePhotos:1,nativePush:nativePushStatus==='ready',nativePushStatus}}
 if(path==='/setup'&&method==='POST'){
  requireThat(typeof e.SETUP_SECRET==='string'&&e.SETUP_SECRET.length>=24,'Set a private SETUP_SECRET in Cloudflare first.',503);
  const x=await body(req);requireThat(eq(await sha(String(x.secret||'')),await sha(e.SETUP_SECRET)),'Incorrect setup key.',403);requireThat(!await one(e,"SELECT id FROM accounts WHERE role='admin'"),'Admin already configured. Sign in instead.',409);
  const username=cleanName(x.username),p=await credentials(e,x.salt,x.proof),name=String(x.name||'Administrator').trim().slice(0,80)||'Administrator';
  // Atomic D1 batch; unique admin ID prevents concurrent setup.
  await e.DB.batch([db(e,"INSERT INTO accounts(id,username,role,salt,hash,force_change,enabled) VALUES('admin',?,'admin',?,?,0,1)",username,p.salt,p.hash),db(e,'INSERT INTO workspace VALUES(1,0,?)',JSON.stringify(C.empty(name)))]);
  return {ok:true};
 }
 if(path==='/auth/salt'&&method==='POST'){
  const x=await body(req),u=cleanName(x.username),a=await one(e,'SELECT salt FROM accounts WHERE username=?',u),fake=b64((await pepper(e,'dummy-salt|'+u)).slice(0,16));return {salt:a?.salt||fake}
 }
 if(path==='/login'&&method==='POST'){
  const x=await body(req),u=cleanName(x.username);requireThat(validProof(x.proof),'Incorrect username or password.',401);
  await throttle(e,'ip:'+await sha(req.headers.get('CF-Connecting-IP')||'local'),60);await throttle(e,'user:'+await sha(u),10);
  let a=await one(e,'SELECT * FROM accounts WHERE username=?',u);
  let hash=await phash(e,a?.salt||b64(new Uint8Array(16)),x.proof);requireThat(a&&a.enabled&&eq(hash,a.hash),'Incorrect username or password.',401);
  if(a.role==='buddy'){const w=await workspace(e);requireThat(C.find(w.state.buddies,a.id)?.active,'Account inactive. Contact your administrator.',403)}
  await run(e,'DELETE FROM throttle WHERE key=?','user:'+await sha(u));return session(e,a)
 }
 if(path==='/logout'&&method==='POST'){const a=await auth(req,e,{allowChange:true,skipActive:true}),x=await body(req);if(x.endpoint)await run(e,'DELETE FROM subscriptions WHERE endpoint=? AND account_id=?',x.endpoint,a.id);await run(e,'DELETE FROM sessions WHERE token_hash=?',await sha(a.token));return {ok:true}}
 if(path==='/password'&&method==='POST'){
  const a=await auth(req,e,{allowChange:true}),x=await body(req);requireThat(validProof(x.currentProof),'Invalid current password.');
  await throttle(e,'password:'+a.id,8);requireThat(eq(await phash(e,a.salt,x.currentProof),a.hash),'Incorrect current password.',403);requireThat(x.salt!==a.salt,'New password must have a new salt.');
  const p=await credentials(e,x.salt,x.proof);await e.DB.batch([db(e,'UPDATE accounts SET salt=?,hash=?,force_change=0 WHERE id=?',p.salt,p.hash,a.id),db(e,'DELETE FROM sessions WHERE account_id=?',a.id)]);
  return session(e,{...a,force_change:0})
 }
 const a=await auth(req,e);
 if(path==='/state'&&method==='GET'){const w=await workspace(e);return {rev:w.rev,state:scope(w.state,a),user:identity(a),photos:await scopedPhotos(e,w.state,a)}}
 if(path==='/profile/photo'&&method==='POST')return saveProfilePhoto(req,e,a);
 if(path==='/mutate'&&method==='POST')return mutate(req,e,a);
 if(path==='/accounts'&&method==='GET'){admin(a);return {accounts:await all(e,"SELECT id,username,force_change,enabled FROM accounts WHERE role='buddy'")}}
 if(path==='/accounts'&&method==='POST'){
  admin(a);const x=await body(req),w=await workspace(e);requireThat(x.id!=='admin'&&C.find(w.state.buddies,x.id),'Create the Buddy profile first.');const old=await one(e,'SELECT * FROM accounts WHERE id=?',x.id);
  if(x.action==='disable'||x.action==='enable'){
   requireThat(old,'No login account yet.');await e.DB.batch([db(e,'UPDATE accounts SET enabled=? WHERE id=?',x.action==='enable'?1:0,x.id),db(e,'DELETE FROM sessions WHERE account_id=?',x.id),db(e,'DELETE FROM subscriptions WHERE account_id=?',x.id)]);return {ok:true}
  }
  const u=cleanName(x.username),p=await credentials(e,x.salt,x.proof);let exists=await one(e,'SELECT id FROM accounts WHERE username=?',u);requireThat(!exists||exists.id===x.id,'Username already used.',409);
  await e.DB.batch([db(e,"INSERT INTO accounts(id,username,role,salt,hash,force_change,enabled) VALUES(?,?,'buddy',?,?,1,1) ON CONFLICT(id) DO UPDATE SET username=excluded.username,salt=excluded.salt,hash=excluded.hash,force_change=1,enabled=1",x.id,u,p.salt,p.hash),db(e,'DELETE FROM sessions WHERE account_id=?',x.id),db(e,'DELETE FROM subscriptions WHERE account_id=?',x.id)]);return {ok:true}
 }
 if(path==='/push/native/subscribe'&&method==='POST'){
  fcmCredentials(e);
  const x=await body(req),endpoint=nativeEndpoint(x.device);
  requireThat(endpoint&&typeof x.token==='string'&&/^[A-Za-z0-9_.:\-]{30,4096}$/.test(x.token)&&typeof x.lease==='string'&&/^[A-Za-z0-9_-]{20,80}$/.test(x.lease),'Invalid Android notification registration.');
  await throttle(e,'fcm-subscribe:'+a.id,30);
  const sub={transport:'fcm',token:x.token,lease:x.lease,account:a.id,expires:a.expires,sessionHash:await sha(a.token)};
  // Stable installation id updates a rotated token rather than leaving duplicate subscriptions.
  await run(e,'INSERT INTO subscriptions VALUES(?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET account_id=excluded.account_id,subscription=excluded.subscription,created=excluded.created',endpoint,a.id,JSON.stringify(sub),now());
  return {ok:true,endpoint,expires:a.expires};
 }
 if(path==='/push/status'&&method==='POST'){const x=await body(req);return {enabled:!!await one(e,'SELECT endpoint FROM subscriptions WHERE account_id=? AND endpoint=?',a.id,x.endpoint||'')}}
 if(path==='/push/key'&&method==='GET')return {publicKey:(await vapid(e)).publicKey};
 if(path==='/push/subscribe'&&method==='POST'){
  const x=await body(req);requireThat(validEndpoint(x.endpoint)&&x.keys&&un64(x.keys.p256dh||'').length===65&&un64(x.keys.auth||'').length===16,'Invalid browser push subscription.');
  await run(e,'INSERT INTO subscriptions VALUES(?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET account_id=excluded.account_id,subscription=excluded.subscription,created=excluded.created',x.endpoint,a.id,JSON.stringify({endpoint:x.endpoint,keys:x.keys}),now());return {ok:true};
 }
 if(path==='/push/unsubscribe'&&method==='POST'){let x=await body(req);await run(e,'DELETE FROM subscriptions WHERE account_id=? AND endpoint=?',a.id,x.endpoint);return {ok:true}}
 if(path==='/push/test'&&method==='POST'){
  const x=await body(req);const sub=await one(e,'SELECT subscription FROM subscriptions WHERE account_id=? AND endpoint=?',a.id,x.endpoint);requireThat(sub,'Enable notifications first.');
  await throttle(e,'push-test:'+a.id,8);const r=await push(e,JSON.parse(sub.subscription),{title:'BuddyHub notifications are working',body:'You can now receive shift reminders.',tag:'buddyhub-test',page:a.role==='admin'?'Overview':'Today'});requireThat(r.ok,'Push service returned '+r.status+'. Try disabling and enabling notifications again.',502);return {ok:true}
 }
 fail(404,'Endpoint not found.');
}
export default {
 async fetch(req,e,ctx){
  const origin=req.headers.get('Origin'),allowed=e.APP_ORIGIN||'https://rvworkclaude-sudo.github.io',cors={'Access-Control-Allow-Origin':allowed,'Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Max-Age':'600','Vary':'Origin','Cache-Control':'no-store','Content-Type':'application/json','X-Content-Type-Options':'nosniff'};
  if(origin&&origin!==allowed)return new Response(JSON.stringify({error:'Origin not allowed. Check APP_ORIGIN.'}),{status:403,headers:cors});
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
  try{return new Response(JSON.stringify(await route(req,e,ctx)),{headers:cors})}catch(err){if(!err.status)console.error('BuddyHub error:',err.message);return new Response(JSON.stringify({error:err.status?err.message:'Server error. Check Cloudflare database binding, schema and logs.'}),{status:err.status||500,headers:cors})}
 },
 async scheduled(controller,e,ctx){ctx.waitUntil(dueNotifications(e).catch(err=>console.error('Reminder job:',err.message)))}
};
