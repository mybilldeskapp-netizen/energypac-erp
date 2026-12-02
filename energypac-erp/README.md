# Energypac Engineering Ltd. – Export / Import / Domestic Trading ERP

Plain HTML + CSS + JavaScript. No build step or framework; Firebase needs an internet connection.

## Files

| File | What it is |
|---|---|
| `index.html` | Page shell (login overlay, sidebar, main area) and the list of scripts to load |
| `css/style.css` | All styling, light and dark theme, print rules, login screen |
| `js/script.js` | The whole application: modules, forms, calculations, print formats, reports, dashboard, AI checks |
| `js/assets.js` | Company logo and world-map picture as data URIs (so print, PDF and Excel work offline) |
| `js/runtime-shim.js` | Firestore runtime with localStorage backup and file downloads |
| `js/config.js` | Firebase project config |
| `assets/` | The same logo, map and the animated login wallpaper as normal image files |

## Run

1. Enable Cloud Firestore for the Firebase project and configure Firestore security rules.
2. Serve the folder with a web server (for example `php -S localhost:8080`) and open `http://localhost:8080`. Use a web server rather than `file://` so the Firebase SDK can load.
3. The first time, the login screen asks you to create the administrator. Records in Requisition/Purchase, Sales, Customer and the other modules sync through Firestore snapshots to other connected users.

Excel (`.xlsx`) and PDF export load SheetJS, html2canvas and jsPDF from cdnjs, so the first use needs internet.

## Important notes

- **Data and users.** Firestore is the shared source of truth. Every write is also backed up in localStorage; if Firestore is unavailable, the app continues locally, shows an offline status, and queues local changes for sync after Firestore reconnects. Firebase configuration is in `js/config.js`.
- **Firestore security.** The current login is an application-level gate, not Firebase Authentication. Firestore rules must be configured for this app before use; do not use public read/write rules for real customer or financial data. For production, integrate Firebase Authentication and enforce per-user access in Firestore rules.
- **Login.** The User ID / password screen is an application-level gate. For real security put the app behind your server's authentication.
- **Records are never erased.** Delete archives a record (tick "Show deleted" to restore) and every edit is kept in the Change history.
- **AI.** Live checks (for example Qty x Rate not equal to Total) run in the browser. The "AI Review / AI Check" button needs the Claude
  platform (or your own AI endpoint wired into `sample` in `js/runtime-shim.js`).
- **Currency rates.** Rates in Settings are manually maintained ERP conversion rates (1 unit = INR); they are not live bank quotes.
- **Print.** Print opens an A4 document with 8 mm page margins and table borders in a new tab, then calls the browser print dialog. Layout tables marked as borderless remain borderless. If your browser blocks pop-ups use "Save PDF".
- **Excel and email.** Excel exports use the document/report print layout, with titled sheets, merged headings, readable columns, and print-friendly margins. Email opens a prefilled Gmail compose window in the browser, addressed to the company email in Settings > Company Details. Configure a valid company email first; the app prepares the message but does not send it. Direct sending requires a separately configured server-side email provider.

## Modules

Master (Client/Vendor, Transport & C&F, Product) · Purchase (Quotation & Comparison, Purchase Order & Bill, Costing, Proforma Invoice, Vendor Payment) ·
Sales (Proforma Invoice, LC, Shipment, Sales Invoice & Packing List, Client Payment) · Logistics (Data Entry, Transporter Billing, C&F Billing) ·
Inventory (GRN, Issue, Adjustment, Warehouse Stock, Ledger) · HR (Staff, Attendance, Payroll, Profit & Loss) · Reports (Financial Year Summary, party,
PO, PI, payment, LC, invoice reports) · Settings (company, logo, backup, ITC HS tariff, default terms, currency rates, users).
