import PublicHeader from '@/components/public/Header';
import PublicFooter from '@/components/public/Footer';
import WhatsAppFloatingButton from '@/components/public/WhatsAppFloatingButton';
import Link from 'next/link';
import { Palette, Printer, Globe, Monitor, Megaphone, ArrowRight, Check } from 'lucide-react';

export default function ServicesPage() {
  const categories = [
    {
      title: 'Graphics Design',
      icon: Palette,
      image: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=80',
      items: [
        'Logo Design (Vector & Brand Identity)',
        'Visiting Card Design',
        'Brochure Design (Bi-fold / Tri-fold)',
        'Flyer & Leaflet Design',
        'Poster Design',
        'Certificate Design',
        'Social Media Post & Banner Pack',
        'Banner & Billboard Design',
        'Flex Banner Design',
        'Festival Poster Pack',
        'Custom Graphic Design Services',
      ],
    },
    {
      title: 'Printing Services',
      icon: Printer,
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80',
      items: [
        'Flex Printing (Outdoor Star & Normal)',
        'Digital Printing (A4 / A3 / Custom)',
        'Visiting Card Printing (Matte, Gloss, Velvet)',
        'Brochure Printing',
        'Flyer & Pamflet Printing',
        'Certificate Printing on Premium Cardstock',
        'Poster Printing',
        'Sticker & Label Printing',
        'Other Custom Printing',
      ],
    },
    {
      title: 'Web Development',
      icon: Globe,
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
      items: [
        'Business Website (Responsive 5-10 Pages)',
        'Portfolio Website for Professionals',
        'E-commerce Website (Cart & Payment Gateway)',
        'High-Converting Landing Pages',
        'Website Maintenance & AMC',
        'Custom Web Applications (Next.js / React)',
        'Custom Business Software & ERP Integration',
        'Web Hosting & Domain Management',
      ],
    },
    {
      title: 'IT Services & AMC',
      icon: Monitor,
      image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
      items: [
        'Annual Maintenance Contract (AMC)',
        'CCTV Camera Installation & Live Setup',
        'Office Networking & Wi-Fi Setup',
        'Hardware & Software Troubleshooting',
      ],
    },
    {
      title: 'Digital Marketing',
      icon: Megaphone,
      image: 'https://images.unsplash.com/photo-1556157382-97eda2d62296?auto=format&fit=crop&w=1200&q=80',
      items: [
        'Social Media Marketing',
        'Google Ads Marketing & Pay Per-Click',
        'Search Engine Optimization (SEO)',
        'Search Engine Marketing (SEM)',
        'Content Marketing & Blogging',
        'Email Marketing Campaigns',
        'Online Reputation Management',
        'Influencer Marketing & Collaborations',
        'Video Marketing & YouTube Promotions',
        'Affiliate Marketing & Partnerships',
        'Mobile App Marketing & ASO',
        'Conversion Rate Optimization (CRO)',
        'Analytics & Data-Driven Marketing',
        'Marketing Automation & CRM Integration',
        'E-commerce Marketing & Product Listing Optimization',
        'Local SEO & Google My Business Optimization',
        'branding & Visual Identity Development',
      ],
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#fffcf9] text-slate-800">
      <PublicHeader />

      <div className="py-16 max-w-7xl mx-auto px-4 sm:px-8 w-full space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-orange-600 bg-orange-100 px-3 py-1 rounded-full">Service Directory</span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 font-heading">
            Our Comprehensive Services
          </h1>
          <p className="text-slate-600 text-sm font-medium">
            Professional solutions designed for small businesses, corporations, institutes, and individuals in Vadodara.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {categories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <div key={idx} className="bg-white border border-orange-100 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
                <div className="overflow-hidden rounded-2xl border border-orange-100">
                  <img src={cat.image} alt={cat.title} className="h-52 w-full object-cover" />
                </div>
                <div className="flex items-center gap-3 pb-4 border-b border-orange-100">
                  <div className="p-3 bg-orange-100 border border-orange-200 rounded-xl text-orange-600">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h2 className="text-xl font-extrabold text-slate-900 font-heading">{cat.title}</h2>
                </div>

                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {cat.items.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-slate-700 font-medium">
                      <Check className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/request-quote"
                  className="w-full py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-bold rounded-xl text-center flex items-center justify-center gap-2 transition-colors shadow-md block"
                >
                  <span>Request Quotation for {cat.title}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>

      <PublicFooter />
      <WhatsAppFloatingButton />
    </div>
  );
}
