# CLUB LENO — The Customized Tees Shop (React.js E-Commerce + Zero-Code Admin CMS)

A full-fledged, mobile-first React.js e-commerce storefront and zero-developer Admin & Content Management Dashboard built for **Club Leno — The Customized Tees Shop**.

## Quick Start (Run Locally in 60 Seconds)

Prerequisites: **Node.js 18+** and **npm**.

```bash
# 1. Unzip and enter the project directory
cd club-leno-ecommerce

# 2. Install dependencies
npm install

# 3. Start the local development server
npm run dev
```

Open the local URL shown in your terminal (default: `http://localhost:5173`).

To create a production build for deployment (Vercel, Netlify, AWS Amplify, or Cloudflare Pages):

```bash
npm run build
```

---

## Included Features

### 1. Mobile-First Customer Storefront
- **Brand Identity**: Includes all three Club Leno logo variants (`public/logos/logo-red.png`, `logo-black.png`, `logo-white.png`).
- **Dynamic Announcement Bar & Flash Sale Strip**: Toggle and edit live from the Admin Dashboard.
- **Responsive Navigation & Multi-Currency Switcher**: Mobile slide-out drawer, live search, and INR / USD / EUR / GBP / AUD currency conversion.
- **Hero Banner Slider**: Supports separate Desktop and Mobile campaign images.
- **Product Catalog (PLP)**: Category tabs, size filter, customizable-only filter, search, and price sorting.
- **Product Detail Modal (PDP) & Custom Tee Studio**: Size & color swatches, size guide chart, live custom text + print placement + PNG artwork upload preview, HSN/GST display, and 6-digit Indian pincode delivery check.
- **Slide-Out Cart Drawer**: Free shipping progress bar, live coupon validation (`LENO15`, `DROP200`, `BOGO50`), and automatic GST (CGST + SGST) calculation.
- **India-Ready Checkout**: Indian state/pincode validation, optional B2B GSTIN field, UPI/Razorpay, Card, and Cash on Delivery (COD) with instant order sync to the Admin Dashboard.

### 2. Zero-Developer Admin & CMS Dashboard
Click **Admin CMS** in the top navigation bar to edit everything without touching code:
- **Visual Page & Content Manager**: Edit announcement bar, reorder/hide homepage sections, upload separate Desktop & Mobile hero banners, update Brand Story, FAQs, and live SEO metadata.
- **Catalog & Inventory Control**: Full product CRUD, variants (sizes/colors), SKU & stock counts, low-stock alerts, HSN codes, GST rates (5%/12%/18%), courier weights, direct photo uploads, and **Bulk CSV Import/Export**.
- **Order & Fulfillment Operations**: Filter by `Paid`, `COD Pending`, `Packed`, `Shipped`, `Delivered`, `RTO`, or `Cancelled`, assign Shiprocket/Delhivery AWB tracking, and print **GST Tax Invoices** & **4×6 Shipping Labels**.
- **Promotions & RBAC**: Create Percentage, Flat ₹, or BOGO coupons, toggle Flash Sales, test **Role-Based Access Control** (`Super Admin`, `Content Editor`, `Ops & Fulfillment Staff`), and export/restore full JSON store backups.

---

## Connecting to Production Backend (Next Step)

All CMS data currently persists in `localStorage` via `src/services/apiAdapter.js` so you can customize and preview immediately with zero server setup. When you are ready to connect **Payload CMS**, **Sanity + Medusa.js**, **Razorpay**, and **Shiprocket**:

1. Copy `.env.example` to `.env.local` and fill in your API keys.
2. Point `src/services/apiAdapter.js` to your live backend endpoints.
3. Deploy the `dist/` folder or connect this repository directly to **Vercel** or **Netlify**.
