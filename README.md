# 🍕 SliceHaven Gourmet Pizza Delivery & Inventory Platform

> **Production-grade, full-stack pizza ordering and automated inventory management platform** with separate Admin and User roles, real-time order tracking, Razorpay test mode integration, and scheduled low-stock email notifications.

### 🌐 Live Deployment & Links

- **Live App (Netlify)**: [https://slicehaven-pizza-delivery.netlify.app](https://slicehaven-pizza-delivery.netlify.app)
- **Customer Login**: [https://slicehaven-pizza-delivery.netlify.app/login](https://slicehaven-pizza-delivery.netlify.app/login)
- **Admin Portal**: [https://slicehaven-pizza-delivery.netlify.app/admin/login](https://slicehaven-pizza-delivery.netlify.app/admin/login)
- **GitHub Repository**: [https://github.com/panchaldharmesh8123/PizzaDelivary](https://github.com/panchaldharmesh8123/PizzaDelivary)

[![Netlify Status](https://api.netlify.com/api/v1/badges/b436dbd0-3fb4-40dd-b502-244025d6a675/deploy-status)](https://app.netlify.com/projects/slicehaven-pizza-delivery/deploys)

---

## 🛠️ Tech Stack & Architecture

- **Frontend**: React 18, React Router DOM 6, Tailwind CSS, Lucide Icons, Socket.IO Client, Vite
- **Backend**: Node.js, Express.js, Socket.IO (WebSockets locally + polling fallback in serverless), Nodemailer, Node-cron, Razorpay SDK
- **Serverless Deployment**: Netlify Functions (`netlify/functions/api.mjs`, `netlify/functions/inventory-audit.mjs`) + **Netlify Blobs** persistence
- **Database**: Multi-engine architecture supporting **MongoDB (Mongoose)**, **Netlify Blobs** (`@netlify/blobs`), and local JSON data store (`data/db.json`)
- **Payment Gateway**: **Razorpay Test Mode** (`razorpay` Node.js SDK + Interactive official Razorpay modal)
- **Automated Scheduling**: **node-cron** (local) & **Netlify Scheduled Functions** (production) monitoring ingredient safety thresholds
- **Email Service**: **Nodemailer** with Ethereal instant test-account previews & clickable verification/reset links

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js** v18+ (tested on Node v22)
- **npm** v9+

### 2. Run the Application
The frontend is already pre-compiled into `frontend/dist`. You can launch the full-stack server with a single command:

```bash
# Navigate to backend directory
cd backend

# Start the full-stack server (Serves both API and UI on Port 5000)
node server.js
```

Then open your browser at:
👉 **[http://localhost:5000](http://localhost:5000)**

*(Alternatively, for frontend hot-reloading during development, run `npm run dev --prefix frontend` to open on [http://localhost:5173](http://localhost:5173))*

---

## 🔑 Pre-Seeded Credentials

Both accounts include **1-click "Fill Demo"** buttons directly on their respective login screens:

| Role | Portal URL | Email | Password | Access Scope |
| :--- | :--- | :--- | :--- | :--- |
| **Customer** | `/login` | `user@slicehaven.com` | `user123` | Menu, Custom Pizza Builder, Cart, Orders |
| **Admin** | `/admin/login` | `admin@slicehaven.com` | `admin123` | Inventory, Stock Adjustments, Order Board, Cron Audits |

---

## 📋 Complete Feature Checklist & Walkthrough

### 🍕 User Side
- [x] **User Registration with Email Verification**:
  - Secure registration (`/register`) with name, email, password, address, and phone.
  - Generates cryptographic verification token (`isVerified: false`).
  - Sends verification email via Nodemailer with clickable verification link and instant test URL.
  - Dedicated verification page (`/verify-email?token=...`) marks user verified and unlocks login.
- [x] **JWT-based Authentication & Authorization**:
  - Encrypted bcrypt password comparison.
  - Issues signed 7-day JWT tokens stored in localStorage.
  - Enforces `isVerified: true` before granting login.
- [x] **Forgot Password Flow**:
  - `/forgot-password`: Requests email and generates a 1-hour secure reset token.
  - Nodemailer sends password reset email with direct link.
  - `/reset-password?token=...`: Allows creating and confirming a new password.
- [x] **Pizza Variety Catalog**:
  - Shows 6 artisanal woodfired recipes (Margherita Rustica, Farmhouse Garden Feast, Smoky BBQ Paneer, Fiery Jalapeño Inferno, Truffle & Forest Mushroom, Quattro Formaggi).
  - Filterable by Category (All, Veg, Specialty) and instant search by toppings/name.
  - Dynamic "Add to Cart" and "Customize in Builder" options.
- [x] **Interactive Custom Pizza Builder Flow (4 Steps)**:
  - **Live SVG Canvas Visualization**: The interactive pizza preview reflects selected crust type, sauce swirl, cheese melt layer, and scattered vegetable toppings in real time!
  - **Step 1: Choose a Pizza Base (5 options)**:
    - Classic Thin Crust (₹150)
    - Fresh Pan Crust (₹180)
    - Hand-Tossed Gourmet (₹190)
    - Whole Wheat Thin (₹200)
    - Cheese Stuffed Crust (₹240)
  - **Step 2: Choose an Artisan Sauce (5 options)**:
    - San Marzano Classic Marinara (₹50)
    - Creamy Garlic Alfredo (₹70)
    - Smoky Bourbon BBQ Sauce (₹65)
    - Spicy Peri-Peri Arrabbiata (₹60)
    - Basil Pesto Verde (₹85)
  - **Step 3: Choose Cheese Type**:
    - Premium Shredded Mozzarella, Aged Cheddar, Quattro Blend, Italian Parmesan, Artisanal Vegan Mozzarella.
  - **Step 4: Choose Vegetables (Multiple Select)**:
    - Crisp Bell Peppers, Butter-Sautéed Mushrooms, Red Onions & Shallots, Spanish Black Olives, Spicy Pickled Jalapeños, Golden Sweet Corn, Farm Fresh Baby Spinach, Slow-Roasted Cherry Tomatoes.
  - Live price calculator dynamically sums ingredients and disables out-of-stock items.
- [x] **Order Summary & Checkout Page**:
  - Itemized breakdown of pizzas, custom dough, sauce, cheese, and vegetable selections.
  - Delivery address and phone number confirmation.
  - Bill summary: Subtotal, 5% GST, Free Delivery threshold (> ₹499), Grand Total.
- [x] **Razorpay Checkout Integration (Test Mode)**:
  - Backend creates Razorpay order (`/api/orders/razorpay/create-order`) and checks stock availability before processing.
  - High-fidelity **Razorpay Test Modal** displaying order total, payment options, and the official **"Success (Confirm Order)"** test button.
  - On clicking "Success", passes `razorpay_payment_id`, `razorpay_order_id`, and `razorpay_signature` to `/api/orders/razorpay/verify-payment`.
  - Backend verifies payment, atomically decrements inventory stock, and confirms the order!
- [x] **Real-Time Order Tracking**:
  - Stepper timeline tracking status transitions:
    `Order Received` ➔ `In Kitchen` ➔ `Sent to Delivery` ➔ `Delivered`
  - Connected via **Socket.IO** with automatic room subscription and resilient 4-second polling backup.
  - Customer sees live status changes the moment the kitchen admin updates them!

---

### 👨‍🍳 Admin Side
- [x] **Separate Admin Login Portal (`/admin/login`)**:
  - Completely isolated from user registration flow.
  - Strictly requires `role === 'admin'`. Regular customer credentials will receive 403 Forbidden.
  - Pre-seeded with `admin@slicehaven.com` / `admin123`.
- [x] **Live Inventory Management Dashboard**:
  - Categorized tables for **Pizza Bases (5)**, **Sauces (5)**, **Cheeses (5)**, and **Vegetables (8)**.
  - Displays current units in stock, configurable safety threshold, and visual status badges (`OPTIMAL`, `LOW STOCK`, `OUT OF STOCK`).
- [x] **Automatic Stock Decrement**:
  - Every confirmed order automatically deducts 1 unit for each constituent base, sauce, cheese, and veggie.
  - Real-time stock counts update live across open admin sessions without page refresh.
- [x] **Manual Stock Update Capability**:
  - Admin can click **"Adjust"** on any inventory item to modify stock quantity (+/- increments), update the safety threshold, or update the unit price.
- [x] **Automated Scheduled Threshold Audit (node-cron)**:
  - Runs on a periodic schedule (e.g. `*/5 * * * *`).
  - Scans all inventory items; if any ingredient falls below its `threshold`, automatically sends an urgent Low Stock Alert email to `admin@slicehaven.com` via Nodemailer.
  - Includes a **"Trigger Scheduled Stock Audit (node-cron)"** button in the Admin UI for instant on-demand evaluator testing!
- [x] **Order Management Panel**:
  - View all active and incoming orders with customer details, phone, delivery destination, and full ingredient customizations.
  - Filter by order status (`All`, `Order Received`, `In Kitchen`, `Sent to Delivery`, `Delivered`).
  - One-click advance buttons:
    - `Send to Kitchen` ➔ Sets status to `In Kitchen`
    - `Handover to Rider` ➔ Sets status to `Sent to Delivery`
    - `Mark Delivered` ➔ Sets status to `Delivered`
- [x] **Real-Time Synchronization**:
  - WebSockets broadcast `order_status_updated` instantaneously across connected customer dashboards.

---

## 🧪 Automated Test Suite

An automated end-to-end test suite (`backend/test_api.js`) validates all 15 core scenarios:

```bash
cd backend
node test_api.js
```

### Verified Test Results:
```text
1. Health Check: PASS
2. Pizzas List: PASS (6 pizzas)
3. Inventory List: PASS (5 bases, 5 sauces, 5 cheeses, 8 veggies)
4. Admin Login: PASS
5. User Login: PASS
6. User Registration: PASS
7. Email Verification: PASS
8. Forgot Password: PASS
9. Reset Password: PASS
10. Razorpay Create Order: PASS
11. Razorpay Verify Payment: PASS
12. Auto Inventory Decrement: PASS
13. Admin Status Update: PASS
14. Admin Manual Stock Update: PASS
15. Admin Stock Audit & Alert Trigger: PASS

--- Test Suite Completed: ALL TESTS PASSED ✅ ---
```
