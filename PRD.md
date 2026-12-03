# E-commerce Platform — Product Requirements Document (PRD)

Version: 1.0 (Draft) | Prepared by: Rashed | Stack: Next.js + SQLite

## 1. Overview

A lightweight, fast, and simple e-commerce platform designed for selling products via Facebook ads. It includes: (a) a shop interface for customers and dedicated sales pages for individual products; (b) a shopping cart and order placement system; and (c) an admin panel to manage orders, products, site settings, and tracking. A key priority is the seamless integration of both client-side and server-side tracking.

## 2. Problem and Objectives

**Problem:** Creating individual landing pages and order systems for every product is time-consuming. Furthermore, browser-side pixels often fail to provide accurate data due to browser-based blocking mechanisms and restrictions on iOS devices.

**Objectives:**

- Enable the addition of a new product and the launch of an ad-ready sales page within 10 minutes.
- Ensure fast mobile loading speeds and a streamlined checkout process with minimal steps.
- Allow for the configuration of pixels, GTM (Google Tag Manager), and server-side tracking directly from the admin panel—without requiring any code changes.
- Provide a centralized dashboard to view all orders and update their statuses.

**Success Metrics:** Time to add a product ≤ 10 minutes; mobile LCP (Largest Contentful Paint) ≤ 2.5 seconds; deduplication rate for browser and server-side order events ≥ 95%.

## 3. Users

| Role | Description |
| --- | --- |
| Admin (Owner) | Manages products, orders, site settings, and tracking. |
| Customer | Arrives via Facebook ads on a mobile device; places orders as a guest (no login required). |

The initial version will support a single admin. Staff roles can be added later.

## 4. Scope

**Version 1 includes:** Shop page, product page, cart, checkout (guest), Cash on Delivery (COD), admin panel, and tracking settings/events.

**Next phase (Version 2):** Online payments (bKash/Nagad), courier API integration (Steadfast/Pathao, etc.), SMS notifications, coupons, abandoned checkout recovery, and staff roles.

**Out of scope:** Multi-vendor marketplace, customer accounts, and complex inventory/warehouse management.

## 5. Functional Requirements — Frontend

### 5.1 Shop Page (`/`)

- Grid display of all active products: image, name, price, and discounted price.
- Category filters and search (basic).
- Header/footer containing the site logo, name, and contact information (editable via the admin panel).

### 5.2 Product Page (`/product/[slug]`)

- Image gallery, title, price, stock status, and variants (size/color — optional).
- Rich-text description, feature list, and embedded video (optional).
- Sticky "Order Now" and "Add to Cart" buttons.
- Individual SEO title, description, and share image (Open Graph) for each product.
- Optional: Inline order form on the same page (landing-page style).

### 5.3 Cart and Checkout

- Adding products to the cart, adjusting quantities, and removing items. Cart will be persisted in the browser
- Checkout fields: Name, mobile number (with validation for Bangladeshi format), full address, district/area, notes
- Delivery charges: Inside/outside Dhaka (configurable by admin)
- Payment: Cash on Delivery (COD)
- Upon successful order: Thank-you page (`/thank-you/[orderNo]`) and order number
- Spam prevention: Honeypot and rate limiting

## 6. Functional Requirements — Admin Panel (`/admin`)

| Module | Features |
| --- | --- |
| Login | Email/password, session cookies, logout |
| Dashboard | Today’s/weekly orders and sales, count of pending orders |
| Products | Add/edit/delete/activate-deactivate, image upload, slug, price, stock, variants, SEO |
| Orders | List, filters (by status/date), order details, status updates (New → Confirmed → Shipped → Delivered / Cancelled / Returned), admin notes, CSV export, printable invoices |
| Site Settings | Site name, logo, favicon, phone/WhatsApp, address, delivery charges, footer text, custom scripts |
| Tracking | See section 7 below |

## 7. Tracking System (Key Requirements)

### 7.1 Client-Side (Browser)

- Enable tracking by simply entering the respective IDs in the admin settings: Meta Pixel ID, Google Tag Manager ID, GA4 Measurement ID, and TikTok Pixel ID (optional).
- All events are sent to a standard `dataLayer`, allowing for the integration of any tool via Google Tag Manager (GTM).
- Dedicated fields for adding custom scripts to the `<head>` and `<body>` sections (across all pages).

### 7.2 Server-Side

- Native support for Meta Conversions API; Access Token and Test Event Code can be configured via the admin panel.
- Supports Server-side GTM (sGTM) endpoints, enabling the transmission of events to an sGTM container (with first-party domain support).
- Purchase events are triggered directly from the server upon order creation, ensuring they are captured even if ad-blockers are active or the browser is closed.
- Includes automated logging and retry logic (up to 3 attempts) in the event of a server-side tracking failure.

### 7.3 Event List

| Event | Trigger | Browser | Server |
| --- | --- | --- | --- |
| PageView | Page load | Yes | Yes |
| ViewContent | Viewing a product page | Yes | Yes |
| AddToCart | Adding an item to the cart | Yes | Yes |
| InitiateCheckout | Accessing the checkout page | Yes | Yes |
| Purchase | Successful order completion | Yes | Yes | ### 7.4 Data Quality

- **Deduplication:** The browser and server will use the same `event_id`.
- **Match Quality:** `fbp`, `fbc` (derived from `fbclid`), IP address, User-Agent, and hashed (SHA-256) phone number, name, and city will be transmitted.
- UTM parameters and `fbclid` will be captured during the initial visit and associated with the order (visible in the order details).
- **Privacy:** Raw (unhashed) personal information will not be sent to any tracking platform; a cookie consent banner (optional toggle) is available.
- Admin
