import PublicHeader from '@/components/public/Header';
import PublicFooter from '@/components/public/Footer';
import WhatsAppFloatingButton from '@/components/public/WhatsAppFloatingButton';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';

export default function PortfolioPage() {
  const projects = [
    {
      title: 'Patel Traders Identity & Website',
      category: 'Web Development & Branding',
      desc: 'Complete brand logo design, visiting cards, and Next.js business catalog website for cotton exporter.',
      tag: 'Web & Graphics',
      image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80',
    },
    {
      title: 'Apex Healthcare Tri-Fold Brochure',
      category: 'Graphics Design & Printing',
      desc: 'Multi-page hospital brochure design and high-volume digital printing with UV gloss coat.',
      tag: 'Printing',
      image: 'https://images.unsplash.com/photo-1516321165247-4aa89a48be28?auto=format&fit=crop&w=1200&q=80',
    },
    {
      title: 'Shah Digital E-Commerce Portal',
      category: 'Web Application',
      desc: 'Online store with payment gateway, instant order notification, and custom inventory management.',
      tag: 'Web Application',
      image: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1200&q=80',
    },
    {
      title: 'Sayaji Commercial Complex Flex Banner',
      category: 'Outdoor Printing',
      desc: '30ft x 15ft heavy star flex banner design, printing, and metal frame installation in Raopura.',
      tag: 'Flex Printing',
      image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
    },
    {
      title: 'Vadodara Tech Park IT Network AMC',
      category: 'IT Infrastructure & CCTV',
      desc: 'Annual maintenance contract covering 25 workstations, IP CCTV system, and Gigabit networking.',
      tag: 'IT AMC',
      image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
    },
    {
      title: 'Festival Social Media Post Package',
      category: 'Graphics Design',
      desc: 'Monthly creative pack of 15 festive post graphics for retail jewellery brand in Vadodara.',
      tag: 'Social Media',
      image: 'https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?auto=format&fit=crop&w=1200&q=80',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#fffcf9] text-slate-800">
      <PublicHeader />

      <div className="py-16 max-w-7xl mx-auto px-4 sm:px-8 w-full space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-orange-600 bg-orange-100 px-3 py-1 rounded-full">Our Showcase</span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 font-heading">
            Recent Work & Portfolio
          </h1>
          <p className="text-slate-600 text-sm font-medium">
            Explore some of our recent graphic design, printing, web development, and IT infrastructure projects.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((item, idx) => (
            <div
              key={idx}
              className="bg-white border border-orange-100 rounded-2xl overflow-hidden hover:border-orange-400 hover:shadow-xl hover:shadow-orange-500/10 transition-all shadow-sm"
            >
              <div className="overflow-hidden border-b border-orange-100">
                <img src={item.image} alt={item.title} className="h-52 w-full object-cover" />
              </div>

              <div className="p-6 space-y-4 flex flex-col justify-between">
                <div>
                  <span className="px-3 py-1 bg-orange-100 border border-orange-200 rounded-full text-[10px] font-bold text-orange-700">
                    {item.tag}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-3 mb-2 font-heading">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed font-medium">{item.desc}</p>
                </div>

                <div className="pt-4 border-t border-orange-100 flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-500">{item.category}</span>
                  <Link href="/request-quote" className="text-orange-600 hover:text-orange-700 flex items-center gap-1 font-bold">
                    Similar Quote <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <PublicFooter />
      <WhatsAppFloatingButton />
    </div>
  );
}
