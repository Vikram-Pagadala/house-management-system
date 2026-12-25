# NestLedger — House Management System

![NestLedger logo](logo.svg)

A responsive, open-source static house-management system demo for a **fictional** illustrated two-bedroom home. It combines room and appliance inventory, maintenance administration, recurring check reminders, service references and electricity bill records. No sign-in, backend, device access, actual home address, GPS or external dependencies.

> Never enter real home layouts, addresses, keys, account numbers, contacts, privately identifying model/serial information or sensitive records. This is not a safety inspection or repair guide. For electrical and appliance issues, seek qualified professional assistance and follow manufacturer documentation.

## Ten working workflows

| # | Workflow |
|---|---|
| 1 | Browse the clickable illustrative 2D floor plan, including common and attached washrooms, balcony and kitchen/fridge location. |
| 2 | Add fictional rooms with type and washroom/access notes. New registry rooms do not alter the fixed sample map. |
| 3 | Enter fixture counts and working counts for fans, lights, outlets and switches; invalid counts are rejected. |
| 4 | Add/edit appliance records: model, warranty end, room, working condition, manual reference and part reference. |
| 5 | Record broken items and condition issues, then mark resolved after a fictional professional service outcome. |
| 6 | Add recurring calendar check reminders and complete/reschedule checks. |
| 7 | Record fictional maintenance visits and review safe preparation/manual-reference checklist and service history. |
| 8 | Add a part purchase checklist entry, confirm model compatibility with a professional, then mark purchased locally. |
| 9 | Maintain fictional nearby service categories/areas/references and follow-up status. No actual provider search or contact. |
| 10 | Add electricity bills (month, kWh, INR amount, due date) and record demo payment flags. |

Supporting features: dashboard metrics, issue/maintenance history, CSV exports of rooms/appliances/bills/local activity, browser-local persistence, and reset with confirmation. Reports are lightweight demo summaries, not professional inspections or accounting records.

## Run

Open index.html in a modern browser or serve locally:

```sh
python3 -m http.server 8000
# Visit http://localhost:8000
node --test tests.test.js
```

No package installation. The tests use Node.js built-in test runner (Node 20+); browser functionality uses plain HTML/CSS/JS. GitHub Pages: go to Settings → Pages → Deploy from a branch → main / (root) → Save.

## Boundaries

- All sample data is fictional. The 2D plan demonstrates room association only, not architectural measurements or a real property.
- Counts represent user-supplied observations, not verified safety ratings. Do not use the fixture register to diagnose faulty circuits or perform repair. Do not open or disassemble equipment; contact qualified service professionals.
- The preparation checklist contains documentation and scheduling references only, not tools or DIY repair instructions.
- The service directory is fictional; no contacts, local provider availability, directions, booking or communication are supplied. Locate real professionals using trusted manufacturer or qualified local service sources outside the app.
- No electricity billing integration or financial transactions. Mark paid only changes local sample records. No tariff estimate or actual utility account information.
- Recurring reminders calculate the next date when completed. No scheduled alerts or background notifications.
- localStorage is browser-local, mutable and unencrypted, with no account, shared data, backend or reliable audit trail. Use fictional records only. Reset replaces the sample data. The demo is not a safety or property management production system.

## Contributing

Use GitHub Discussions for feature ideas and feedback, and Issues for real reproducible bugs. No starter issues are automatically seeded. Possible roadmap discussion topics include accessibility testing, optional fictional appliance category filters, charting bill trends, improved CSV export options, and printable fictional inspections.

See [CONTRIBUTING](CONTRIBUTING.md), [CODE_OF_CONDUCT](CODE_OF_CONDUCT.md), [SECURITY](SECURITY.md) and [LICENSE](LICENSE).
