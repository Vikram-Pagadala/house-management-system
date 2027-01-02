const test=require('node:test'),assert=require('node:assert/strict'),M=require('./model');
test('seed includes required sample floor rooms and appliance location',()=>{
 const s=M.seed();assert.equal(M.metrics(s).rooms,7);assert.equal(s.appliances[0].roomId,'R-04');assert.equal(s.rooms.find(r=>r.id==='R-05').type,'Balcony');
 assert.equal(s.rooms.find(r=>r.id==='R-02').access,'Attached washroom');assert.equal(s.rooms.find(r=>r.id==='R-06').type,'Common washroom');
});
test('room creation and inspection validate counts atomically',()=>{
 const s=M.seed(),r=M.addRoom(s,{name:'Demo storage',type:'Other',access:''});assert.throws(()=>M.addRoom(s,{name:'Demo storage',type:'Other'}));
 const data={roomId:r.id};for(const f of M.FIXTURES){data[f+'Total']=3;data[f+'Working']=2;}M.inspect(s,data);assert.deepEqual(r.fixtures.Fans,[3,2]);
 assert.throws(()=>M.inspect(s,{...data,SwitchesWorking:4}));assert.deepEqual(r.fixtures.Fans,[3,2]);
});
test('appliance add/edit requires room and sample model fields',()=>{
 const s=M.seed();const data={name:'Demo washer',roomId:'R-04',model:'DEMO-123',condition:'Working',manual:'Example manual',part:'',warranty:'2028-01-01'};const row=M.addAppliance(s,data);
 const edited=M.addAppliance(s,{...data,editId:row.id,condition:'Not working'});assert.equal(edited.id,row.id);assert.equal(s.appliances.length,3);
 assert.throws(()=>M.addAppliance(s,{...data,roomId:'x'}));assert.throws(()=>M.addAppliance(s,{...data,warranty:'2028-02-30'}));
});
test('issue workflow and countdown reminders',()=>{
 const s=M.seed(),i=M.addIssue(s,{roomId:'R-01',item:'Light',description:'Observed non-working light',priority:'Professional assessment'});M.resolveIssue(s,i.id);assert.equal(i.status,'Resolved');assert.throws(()=>M.resolveIssue(s,i.id));
 const r=M.addReminder(s,{roomId:'R-01',title:'Review service record',due:'2027-01-01',interval:30});M.completeReminder(s,r.id,'2027-01-02');assert.equal(r.due,'2027-02-01');
 assert.throws(()=>M.addReminder(s,{roomId:'R-01',title:'Demo',due:'2027-02-29',interval:1}));
});
test('parts cannot be marked purchased before confirmation; sample service follows status',()=>{
 const s=M.seed(),p=M.addPart(s,{item:'Model part',model:'DEMO-42',reference:'Confirm with qualified technician'});assert.throws(()=>M.setPart(s,p.id,'Purchased'));
 M.setPart(s,p.id,'Confirmed by professional');M.setPart(s,p.id,'Purchased');assert.equal(p.status,'Purchased');
 assert.throws(()=>M.addService(s,{category:'Electrician',name:'Not demo',area:'Area'}));
 const r=M.addService(s,{category:'Electrician',name:'Sample Contractor',area:'Illustrative area',reference:''});M.setService(s,r.id,'Scheduled');assert.equal(r.status,'Scheduled');
});
test('maintenance filters combine the calendar month and room without changing history',()=>{
 const s=M.seed();
 const visit=(date,roomId)=>M.addMaintenance(s,{date,roomId,item:'Sample item',category:'General maintenance',note:'Demo visit'});
 const a=visit('2026-12-31','R-01'),b=visit('2027-01-01','R-01'),c=visit('2027-01-31','R-02'),d=visit('2028-01-01','R-01');
 const before=JSON.stringify(s);
 const filter=(month,room)=>s.maintenance.filter(r=>M.matchesMaintenance(r,month,room));
 assert.deepEqual(filter('2027-01',''),[b,c]);
 assert.deepEqual(filter('','R-01'),[a,b,d]);
 assert.deepEqual(filter('2027-01','R-01'),[b]);
 assert.deepEqual(filter('2026-12','R-02'),[]);
 assert.deepEqual(filter('',''),s.maintenance);
 assert.equal(JSON.stringify(s),before);
});
test('maintenance record and electricity ledger duplicate/amount checks',()=>{
 const s=M.seed();M.addMaintenance(s,{date:'2027-01-05',roomId:'R-04',item:'Fridge',category:'Appliance technician',note:'Demo appointment recorded'});assert.equal(s.maintenance.length,2);
 const b=M.addBill(s,{period:'2027-01',units:'100.5',amount:'795.25',due:'2027-02-07'});assert.equal(b.amount,795.25);assert.throws(()=>M.addBill(s,{period:'2027-01',units:0,amount:0,due:'2027-02-01'}));M.payBill(s,b.id);assert.equal(b.paid,true);
 assert.throws(()=>M.addBill(s,{period:'2027-02',units:-1,amount:0,due:'2027-02-01'}));assert.equal(s.history.at(-1).type,'Bill');
});
test('CSV escapes fields and neutralizes formulas; storage falls back safely',()=>{
 const s=M.seed();const store={v:null,getItem(){return this.v;},setItem(_,value){this.v=value;}};assert.equal(M.save(store,s),true);assert.deepEqual(M.load(store),s);store.v='bad';assert.deepEqual(M.load(store),M.seed());
 const data=M.csv(['Name','Value'],[['a,b','say "yes"'],['formula','=NOW()']]);assert.equal(data.split('\r\n')[1],'"a,b","say ""yes"""');assert.equal(data.split('\r\n')[2],'"formula","'+String.fromCharCode(39)+'=NOW()"');
});
test('entry assets, ten visible buttons and map target references exist',()=>{
 const fs=require('node:fs'),path=require('node:path'),html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),app=fs.readFileSync(path.join(__dirname,'app.js'),'utf8');
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
 for(const [,id] of [...html.matchAll(/data-trigger="([^"]+)"/g),...app.matchAll(/\$\('([^']+)'\)/g)])assert.ok(ids.includes(id),id);
 for(const [,filename] of html.matchAll(/(?:src|href)="\.\/([^"]+)"/g))assert.ok(fs.existsSync(path.join(__dirname,filename.split("?")[0])),filename);
 assert.equal((html.match(/<b>\d\d<\/b>/g)||[]).length,10);
 assert.equal((html.match(/data-room="R-/g)||[]).length,7);assert.match(html,/Share ideas in Discussions/);assert.match(html,/hero.svg/);assert.match(html,/id="dashboard-charts"/);
});

const vm=require('node:vm');
const guideSource=require('node:fs').readFileSync(require('node:path').join(__dirname,'guide.js'),'utf8');
test('first-visit walkthrough steps, skip, reopen, finish and dismissal persist', () => {
  const elements = new Map(), stored = new Map();
  const get = id => {
    if (!elements.has(id)) elements.set(id, {
      id, handlers: {}, style: {}, open: false, textContent: '', disabled: false,
      addEventListener(event, cb) { this.handlers[event] = cb; },
      show() { this.open = true; },
      append() {}, scrollIntoView() { this.scrolled=true; },
      classList: {add(x){this.active=x},remove(){this.active=null}},
      close() { this.open = false; this.handlers.close?.(); },
      focus() { this.focused = true; }, setAttribute() {},
    });
    return elements.get(id);
  };
  const doc = {readyState:'complete', body:get('body'), getElementById:get, activeElement:get('body'), createElement:()=>get('arrow'), querySelector:()=>get('heading')};
  const location = {hash:'#overview'};
  const context = {document:doc, location, setTimeout:f=>f(), window:{addEventListener(){},localStorage:{getItem:k=>stored.get(k)||null,setItem:(k,v)=>stored.set(k,v)}}};
  vm.runInNewContext(guideSource, context);
  assert.equal(get('welcome-guide').open,true);
  assert.match(get('guide-progress').textContent,/Step 1 of 8/);
  assert.equal(get('guide-back').disabled,true);
  get('guide-next').handlers.click();
  assert.match(get('guide-progress').textContent,/Step 2 of 8/);
  assert.equal(get('heading').classList.active,'apple-guide-target');
  assert.equal(get('heading').scrolled,true);
  get('guide-explore').handlers.click();assert.equal(get('heading').focused,true);
  assert.notEqual(location.hash,'#overview');
  get('guide-back').handlers.click();
  assert.equal(location.hash,'#overview');
  get('guide-skip').handlers.click();
  assert.equal(get('welcome-guide').open,false);assert.ok([...stored.values()].includes('seen'));assert.equal(get('heading').classList.active,null);
  vm.runInNewContext(guideSource,context);
  assert.equal(get('welcome-guide').open,false);
  get('open-guide').handlers.click();
  assert.equal(get('welcome-guide').open,true);
  for(let i=0;i<7;i++)get('guide-next').handlers.click();
  assert.match(get('guide-progress').textContent,/Step 8 of 8/);
  assert.equal(get('guide-next').textContent,'Finish');
  get('guide-next').handlers.click();
  assert.equal(get('welcome-guide').open,false);
  assert.equal(get('heading').focused,true);
});

test('dashboard charts use current fixture, issue and electricity records',()=>{
 const s=M.seed(),d=M.dashboardData(s);
 assert.equal(d.fixtures.reduce((n,r)=>n+r.total,0),M.metrics(s).fixtures);
 assert.equal(d.issues.find(x=>x.label==='Open').value,M.metrics(s).openIssues);
 assert.deepEqual(d.usage.map(r=>r.value),[145,159]);
 M.resolveIssue(s,s.issues[0].id);assert.equal(M.dashboardData(s).issues.find(x=>x.label==='Open').value,0);
 const room=s.rooms[0],updates={roomId:room.id};for(const key of M.FIXTURES){updates[key+'Total']=room.fixtures[key][0];updates[key+'Working']=0;}M.inspect(s,updates);
 assert.ok(M.dashboardData(s).fixtures.reduce((n,r)=>n+r.working,0)<d.fixtures.reduce((n,r)=>n+r.working,0));
});

require('./workspace.test.cjs');
const stored=v=>({getItem:()=>v});
const damaged=change=>{const s=M.seed();change(s);return JSON.stringify(s);};
const TABLES=['rooms','appliances','issues','reminders','parts','services','bills','maintenance','history'];
test('saved records the dashboard cannot show fall back to the samples and say so',()=>{
 const cases={'malformed JSON':'{"rooms":','no object':'null','a fixture count missing':damaged(s=>{s.rooms[0].fixtures.Fans=[2];}),'fixtures not an array':damaged(s=>{s.rooms[0].fixtures.Fans=2;}),'more working than recorded':damaged(s=>{s.rooms[0].fixtures.Fans=[1,2];}),'no fixtures':damaged(s=>{delete s.rooms[0].fixtures;}),'a bill without a month':damaged(s=>{delete s.bills[0].period;}),'a numeric billing month':damaged(s=>{s.bills[0].period=202611;})};
 for(const k of TABLES){cases['no '+k]=damaged(s=>{delete s[k];});for(const row of [null,5,'x'])cases[JSON.stringify(row)+' in '+k]=damaged(s=>{s[k].push(row);});}
 for(const [name,value] of Object.entries(cases)){let told=0;assert.deepEqual(M.load(stored(value),()=>told++),M.seed(),name);assert.equal(told,1,name);}
});
test('a damaged fixture entry or bill falls back once, changes nothing that is stored and still draws',()=>{
 const gone=s=>{s.appliances[0].roomId='R-99';},cases={};
 for(const bad of [null,2,'2',{},[],[2],[1,2],[2,1,0],[2.5,1],[2,-1],['2','1'],[2,null]])cases['Extra fixture '+JSON.stringify(bad)]=damaged(s=>{gone(s);s.rooms[0].fixtures.Extra=bad;});
 for(const key of ['amount','units'])for(const bad of [undefined,null,{},[],'1120','',true,-1,1000001,10.005])cases[key+' '+JSON.stringify(bad)]=damaged(s=>{gone(s);s.bills[1][key]=bad;});
 for(const key of ['amount','units'])cases[key+' too large for a number']=damaged(s=>{s.bills[1][key]=0.5;}).replace('"'+key+'":0.5','"'+key+'":1e999');
 for(const [name,value] of Object.entries(cases)){
  const values=new Map([['nestledger-demo-v1',value]]),storage={getItem:k=>values.get(k)??null,setItem:()=>assert.fail('load wrote: '+name),removeItem:()=>assert.fail('load removed: '+name)};
  let told=0;const s=M.load(storage,()=>told++);
  assert.equal(told,1,name);assert.deepEqual(s,M.seed(),name);assert.deepEqual([...values],[['nestledger-demo-v1',value]],name);
  assert.deepEqual(M.metrics(s),M.metrics(M.seed()),name);assert.deepEqual(M.dashboardData(s),M.dashboardData(M.seed()),name);
 }
});
// The page itself, on elements that turn what they show into text, as a browser does.
function firstRender(value){
 const ids=new Map(),make=()=>{let own='';const n={children:[],dataset:{},style:{},hidden:true,classList:{toggle(){}},setAttribute(){},addEventListener(){},append(...x){n.children.push(...x);},replaceChildren(...x){own='';n.children=x;},get textContent(){return own+n.children.map(c=>c.textContent).join(' ');},set textContent(v){own=String(v);}};return n;};
 const $=id=>ids.get(id)??ids.set(id,make()).get(id),values=new Map([['nestledger-demo-v1',value]]);
 const page={NestLedger:M,document:{getElementById:$,createElement:make,querySelectorAll:()=>[]},localStorage:{getItem:k=>values.get(k)??null,setItem:()=>assert.fail('the first render wrote')},PortfolioReports:{mount:()=>()=>{}}};
 page.window=page;require('node:vm').runInNewContext(require('node:fs').readFileSync(require('node:path').join(__dirname,'app.js'),'utf8'),page);
 return {notice:!$('fallback-note').hidden,room:$('room-details').textContent,last:$('history-rows').textContent};
}
test('a field of another type in any saved row falls back once, changes nothing that is stored and still draws',()=>{
 const samples=firstRender(JSON.stringify(M.seed())),wrong={string:[5,true],number:['5',true],boolean:['true',1],object:[5,'x']};
 assert.equal(samples.notice,false);assert.match(samples.room,/Living room · None/);
 for(const k of TABLES)for(const field of Object.keys(M.seed()[k][0]))for(const bad of [{toString:null,valueOf:null},{},[],null,undefined,...wrong[typeof M.seed()[k][0][field]]]){
  const name=k+'.'+field+' '+JSON.stringify(bad),value=damaged(s=>{s[k][0][field]=bad;});let told=0;
  assert.deepEqual(M.load(stored(value),()=>told++),M.seed(),name);assert.equal(told,1,name);assert.deepEqual(firstRender(value),{...samples,notice:true},name);
 }
 for(const bad of [0,366,1.5])assert.equal(firstRender(damaged(s=>{s.reminders[0].interval=bad;})).notice,true,'interval '+bad);
});
test('usable saved records are drawn, with rooms that no longer exist',()=>{
 const shown=firstRender(damaged(s=>{s.rooms[0].access='Own hallway';s.issues[0].roomId='R-99';s.history.push({date:'2027-01-02',type:'Note',description:'Kept'});}));
 assert.equal(shown.notice,false);assert.match(shown.room,/Own hallway/);assert.match(shown.last,/Kept/);
});
test('usable saved records, a first visit and blocked storage give no fallback notice',()=>{
 const never=()=>assert.fail('no fallback expected');
 const gone=M.seed();for(const k of ['appliances','issues','reminders','maintenance'])gone[k][0].roomId='R-99';
 M.addBill(gone,{period:'2027-01',due:'2027-02-08',units:'151.37',amount:'1120.35'});M.addBill(gone,{period:'2027-02',due:'2027-03-08',units:0,amount:1000000});gone.rooms[0].fixtures.Extra=[2,1];
 assert.deepEqual(M.load(stored(JSON.stringify(gone)),never),gone);assert.deepEqual(M.load(stored(null),never),M.seed());
 assert.deepEqual(M.load({getItem(){throw Error('blocked');}},never),M.seed());
});
