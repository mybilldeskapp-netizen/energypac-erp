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
2. Serve the folder with a web server (for example `php -S localhost:8080`) and open `http://localhost:8080/index.html.html`. Use a web server rather than `file://` so the Firebase SDK can load.
3. The first time, the login screen asks you to create the administrator. Records in Requisition/Purchase, Sales, Customer and the other modules sync through Firestore snapshots to other connected users.

Excel (`.xlsx`) and PDF export load SheetJS, html2canvas and jsPDF from cdnjs, so the first use needs internet.

## Important notes

- **Data and users.** Firestore is the shared source of truth; record data is not saved to localStorage. A save is complete only after Firestore accepts it. If a save fails, check the on-screen Firestore error, network connection, and project security rules. Firebase configuration is in `js/config.js`.
- **Firestore security.** The current login is an application-level gate, not Firebase Authentication. Firestore rules must be configured for this app before use; do not use public read/write rules for real customer or financial data. For production, integrate Firebase Authentication and enforce per-user access in Firestore rules.
- **Login.** The User ID / password screen is an application-level gate. For real security put the app behind your server's authentication.
- **Records are never erased.** Delete archives a record (tick "Show deleted" to restore) and every edit is kept in the Change history.
- **Subform rows.** Deleting a row archives it in the open parent form. Use **Show deleted subform rows** above the subforms to restore it, then click the main **Save** button to persist row changes to Firestore before signing out or reloading. Git push deploys source files; it does not save application records to Firestore.
- **AI.** Live checks (for example Qty x Rate not equal to Total) run in the browser. The "AI Review / AI Check" button needs the Claude
  platform (or your own AI endpoint wired into `sample` in `js/runtime-shim.js`).
- **Currency rates.** Rates in Settings are manually maintained ERP conversion rates (1 unit = INR); they are not live bank quotes.
- **ITC HS codes.** Every ITC HS field accepts only an 8-digit code in the tariff list in Settings. Matching codes and descriptions appear in a selectable blue list above the form; selecting a code closes the list, and an invalid 8-digit code is cleared immediately. Include descriptions in the tariff list to show them in the lookup.
- **HS code printing.** Printed forms show ITC HS codes with `(India)` and foreign HS codes with the associated purchase country's name.
- **Print.** Print opens an A4 document with 8 mm page margins and table borders in a new tab, then calls the browser print dialog. Layout tables marked as borderless remain borderless. If your browser blocks pop-ups use "Save PDF".
- **Excel and email.** Excel exports use the document/report print layout, with titled sheets, merged headings, readable columns, and print-friendly margins. Email opens a prefilled Gmail compose window in the browser, addressed to the company email in Settings > Company Details. Configure a valid company email first; the app prepares the message but does not send it. Direct sending requires a separately configured server-side email provider.

## Modules

Master (Client/Vendor, Transport & C&F, Product) · Purchase (Quotation & Comparison, Purchase Order & Bill, Costing, Proforma Invoice, Vendor Payment) ·
Sales (Proforma Invoice, LC, Shipment, Sales Invoice & Packing List, Client Payment) · Logistics (Data Entry, Transporter Billing, C&F Billing) ·
Inventory (GRN, Issue, Adjustment, Warehouse Stock, Ledger) · HR (Staff, Attendance, Payroll, Profit & Loss) · Reports (Financial Year Summary, party,
PO, PI, payment, LC, invoice reports) · Settings (company, logo, backup, ITC HS tariff, default terms, currency rates, users).
