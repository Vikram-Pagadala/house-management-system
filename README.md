# NestLedger — House Management System

![NestLedger logo](logo.svg)

A responsive, open-source static house-management system demo for an illustrated two-bedroom sample property. It combines room and appliance inventory, maintenance administration, recurring check reminders, service references and electricity bill records. No sign-in, backend, device access, actual home address, GPS or external dependencies.

> Never enter real home layouts, addresses, keys, account numbers, contacts, privately identifying model/serial information or sensitive records. This is not a safety inspection or repair guide. For electrical and appliance issues, seek qualified professional assistance and follow manufacturer documentation.

## Ten working workflows

| # | Workflow |
|---|---|
| 1 | Browse the clickable illustrative 2D floor plan, including common and attached washrooms, balcony and kitchen/fridge location. |
| 2 | Add sample rooms with type and washroom/access notes. New registry rooms do not alter the fixed sample map. |
| 3 | Enter fixture counts and working counts for fans, lights, outlets and switches; invalid counts are rejected. |
| 4 | Add/edit appliance records: model, warranty end, room, working condition, manual reference and part reference. |
| 5 | Record broken items and condition issues, then mark resolved after a sample professional service outcome. |
| 6 | Add recurring calendar check reminders and complete/reschedule checks. |
| 7 | Record sample maintenance visits and review safe preparation/manual-reference checklist and service history. |
| 8 | Add a part purchase checklist entry, confirm model compatibility with a professional, then mark purchased locally. |
| 9 | Maintain sample nearby service categories/areas/references and follow-up status. No actual provider search or contact. |
| 10 | Add electricity bills (month, kWh, INR amount, due date) and record demo payment flags. |

Supporting features: dashboard metrics, issue/maintenance history, CSV exports of rooms/appliances/bills/local activity, browser-local persistence, and reset with confirmation. Reports are lightweight demo summaries, not professional inspections or accounting records.


## Welcome dashboard

The welcome dashboard includes three record-derived charts: working fixture counts, open/resolved issue counts, and electricity usage from the latest recorded billing months. Values update when sample records change.

The dashboard also provides an original vector illustration and a direct link to Discussions for feedback.

## Walkthrough and feature guide

A first-visit product walkthrough explains key workflows and links directly to each view. Skip or finish it whenever you like, or reopen it via **How to use** in the page header. See the [step-by-step site guide](GUIDE.md) for the exact records and actions to explore.

## Run

Open index.html in a modern browser or serve locally:

```sh
python3 -m http.server 8000
# Visit http://localhost:8000
node --test tests.test.js
```

No package installation. The tests use Node.js built-in test runner (Node 20+); browser functionality uses plain HTML/CSS/JS. GitHub Pages: go to Settings → Pages → Deploy from a branch → main / (root) → Save.

## Boundaries

- The preloaded records are illustrative sample data. The 2D plan demonstrates room association only, not architectural measurements or a real property.
- Counts represent user-supplied observations, not verified safety ratings. Do not use the fixture register to diagnose faulty circuits or perform repair. Do not open or disassemble equipment; contact qualified service professionals.
- The preparation checklist contains documentation and scheduling references only, not tools or DIY repair instructions.
- The service directory contains sample entries; no contacts, local provider availability, directions, booking or communication are supplied. Locate real professionals using trusted manufacturer or qualified local service sources outside the app.
- No electricity billing integration or financial transactions. Mark paid only changes local sample records. No tariff estimate or actual utility account information.
- Recurring reminders calculate the next date when completed. No scheduled alerts or background notifications.
- localStorage is browser-local, mutable and unencrypted, with no account, shared data, backend or reliable audit trail. Use sample records only. Reset replaces the sample data. The demo is not a safety or property management production system.

## Contributing

Use GitHub Discussions for feature ideas and feedback, and Issues for real reproducible bugs. No starter issues are automatically seeded. Possible roadmap discussion topics include accessibility testing, optional sample appliance category filters, charting bill trends, improved CSV export options, and printable sample inspections.

See [CONTRIBUTING](CONTRIBUTING.md), [CODE_OF_CONDUCT](CODE_OF_CONDUCT.md), [SECURITY](SECURITY.md) and [LICENSE](LICENSE).


## Workspace access and appointments

The home page uses a shared public sample account: `admin@nestledger.com` / `Admin#9999`. This is a browser-local interface, **not authentication**. No sensitive or personal information should be entered. Open the workspace to see responsive dashboards, workflow shortcuts and the appointment calendar. Choose a service, location, future date and time; duplicate scheduled slots at the same location are rejected. The map illustrates sample zones and selecting a zone fills the appointment location. Complete eligible appointments or cancel pending ones. Records remain in local browser storage; no provider is contacted. Sign out returns to the home page; Reset restores the sample records and calendar. Maps are schematic, not navigable addresses.

## Communication drafts / WhatsApp

Choose **WhatsApp drafts** near the top of the local workspace. The page suggests a generic message purpose based on the current workflow. Select a template, review, then choose **Open WhatsApp** to open the unedited template in WhatsApp and select a recipient yourself. Edit and copy a draft locally; edited drafts never enter the WhatsApp URL. No recipient is preset. Messages are not sent automatically, no API or webhook is used, and no record is accessed by the draft feature. Never enter personal, medical, employee, student, financial, account, or other sensitive information. The chosen fixed template is handed to WhatsApp only on your explicit click.

## Staff & payroll

Open the sample workspace and choose **Staff & payroll** near the top of the workspace.

1. **Employees:** add or edit sample staff labels, roles, and hourly rates (integer paise).
2. **Leave:** request inclusive dates, then approve or decline. Resolve conflicting shifts before approval.
3. **Shifts:** select an employee, date and same-day start/end; overlapping shifts and approved leave are rejected.
4. **Payroll:** choose a date range and calculate illustrative gross pay from scheduled minutes and the current sample hourly rate, rounded per employee. This is not attendance verification, statutory payroll, a payslip, a shared HR database, or an actual payment.

The workforce area is browser-local and separate from other record models, including existing staff or payroll records. Use fictional labels and amounts; do not enter real employee information. Reset only workforce sample records from the staff workspace. For a dedicated payroll workflow, explore [PayLedger](https://vikram-pagadala.github.io/payroll-management-system/). Send feature ideas through this project's GitHub Discussions.


## Interaction and accessibility

Short press feedback, disclosure transitions and success/error feedback use one motion language in light and dark mode. Successful record changes use a small check reveal; informational and failed actions remain distinct. Reduced-motion preferences disable these effects. Native scrolling and keyboard workflows are preserved. No new library or backend is required.

### Reports & exports
Open **Reports & exports** (or the existing Reports section), select the relevant register and filter by its stored date or month where available. Download CSV or choose **Print / Save as PDF** to open the native browser print dialog. Report totals use the matching local sample records; INR amounts preserve their original units. Export files do not include login details. Avoid using real personal information in this sample workspace.
