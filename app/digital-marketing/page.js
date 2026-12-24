import PublicHeader from '@/components/public/Header';
import PublicFooter from '@/components/public/Footer';
import WhatsAppFloatingButton from '@/components/public/WhatsAppFloatingButton';
import Link from 'next/link';
import { TrendingUp, Search, Megaphone, BarChart3, ArrowRight } from 'lucide-react';

const services = [
  {
    title: 'Social Media Marketing',
    description: 'Build brand awareness, increase engagement, and convert followers into paying customers through platform-specific campaigns.',
    icon: Megaphone,
    image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=1200&q=80',
  },
  {
    title: 'SEO & Local Search',
    description: 'Improve visibility on search engines and Google Maps so customers can discover your business when they need your services.',
    icon: Search,
    image: 'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?auto=format&fit=crop&w=1200&q=80',
  },
  {
    title: 'Performance Ads',
    description: 'Run high-ROI ad campaigns on Google, Meta, and YouTube with clear conversion tracking and budget optimization.',
    icon: TrendingUp,
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
  },
  {
    title: 'Analytics & Reporting',
    description: 'Track campaign performance, understand customer behaviour, and make data-backed decisions for continuous growth.',
    icon: BarChart3,
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80',
  },
];

export default function DigitalMarketingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#fffcf9] text-slate-800">
      <PublicHeader />

      <div className="py-16 max-w-7xl mx-auto px-4 sm:px-8 w-full space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-orange-600 bg-orange-100 px-3 py-1 rounded-full">Growth Marketing</span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 font-heading">
            Digital Marketing That Drives Results
          </h1>
          <p className="text-slate-600 text-sm leading-relaxed font-medium">
            We help businesses attract more leads, improve their online visibility, and turn attention into measurable sales growth.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-orange-100 shadow-sm">
          <img
            src="https://images.unsplash.com/photo-1556157382-97eda2d62296?auto=format&fit=crop&w=1600&q=80"
            alt="Digital marketing strategy"
            className="h-72 w-full object-cover"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {services.map(({ title, description, icon: Icon, image }) => (
            <div key={title} className="bg-white border border-orange-100 rounded-3xl p-6 shadow-sm overflow-hidden">
              <div className="overflow-hidden rounded-2xl mb-5 border border-orange-100">
                <img src={image} alt={title} className="h-48 w-full object-cover" />
              </div>
              <div className="w-12 h-12 rounded-xl bg-orange-100 border border-orange-200 flex items-center justify-center text-orange-600 mb-4">
                <Icon className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-extrabold text-slate-900 font-heading mb-3">{title}</h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">{description}</p>
            </div>
          ))}
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-amber-500 rounded-3xl p-8 text-center text-white shadow-xl">
          <h2 className="text-xl sm:text-2xl font-extrabold font-heading mb-3">
            Ready to scale your brand online?
          </h2>
          <p className="text-orange-100 text-xs sm:text-sm max-w-2xl mx-auto font-medium mb-6">
            Let us build a digital strategy tailored to your business, audience, and growth goals.
          </p>
          <Link
            href="/request-quote"
            className="inline-flex items-center gap-2 py-3 px-6 bg-white hover:bg-orange-50 text-orange-600 text-xs font-bold rounded-xl shadow-md transition-all"
          >
            <span>Request a Marketing Consultation</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <PublicFooter />
      <WhatsAppFloatingButton />
    </div>
  );
}
