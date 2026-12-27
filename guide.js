// The walkthrough never clicks controls or submits forms.
function guidedSpotlight(doc, win) {
  const arrow=doc.createElement('span');arrow.className='apple-guide-arrow';arrow.textContent='↓';arrow.hidden=true;arrow.setAttribute('aria-hidden','true');doc.body.append(arrow);
  let target=null;
  function clear(){target?.classList.remove('apple-guide-target');target=null;arrow.hidden=true;}
  function position(){if(!target?.isConnected||!target.getBoundingClientRect)return;const r=target.getBoundingClientRect(),h=win.innerHeight||800,w=win.innerWidth||360;const shown=r.width>0&&r.height>0&&r.bottom>0&&r.top<h;arrow.hidden=!shown;if(shown){arrow.style.left=Math.max(12,Math.min(w-36,r.left+r.width/2-15))+'px';arrow.style.top=Math.max(8,r.top-38)+'px';}}
  function show(selector,scroll=true){clear();target=doc.querySelector(selector);if(!target)return;target.classList.add('apple-guide-target');if(scroll)target.scrollIntoView({block:'center',inline:'nearest',behavior:'auto'});position();}
  win.addEventListener('scroll',position,{passive:true,capture:true});win.addEventListener('resize',position);return{show,clear,focus(){target?.focus?.({preventScroll:true});position();}};
}

(function () {
  'use strict';
  const steps = [
  [
    "Welcome to NestLedger",
    "#overview",
    "Start with the overview of rooms, working fixtures, open issues and unpaid sample utility balances. Ten workflow shortcuts are available here.",
    "Click the 2D floor plan shortcut to view sample rooms.",
    "#overview a[href=\"#floor\"]"
  ],
  [
    "Explore the 2D sample layout",
    "#floor",
    "Choose a room in the illustrative floor plan to view fixture counts and its recorded appliances. The plan is a visual association example, not a measured drawing.",
    "Click the Kitchen tile to see its recorded fixtures and appliances.",
    "#floor [data-room=\"R-04\"]"
  ],
  [
    "Inspect the fixture register",
    "#rooms",
    "The room table records total and working counts for fans, lights, outlets and switches. Count inputs are validated; a working count cannot exceed the total.",
    "Click Add room to open the sample room editor; no save occurs automatically.",
    "#add-room"
  ],
  [
    "Inventory home appliances",
    "#appliances",
    "Appliance cards record a sample model reference, linked room, condition, warranty date, and optional documentation/part references.",
    "Click Add appliance to open its editor; choose a room and example condition.",
    "#add-appliance"
  ],
  [
    "Track issues and recurring reminders",
    "#issues",
    "Log observed condition issues, mark follow-up status, and create recurring calendar checks. Completing a check calculates its next due date; there are no background alerts.",
    "Click Add issue to open the sample observation form.",
    "#add-issue"
  ],
  [
    "Record professional maintenance and parts",
    "#maintenance",
    "The maintenance section records professional visits, a non-invasive preparation checklist, and parts references that require professional compatibility confirmation.",
    "Click Add maintenance to record an illustrative professional visit.",
    "#add-maintenance"
  ],
  [
    "Manage sample service directory",
    "#services",
    "Record example service categories, area labels and local follow-up status. The directory does not contain real listings or make contact, search or booking requests.",
    "Click Add service to open the sample service label form.",
    "#add-service"
  ],
  [
    "Review bills, reports and activity",
    "#bills",
    "Enter illustrative billing periods, kWh, amounts and due dates. Mark a sample bill paid without sending any payment. Reports provide CSV exports and local activity history.",
    "Click Add bill to enter a sample billing period and amount. No payment occurs.",
    "#add-bill"
  ]
];
  const key = 'nestledger-guide-v1';
  const $ = id => document.getElementById(id);
  let index = 0;
  let opener = null;
  let navigating = false;
  const dialog = $('welcome-guide');
  if (!dialog || typeof dialog.show !== 'function') return;
  const spotlight=guidedSpotlight(document,window);
  function remember() { try { window.localStorage.setItem(key, 'seen'); } catch (_) {} }
  function seen() { try { return window.localStorage.getItem(key) === 'seen'; } catch (_) { return false; } }
  function showStep(navigate = true) {
    const [title, target, description, tip] = steps[index];
    $('guide-title').textContent = title;
    $('guide-description').textContent = description;
    $('guide-tip').textContent = tip;
    $('guide-progress').textContent = 'Step ' + (index + 1) + ' of ' + steps.length;
    $('guide-bar').style.width = ((index + 1) / steps.length * 100) + '%';
    $('guide-back').disabled = index === 0;
    $('guide-next').textContent = index === steps.length - 1 ? 'Finish' : 'Next';
    // Navigate only to fixed, known views, never to user-controlled URLs.
    if (navigate && location.hash !== target) location.hash = target;
    const selected=index;setTimeout(()=>{if(dialog.open&&selected===index)spotlight.show(steps[index][4],true)},100);
  }
  function open() {
    if (dialog.open) return;
    opener = document.activeElement === document.body ? null : document.activeElement;
    navigating = false;
    index = 0;
    dialog.show();
    showStep(true);
    $('guide-next').focus();
  }
  function dismiss(explore = false) {
    navigating = explore;
    if (explore && location.hash !== steps[index][1]) location.hash = steps[index][1];
    remember();spotlight.clear();
    if (dialog.open) dialog.close();
  }
  $('open-guide').addEventListener('click', open);
  $('guide-close').addEventListener('click', () => dismiss());
  $('guide-skip').addEventListener('click', () => dismiss());
  $('guide-explore').textContent='Focus highlighted control';
  $('guide-explore').addEventListener('click', () => spotlight.focus());
  $('guide-back').addEventListener('click', () => { if (index > 0) { index--; showStep(); } });
  $('guide-next').addEventListener('click', () => { if (index === steps.length - 1) dismiss(true); else { index++; showStep(); } });
  dialog.addEventListener('cancel', () => {remember();spotlight.clear()});
  dialog.addEventListener('keydown', e=>{if(e.key==='Escape'){e.preventDefault();dismiss()}});
  dialog.addEventListener('close', () => {
    remember();spotlight.clear();
    if (navigating) {
      const heading = document.querySelector('main h1') || document.getElementById('main');
      if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus(); }
    } else if (opener && typeof opener.focus === 'function') {
      opener.focus();
    } else {
      $('open-guide').focus();
    }
  });
  function initialize() {
    // First-time deep links still receive the guide; opening it does not move the current view.
    if (!seen() && !document.body?.hasAttribute?.('data-workspace-locked')) open();
    window.addEventListener?.('workspace:entered',()=>{if(!seen())open();});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, {once:true});
  else initialize();
})();
