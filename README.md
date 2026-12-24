# Anasoya Graphics & Web Development - ERP + CRM System

Production-ready, complete ERP + CRM application for **Anasoya Graphics & Web Development** in Vadodara, Gujarat, India.

Built with **Next.js 15 (App Router)**, **React 19**, **Tailwind CSS**, **Lucide Icons**, and **Supabase PostgreSQL Database, Auth & Storage**.

---

## 🏗️ Complete Final Project Structure

```text
shreeji/
├── app/
│   ├── layout.js
│   ├── page.js                       # Public Home Page
│   ├── about/page.js                 # About Us Page
│   ├── services/page.js              # Service Directory
│   ├── portfolio/page.js             # Project Showcase
│   ├── contact/page.js               # Contact Us Page
│   ├── request-quote/page.js         # Client Enquiry Form (No login needed)
│   ├── globals.css
│   └── admin/
│       ├── layout.js                 # Admin Panel Shell (Sidebar & Top Header)
│       ├── login/page.js             # Admin Login Portal (Auth + 1-Click Demo)
│       ├── forgot-password/page.js   # Password Reset Request
│       ├── dashboard/page.js         # 11 KPI Cards + SVG Charts + Follow-ups
│       ├── enquiries/page.js         # Enquiry Table, Filters & Status Editor
│       ├── clients/page.js           # Client Directory & 360° History
│       ├── quotations/
│       │   ├── page.js               # Quotation Table & Printable PDF View
│       │   └── new/page.js           # Quotation Item Builder & Auto Calculations
│       ├── orders/page.js            # Order Fulfillment & Advance Payment Tracker
│       ├── projects/page.js          # Project & Task Checklist Manager
│       ├── products/page.js          # Product & Service Master Catalog
│       ├── payments/page.js          # Payment Records (Cash/UPI/Bank/Cheque)
│       ├── invoices/page.js          # GST Invoices Module
│       ├── expenses/page.js          # Category Expense Manager
│       ├── vendors/page.js           # Supplier & Vendor Directory
│       ├── followups/page.js         # CRM Schedule & WhatsApp Connect
│       ├── reports/page.js           # Business Analytics & CSV Export
│       └── settings/page.js          # Business Profile, GST & Prefixes
├── components/
│   ├── public/
│   │   ├── Header.jsx
│   │   ├── Footer.jsx
│   │   └── WhatsAppFloatingButton.jsx
│   └── admin/
│       ├── AdminSidebar.jsx
│       └── AdminHeader.jsx
├── lib/
│   ├── utils.js                      # INR Currency formatting, Dates & Unique ID
│   └── supabase/
│       ├── client.js                 # Browser Supabase Client
│       ├── server.js                 # Server Component Supabase Client
│       └── middleware.js             # Auth Protection Middleware
├── middleware.js                     # Next.js App Router Middleware
├── supabase_schema.sql               # 20 Tables, Indexes, RLS & Storage SQL
├── supabase_seed.sql                 # Sample Data SQL Script
├── package.json
├── tailwind.config.js
├── next.config.mjs
├── .env.local.example
└── README.md
```

---

## 🚀 Production Deployment Checklist (GitHub → Supabase → Vercel)

### Step 1: Create Supabase Project & Execute Database Schema
1. Sign in to [Supabase Dashboard](https://supabase.com) and click **New Project**.
2. Set Project Name: `anasoya-erp-crm` and database password. Choose Region `Mumbai (ap-south-1)`.
3. Go to **SQL Editor** in Supabase and paste the entire contents of [`supabase_schema.sql`](file:///c:/Users/Administrator/Documents/GitHub/shreeji/supabase_schema.sql). Click **Run**.
4. (Optional) Run [`supabase_seed.sql`](file:///c:/Users/Administrator/Documents/GitHub/shreeji/supabase_seed.sql) to populate sample master products, clients, and enquiries.
5. Go to **Project Settings → API** and copy:
   - `Project URL`
   - `anon public key`
   - `service_role secret key`

### Step 2: Configure Supabase Auth & Storage
1. Go to **Authentication → Users** in Supabase and click **Add User → Create User**. Enter your admin email and password.
2. Verify under **Storage → Buckets** that the public buckets `enquiry-files`, `business-assets`, and `expense-receipts` are active.

### Step 3: Local Testing
1. Update `.env.local` with your live Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```
2. Run development server:
   ```bash
   cmd /c npm run dev
   ```

### Step 4: Deploy to Vercel
1. Push your repository to GitHub.
2. Log in to [Vercel](https://vercel.com) and click **Add New → Project**.
3. Import your GitHub repository.
4. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
5. Click **Deploy**. Vercel will build and deploy your application automatically.
