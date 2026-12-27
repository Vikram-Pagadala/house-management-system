(function () {
  'use strict';
  const steps = [
  [
    "Welcome to NestLedger",
    "#overview",
    "Start with the overview of rooms, working fixtures, open issues and unpaid sample utility balances. Ten workflow shortcuts are available here.",
    "Review the summary and use a workflow shortcut. Changes are stored in this browser, not sent to a server."
  ],
  [
    "Explore the 2D sample layout",
    "#floor",
    "Choose a room in the illustrative floor plan to view fixture counts and its recorded appliances. The plan is a visual association example, not a measured drawing.",
    "Select the kitchen to see its fridge record, then switch to a bedroom."
  ],
  [
    "Inspect the fixture register",
    "#rooms",
    "The room table records total and working counts for fans, lights, outlets and switches. Count inputs are validated; a working count cannot exceed the total.",
    "Add a sample room or choose Inspect on an existing record. Use only administrative observations, never repair procedures."
  ],
  [
    "Inventory home appliances",
    "#appliances",
    "Appliance cards record a sample model reference, linked room, condition, warranty date, and optional documentation/part references.",
    "Add a sample appliance to a room and edit its condition. Do not enter actual serial numbers or private household details."
  ],
  [
    "Track issues and recurring reminders",
    "#issues",
    "Log observed condition issues, mark follow-up status, and create recurring calendar checks. Completing a check calculates its next due date; there are no background alerts.",
    "Add a sample issue or complete one of the recurring reminders to see the next scheduled date."
  ],
  [
    "Record professional maintenance and parts",
    "#maintenance",
    "The maintenance section records professional visits, a non-invasive preparation checklist, and parts references that require professional compatibility confirmation.",
    "Record an illustrative service visit or add a part reference. Mark a part confirmed before changing its local purchase flag; no actual purchase occurs."
  ],
  [
    "Manage sample service directory",
    "#services",
    "Record example service categories, area labels and local follow-up status. The directory does not contain real listings or make contact, search or booking requests.",
    "Follow the status of a Sample provider. For real electrical or appliance faults, seek a qualified professional and manufacturer guidance."
  ],
  [
    "Review bills, reports and activity",
    "#bills",
    "Enter illustrative billing periods, kWh, amounts and due dates. Mark a sample bill paid without sending any payment. Reports provide CSV exports and local activity history.",
    "Mark a sample bill paid, then open History & exports to download a room, appliance, bill or activity CSV. Use Reset data to restore sample records."
  ]
];
  const key = 'nestledger-guide-v1';
  const $ = id => document.getElementById(id);
  let index = 0;
  let opener = null;
  let navigating = false;
  const dialog = $('welcome-guide');
  if (!dialog || typeof dialog.showModal !== 'function') return;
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
  }
  function open() {
    if (dialog.open) return;
    opener = document.activeElement === document.body ? null : document.activeElement;
    navigating = false;
    index = 0;
    showStep(false);
    dialog.showModal();
    $('guide-next').focus();
  }
  function dismiss(explore = false) {
    navigating = explore;
    if (explore && location.hash !== steps[index][1]) location.hash = steps[index][1];
    remember();
    if (dialog.open) dialog.close();
  }
  $('open-guide').addEventListener('click', open);
  $('guide-close').addEventListener('click', () => dismiss());
  $('guide-skip').addEventListener('click', () => dismiss());
  $('guide-explore').addEventListener('click', () => dismiss(true));
  $('guide-back').addEventListener('click', () => { if (index > 0) { index--; showStep(); } });
  $('guide-next').addEventListener('click', () => { if (index === steps.length - 1) dismiss(true); else { index++; showStep(); } });
  dialog.addEventListener('cancel', () => remember());
  dialog.addEventListener('close', () => {
    remember();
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
