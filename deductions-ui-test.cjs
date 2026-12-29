const vm=require('vm'),fs=require('fs'),assert=require('assert/strict'),C=require('./core.js');
const data=C.seed();
data.buddies=data.buddies.slice(0,4);
for(const k of ['shifts','punches','requests','adjustments','metrics','slips']) data[k]=data[k].filter(x=>data.buddies.some(b=>b.id===x.buddyId));
data.shifts=[];const start='2026-12-28';
for(const [i,b] of data.buddies.entries())for(let j=0;j<7;j++)if(j!==6&&j!==5) data.shifts.push({id:'shift'+i+'-'+j,buddyId:b.id,campaignId:b.campaigns[0],date:C.dayAdd(start,j),kind:'work',start:i===1?'23:00':'09:00',end:i===1?'06:00':'17:00'});
data.shifts.push({id:'split1',buddyId:data.buddies[0].id,campaignId:data.buddies[0].campaigns[1],date:start,kind:'work',start:'18:00',end:'20:00'});
data.shifts.push({id:'off',buddyId:data.buddies[0].id,campaignId:data.buddies[0].campaigns[0],date:C.dayAdd(start,6),kind:'off',start:'09:00',end:'17:00'});
data.shifts[0].legacyDate=start;data.shifts[0].legacySourceId='old-123';data.shifts[0].legacyStart='09:00';data.shifts[0].legacyEnd='17:00';
let code=fs.readFileSync(__dirname+'/app.js','utf8');
code=code.replace(/\nrender\(\);\nif\(!H\.session[\s\S]*?\n\}\)\(\);\s*$/, '\nwindow.testRender=function(s,p,r,w){state=C.validateState(s);cloud.loaded=true;cloud.pendingAdmin=null;ui.page=p;ui.range=r||C.rangeFor(C.dateKey());ui.week=w||scheduleWeekStart(today());ui.schedulePage=0;render();return root.innerHTML};window.test={summary:weeklyScheduleSummary,insights:scheduleInsights,weekStart:scheduleWeekStart,cell:scheduleCell,shiftTime:scheduleTime,day:scheduleDay,click:handleClick,shortcut:scheduleShortcut,close:closeModal,modal:()=>modal,submit:f=>modal.handler(f),setZone:z=>{displayZone=z},state:()=>state,ui:()=>ui,html:()=>root.innerHTML,portal:()=>portal,portalFilter,project:portalProjection,save:saveCloud,tx,attendance:scheduleAttendance,attendanceStatus,attendanceTime,attendanceDuration};\n})();');
assert.notEqual(code,fs.readFileSync(__dirname+'/app.js','utf8'));
let root={innerHTML:'',addEventListener(){}},modalRoot={innerHTML:'',querySelector(){return null}},placeholder={style:{setProperty(){}},dataset:{},addEventListener(){},querySelector(){return null}};
const mock={console,Date,Intl,URL,URLSearchParams,Math,JSON,Promise,structuredClone,crypto:require('crypto').webcrypto,localStorage:{getItem(){return null},setItem(){}},location:{href:'https://example.com/',protocol:'https:'},document:{querySelector(sel){return sel==='#app'?root:sel==='#modal-root'?modalRoot:placeholder},getElementById(){return null},documentElement:placeholder,addEventListener(){},activeElement:null},navigator:{userAgent:'BuddyHubAndroid/1.5',onLine:true},innerWidth:360,innerHeight:800,addEventListener(){},scrollTo(){},setInterval(){},setTimeout(){},clearTimeout(){},queueMicrotask(){},requestAnimationFrame(fn){fn()},BuddyCore:C,BuddyCloud:{session:null,data(){return {}},url:'https://example.com'},BuddyTimeZone:null};mock.window=mock;mock.globalThis=mock;vm.createContext(mock);
vm.runInContext(fs.readFileSync(__dirname+'/theme.js','utf8'),mock);vm.runInContext(fs.readFileSync(__dirname+'/timezone.js','utf8'),mock);vm.runInContext(code,mock);
const admin=['Overview','Live board','Time records','Requests','Schedules','Campaigns','Payroll','Incentives','Reports','Metrics','Buddies','Buddy portal','Messages','Data exchange','Audit log','Settings'];
const buddy=['Today','Calendar','My pay','My metrics','Messages','Data exchange','Vault & notes','Settings'];
let passes=0;const login=(role,id)=>{mock.BuddyCloud.session={user:{role,id},expires:Date.now()+1000000}};
const setup=(s=data,page='Schedules')=>{login('admin','admin');return mock.testRender(structuredClone(s),page,['2026-12-01','2026-12-31'],start)};
const eq=(a,b)=>assert.equal(a,b);

(async()=>{
 const test=structuredClone(data),b=test.buddies[0],cid=b.campaigns[0],d=start;
 test.adjustments=[];test.slips=[];test.demo=false;
 let html=setup(test,'Payroll');assert(html.includes('Add deduction'));assert(html.includes('Bonuses'));assert(html.includes('Deductions'));
 await mock.test.click('edit-adjustment',{kind:'deduction',buddy:b.id,campaign:cid,date:d});assert(modalRoot.innerHTML.includes('Add deduction'));assert(modalRoot.innerHTML.includes('Deduction amount'));assert(modalRoot.innerHTML.includes('min="0.01"'));
 const f={buddyId:b.id,campaignId:cid,date:d,amount:"125",currency:"PHP",exchange:"58",reason:"Cash advance"};
 eq(await mock.test.submit(f),true);const adj=mock.test.state().adjustments[0];eq(adj.amount,-125);
 html=setup(mock.test.state(),'Incentives');assert(html.includes('Cash advance'));assert(html.includes('Add bonus'));assert(html.includes('Add deduction'));assert(html.includes('Deduction'));
 await mock.test.click('edit-adjustment',{id:adj.id});assert(modalRoot.innerHTML.includes('Edit deduction'));assert(modalRoot.innerHTML.includes('value="125"'));
 eq(await mock.test.submit({...f,amount:"100"}),true);eq(mock.test.state().adjustments[0].amount,-100);
 const st=mock.test.state();const slip=C.generateSlip(st,b.id,d,d,cid);slip.sent=true;
 setup(st,'Payroll');await mock.test.click('view-slip',{id:slip.id});assert(modalRoot.innerHTML.includes('Cash advance'));assert(modalRoot.innerHTML.includes('Deductions'));assert(modalRoot.innerHTML.includes('Net pay'));assert(modalRoot.innerHTML.includes('Add deduction'));
 const snapshot=C.buddyPacket(st,b.id).state;login('buddy',b.id);mock.test.ui().payMode='custom';html=mock.testRender(snapshot,'My pay',[d,d],start);assert(html.includes('Cash advance'));assert(!html.includes('data-action="edit-adjustment"'));
 await mock.test.click('edit-adjustment',{kind:'deduction'});assert.equal(mock.test.state().adjustments.length,1);
 // Copy a whole day, choose an empty destination, and paste through the modal.
 const sch=structuredClone(data),sb=sch.buddies[0];sch.punches=[];sch.slips=[];sch.demo=false;
 html=setup(sch,"Schedules");assert(html.includes("Copy week"));
 await mock.test.click("schedule-day",{buddy:sb.id,date:start});assert(modalRoot.innerHTML.includes("Copy entire day"));assert(modalRoot.innerHTML.includes('data-action="schedule-copy-shift"'));
 const count=sch.shifts.filter(x=>x.buddyId===sb.id&&x.date===start).length;
 await mock.test.click("schedule-copy-day",{buddy:sb.id,date:start});eq(mock.test.ui().scheduleClip.rows.length,count);assert(mock.test.html().includes("shifts copied"));
 const target=C.dayAdd(start,12);
 await mock.test.click("schedule-day",{buddy:sb.id,date:target});assert(modalRoot.innerHTML.includes("Paste here"));
 await mock.test.click("schedule-paste",{buddy:sb.id,date:target});assert(modalRoot.innerHTML.includes("Paste schedule"));
 await mock.test.click("schedule-paste-confirm",{buddy:sb.id,date:target});eq(mock.test.state().shifts.filter(x=>x.buddyId===sb.id&&x.date===target).length,count);
 await mock.test.click("schedule-paste-confirm",{buddy:sb.id,date:target});eq(mock.test.state().shifts.filter(x=>x.buddyId===sb.id&&x.date===target).length,count);
 await mock.test.click("schedule-copy-clear",{});eq(mock.test.ui().scheduleClip,null);
 console.log("PASS: schedule copy and paste UI, repeated paste does not duplicate");
 // Mac and Windows/Linux shortcuts dispatch from a clicked daily dialog or focused cell.
 const ks=structuredClone(sch);const otherDate=C.dayAdd(start,1);
 // Make the destination intentionally overlap a different campaign; keep the original schedule.
 ks.shifts.push({id:'existing-overlap',buddyId:sb.id,campaignId:sb.campaigns[1],date:otherDate,kind:'work',start:'10:00',end:'14:00'});
 setup(ks,"Schedules");mock.test.close();mock.test.ui().scheduleClip=null;
 const event=(key,opts={})=>({key,metaKey:true,ctrlKey:false,target:{closest(){return null}},preventDefault(){this.defaultPrevented=true},...opts});
 await mock.test.click("schedule-day",{buddy:sb.id,date:start});let ev=event('c');
 eq(mock.test.shortcut(ev),true);eq(ev.defaultPrevented,true);eq(mock.test.modal(),null);eq(mock.test.ui().scheduleClip.rows.length,count);
 // Preserve native text entry clipboard, even in a selected-day dialog.
 await mock.test.click("schedule-day",{buddy:sb.id,date:otherDate});
 ev=event('v',{target:{isContentEditable:true,closest(){return null}}});eq(mock.test.shortcut(ev),false);assert(!ev.defaultPrevented);
 ev=event('v',{metaKey:false,ctrlKey:true});eq(mock.test.shortcut(ev),true);eq(ev.defaultPrevented,true);eq(mock.test.modal(),null);
 let pasted=mock.test.state().shifts.filter(x=>x.buddyId===sb.id&&x.date===otherDate);
 assert(pasted.some(x=>x.id==='existing-overlap'));assert(pasted.some(x=>x.campaignId===sb.campaigns[1]&&x.start==='18:00'));eq(pasted.length,3);
 // Repeated paste using the focused-cell shortcut must not duplicate.
 const cell={dataset:{buddy:sb.id,date:otherDate}};ev=event('v',{target:{closest(sel){return sel==='[data-schedule-cell]'?cell:null}}});eq(mock.test.shortcut(ev),true);eq(mock.test.state().shifts.filter(x=>x.buddyId===sb.id&&x.date===otherDate).length,3);
 ev=event('v',{repeat:true,target:{closest(sel){return sel==='[data-schedule-cell]'?cell:null}}});eq(mock.test.shortcut(ev),true);eq(mock.test.state().shifts.filter(x=>x.buddyId===sb.id&&x.date===otherDate).length,3);
 // Normal shortcuts remain available away from the calendar.
 mock.test.close();mock.test.ui().page='Payroll';ev=event('v');eq(mock.test.shortcut(ev),false);assert(!ev.defaultPrevented);
 console.log("PASS: Cmd/Ctrl+C/V from daily dialog and focused cells, overlaps retained, no repeated duplicates, native text shortcuts preserved");
 console.log('PASS: payroll and incentives buttons, positive input, editing, payslip itemization, private Buddy breakdown and admin-only editing');
})().catch(e=>{console.error(e);process.exitCode=1});
