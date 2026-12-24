# Anasoya Graphics & Web Development - Production ERP + CRM System Walkthrough

Complete, production-ready ERP + CRM web application for **Anasoya Graphics & Web Development** (Vadodara, Gujarat, India).

---

## 🎯 Accomplished Features Across All 15 Development Phases

### 1. Technology Stack & Next.js App Router Architecture
- **Framework**: Next.js 15 (App Router), React 19, JavaScript ES6+
- **Styling**: Tailwind CSS with custom glassmorphism utilities & tailored brand palette
- **Icons**: `lucide-react`
- **Database & Auth & Storage**: Supabase PostgreSQL (20 normalized tables with UUID primary keys & RLS), Supabase Auth, Supabase Storage Buckets (`enquiry-files`, `business-assets`, `expense-receipts`)

---

### 2. Public Client Website & Online Enquiry Submission
- **Home Page (`/`)**: Hero section, service highlights (Graphics, Printing, Web Dev, IT AMC), key metrics, and quote request CTA.
- **About Us (`/about`)**: Company background and Vadodara office details.
- **Service Directory (`/services`)**: Full catalog of Graphics, Flex Printing, Business & E-commerce websites, and IT AMC services.
- **Portfolio Showcase (`/portfolio`)**: Visual showcase gallery of past client projects.
- **Contact Us (`/contact`)**: Office location in Raopura/Vadodara, working hours, direct phone call, and WhatsApp links.
- **Client Enquiry Form (`/request-quote`)**:
  - **No account creation required**.
  - All fields included: Client Name, Company Name, Email, Mobile, WhatsApp, Service Category & Sub-service dropdowns, Requirement Details, Quantity, Preferred Delivery Date, Target Budget, Reference File Upload to Supabase Storage, and Additional Message.
  - Auto-generates unique Enquiry ID (`ENQ-YYYYMMDD-XXXX`).
  - Sets initial status automatically to **"New"**.
  - Displays instant confirmation modal upon submission.

---

### 3. Admin Authentication & Route Security
- **Admin Login (`/admin/login`)**: Email/Password login via Supabase Auth + 1-Click Instant Admin Demo Mode.
- **Password Reset (`/admin/forgot-password`)**: Self-service password reset request form.
- **Auth Middleware (`middleware.js`)**: Automatic route protection blocking unauthorized access to `/admin/*`.

---

### 4. Single-Pane Admin Panel & CRM Operations
- **Dashboard (`/admin/dashboard`)**:
  - **11 KPI Cards**: Total Enquiries, New Enquiries, Contacted Clients, Quotations Sent, Pending Quotations, Approved Orders, Active Projects, Completed Projects, Pending Payments, Total Revenue, This Month Revenue.
  - **Interactive Charts**: Monthly Enquiries & Revenue Growth bar chart, Service-wise demand distribution.
  - **Follow-ups & Quick Actions Widget**: Today's pending CRM follow-ups with instant WhatsApp & call shortcuts.
- **Enquiry Management (`/admin/enquiries`)**: Full table with status badge controls (New → Contacted → Quotation Sent → Order Created → Completed), search by client/mobile/email, service filters, detail modal, and single-click WhatsApp connect.
- **Client Directory & CRM (`/admin/clients`)**: Client directory with GSTIN numbers, address, and 360° history modal.
- **Quotation Module (`/admin/quotations` & `/admin/quotations/new`)**:
  - Dynamic line item builder.
  - Automated math calculations for Subtotal, Discount, GST (18%), Grand Total, 50% Advance Payable, and Remaining Balance.
  - Formatted printable PDF viewer with direct print/download and WhatsApp share.
- **Order Management (`/admin/orders`)**: Fulfillment pipeline (Confirmed, In Progress, Ready, Delivered, Completed) with 50% advance vs balance tracking.
- **Project & Task Checklist (`/admin/projects`)**: Kanban project cards with interactive task checklists.
- **Products & Services Master (`/admin/products`)**: Catalog manager for purchase costs, selling prices, and GST rates.
- **Payments (`/admin/payments`)**: Record payment via Cash, UPI, Bank Transfer, Cheque.
- **GST Invoices (`/admin/invoices`)**: Printable GST invoice generator with paid vs balance status.
- **Expense Tracker (`/admin/expenses`)**: Operating overheads manager with category filters (Printing Material, Office, Software, Internet, Electricity, Marketing, Travel, Salary, Equipment, Other).
- **Vendors Directory (`/admin/vendors`)**: Supplier contact directory.
- **CRM Follow-up System (`/admin/followups`)**: Schedule & track daily follow-up calls and WhatsApp messages.
- **Business Analytics & CSV Export (`/admin/reports`)**: Sales, Revenue, Payment, Expense & Net Profit reports with one-click CSV download.
- **Admin Settings (`/admin/settings`)**: Business info, GSTIN, Quotation/Invoice prefixes, and default terms.

---

## 🧪 Verification Results

- **Next.js Production Build (`cmd /c npm run build`)**:
  - **26/26 pages compiled successfully** with 0 errors.
  - Middleware compiled cleanly (`91.5 kB`).
  - Zero syntax errors or broken imports across all client & server components.
