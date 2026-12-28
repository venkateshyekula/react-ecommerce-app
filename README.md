# ShopEase - React TypeScript E-commerce Platform

ShopEase is a full-featured, multi-portal React + TypeScript e-commerce web application built with **Vite**, **React Router DOM**, **Context API**, **useReducer**, **Bootstrap 5**, **custom flat Myntra-inspired CSS**, **localStorage**, and a **JSON Server mock backend**.

Beyond the customer storefront, ShopEase includes role-based operations portals for **Admin**, **Seller**, **Customer Support**, and **Field Operations (Pickup & Delivery Agents)** with end-to-end workflows for returns, warehouse QC, pickup proof verification, refund settlement, escalations, wallets, rewards, and coupons.

---

## Table of Contents

- [Features](#features)
- [Design System](#design-system)
- [Tech Stack](#tech-stack)
- [Application Screenshots - Desktop](#application-screenshots---desktop)
- [Folder Structure](#folder-structure)
- [Architecture Overview](#architecture-overview)
- [Application Routes](#application-routes)
- [Backend Collections (`db.json`)](#backend-collections-dbjson)
- [Core Modules](#core-modules)
- [State Management](#state-management)
- [Validation Rules](#validation-rules)
- [Installation and Setup](#installation-and-setup)
- [Run Commands](#run-commands)
- [Default Login Credentials](#default-login-credentials)
- [Screenshot Capture Script](#screenshot-capture-script)
- [Testing Checklist](#testing-checklist)
- [Common Issues and Fixes](#common-issues-and-fixes)
- [Future Enhancements](#future-enhancements)
- [Project Status](#project-status)

---

## Features

### Customer Storefront & Account

- **Authentication & Profile:** Register, login, logout, protected routes, localStorage session persistence, multi-address book, profile management, and role-based demo login.
- **Product Discovery:** Home, category pages, product listing, product details, search (name/brand/category), multi-facet filters (category, brand, price, rating), product comparison, recommendations, reviews, Q&A, and wishlist.
- **Cart & Checkout:** `useReducer`-driven cart with stock caps, size support, persistent `localStorage`, coupon redemptions, wallet payments, reward points redemption, delivery promise calculation, and mock payment sessions (Credit Card, UPI, Cash on Delivery).
- **Orders & Returns:** Order success page, invoice generation/viewing (PDF via `jspdf`), order history with status/time filters and vertical tracking timelines, reorder, cancellation, customer return requests, `/my-returns` horizontal progress tracking, QC summaries, refund status, and goodwill compensation.
- **Wallet, Rewards & Savings:** Wallet balance and transactions, reward rules and redemptions, coupon history, and savings dashboard.
- **Customer Support:** Help Center, FAQ, Contact Support, and My Support Tickets.

### Seller Portal (`/seller/*`)

- Cutout charcoal shell (`SellerLayout`) with flat Myntra styling (`src/styles/sellerPortal.css`).
- Seller dashboard with KPI summary, sales report, order status donut, transactions, recent activities, and low-stock watchlist.
- Product catalog management (with `ResponsiveDropdown` category selection), order fulfillment, seller returns, return QC summaries, return disputes modal, and product Q&A.

### Admin Portal (`/admin/*`)

- Full admin console styled strictly in `src/styles/adminPortal.css`.
- Manage products, orders, users, sellers, warehouses, delivery zones/SLA rules, coupons, rewards, wallets, payments, refunds, return policies, automation rules, open-box/damaged inventory, escalations, and audit exports.

### Support Portal (`/support/*`)

- Cutout charcoal shell (`SupportLayout`) styled in `src/components/support/SupportLayout.css`.
- **Dashboard & Orders:** Operational overview and order lookup.
- **Tickets (`/support/tickets`):** Flat ticket workspace with 5 `ResponsiveDropdown` filters/status controls, flat activity timeline (`.myn-sup-tl-*`), and drag-and-drop attachment uploader (`.myn-sup-dropzone*`).
- **Escalations (`/support/escalations`):** Team assignment, SLA tracking, resolution guides, and evidence panels.
- **Payment Reconciliation (`/support/payments`):** Transaction verification and mismatch tracking.
- **Refund Queue (`/support/refunds`) & Refund Settlement (`/support/returns/settlement`):** End-to-end refund review and settlement workflows.
- **Returns (`/support/returns`):** Pickup partner assignment (`ResponsiveCalendar` + `ResponsiveDropdown`), pickup attempt history, package tracking timeline (`.myn-sup-ptl-*`), single-image drag-and-drop proof upload, and pickup proof verification.
- **Warehouse QC (`/support/returns/qc`):** Responsive 3-column workspace (`Requests | Items | QC Decision Panel`), interactive QC checklist, barcode/serial/IMEI verification, weight variance tracking, and drag-and-drop QC evidence photo upload.

### Field Operations Portals (`/agent/*`)

- Styled in `src/components/agent/AgentLayout.css` using `.myn-agent-*`.
- Agent dashboard, mobile-first task experience (`AgentMobileExperiencePage`), delivery agent dashboard, pickup agent dashboard, and legacy return pickups view.
- Support for task status updates, coordinate/location logs, OTP checks, proof uploads, failure reporting, and browser notifications.

---

## Design System

The redesigned portals and storefront follow a strict **Myntra-inspired flat CSS** aesthetic:

- **Typography:** `Figtree` font with bold uppercase labels and buttons.
- **Surface & Borders:** Flat white (`#ffffff`) and tinted (`#fafafa` / `#f5f5f6`) panels, sharp `2px` border radius, hairline `#eaeaec` / `#d4d5d9` borders, zero drop shadows or glow rings.
- **Color Palette:**
  - Charcoal frame / primary ink: `#282c3f`
  - Primary pink accent: `#ff3f6c` (hover `#e63562`, soft tint `#fff0f3`, border `#ffc6d3`)
  - Success teal: `#03a685` / `#14cda8` (soft tint `#e6f7f4`, border `#b8e9df`)
  - Warning amber: `#b77900` (soft tint `#fff9eb`, border `#ffe29a`)
  - Secondary / muted text: `#535766` / `#7e818c`
- **Shared Controls:**
  - `src/components/common/ResponsiveDropdown.tsx` replaces native `<select>` elements.
  - `src/components/common/ResponsiveCalendar.tsx` replaces native `<input type="date">`.
  - `.myn-sup-dropzone*` provides drag-and-drop file/image uploading with live drag highlight and validation.

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, React Router DOM
- **State Management:** Context API + `useReducer`
- **Styling & Icons:** Bootstrap 5 (grid/utilities baseline), Bootstrap Icons, custom flat CSS (`adminPortal.css`, `sellerPortal.css`, `AgentLayout.css`, `SupportLayout.css`, `index.css`)
- **PDF & Utilities:** `jspdf`, `jspdf-autotable`
- **Mock Backend:** JSON Server (`db.json` on port `4000`) + Node mock helper (`server.cjs`)
- **Persistence:** `localStorage` + JSON Server
- **Automation:** Puppeteer + `tsx` for screenshot capture

---

## Application Screenshots - Desktop

> Screenshot paths below refer to files generated by `npm run screenshots`.
> Confirm that these files exist before publishing the README.

### Storefront & Account

- Home Screen: [`screenshots/home-desktop.png`](screenshots/home-desktop.png)
- Registration: [`screenshots/register-desktop.png`](screenshots/register-desktop.png)
- Login: [`screenshots/login-desktop.png`](screenshots/login-desktop.png)
- Product Listing: [`screenshots/products-desktop.png`](screenshots/products-desktop.png)
- Electronics Category: [`screenshots/electronics-category-desktop.png`](screenshots/electronics-category-desktop.png)
- Product Details: [`screenshots/product-details-desktop.png`](screenshots/product-details-desktop.png)
- Shopping Cart: [`screenshots/cart-desktop.png`](screenshots/cart-desktop.png)
- Checkout: [`screenshots/checkout-desktop.png`](screenshots/checkout-desktop.png)
- User Profile: [`screenshots/profile-desktop.png`](screenshots/profile-desktop.png)
- Order History: [`screenshots/orders-desktop.png`](screenshots/orders-desktop.png)
- Route Not Found: [`screenshots/not-found-desktop.png`](screenshots/not-found-desktop.png)

---

## Folder Structure

```text
react-ecommerce-app/
  db.json
  package.json
  server.cjs
  README.md

  screenshots/
    *.png

  scripts/
    capture-screenshots.ts
    assign-sellers-to-products.cjs
    assign-sellers-and-create-users.cjs
    add-size-data-to-products.cjs

  src/
    assets/
    components/
      admin/
      agent/
      cart/
      common/
      layout/
      orders/
      products/
      returns/
      seller/
      support/
    context/
    data/
    hooks/
    pages/
      admin/
      agent/
      delivery/
      pickup/
      seller/
      support/
      *.tsx
    routes/
    services/
    styles/
      adminPortal.css
      sellerPortal.css
    types/
    utils/
    App.css
    App.tsx
    index.css
    main.tsx
```

---

## Architecture Overview

```text
React Components & Role-Based Pages
                ↓
   Context Providers & Custom Hooks
                ↓
           Service Layer
                ↓
        apiClient.ts Fetch Wrapper
                ↓
   JSON Server API / db.json + server.cjs
```

### Persistence Strategy

```text
localStorage:
  ecommerce_current_user
  ecommerce_cart_items

JSON Server (port 4000):
  61 mock data collections (see below)
```

---

## Application Routes

### Customer Storefront & Account

```text
/                       Home page
/login                  Login page (with grouped role demo accounts)
/register               Register page
/products               Product listing page
/products/:id           Product details page
/categories/:category   Category product page
/compare                Product comparison page
/recommended            Recommended for you
/wishlist               Wishlist page
/cart                   Protected cart page
/checkout               Protected checkout page
/payment                Payment processing page
/order-success/:orderId Protected order success page
/orders                 Protected order history page
/my-returns             Customer returns & refund tracker
/returns/request/:id    Submit a return request
/invoice/:orderId       Order invoice view/download
/profile                Protected profile page
/addresses              Address book page
/wallet                 Wallet & transactions
/rewards                Rewards page
/coupons                Coupon history page
/savings                Savings dashboard
/help                   Help Center
/faq                    FAQ page
/contact-support        Contact Support
/my-tickets             My Support Tickets
/privacy-policy         Privacy Policy
/*                      Not Found page
```

### Role-Based Operations Portals

```text
/seller/*               Seller Portal (dashboard, products, orders, returns, return-disputes, questions)
/admin/*                Admin Portal (catalog, orders, users, sellers, policies, rules, payouts, audits)
/support/*              Support Portal (dashboard, orders, tickets, escalations, refunds, payments, returns, returns/qc, returns/settlement)
/agent/*                Field Ops Portal (dashboard, mobile, returns, deliveries, returns-legacy)
```

---

## Backend Collections (`db.json`)

The documented mock database includes 61 collections covering the entire commerce and post-purchase lifecycle:

- **Core Commerce:** `products`, `users`, `sellers`, `addresses`, `orders`, `invoices`, `reviews`, `productQuestions`, `notifications`
- **Payments, Wallets & Promotions:** `checkoutPaymentSessions`, `paymentTransactions`, `paymentGatewayCallbacks`, `coupons`, `couponRedemptions`, `rewardRules`, `rewardTransactions`, `walletTransactions`
- **Returns, QC & Refunds:** `returnRequests`, `returnPolicyRules`, `returnQcInspections`, `returnCompensationCoupons`, `refundRequests`, `refunds`, `returnRefundSettlements`, `openBoxInventory`, `damagedReturnInventory`, `inventoryRestockLogs`
- **Return Logistics & Pickups:** `returnPickupPartners`, `returnPickupAttempts`, `returnPickupProofs`, `returnPackageTrackingEvents`, `returnSlaEscalations`
- **Support & Disputes:** `supportTickets`, `supportEscalations`, `supportTeams`, `supportTeamMembers`, `sellerReturnDisputes`, `sellerFulfillmentMappings`, `sellerPayoutAdjustments`
- **Field Agents & Automation:** `agentProfiles`, `agentAssignments`, `agentTaskLogs`, `agentEscalations`, `agentGeoLocationLogs`, `agentLiveTrackingSessions`, `agentLocationTracking`, `agentMobileActivityLogs`, `agentIncentiveRules`, `agentPayouts`, `deliveryPromise`, `deliveryProofs`, `deliverySlaRules`, `deliveryZones`, `pickupProofs`, `warehouses`, `returnAutomationRules`, `returnAutomationRuleAuditLogs`, `returnLogisticsAutomationRules`, `returnLogisticsAutomationRuleAuditLogs`, `returnOperationsAuditExports`, `unifiedOperationsAuditExports`

---

## Core Modules

- **Authentication (`AuthProvider`, `AuthContextObject`, `useAuth`):** Persists current user in `localStorage`, validates credentials via JSON Server, enforces role-based route protection.
- **Products (`productService`):** Fetches catalog, details, category slices, search/filter combinations, and seller mappings.
- **Cart (`CartProvider`, `CartContextObject`, `useCart`):** `useReducer` actions (`ADD_TO_CART`, `REMOVE_FROM_CART`, `INCREASE_QUANTITY`, `DECREASE_QUANTITY`, `CLEAR_CART`, `RESTORE_CART`) with stock caps and `localStorage` sync.
- **Checkout & Payments:** Handles delivery address, payment method selection, coupon/reward/wallet discounts, mock payment sessions, and order creation.
- **Orders, Returns & QC:** End-to-end fulfillment timeline, return requests, pickup assignment/proof verification, warehouse QC checklist + evidence capture, refund settlement, and goodwill compensation.
- **Support & Field Ops:** Ticket workflows, escalations, payment reconciliation, mobile-first agent task tracking, and live-style coordinate/proof logging.

---

## State Management

| State | Managed By | Persistence |
| --- | --- | --- |
| Current user | `AuthProvider` | `localStorage` |
| Cart items | `CartProvider` + `useReducer` | `localStorage` |
| Products, orders, returns, tickets, agents | Page state + service layer | JSON Server (`db.json`) |
| Filters, forms, UI drawers | Component/page `useState` | Not persisted |

---

## Validation Rules

Validation is handled in `src/utils/validation.ts` and inline component checks:

- Required fields, valid email format, password minimum 6 characters.
- Valid 10-digit Indian mobile number and 6-digit Indian pincode.
- Valid 16-digit card number, 3–4 digit CVV, and UPI ID format.
- File upload validation for pickup proof and QC evidence images (`image/*`, max 3 MB).

---

## Installation and Setup

```bash
cd react-ecommerce-app
npm install
```

---

## Run Commands

Start JSON Server, Vite dev server, and mock helper server together:

```bash
npm run start
```

Or run individually:

```bash
npm run dev           # Vite dev server
npm run server        # JSON Server on port 4000
npm run mock-server   # node server.cjs
npm run build         # TypeScript check + production build
npm run lint          # ESLint check
npm run preview       # Preview production build
npm run screenshots   # Capture desktop screenshots via Puppeteer
```

### Data Seed Helpers

```bash
npm run db     # Assign sellers to products
npm run user   # Assign sellers and create users
npm run size   # Add size data to products
```

### `package.json` Scripts

```json
{
  "scripts": {
    "dev": "vite",
    "server": "json-server --watch db.json --port 4000",
    "mock-server": "node server.cjs",
    "start": "concurrently \"npm run server\" \"npm run dev\" \"npm run mock-server\"",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "preview": "vite preview",
    "screenshots": "tsx scripts/capture-screenshots.ts",
    "db": "node scripts/assign-sellers-to-products.cjs",
    "user": "node scripts/assign-sellers-and-create-users.cjs",
    "size": "node scripts/add-size-data-to-products.cjs"
  }
}
```

---

## Default Login Credentials

```text
Email: test@example.com
Password: password123
```

Additional role-based demo accounts (Admin, Seller, Support, Warehouse QC, Pickup Agent, Delivery Agent) are available directly on the `/login` page.

---

## Screenshot Capture Script

```bash
npm run screenshots
```

Custom port example (PowerShell):

```powershell
$env:APP_BASE_URL="http://localhost:5174"; npm run screenshots
```

### Puppeteer Timeout Compatibility Fix

If Puppeteer throws `Property 'waitForTimeout' does not exist on type 'Page'`, use a native delay helper:

```typescript
const delay = (milliseconds: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

await delay(500);
```

---

## Testing Checklist

- **Storefront & Catalog:** Products load, images render, search/filter combinations work, wishlist/compare/Q&A operate, out-of-stock buttons disable.
- **Cart & Checkout:** Add/increment/decrement/remove/clear, stock caps, `localStorage` persistence, coupons/wallet/rewards apply, card/UPI/COD validation succeeds.
- **Orders & Returns:** Order history filters/pagination, vertical tracking timeline, invoice view, reorder, cancellation, customer return request, `/my-returns` horizontal progress tracker.
- **Seller Portal:** Dashboard KPIs, products (`ResponsiveDropdown` category), orders, returns, QC summary, dispute modal.
- **Support & QC:** Tickets (5 dropdowns, flat timeline, drag-and-drop attachments), escalations, payment reconciliation, refund queue/settlement, return pickup assignment (`ResponsiveCalendar`), proof upload/verification, 3-column Warehouse QC workspace.
- **Field Ops:** Mobile task workflow, status updates, proof uploads, notifications.
- **Responsive UI:** Verify desktop, laptop (`< 1280px`), tablet, and mobile (`< 768px`) layouts across all portals.

---

## Common Issues and Fixes

- **JSON Server Not Running:** Start with `npm run server` (or `npm run start`).
- **Unstyled Components on `/agent/returns-legacy`:** Import `SupportLayout.css` inside `ReturnPickupProofVerificationPanel.tsx` or `ReturnPackageTrackingPanel.tsx` if visiting `/agent/returns-legacy` directly without visiting `/support/*` first.
- **Images Showing as URL Text:** Always render `<img src={item.image} alt={item.name} />` instead of `{item.image}`.
- **Dynamic Form Values Not Updating:** Use computed keys (`[fieldName]: value`) and spread nested objects like `deliveryAddress`.
- **Windows Context Import Conflict:** Avoid files differing only by case; use `AuthProvider.tsx` / `AuthContextObject.ts` and `CartProvider.tsx` / `CartContextObject.ts`.
- **Old Ticket Timeline Styles:** Remove legacy `.support-ticket-progress-*` rules from `src/index.css` so `.myn-sup-tl-*` in `SupportLayout.css` renders cleanly.

---

## Future Enhancements

- Replace JSON Server mock backend with a production API (Node.js, Spring Boot, or .NET) and JWT authentication.
- Integrate a live payment gateway (Razorpay / Stripe).
- Add real-time WebSocket updates for tracking and support chat.
- Add unit tests (Vitest) and end-to-end tests (Playwright).
- Add dark mode toggle.
- Containerize with Docker and configure CI/CD via GitHub Actions.

---

## Project Status

- Full Customer Storefront & Account experience
- Seller, Admin, Support, and Field Operations portals
- Flat Myntra-inspired design system across portals and core views
- Shared `ResponsiveDropdown`, `ResponsiveCalendar`, and `.myn-sup-dropzone*` uploader components
- End-to-end returns, pickup proof verification, warehouse QC, refund settlement, wallet, rewards, and coupon workflows
- `json-server` mock backend with 61 collections + Puppeteer desktop screenshot tooling
