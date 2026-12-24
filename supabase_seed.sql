-- ====================================================================
-- ANASOYA GRAPHICS & WEB DEVELOPMENT - DEMO SEED DATA
-- Location: Vadodara, Gujarat, India
-- ====================================================================

-- 1. SEED BUSINESS SETTINGS
INSERT INTO public.business_settings (
    business_name,
    address,
    phone,
    whatsapp,
    email,
    website,
    gst_number,
    invoice_prefix,
    quotation_prefix,
    currency,
    default_gst_rate,
    payment_terms,
    quotation_terms
) VALUES (
    'Anasoya Graphics & Web Development',
    'Off. No. 09, 5th Floor Zillion Landmark, Beside Bansal Mall, Tarsali Road, Vadodara, Gujarat-390009, India',
    '+91 91061 23033',
    '+91 91061 23033',
    'ansoya.ent90@gmail.com',
    'https://anasoya.com',
    '24AAAAA0000A1Z5',
    'INV',
    'QUO',
    'INR',
    18.00,
    '50% Advance along with Order approval, balance before final delivery.',
    'Quotation valid for 15 days from date of issuance. Rates exclusive of GST unless stated.'
) ON CONFLICT DO NOTHING;

-- 2. SEED CATEGORIES
INSERT INTO public.categories (name, description) VALUES
('Graphics Design', 'Professional corporate identity, logos, flyers, social media graphics'),
('Printing', 'High quality flex printing, visiting cards, brochures, digital printing'),
('Web Development', 'Custom responsive web applications, business websites, e-commerce'),
('IT Services', 'AMC, computer repair, CCTV, networking, system setup')
ON CONFLICT (name) DO NOTHING;

-- 3. SEED PRODUCTS & SERVICES MASTER
INSERT INTO public.products (product_code, product_name, category, description, unit, purchase_cost, selling_price, gst_rate) VALUES
('PRD-101', 'Logo Design - Premium Package', 'Graphics Design', 'Vector logo with 3 concepts, source files (AI, EPS, PNG, PDF)', 'Job', 500, 3500, 18),
('PRD-102', 'Visiting Card Design & Print (1000 Pcs)', 'Printing', '350 GSM Matte Laminated Cards with UV option', 'Box', 400, 1200, 18),
('PRD-103', 'Flex Banner Printing (Star Quality)', 'Printing', 'Heavy duty outdoor star flex print per sq ft', 'SqFt', 12, 28, 18),
('PRD-104', 'Corporate Brochure Design (Trifold / 4 Page)', 'Graphics Design', 'High resolution print ready trifold brochure design', 'Job', 800, 4500, 18),
('PRD-105', 'Festival & Social Media Banner Pack (12 Posts)', 'Graphics Design', 'Custom brand themed monthly festival posts for Instagram/FB', 'Month', 1000, 3000, 18),
('PRD-106', 'Business Website (5-7 Pages Responsive)', 'Web Development', 'Modern Next.js/React website with contact form & CMS', 'Project', 4000, 18000, 18),
('PRD-107', 'E-commerce Website (Full Setup)', 'Web Development', 'Online store with payment gateway, product management, admin', 'Project', 8000, 35000, 18),
('PRD-108', 'Website Maintenance & Hosting AMC (1 Year)', 'Web Development', 'Annual SSL, domain renewal, security updates & monthly backups', 'Year', 2000, 6000, 18),
('PRD-109', 'Annual IT Maintenance Contract (AMC)', 'IT Services', 'Quarterly hardware inspection, OS optimization & emergency support', 'Year', 3000, 12000, 18),
('PRD-110', 'CCTV Camera Setup & Networking (4 Cam IP Set)', 'IT Services', 'Complete installation, DVR/NVR configuration & mobile live stream', 'Job', 11000, 22000, 18)
ON CONFLICT (product_code) DO NOTHING;
