(function(root){
'use strict';
const KEY='nestledger-demo-v1', FIXTURES=['Fans','Lights','Outlets','Switches'], CONDITIONS=['Working','Needs assessment','Not working'], TYPES=['Living room','Bedroom','Kitchen','Balcony','Common washroom','Attached washroom','Utility room','Other'];
const PRIORITIES=['Routine','Professional assessment'], ISSUE_STATES=['Open','Resolved'], SERVICES=['Electrician','Appliance technician','Plumber','General maintenance'], TOOLS=['Manufacturer manual reference','Model/serial reference (sample only)','Access/scheduling checklist','Professional service referral'];
const clean=v=>String(v??'').trim();
const require=(ok,msg)=>{if(!ok)throw Error(msg);};
function text(v,label,max=100,optional=false){const x=clean(v);require((optional||x.length>0)&&x.length<=max,label+' must be '+(optional?'at most ':'1–')+max+' characters.');return x;}
function date(v){if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const d=new Date(v+'T00:00:00Z');return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===v;}
function today(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function count(v,label){require(clean(v)!=='',label+' is required.');const n=Number(v);require(Number.isInteger(n)&&n>=0&&n<=100,label+' must be a whole number from 0 to 100.');return n;}
function money(v,label){require(clean(v)!=='',label+' is required.');const n=Number(v);require(Number.isFinite(n)&&n>=0&&n<=1000000,label+' must be between 0 and 1,000,000.');return Math.round(n*100)/100;}
function id(s,prefix){return prefix+'-'+String(s.nextId++).padStart(3,'0');}
function room(s,roomId){const r=s.rooms.find(x=>x.id===roomId);require(r,'Choose an existing room.');return r;}
function find(s,key,value){const row=s[key].find(x=>x.id===value);require(row,'Record not found.');return row;}
function event(s,type,description,on=today()){s.history.push({date:on,type,description});}
function fixture(fans,lights,outlets,switches){return {Fans:[fans,fans],Lights:[lights,lights],Outlets:[outlets,outlets],Switches:[switches,switches]};}
function seed(){
return {nextId:100,rooms:[
{id:'R-01',name:'Living room',type:'Living room',access:'None',fixtures:fixture(2,4,6,7)},
{id:'R-02',name:'Bedroom A',type:'Bedroom',access:'Attached washroom',fixtures:fixture(1,2,4,4)},
{id:'R-03',name:'Bedroom B',type:'Bedroom',access:'Common washroom',fixtures:fixture(1,2,3,4)},
{id:'R-04',name:'Kitchen',type:'Kitchen',access:'Common washroom',fixtures:fixture(1,3,6,5)},
{id:'R-05',name:'Balcony',type:'Balcony',access:'None',fixtures:fixture(0,1,1,1)},
{id:'R-06',name:'Common washroom',type:'Common washroom',access:'Common',fixtures:fixture(0,1,1,2)},
{id:'R-07',name:'Attached washroom',type:'Attached washroom',access:'Attached to Bedroom A',fixtures:fixture(0,1,1,2)}
], appliances:[
{id:'A-10',name:'Fridge',roomId:'R-04',model:'DEMO-FR-42',warranty:'2027-06-30',condition:'Working',manual:'Demo FR-42 manufacturer manual reference',part:''},
{id:'A-11',name:'Ceiling fan',roomId:'R-02',model:'DEMO-FAN-12',warranty:'',condition:'Needs assessment',manual:'Demo FAN-12 manufacturer manual reference',part:'Model-compatible replacement part; confirm with technician'}
],issues:[{id:'I-20',roomId:'R-02',item:'Ceiling fan',description:'Sample intermittent operation; professional assessment requested.',priority:'Professional assessment',status:'Open'}],
reminders:[{id:'C-30',roomId:'R-04',title:'Review appliance service record',due:'2027-01-10',interval:30}],
parts:[{id:'P-40',item:'Fan replacement part',model:'DEMO-FAN-12',reference:'Confirm compatibility with technician',status:'To confirm'}],
services:[{id:'S-50',category:'Electrician',name:'Sample service provider A',area:'Illustrative neighborhood',reference:'Demo only; no contact or availability',status:'Not contacted'}],
bills:[{id:'B-60',period:'2026-11',units:145,amount:1120,due:'2026-12-08',paid:true},{id:'B-61',period:'2026-12',units:159,amount:1240,due:'2027-01-08',paid:false}],
maintenance:[{date:'2026-12-05',roomId:'R-04',item:'Fridge',category:'Appliance technician',note:'Sample service visit recorded; no diagnostic information.'}],
history:[{date:'2026-12-05',type:'Maintenance',description:'Demo appliance service recorded.'}]};
}
function addRoom(s,f){const name=text(f.name,'Room name');require(!s.rooms.some(r=>r.name.toLowerCase()===name.toLowerCase()),'Room name already exists.');require(TYPES.includes(f.type),'Select a room type.');const r={id:id(s,'R'),name,type:f.type,access:text(f.access,'Washroom/room access',60,true)||'None',fixtures:fixture(0,0,0,0)};s.rooms.push(r);event(s,'Room','Added '+name);return r;}
function inspect(s,f){const r=room(s,f.roomId),values={};for(const type of FIXTURES){const n=count(f[type+'Total'],type+' count'),working=count(f[type+'Working'],type+' working');require(working<=n,type+' working count cannot exceed total.');values[type]=[n,working];}r.fixtures=values;event(s,'Inspection','Fixture counts updated: '+r.name);}
function addAppliance(s,f){room(s,f.roomId);require(CONDITIONS.includes(f.condition),'Choose a condition.');require(!f.warranty||date(f.warranty),'Warranty date is invalid.');const row={id:findId(s,'appliances',f.editId,'A'),name:text(f.name,'Item'),roomId:f.roomId,model:text(f.model,'Sample model',45),warranty:f.warranty||'',condition:f.condition,manual:text(f.manual,'Manual reference',140,true),part:text(f.part,'Part reference',140,true)};replace(s,'appliances',row);event(s,'Appliance','Saved '+row.name);return row;}
function findId(s,key,editId,prefix){return editId?find(s,key,editId).id:id(s,prefix);}
function replace(s,key,row){const i=s[key].findIndex(x=>x.id===row.id);if(i<0)s[key].push(row);else s[key][i]=row;}
function addIssue(s,f){room(s,f.roomId);require(PRIORITIES.includes(f.priority),'Choose a priority.');const r={id:id(s,'I'),roomId:f.roomId,item:text(f.item,'Affected item'),description:text(f.description,'Observation',180),priority:f.priority,status:'Open'};s.issues.push(r);event(s,'Issue','Opened: '+r.item);return r;}
function resolveIssue(s,i){const row=find(s,'issues',i);require(row.status==='Open','Issue already resolved.');row.status='Resolved';event(s,'Issue','Resolved: '+row.item);}
function addReminder(s,f){room(s,f.roomId);require(date(f.due),'Choose a valid due date.');const interval=Number(f.interval);require(validInterval(interval),'Interval must be 1–365 days.');const row={id:id(s,'C'),roomId:f.roomId,title:text(f.title,'Reminder'),due:f.due,interval};s.reminders.push(row);event(s,'Reminder','Created '+row.title);return row;}
function completeReminder(s,i,on=today()){const r=find(s,'reminders',i);require(date(on),'Invalid completion date.');const next=new Date(on+'T00:00:00Z');next.setUTCDate(next.getUTCDate()+r.interval);const due=next.toISOString().slice(0,10);require(date(due),'Resulting due date is out of range.');r.due=due;event(s,'Reminder','Completed: '+r.title,on);}
function addPart(s,f){const row={id:id(s,'P'),item:text(f.item,'Part'),model:text(f.model,'Sample model',45),reference:text(f.reference,'Compatibility/manual reference',140),status:'To confirm'};s.parts.push(row);event(s,'Part','Added '+row.item);return row;}
function setPart(s,i,status){require(['To confirm','Confirmed by professional','Purchased'].includes(status),'Invalid checklist status.');const row=find(s,'parts',i);require(status!=='Purchased'||row.status!=='To confirm','Confirm compatibility with a professional first.');row.status=status;event(s,'Part',row.item+': '+status);}
function addService(s,f){require(SERVICES.includes(f.category),'Choose a service category.');require(/^(?:Sample|Fictional) /i.test(clean(f.name)),'Service name must begin with Sample.');const row={id:id(s,'S'),category:f.category,name:text(f.name,'Sample provider'),area:text(f.area,'Illustrative area',60),reference:text(f.reference,'Service reference',140,true),status:'Not contacted'};s.services.push(row);event(s,'Service','Added '+row.name);return row;}
function setService(s,i,status){require(['Not contacted','Scheduled','Completed'].includes(status),'Invalid service status.');const r=find(s,'services',i);r.status=status;event(s,'Service',r.name+': '+status);}
function addMaintenance(s,f){room(s,f.roomId);require(date(f.date),'Choose a valid date.');require(SERVICES.includes(f.category),'Choose a service category.');const r={date:f.date,roomId:f.roomId,item:text(f.item,'Item'),category:f.category,note:text(f.note,'Safe observation/service status',180)};s.maintenance.push(r);event(s,'Maintenance','Service record: '+r.item,f.date);return r;}
function matchesMaintenance(record,month,roomId){
 return (!month||record.date.slice(0,7)===month)&&(!roomId||record.roomId===roomId);
}
function addBill(s,f){require(/^\d{4}-(0[1-9]|1[0-2])$/.test(f.period),'Enter a valid billing month.');require(!s.bills.some(b=>b.period===f.period),'A bill already exists for that month.');require(date(f.due),'Choose a valid due date.');const r={id:id(s,'B'),period:f.period,units:money(f.units,'kWh'),amount:money(f.amount,'Amount'),due:f.due,paid:false};s.bills.push(r);event(s,'Bill','Added electricity bill '+r.period);return r;}
function payBill(s,i){const b=find(s,'bills',i);require(!b.paid,'Bill already marked paid.');b.paid=true;event(s,'Bill','Marked paid for '+b.period);}
function metrics(s){const total=s.rooms.reduce((n,r)=>n+Object.values(r.fixtures).reduce((a,b)=>a+b[0],0),0),working=s.rooms.reduce((n,r)=>n+Object.values(r.fixtures).reduce((a,b)=>a+b[1],0),0);return {rooms:s.rooms.length,fixtures:total,working,openIssues:s.issues.filter(i=>i.status==='Open').length,unpaid:s.bills.filter(b=>!b.paid).reduce((n,b)=>n+b.amount,0)};}
function dashboardData(s){
 const fixtures=FIXTURES.map(label=>{const total=s.rooms.reduce((n,r)=>n+r.fixtures[label][0],0),working=s.rooms.reduce((n,r)=>n+r.fixtures[label][1],0);return {label,working,review:total-working,total};});
 const issues=ISSUE_STATES.map(label=>({label,value:s.issues.filter(i=>i.status===label).length}));
 const usage=s.bills.slice().sort((a,b)=>a.period.localeCompare(b.period)).slice(-6).map(b=>({label:b.period,value:b.units}));
 return {fixtures,issues,usage};
}
function csv(headers,rows){const escape=v=>{let x=String(v??'');if(/^[\s]*[=+@-]/.test(x)||/^[\t\r\n]/.test(x))x="'"+x;return '"'+x.replace(/"/g,'""')+'"';};return [headers,...rows].map(r=>r.map(escape).join(',')).join('\r\n')+'\r\n';}
const TABLES=['rooms','appliances','issues','reminders','parts','services','bills','maintenance','history'];
const validFixture=f=>Array.isArray(f)&&f.length===2&&f.every(Number.isInteger)&&f[0]>=f[1]&&f[1]>=0;
// `money` throws on a value outside its limits, and rounds to whole paise: a saved value was rounded already.
const validBill=b=>[b.units,b.amount].every(v=>money(v,'Saved value')===v);
const validInterval=n=>Number.isInteger(n)&&n>=1&&n<=365;
// Every function here writes a row with all its fields, and with the types that the sample rows have.
const validRow=(row,sample)=>row&&Object.keys(sample).every(k=>typeof row[k]===typeof sample[k]);
function validState(x){const samples=seed();return x&&Number.isSafeInteger(x.nextId)&&x.nextId>=100&&TABLES.every(k=>Array.isArray(x[k])&&x[k].every(r=>validRow(r,samples[k][0])))&&x.bills.every(validBill)&&x.reminders.every(r=>validInterval(r.interval))&&x.rooms.length&&x.rooms.every(r=>r.name.trim()&&TYPES.includes(r.type)&&FIXTURES.every(k=>r.fixtures?.[k])&&Object.values(r.fixtures).every(validFixture));}
function load(storage,onUnusable){let saved=null;try{saved=storage.getItem(KEY);const x=JSON.parse(saved);if(validState(x))return x;}catch{}if(saved!==null)onUnusable?.();return seed();}
function save(storage,s){try{storage.setItem(KEY,JSON.stringify(s));return true;}catch{return false;}}
const api={seed,load,save,room,addRoom,inspect,addAppliance,addIssue,resolveIssue,addReminder,completeReminder,addPart,setPart,addService,setService,addMaintenance,matchesMaintenance,addBill,payBill,metrics,dashboardData,csv,date,today,FIXTURES,CONDITIONS,TYPES,PRIORITIES,SERVICES,TOOLS};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NestLedger=api;
})(typeof globalThis!=='undefined'?globalThis:this);
