(function(){
'use strict';
const M=window.NestLedger, storage={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)};
const $=id=>document.getElementById(id);
let state=M.load(storage,()=>{$('fallback-note').hidden=false;}),selected='R-01',handler,timeout;
function save(){const ok=M.save(storage,state);if(ok)$('fallback-note').hidden=true;return ok;}
const rupee=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
function el(tag,content,cls){const n=document.createElement(tag);if(content!==undefined)n.textContent=content;if(cls)n.className=cls;return n;}
function notice(message){$('toast').textContent=message;clearTimeout(timeout);timeout=setTimeout(()=>$('toast').textContent='',4500);}
function change(fn,message){try{fn();const ok=save();render();notice(message+(ok?'':' · saved only until reload'));globalThis.PortfolioMotion?.feedback($('toast'),ok?'success':'info');}catch(error){notice(error.message);globalThis.PortfolioMotion?.feedback($('toast'),'error');}}
function btn(label,fn,cls='secondary small'){const b=el('button',label,cls);b.type='button';b.addEventListener('click',fn);return b;}
function opt(value,label=value){const o=el('option',label);o.value=value;return o;}
function select(values,current){const s=el('select');values.forEach(v=>s.append(Array.isArray(v)?opt(v[0],v[1]):opt(v)));if(current!==undefined)s.value=current;return s;}
function rowOptions(){return state.rooms.map(r=>[r.id,r.name]);}
function rn(id){return state.rooms.find(r=>r.id===id)?.name||'Unknown room';}
function cell(row,value,cls){const td=el('td',value,cls);row.append(td);return td;}
function table(id,rows,num,renderRow){const body=$(id);body.replaceChildren();for(const record of rows){const tr=el('tr');renderRow(tr,record);body.append(tr);}if(!rows.length){const tr=el('tr');const td=cell(tr,'No records in this view.','muted');td.colSpan=num;body.append(tr);}}
const pill=(s,flag=false)=>el('span',s,'pill'+(flag?' attention':''));
function metric(label,value){const card=el('div',undefined,'metric');card.append(el('span',label,'muted'),el('strong',String(value)));return card;}
function renderDetail(){
 const r=state.rooms.find(r=>r.id===selected)||state.rooms[0];selected=r.id;
 document.querySelectorAll('[data-room]').forEach(b=>{b.classList.toggle('selected',b.dataset.room===selected);b.setAttribute('aria-pressed',String(b.dataset.room===selected));});
 const box=$('room-details');box.replaceChildren(el('h3',r.name),el('p',r.type+' · '+r.access,'muted'),el('p',M.FIXTURES.map(f=>f+': '+r.fixtures[f][1]+'/'+r.fixtures[f][0]+' working').join(' · ')));
 const items=state.appliances.filter(a=>a.roomId===r.id);box.append(el('p',items.length?items.map(a=>a.name+' ('+a.condition+')').join(', '):'No appliances recorded.','muted'),btn('Inspect this room',()=>inspectDialog(r)));
}
function chart(title,subtitle,rows,format=String){
 const card=el('article',undefined,'dashboard-chart');card.append(el('h3',title),el('p',subtitle,'muted'));
 const max=Math.max(1,...rows.map(r=>r.total??r.value));
 const list=el('div');list.setAttribute('role','list');card.append(list);
 if(!rows.length){list.append(el('p','No records available for this chart.','muted'));return card}
 rows.forEach((r,i)=>{
  const box=el('div',undefined,'chart-row');box.setAttribute('role','listitem');
  const heading=el('div',undefined,'chart-label');heading.append(el('span',r.label),el('strong',r.total!==undefined?r.working+' / '+r.total+' recorded working':format(r.value)));box.append(heading);
  const track=el('div',undefined,'chart-track');track.setAttribute('aria-hidden','true');
  if(r.total!==undefined){const fill=el('span',undefined,'chart-fill');fill.style.width=(r.total?100*r.working/r.total:0)+'%';track.append(fill);const review=el('span',undefined,'chart-review');review.style.width=(r.total?100*r.review/r.total:0)+'%';track.append(review)}
  else {const fill=el('span',undefined,'chart-fill chart-color-'+i%3);fill.style.width=(r.value/max*100)+'%';track.append(fill)}
  box.append(track);list.append(box);
 });return card;
}
function renderCharts(){const d=M.dashboardData(state);$('dashboard-charts').replaceChildren(chart('Fixture condition','Working counts vs total recorded in each category',d.fixtures),chart('Issue follow-up','Current open and resolved observation records',d.issues),chart('Electricity usage','Up to six most recent recorded months (kWh)',d.usage,v=>v+' kWh'));}
let refreshReport;
function render(){
 refreshReport?.();
 const m=M.metrics(state);$('metrics').replaceChildren(metric('Rooms',m.rooms),metric('Fixtures working',m.working+' / '+m.fixtures),metric('Open issues',m.openIssues),metric('Unpaid bills (INR)',rupee(m.unpaid)));
 renderCharts();renderDetail();
 table('room-rows',state.rooms,7,(tr,r)=>{cell(tr,r.name);cell(tr,r.type+' · '+r.access);M.FIXTURES.forEach(f=>cell(tr,r.fixtures[f][1]+' / '+r.fixtures[f][0]));cell(tr).append(btn('View',()=>{selected=r.id;renderDetail();location.hash='floor';}),btn('Inspect',()=>inspectDialog(r)));});
 $('appliance-rows').replaceChildren();
 for(const a of state.appliances){const card=el('article',undefined,'card');card.append(el('h3',a.name),pill(a.condition,a.condition!=='Working'),el('p','Room: '+rn(a.roomId)),el('p','Model: '+a.model),el('p','Warranty: '+(a.warranty||'Not recorded')),el('p','Manual: '+(a.manual||'Not recorded')),el('p','Part: '+(a.part||'Not recorded')),btn('Edit',()=>applianceDialog(a)));$('appliance-rows').append(card);}
 if(!state.appliances.length)$('appliance-rows').append(el('p','No appliances.','muted'));
 table('issue-rows',state.issues,5,(tr,r)=>{cell(tr,r.item+' · '+rn(r.roomId));cell(tr,r.description,'long');cell(tr,r.priority);cell(tr).append(pill(r.status,r.status==='Open'));const td=cell(tr);if(r.status==='Open')td.append(btn('Mark resolved',()=>change(()=>M.resolveIssue(state,r.id),'Issue marked resolved')));else td.textContent='Closed';});
 table('reminder-rows',state.reminders,4,(tr,r)=>{cell(tr,r.title+' · '+rn(r.roomId));cell(tr,r.due);cell(tr,r.interval+' days');const td=cell(tr);td.append(pill(r.due<=M.today()?'Due':'Upcoming',r.due<=M.today()),btn('Complete & reschedule',()=>change(()=>M.completeReminder(state,r.id),'Next check scheduled')));});
 $('tools').replaceChildren(...M.TOOLS.map(x=>el('li',x)));
 table('maintenance-rows',state.maintenance.slice().reverse(),4,(tr,r)=>{
  const room=rn(r.roomId);
  Object.assign(tr.dataset,{date:r.date,roomId:r.roomId,roomName:room});
  cell(tr,r.date);cell(tr,r.item+' · '+room);cell(tr,r.category);cell(tr,r.note,'long');
 });
 table('part-rows',state.parts,3,(tr,r)=>{cell(tr,r.item+' / '+r.model);cell(tr,r.reference,'long');const control=select(['To confirm','Confirmed by professional','Purchased'],r.status);control.setAttribute('aria-label','Checklist status for '+r.item);control.addEventListener('change',()=>{change(()=>M.setPart(state,r.id,control.value),'Checklist updated');control.value=r.status;});cell(tr).append(control);});
 $('service-rows').replaceChildren();
 for(const r of state.services){const card=el('article',undefined,'card');card.append(el('h3',r.category),el('p',r.name),el('p',r.area),el('p',r.reference));const control=select(['Not contacted','Scheduled','Completed'],r.status);control.setAttribute('aria-label','Service status for '+r.name);control.addEventListener('change',()=>change(()=>M.setService(state,r.id,control.value),'Service follow-up status saved'));card.append(control);$('service-rows').append(card);}
 table('bill-rows',state.bills.slice().sort((a,b)=>b.period.localeCompare(a.period)),6,(tr,b)=>{cell(tr,b.period);cell(tr,String(b.units));cell(tr,rupee(b.amount));cell(tr,b.due);cell(tr).append(pill(b.paid?'Paid':'Unpaid',!b.paid));const td=cell(tr);if(!b.paid)td.append(btn('Mark paid',()=>change(()=>M.payBill(state,b.id),'Demo bill marked paid')));else td.textContent='Recorded';});
 table('history-rows',state.history.slice().reverse(),3,(tr,r)=>{cell(tr,r.date);cell(tr,r.type);cell(tr,r.description,'long');});
}
function field(name,label,type='text',options=[],value='',required=true){
 const wrap=el('label',label);let n;
 if(type==='select')n=select(options,value||undefined);else{n=el('input');n.type=type;n.value=value??'';if(type==='number'){n.min='0';n.step=name==='units'||name==='amount'?'0.01':'1';}if(type==='text')n.maxLength=180;}
 n.name=name;n.required=required;wrap.append(n);$('fields').append(wrap);return n;
}
function dialog(title,build,submit){$('dialog-title').textContent=title;$('fields').replaceChildren();$('form-error').textContent='';build();handler=submit;$('dialog').showModal();$('fields').querySelector('input,select')?.focus();}
function roomField(current=''){field('roomId','Sample room','select',rowOptions(),current);}
function inspectDialog(r){dialog('Inspect '+r.name,()=>{roomField(r.id);$('fields').querySelector('select').disabled=true;for(const f of M.FIXTURES){field(f+'Total',f+' total count','number',[],r.fixtures[f][0]);field(f+'Working',f+' working count','number',[],r.fixtures[f][1]);}},data=>M.inspect(state,{...data,roomId:r.id}));}
function applianceDialog(a){dialog(a?'Edit sample appliance':'Register sample appliance',()=>{field('name','Appliance/item label','text',[],a?.name);roomField(a?.roomId);field('model','Sample model','text',[],a?.model);field('condition','Condition','select',M.CONDITIONS,a?.condition);field('warranty','Warranty end (optional)','date',[],a?.warranty,false);field('manual','Manufacturer manual reference (optional)','text',[],a?.manual,false);field('part','Part reference to verify (optional)','text',[],a?.part,false);},data=>M.addAppliance(state,{...data,editId:a?.id}));}
$('add-room').addEventListener('click',()=>dialog('Register room',()=>{field('name','Sample room name');field('type','Type','select',M.TYPES);field('access','Washroom access or room relation (optional)','text',[],'',false);},data=>M.addRoom(state,data)));
$('add-appliance').addEventListener('click',()=>applianceDialog());
$('add-issue').addEventListener('click',()=>dialog('Record broken item or condition concern',()=>{roomField();field('item','Item');field('description','Non-invasive observation; no personal or repair details');field('priority','Follow-up','select',M.PRIORITIES);},data=>M.addIssue(state,data)));
$('add-reminder').addEventListener('click',()=>dialog('Recurring check reminder',()=>{roomField();field('title','Check description');field('due','Next due date','date',[],M.today());const n=field('interval','Repeat every (days)','number',[],30);n.min='1';n.max='365';},data=>M.addReminder(state,data)));
$('add-maintenance').addEventListener('click',()=>dialog('Record sample service visit',()=>{roomField();field('date','Service date','date',[],M.today());field('item','Item');field('category','Service category','select',M.SERVICES);field('note','Safe administrative note (no repair steps or personal information)');},data=>M.addMaintenance(state,data)));
$('add-part').addEventListener('click',()=>dialog('Add part purchase checklist item',()=>{field('item','Part description');field('model','Sample model');field('reference','Compatibility or manufacturer manual reference to confirm');},data=>M.addPart(state,data)));
$('add-service').addEventListener('click',()=>dialog('Add sample service directory entry',()=>{field('category','Service category','select',M.SERVICES);field('name','Provider name (must begin Sample)','text',[],'Sample ');field('area','Illustrative area (no real address)');field('reference','Example reference, no contact details','text',[],'',false);},data=>M.addService(state,data)));
$('add-bill').addEventListener('click',()=>dialog('Add sample electricity bill',()=>{field('period','Billing month','month');field('units','Electricity usage (kWh)','number');field('amount','Amount (INR)','number');field('due','Due date','date',[],M.today());},data=>M.addBill(state,data)));
$('form').addEventListener('submit',e=>{e.preventDefault();try{handler(Object.fromEntries(new FormData($('form'))));const ok=save();$('dialog').close();render();notice(ok?'Demo record saved':'Saved only until reload');}catch(error){$('form-error').textContent=error.message;}});
for(const k of ['close','cancel'])$(k).addEventListener('click',()=>$('dialog').close());
document.querySelectorAll('[data-room]').forEach(b=>b.addEventListener('click',()=>{selected=b.dataset.room;renderDetail();}));
document.querySelectorAll('[data-trigger]').forEach(b=>b.addEventListener('click',()=>$(b.dataset.trigger).click()));
$('reset').addEventListener('click',()=>{if(confirm('Restore all sample records and discard your local changes?')){state=M.seed();selected='R-01';save();render();notice('Sample records restored');window.dispatchEvent?.(new Event('workspace:reset'));}});
function download(key){let headers,rows;
  if(key==='rooms'){headers=['Room','Type','Access',...M.FIXTURES.flatMap(f=>[f+' total',f+' working'])];rows=state.rooms.map(r=>[r.name,r.type,r.access,...M.FIXTURES.flatMap(f=>r.fixtures[f])]);}
  else if(key==='appliances'){headers=['Item','Room','Sample model','Warranty','Condition','Manual','Part'];rows=state.appliances.map(a=>[a.name,rn(a.roomId),a.model,a.warranty,a.condition,a.manual,a.part]);}
  else if(key==='bills'){headers=['Period','kWh','Amount (INR)','Due','Paid'];rows=state.bills.map(b=>[b.period,b.units,b.amount,b.due,b.paid?'Yes':'No']);}
  else{headers=['Date','Event','Description'];rows=state.history.map(r=>[r.date,r.type,r.description]);}
  const url=URL.createObjectURL(new Blob([M.csv(headers,rows)],{type:'text/csv;charset=utf-8'}));const a=el('a');a.href=url;a.download='nestledger-'+key+'.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);notice('Sample '+key+' CSV exported');
}
document.querySelectorAll('[data-export]').forEach(b=>b.addEventListener('click',()=>download(b.dataset.export)));
$('welcome-guide-open').addEventListener('click',()=>$('open-guide').click());
refreshReport=PortfolioReports.mount($('report-workbench'),{brand:'NestLedger',datasets:[{key:'bills',name:'Electricity bill ledger',headers:['Month','Usage (kWh)','Amount (INR)','Due date','Status'],dateIndex:3,dateLabel:'due date',rows:()=>state.bills.map(b=>[b.period,b.units,b.amount,b.due,b.paid?'Paid':'Unpaid']),format:{2:PortfolioReports.money},summary:rows=>[['Bills',rows.length],['Usage (kWh)',rows.reduce((n,r)=>n+r[1],0)],['Total',PortfolioReports.money(rows.reduce((n,r)=>n+r[2],0))],['Unpaid',PortfolioReports.money(rows.filter(r=>r[4]==='Unpaid').reduce((n,r)=>n+r[2],0))]]}]});
render();
})();
