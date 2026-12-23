# Planify — Responsive Product Pricing Cards

A modern, responsive SaaS pricing webpage built with pure **HTML5**, **CSS3**, and **Vanilla JavaScript** for **InternCircle Full Stack Web Development Project 03**.

## Features

- Three subscription plans: **Starter**, **Pro** (Most Popular), and **Team** (Best Value)
- Interactive **Monthly / Yearly** billing toggle with smooth sliding indicator
- Dynamic price updates for all three cards using HTML `data-*` attributes
- Automatic ~20% yearly savings display (`Save ₹1,198`, `Save ₹2,398`, `Save ₹4,798`)
- Accessible **Choose Plan** confirmation dialog (no real payments or personal data)
- Smooth CSS hover animations (`translateY(-6px)`) with `prefers-reduced-motion` support
- Responsive layout:
  - **Desktop (≥ 800px / 1280px+):** 3-column horizontal grid
  - **Tablet (768px) & Mobile (360px+):** Single column with **Pro (Most Popular)** appearing first
- Keyboard navigation, `aria-pressed` toggle states, live status announcements, focus rings, and ≥ 4.5:1 text contrast

## Project Structure

```text
Responsive Product Pricing Cards EB/
├── index.html                  # Semantic HTML5 structure, pricing cards, modal, compare table, FAQ
├── css/
│   └── style.css               # Design tokens, responsive grid, ribbons, animations, reduced motion
├── js/
│   └── script.js               # Billing toggle logic, dynamic price updates, modal confirmation
├── assets/
│   └── images/
│       └── planify-logo.svg    # Original geometric SVG logo mark for Planify
└── README.md                   # Project documentation and run instructions
```

## Pricing Summary

| Plan | Monthly | Yearly (~20% off) | Annual Savings |
| :--- | :---: | :---: | :---: |
| **Starter** | ₹499 | ₹4,790 | ₹1,198 |
| **Pro** *(Most Popular)* | ₹999 | ₹9,590 | ₹2,398 |
| **Team** *(Best Value)* | ₹1,999 | ₹19,190 | ₹4,798 |

## How to Run Locally

Option 1 — Open directly:
- Double-click `index.html` to open it in any web browser.

Option 2 — Run with a local server (recommended):
```powershell
python -m http.server 8000
```
Then open `http://localhost:8000` in your browser.

Option 3 — VS Code Live Server:
- Right-click `index.html` and choose **Open with Live Server**.

## How the Billing Toggle Works

1. The Monthly and Yearly buttons are real `<button type="button">` elements with `data-billing="monthly"` / `data-billing="yearly"` and `aria-pressed`.
2. Each price `<span class="price-amount">` stores both prices in HTML data attributes (`data-monthly`, `data-yearly`, `data-monthly-raw`, `data-yearly-raw`).
3. Clicking either button (or pressing Left/Right Arrow keys) calls `updateBillingCycle(cycle)` in `js/script.js`.
4. JavaScript updates:
   - the active toggle button and `aria-pressed` attributes,
   - all three card prices and `per month` / `per year` labels simultaneously,
   - the yearly savings badge text, and
   - the accessible `aria-live="polite"` status note.

## GitHub Upload Instructions

```powershell
git init
git add .
git commit -m "Build Planify responsive pricing cards webpage"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo-name>.git
git push -u origin main
```

To host it live for free on GitHub Pages: go to **Settings → Pages → Build and deployment → Source: Deploy from a branch**, select **`main`** and **`/ (root)`**, and click **Save**.
