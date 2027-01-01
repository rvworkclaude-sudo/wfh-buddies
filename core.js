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
