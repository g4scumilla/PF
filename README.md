# Provident Fund Inclusion Portal — G4S Cumilla Branch

Mobile-first web portal for **G4S Provident Fund Inclusion (G4S Cumilla Branch)**, hosted on **GitHub Pages** and backed by **Google Apps Script + Google Sheets**.

## Project Files

- `index.html` — Portal interface (mobile-first, responsive)
- `style.css` — Clean white/light styling with accessible blue action buttons
- `script.js` — Frontend lookup, read-only preview, and confirmation logic
- `Code.gs` — Google Apps Script backend (keep inside Google Apps Script, not on GitHub Pages)
- `README.md` — Step-by-step setup and deployment guide

---

## Step 1: Copy `Code.gs` into Google Apps Script

1. Open your Google Spreadsheet:
   `https://docs.google.com/spreadsheets/d/1FhK4ToZEr7UXfFcK4k-vszPcmw01ix3yuAzCL0s25ns/edit`
2. In the spreadsheet menu, tap **Extensions → Apps Script** (on Android Chrome, switch to **Desktop site** mode in the browser menu if needed).
3. Delete any existing code in `Code.gs`.
4. Copy the entire contents of `Code.gs` from this project and paste it into the Apps Script editor.
5. Tap the **Save** icon (or press `Ctrl+S`).

---

## Step 2: Deploy as a Web App & Configure Permissions

1. In the Apps Script editor, tap **Deploy → New deployment**.
2. Tap the gear icon next to **Select type** and choose **Web app**.
3. Set these exact options:
   - **Description**: `G4S Cumilla PF Portal`
   - **Execute as**: **Me** (your Google account)
   - **Who has access**: **Anyone**
4. Tap **Deploy**.
5. Google will ask for permission (**Authorize access**):
   - Choose your Google account.
   - If you see *"Google hasn't verified this app"*, tap **Advanced → Go to [project name] (unsafe)**.
   - Tap **Allow** so the script can read `Data`, add Clock Numbers to `List`, and write to the hidden `_SubmissionLogs` tab.
6. Copy the **Web app URL** shown on screen (it ends with `/exec`).

---

## Step 3: Connect the Web App URL to the Frontend

1. Open `script.js`.
2. Find line 9 at the top:
   ```js
   const APPS_SCRIPT_URL = 'PASTE_YOUR_APPS_SCRIPT_WEB_APP_URL_HERE';
   ```
3. Replace `'PASTE_YOUR_APPS_SCRIPT_WEB_APP_URL_HERE'` with your copied `/exec` URL inside quotes.
4. Save `script.js`.

*(Tip: Before editing `script.js`, you can also test your Web App URL directly in the portal's "Connect Google Apps Script Backend" box in your browser.)*

---

## Step 4: Upload Frontend Files to GitHub

1. Create a new public GitHub repository (for example: `g4s-cumilla-pf-portal`).
2. Upload these frontend files to the repository root:
   - `index.html`
   - `style.css`
   - `script.js`
   - `README.md`
   - `assets/aistudio/images__1__44af763e.png` (keep the same folder path so the header logo displays)
   *(You do not need to upload `Code.gs` for GitHub Pages to run, though keeping it in the repo does not hurt.)*
3. Commit the files to the `main` branch.

---

## Step 5: Enable GitHub Pages

1. Open your GitHub repository → **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **Deploy from a branch**.
3. Select Branch: **`main`** and Folder: **`/ (root)`**, then tap **Save**.
4. Wait 1–2 minutes and refresh the page to see your live GitHub Pages URL (`https://<your-username>.github.io/<repo-name>/`).

---

## How Eligibility & Spreadsheet Formulas Work

- **Lookup** reads only `Data!B2:E272` (and joining-date fallback `Data!C297:E528`). Email and password columns in `Data` are never read or sent to the browser.
- **Active PF Member Check** checks the `PFactivated` tab (`Clock` column). Existing PF members see their status and cannot submit again.
- **Eligibility Check** verifies a valid Joining Date and at least **1 year of service** (counted up to the last day of the current month). Missing joining dates or service under 1 year display available info only with the Submit button disabled.
- **Confirm & Save** writes **only** the Clock Number into the first empty cell of `List!B4:B150`. All existing formulas in `List` Columns `C:G` (`Name`, `Rank`, `Effective Date`, `Joining Date`, `Service till 31-Dec-2026`) calculate automatically without being modified.
- **Duplicate Prevention** checks `List!B4:B150` on the server before saving.
- **Submission Log** automatically records `Submission ID`, `Clock Number`, `SL`, `List Row`, and exact server timestamp inside a hidden `_SubmissionLogs` sheet.
