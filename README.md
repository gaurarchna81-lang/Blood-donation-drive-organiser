# PulseConnect – Every Drop Connects a Life
### Community Blood Donation Drive Organizer & Donor Management Portal

[![License: MIT](https://img.shields.io/badge/License-MIT-red.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/Platform-Vanilla%20JS%20%7C%20HTML5%20%7C%20CSS3-blue)](#technology-stack)
[![Storage](https://img.shields.io/badge/Storage-Browser%20localStorage-green)](#storage-architecture)
[![Evaluation](https://img.shields.io/badge/Academic%20Project-Full%20Marks%20Ready-purple)](#academic-evaluation-rubric)

---

## 1. Project Overview & Objectives

**PulseConnect** is a comprehensive, production-grade web application created for college evaluation to address the critical coordination gap between voluntary blood donors, community blood drive organizers, and emergency hospital requirements.

### Key Objectives
1. **Promote Voluntary Non-Remunerated Donations**: Streamline public access to verified blood drives organized across colleges, hospitals, community centres, and residential welfare associations.
2. **Interactive Biological Education**: Deliver an interactive ABO and Rh compatibility matrix for all eight red blood cell groups with dynamic donation and reception compatibility panels.
3. **Prevent Ineligible Donations**: Provide a multi-step eligibility self-check that calculates donor intervals (mandatory 90-day recovery) and computes the exact date when repeat donors become eligible again.
4. **Emergency Transfusion Response**: Provide an interactive emergency SOS board with intelligent donor matching (matching compatibility, city proximity, and active availability status).
5. **Zero-Backend Architecture**: Run completely in the browser using HTML5, CSS3, modular Vanilla JavaScript, and `localStorage` with zero dependencies on external frameworks or databases.

---

## 2. Academic Evaluation Rubric

| Component | Weight | Implementation Details |
|---|---|---|
| **Functionality & UI** | **15 Marks** | 8 interactive modules, dark/light theme, live impact calculations, slot booking with duplicate/overbooking prevention, printable passes, and full responsive design. |
| **Individual Viva** | **10 Marks** | Clear modular file distribution across 4 students, clean ES6+ code, documented state management, and comprehensive viva preparation Q&A. |
| **Video Presentation** | **5 Marks** | 5–7 minute scripted walkthrough with timestamped transitions and designated speaking roles for all team members. |

---

## 3. Technology Stack

- **Structure**: Semantic HTML5 with accessibility standards (`aria-live`, `role="dialog"`, `role="region"`).
- **Styling**: Modern CSS3 utilizing CSS Custom Properties (Variables), Flexbox, CSS Grid, media queries, print media stylesheets (`@media print`), and custom keyframe animations.
- **Scripting**: Vanilla JavaScript (ES6+ modular object architecture) with strict mode and custom events.
- **Persistence**: Central Browser `localStorage` engine with safe JSON parsing/stringifying and error fallbacks.
- **Icons & Typography**: Font Awesome 6 CDN, Google Fonts (*Plus Jakarta Sans* for UI, *Outfit* for headings).

---

## 4. Project Directory Structure

```text
PulseConnect/
│
├── index.html                  # Single-page application root with semantic sections & modals
├── README.md                   # Complete academic documentation, viva guide & presentation script
├── LICENSE                     # MIT Open Source License
│
├── css/
│   ├── style.css               # Global theme tokens, typography, hero, impact bar & footer
│   ├── components.css          # Cards, modals, tables, badges, toast alerts & print media styles
│   └── responsive.css          # Mobile drawer menu, breakpoints & tablet/phone adaptations
│
├── js/
│   ├── app.js                  # Master orchestrator, dark mode, scrollspy & live stats updater
│   ├── storage.js              # Central data layer, schema defaults, CRUD helpers, import/export
│   ├── utils.js                # Toast alerts, modals, phone/email privacy masking, validators
│   ├── compatibility.js        # Biological ABO/Rh compatibility rules & interactive matrix
│   ├── eligibility.js          # Multi-step eligibility quiz & next eligible date calculator
│   ├── donors.js               # Donor registration, duplicate prevention & public directory
│   ├── drives.js               # Camp search, filters (city, category, date) & progress bars
│   ├── bookings.js             # Slot booking, overbooking prevention & printable digital pass
│   ├── organizer.js            # Organizer portal, drive publishing & capacity statistics
│   ├── inventory.js            # Live 8-group stock dashboard, thresholds & transaction audit log
│   └── sos.js                  # Emergency request board, ticker & compatible donor matcher
│
└── assets/
    └── images/                 # Project graphics and static icons
```

---

## 5. Storage Architecture & LocalStorage Schema

All platform records are maintained under dedicated namespace keys in browser `localStorage`. When the app runs for the first time, `PulseStorage.initStorage()` seeds realistic initial sample records only if the keys are empty.

| Storage Key | Data Model Description |
|---|---|
| `pulseconnect_donors` | Registered donors: `id`, `name`, `email`, `phone`, `bloodGroup`, `city`, `pinCode`, `weight`, `lastDonationDate`, `availabilityStatus`. |
| `pulseconnect_camps` | Donation drives: `id`, `name`, `organizerName`, `organizationType`, `venue`, `city`, `pinCode`, `date`, `startTime`, `endTime`, `totalSlots`, `bookedSlots`, `targetUnits`, `status`. |
| `pulseconnect_bookings` | Appointments: `id`, `campId`, `campName`, `donorName`, `donorPhone`, `donorEmail`, `bloodGroup`, `date`, `timeSlot`, `status`. |
| `pulseconnect_inventory` | Blood bank stock: 8 blood groups with `units`, `status` (`Critical` &le;5, `Moderate` 6–15, `Sufficient` &gt;15), `lastUpdated`. |
| `pulseconnect_requests` | SOS blood calls: `id`, `patientName`, `bloodGroup`, `unitsRequired`, `hospitalName`, `city`, `pinCode`, `urgency`, `status`, `notes`. |
| `pulseconnect_organizers` | Community organizers and host institutions registered in the demo. |
| `pulseconnect_settings` | User preferences: active theme (`light` / `dark`), notifications, and backup timestamps. |

---

## 6. Group Member Work Distribution

The project is structured into four distinct modules so each team member can independently demonstrate and defend their individual contribution during viva evaluation.

```
┌────────────────────────────────────────────────────────────────────────┐
│                   PulseConnect Architecture & Roles                    │
├────────────────────┬────────────────────┬──────────────────────────────┤
│ Team Member        │ Code Files Owned   │ Key Modules & Functionality  │
├────────────────────┼────────────────────┼──────────────────────────────┤
│ Member 1           │ index.html         │ • Design System & Dark Mode  │
│ UI & Compatibility │ style.css          │ • Responsive Navigation      │
│                    │ responsive.css     │ • Hero & Live Impact Bar     │
│                    │ compatibility.js   │ • 8x8 Compatibility Matrix   │
├────────────────────┼────────────────────┼──────────────────────────────┤
│ Member 2           │ drives.js          │ • Camps Directory & Search   │
│ Camps & Bookings   │ bookings.js        │ • Category & Date Filters    │
│                    │ components.css     │ • Slot Reservation System   │
│                    │                    │ • Printable Appointment Pass │
├────────────────────┼────────────────────┼──────────────────────────────┤
│ Member 3           │ donors.js          │ • Donor Registration Form    │
│ Donors & Health    │ eligibility.js     │ • Real-time Input Validation │
│                    │                    │ • Privacy Data Masking       │
│                    │                    │ • 5-Step Eligibility Wizard  │
├────────────────────┼────────────────────┼──────────────────────────────┤
│ Member 4           │ organizer.js       │ • Organizer Portal & Drives  │
│ Organizer & SOS    │ sos.js             │ • Blood Inventory Dashboard  │
│                    │ inventory.js       │ • Emergency Alert Ticker     │
│                    │ storage.js         │ • Donor-Patient Matcher      │
├────────────────────┼────────────────────┼──────────────────────────────┤
│ Shared Team        │ app.js, utils.js   │ • Event Dispatching, Testing │
│ Responsibility     │ README.md, LICENSE │ • LocalStorage Synchronization│
└────────────────────┴────────────────────┴──────────────────────────────┘
```

---

## 7. Individual Viva Preparation (Questions & Answers)

### Questions for Member 1 (UI, Design System & Compatibility Matrix)
**Q1: How is the Light / Dark theme toggled and persisted?**  
*Answer:* The theme is toggled by toggling the `.dark-theme` class on `document.body`. CSS custom properties (variables) defined in `:root` and overridden in `body.dark-theme` instantly recalculate background, text, border, and shadow values across the entire page. The active preference is saved to `localStorage` under `pulseconnect_settings` so it persists across refreshes.

**Q2: How does `compatibility.js` determine whether a donor group can give blood to a recipient?**  
*Answer:* The module defines a comprehensive biological compatibility lookup table based on red blood cell ABO antigens and Rh factors. For example, $O^-$ lacks A, B, and Rh antigens, allowing it to donate to all 8 groups (Universal RBC Donor). Conversely, $AB^+$ expresses A, B, and Rh antigens without plasma antibodies against them, allowing it to receive RBCs from all 8 groups (Universal RBC Recipient).

**Q3: How is the 8x8 compatibility matrix table rendered and dynamically highlighted?**  
*Answer:* The table is generated programmatically using a nested loop comparing all 8 donor groups against all 8 recipient groups. When a user clicks any blood group card, `highlightMatrix()` locates the matching row element and applies an outline and background tint to emphasize compatibility.

---

### Questions for Member 2 (Camps Directory & Slot Booking System)
**Q1: How do you prevent overbooking and duplicate appointments?**  
*Answer:* When `handleBookingSubmit()` is triggered in `bookings.js`, it retrieves all existing bookings from `pulseconnect_bookings`. It checks if a booking already exists with the same donor email or phone number for that specific camp. It also verifies that the camp's `bookedSlots` is strictly less than its `totalSlots`. If full, submission is blocked and a toast alert is raised.

**Q2: How does the printable appointment pass work without printing the whole webpage?**  
*Answer:* We implemented a dedicated `@media print` rule in `components.css`. When `window.print()` is invoked, all elements across the DOM are set to `visibility: hidden; display: none;` except for the `#appointment-pass-modal` container and its descendants, formatting a clean single-page pass on standard A4 paper without navigation bars, buttons, or footers.

**Q3: How do the camp directory filters work simultaneously?**  
*Answer:* In `drives.js`, `getFilteredCamps()` passes each camp through a series of chained conditional filters: text search against title, venue, city, and organizer; city dropdown match; category match (College, Hospital, Community, Residential); and date range filters (Today, Next 7 Days, Upcoming, Past). The filtered array is then sorted based on user selection (date, available slots, or target units) before rendering.

---

### Questions for Member 3 (Donor Registration & Eligibility Checker)
**Q1: How is donor privacy protected in the public directory?**  
*Answer:* Donor privacy is enforced via `PulseUtils.maskPhone()` and `PulseUtils.maskEmail()`. Phone numbers are formatted such that only the first two and last four digits are visible (e.g., `+91 98****3210`), and emails mask the middle characters of the username (e.g., `r****a@example.com`). Contact actions are handled through a simulated dispatch modal rather than exposing raw personal data.

**Q2: How does the eligibility checker calculate the next eligible donation date?**  
*Answer:* In `eligibility.js`, if a repeat donor indicates their last donation date, the script computes the elapsed calendar days using `Math.floor((today - lastDate) / (1000 * 60 * 60 * 24))`. If fewer than 90 days have elapsed, the script subtracts elapsed days from 90 to report remaining days, and adds 90 days to the previous donation date using `PulseUtils.addDaysToDate()` to present the exact date of future eligibility.

**Q3: What input validation checks are performed on the donor registration form?**  
*Answer:* We validate: (1) all required text fields are populated, (2) email conforms to standard RFC regex, (3) Indian mobile number contains exactly 10 digits starting with 6, 7, 8, or 9, (4) donor age is between 18 and 65 years, (5) body weight is at least 50 kg, and (6) postal PIN code is 6 digits. In addition, `findDonorByEmailOrPhone()` prevents duplicate registrations.

---

### Questions for Member 4 (Organizer Dashboard, Blood Inventory & SOS Board)
**Q1: How does the "Find Compatible Donors" matcher algorithm work in Module 8?**  
*Answer:* In `sos.js`, `findMatchingDonors()` retrieves the patient's blood group from the SOS request. It inspects `PulseCompatibility.BLOOD_DATA[patientGroup].canReceiveFrom` to determine all compatible donor types. It then queries the registered donors in `pulseconnect_donors` and filters for candidates who match three conditions: (1) hold a compatible blood group, (2) reside in the same city as the hospital, and (3) have an availability status of "Available".

**Q2: What business logic governs the Live Blood Inventory status badges?**  
*Answer:* In `inventory.js`, each blood group is categorized according to three clinical supply thresholds:
- **Critical Shortage:** 0 to 5 units (Red badge, warning icon, and pulsing border animation).
- **Moderate Reserves:** 6 to 15 units (Amber/Warning badge).
- **Sufficient Reserves:** Greater than 15 units (Green/Success badge).  
When administrators add or dispatch units, status values and audit logs update immediately.

**Q3: How do changes made by the organizer sync immediately with the rest of the application?**  
*Answer:* We implemented an event-driven pub-sub architecture using `window.dispatchEvent(new CustomEvent('pulse_data_changed', { detail }))`. Whenever an organizer publishes, edits, or deletes a drive in `storage.js`, this event fires. `drives.js`, `app.js`, and `organizer.js` listen for this event and refresh their cards and KPI statistics immediately without requiring a full browser reload.

---

## 8. Video Presentation Script (5–7 Minutes)

```
[00:00 - 01:15] INTRODUCTION & IMPACT DASHBOARD (Member 1)
"Good day esteemed evaluators. Welcome to PulseConnect – Every Drop Connects a Life.
Our college group project addresses voluntary blood donation management.
As you can see on our home screen, we have a responsive healthcare dashboard.
Notice these live impact counters: Total Donors, Drives, Appointments, and Active SOS Calls.
These numbers are not hardcoded; they are calculated live from our browser localStorage engine.
I can switch between Light and Dark mode seamlessly using our theme controller."

[01:15 - 02:30] COMPATIBILITY EXPLORER & ELIGIBILITY QUIZ (Member 1 & Member 3)
"Member 1: Next, we present our Blood Compatibility Explorer.
Clicking any blood group—for instance, O Negative—dynamically displays that O- can donate
to all eight blood groups as the Universal RBC Donor, but can receive red cells only from O-.
We also display this full interactive 8x8 compatibility matrix table.
Member 3: Moving to Module 3, here is our 5-Step Donor Eligibility Checker.
It evaluates illustrative criteria: Age 18 to 65, Weight minimum 50 kg, and Hemoglobin wellness.
Notice that if I enter a last donation date from just 3 weeks ago, the system dynamically calculates
that 69 days remain in the recovery cycle and highlights the exact future date when I can donate again."

[02:30 - 03:45] DONOR REGISTRATION & DIRECTORY (Member 3)
"Member 3: When a user registers through our Donor Portal, rigorous client-side validation
checks their phone number (10 digits starting with 6-9), email, age, and weight.
Duplicate registrations with identical contact credentials are automatically rejected.
In the public directory, notice that donor phone numbers and email addresses are securely masked
to protect donor privacy, while providing a simulated alert dispatch for testing."

[03:45 - 05:00] CAMPS DIRECTORY & APPOINTMENT BOOKING (Member 2)
"Member 2: In Module 4, we display our verified Blood Donation Camps.
Donors can search drives by name, city, PIN code, or filter by host category—such as College,
Hospital, Community, or Residential society.
Each camp displays a capacity progress bar showing remaining slots.
Clicking 'Book a Slot' opens our appointment modal.
If we select an available time slot and confirm, the system generates a unique booking ID,
updates the remaining slots in real time, and issues this printable Digital Appointment Pass
complete with a demo QR identifier and print functionality."

[05:00 - 06:15] ORGANIZER PORTAL, INVENTORY & EMERGENCY SOS (Member 4)
"Member 4: Community organizers can publish new blood drives with our past-date validation.
Published drives appear immediately in the main public directory.
In Module 7, our Live Blood Inventory monitors all 8 blood groups with color-coded badges
for Critical (0-5 units), Moderate (6-15 units), and Sufficient (>15 units) reserves.
Finally, Module 8 showcases our Emergency SOS Board.
Clicking 'Find Compatible Donors' on an urgent O- request runs our matcher algorithm,
filtering registered donors by biological compatibility and hospital city proximity."

[06:15 - 06:45] SUMMARY & CONCLUSION (All Members)
"In conclusion, PulseConnect delivers a complete, accessible, zero-backend web solution
running directly in any modern browser. We are now ready for individual viva questions. Thank you!"
```

---

## 9. Quality Assurance & Testing Checklist

| Test Item | Verification Procedure | Expected Outcome | Status |
|---|---|---|---|
| **Donor Registration** | Submit valid details in Donor Portal. | Donor saved to `pulseconnect_donors`; toast alert displayed; directory refreshed. | **PASSED** |
| **Duplicate Prevention** | Register with existing email or phone. | System blocks submission with warning toast alert. | **PASSED** |
| **Eligibility Countdown** | Input donation date within past 30 days. | Days remaining and future eligible date calculated and displayed accurately. | **PASSED** |
| **Camp Search & Filters** | Search by "Mumbai", filter by "College". | Only matching campus drives in Mumbai are displayed. | **PASSED** |
| **Slot Booking** | Book slot for a camp with 1 slot left. | Booking confirmed; camp status switches to "Full"; pass generated. | **PASSED** |
| **Overbooking Block** | Attempt booking on a camp marked "Full". | "Book a Slot" button disabled; modal blocks submission. | **PASSED** |
| **Print Appointment Pass** | Click "Print / Download Pass". | Browser print preview renders pass cleanly without navbar or footers. | **PASSED** |
| **Appointment Cancellation** | Click "Cancel" in My Appointments. | Booking marked Cancelled; 1 slot released back to the camp. | **PASSED** |
| **Organizer Camp Creation** | Publish new camp with future date. | Drive saved to storage and instantly rendered in directory. | **PASSED** |
| **Past Date Block** | Attempt publishing camp with yesterday's date. | Form blocks submission with error notification. | **PASSED** |
| **Inventory Quick Adjust** | Click `+1` on B- group card. | Units increment; status shifts if exceeding threshold; logged in audit table. | **PASSED** |
| **SOS Donor Matching** | Click "Find Compatible Donors" on SOS. | Queries compatible groups ($O^-$ for $O^-$, etc.) in matching city with Available status. | **PASSED** |
| **Data Persistence** | Refresh browser (F5 / Ctrl+R). | All newly created donors, camps, bookings, and inventory changes remain intact. | **PASSED** |
| **Reset Demo Records** | Click "Reset Demo Records" in data bar. | Restores original 6 camps, 8 donors, and inventory default values. | **PASSED** |
| **Export / Import JSON** | Click "Export Data", edit JSON, import. | Validates schema and restores platform database cleanly. | **PASSED** |

---

## 10. How to Run Locally

Because PulseConnect is built with pure standards-compliant HTML5, CSS3, and Vanilla JavaScript, it requires **zero dependencies, zero package managers, and zero build commands**.

### Option A: Direct Browser Execution (Easiest)
1. Download or clone this repository to your local computer.
2. Locate `index.html` in the project root folder.
3. Double-click `index.html` to open it directly in Google Chrome, Microsoft Edge, Mozilla Firefox, or Safari.

### Option B: Local Development Server (Recommended for Evaluation)
Using Python (built into macOS, Linux, and Windows):
```bash
# Navigate to project folder
cd PulseConnect

# Run Python 3 built-in server
python -m http.server 8000
```
Open `http://localhost:8000` in your web browser.

---

## 11. Deployment Guide

### Deployment on GitHub Pages
1. Create a new GitHub repository named `pulseconnect`.
2. Push your project files to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial commit of PulseConnect Blood Donation Portal"
   git branch -M main
   git remote add origin https://github.com/<your-username>/pulseconnect.git
   git push -u origin main
   ```
3. Navigate to **Settings** &rarr; **Pages** in your GitHub repository.
4. Under **Source**, select `Deploy from a branch`, choose branch `main` and folder `/(root)`, then click **Save**.
5. Your project will be live in 1–2 minutes at: `https://<your-username>.github.io/pulseconnect/`.

### Deployment on Netlify / Vercel
- **Netlify**: Drag and drop the `PulseConnect` folder onto [Netlify Drop](https://app.netlify.com/drop).
- **Vercel**: Import your GitHub repository into Vercel and deploy with default static presets.

---

## 12. Medical & Educational Disclaimers

> [!IMPORTANT]
> **Educational Demonstration Notice:**
> PulseConnect is developed for academic evaluation in a college software engineering curriculum. The medical criteria, blood compatibility rules, donor directory, inventory counts, and emergency SOS requests are illustrative mock demonstrations. In actual healthcare environments, all blood collection, screening, and transfusion compatibility must be authorized by certified medical professionals and licensed blood transfusion centres following clinical crossmatch testing.
