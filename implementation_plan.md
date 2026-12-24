# Anasoya Graphics & Web Development - Production ERP + CRM System Implementation Plan

Building a complete, professional, production-ready ERP + CRM web application for **Anasoya Graphics & Web Development** (Vadodara, Gujarat, India).
The system includes a modern public client-facing website with online enquiry submission and a comprehensive single-pane Admin Panel covering CRM, Enquiries, Quotations with PDF export, Orders, Projects & Task management, Payments, GST Invoices, Expenses, Vendors, CRM Follow-ups, dynamic WhatsApp integration, Reports, and Business Settings.

---

## Technical Stack & Architecture

* **Frontend Framework:** Next.js (App Router, React 19, JavaScript ES6+)
* **Styling:** Tailwind CSS (Modern dark/light themes, sleek glassmorphic aesthetics, responsive grid)
* **Icons:** `lucide-react`
* **Database & Auth & Storage:** Supabase PostgreSQL (Normalized schema, UUID primary keys, Row Level Security), Supabase Auth (Admin login/password reset), Supabase Storage Buckets (`enquiry-files`, `business-assets`, `expense-receipts`)
* **PDF & Utilities:** HTML5 Canvas / jsPDF / `html2pdf.js` for dynamic PDF Quotation & Invoice generation
* **Deployment:** Vercel ready (Clean SSR/Client component separation, zero node native dependency issues)

---

## Database Architecture (Supabase PostgreSQL)

The schema will include 20 normalized tables with proper foreign keys, indices, and RLS policies:
1. `business_settings` (Business name, logo, address, GST, prefixes, payment/quotation terms)
2. `profiles` (Admin user details)
3. `clients` (Client directory, company, GST, mobile, email, notes)
4. `enquiries` (Client enquiries, status, service selection, budget, preferred date)
5. `enquiry_files` (Reference file upload metadata linked to Supabase Storage)
6. `products` (Product/Service Master with purchase cost, selling price, GST rates)
7. `categories` (Graphics, Printing, Web Dev, IT Services)
8. `quotations` (Quotation number, valid date, discount, GST, total, advance %, remaining balance, terms)
9. `quotation_items` (Line items for quotation)
10. `orders` (Order number, status, total, advance, balance, delivery date, assigned person, priority)
11. `order_items` (Line items for order)
12. `projects` (Project ID, type, start date, deadline, status, budget, assigned person)
13. `project_tasks` (Tasks within projects, status, priority, due date)
14. `payments` (Payment date, amount, method [Cash, UPI, Bank Transfer, Cheque], reference number)
15. `invoices` (Invoice number, GST number, billing address, paid, balance, status)
16. `invoice_items` (Line items for invoice)
17. `expenses` (Category, vendor, amount, date, payment method, attachment)
18. `vendors` (Vendor directory, company, mobile, GST)
19. `followups` (Follow-up date, type [Call, WhatsApp, Email], notes, status)
20. `notifications` (System notifications for new enquiries, pending payments, follow-ups)

---

## User Review Required

> [!IMPORTANT]
> - The application will be created with Next.js App Router in standard JavaScript (`.js` / `.jsx`) with Tailwind CSS and `@supabase/supabase-js`.
> - PDF Generation for Quotations and Invoices will use browser-side rendering engines to ensure 100% compatibility with Vercel serverless deployment without needing heavy Linux native binaries.
> - Explanations and step-by-step guidance will be written in simple Hindi / Hinglish alongside clear technical commands, as requested.

---

## Implementation Roadmap (15 Phases)

### Phase 1: Project Setup + Supabase Connection + Admin Auth
* Create Next.js App Router project in the root directory (`shreeji`).
* Install dependencies: `@supabase/supabase-js`, `@supabase/ssr`, `lucide-react`, `clsx`, `tailwind-merge`.
* Configure Tailwind CSS theme, Google Font (Inter/Outfit), and environment variables (`.env.local`).
* Create Supabase server & client helper utilities (`lib/supabase/client.js`, `lib/supabase/server.js`).
* Create Admin Auth pages (`/admin/login`, `/admin/forgot-password`).
* Add Auth middleware (`middleware.js`) to protect `/admin/*` routes from unauthorized access.

### Phase 2: Database Schema SQL + RLS Policies + Storage Buckets + Seed Data
* Generate complete consolidated SQL script `supabase_schema.sql`.
* Define RLS Policies: Public insert for `enquiries` and `enquiry_files`; Admin full access for all tables.
* Define Storage Buckets SQL config: `enquiry-files` (public upload), `business-assets`, `expense-receipts`.
* Create seed script `supabase_seed.sql` for categories, products, sample clients, enquiries, and initial business settings.

### Phase 3: Public Website + Client Enquiry Form
* Build public header, navigation, and footer.
* Create public pages:
  - `/` (Home page featuring services, banner, highlight stats, CTA)
  - `/about` (Company details, mission, expertise in Vadodara)
  - `/services` (Detailed breakdown of Graphics Design, Printing, Web Development, IT Services)
  - `/portfolio` (Showcase of past graphic design & web development projects)
  - `/contact` (Contact details, location, interactive map placeholder, direct buttons)
  - `/request-quote` (Comprehensive client enquiry form matching all required dropdowns & reference file upload to Supabase Storage with unique Enquiry ID generation `ENQ-YYYYMMDD-XXXX`).

### Phase 4: Admin Dashboard
* Build Admin Layout with responsive sidebar (collapsible for mobile/tablet) & top header (search, notifications count, admin profile, logout).
* Build Dashboard Overview (`/admin/dashboard`):
  - 11 KPI Cards (Total Enquiries, New Enquiries, Contacted Clients, Quotations Sent, Pending Quotations, Approved Orders, Active Projects, Completed Projects, Pending Payments, Total Revenue, This Month Revenue).
  - SVG/CSS responsive chart visualizations (Monthly Enquiries, Monthly Sales, Monthly Revenue, Service-wise breakdown, Order status breakdown).
  - Quick Action shortcuts and Today's Pending Follow-ups widget.

### Phase 5: Client / CRM Module
* Build `/admin/clients` list view with search by client name, company, email, mobile.
* Build `/admin/clients/new` and `/admin/clients/[id]` detail view showing complete client 360° history:
  - Enquiries list
  - Quotations list
  - Orders list
  - Payments history
  - Invoices list
  - Follow-up timeline

### Phase 6: Quotation Module
* Build `/admin/quotations` table view with filters by status (Draft, Sent, Viewed, Approved, Rejected, Expired).
* Build `/admin/quotations/new` (Convert from Enquiry or Create fresh):
  - Dynamic item table with automated Subtotal, Discount, GST (18%), Grand Total, Advance %, Advance Amount, and Balance calculation.
* Build Quotation PDF generator & preview modal with Print, Download PDF, Send Email, and WhatsApp share action buttons.

### Phase 7: Order Management
* Build `/admin/orders` table view & status pipeline (Pending, Confirmed, In Progress, Waiting for Client, Ready, Delivered, Completed, Cancelled).
* Detail view `/admin/orders/[id]` with order items, payment status breakdown (Advance Paid vs Balance), assigned team member, priority tag.

### Phase 8: Project Management
* Build `/admin/projects` view for Web Development & IT/Design projects.
* Build Project Detail view with kanban/list Task Manager (Todo, In Progress, Review, Completed), priority tags, start date & deadline trackers.

### Phase 9: Payments & Invoice Module
* Build `/admin/payments` (Record payment against Order/Invoice via Cash, UPI, Bank Transfer, Cheque).
* Build `/admin/invoices` list and GST Invoice generator with PDF view, payment status tracking (Paid, Partially Paid, Unpaid, Cancelled), and printable format.

### Phase 10: Expense & Vendor Management
* Build `/admin/expenses` list, category filter (Printing Material, Office, Software, Internet, Electricity, Marketing, Travel, Salary, Equipment), receipt attachment.
* Build `/admin/vendors` CRM directory.

### Phase 11: CRM Follow-up System & Dynamic WhatsApp Integration
* Build `/admin/followups` schedule list and calendar view.
* Create Dynamic WhatsApp Link Builder utility supporting templates:
  - Contact Enquiry
  - Send Quotation link/summary
  - Payment Reminder
  - Order Update
  - Thank You / Delivery confirmation
* Build Notifications center in Topbar.

### Phase 12: Business Reports Module
* Build `/admin/reports` with interactive tabs:
  - Enquiry Report, Sales Report, Revenue Report, Payment Report, Outstanding Payment Report, Expense Report, Profit Summary, Client Report, Service Sales.
  - Date range filtering & CSV export functionality.

### Phase 13: Product / Service Master & Admin Settings
* Build `/admin/products` master manager (Graphics, Printing, Web Dev, IT Services items with GST & rate management).
* Build `/admin/settings` (Business info, Logo, GST, Quotation/Invoice prefixes, default terms).

### Phase 14: Validation, Error Handling & Production Optimization
* Input validations (Mobile numbers, emails, required fields, date sanity checks).
* Global error boundary & user-friendly error banners (protecting raw DB error messages).
* Seed data toggle / cleanup script in settings.

### Phase 15: Deployment & Handover Guide
* Step-by-step Supabase project setup, SQL script execution order, RLS validation.
* Environment setup guide (`.env.local.example`).
* Vercel deployment instructions step-by-step.
* Simple Hindi/Hinglish documentation for beginner ease-of-use.

---

## Verification Plan

### Automated Verification
* Next.js build test (`cmd /c npm run build`) to ensure 0 syntax errors, 0 broken imports, 0 broken route handlers.
* Lint & dynamic route check across all `/admin/*` and public routes.

### Manual Verification
1. Test Public Enquiry submission form (`/request-quote`) -> Verify record insertion in Supabase `enquiries` table + reference file in `enquiry-files` storage bucket.
2. Test Admin Login (`/admin/login`) -> Verify session token set, redirect to `/admin/dashboard`, and route protection blocking unauthenticated access to `/admin/*`.
3. Test Enquiry -> Quotation conversion -> Verify calculation logic (Subtotal, GST, Advance %, Balance).
4. Test PDF export for Quotations & Invoices -> Verify formatted document preview & download.
5. Test WhatsApp dynamic link generation -> Verify formatted phone number & pre-filled text.
6. Test Payments & Status transitions -> Verify balance updates correctly.
7. Test Reports date filter & CSV export.
