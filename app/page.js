import Link from 'next/link';
import PublicHeader from '@/components/public/Header';
import PublicFooter from '@/components/public/Footer';
import WhatsAppFloatingButton from '@/components/public/WhatsAppFloatingButton';
import {
  Palette,
  Printer,
  Globe,
  Monitor,
  Megaphone,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Zap,
  Shield,
  Clock,
  PhoneCall,
} from 'lucide-react';

export default function HomePage() {
  const serviceCards = [
    {
      icon: Palette,
      title: 'Graphics Design',
      desc: 'Logos, visiting card design, brochures, flyers, festival posts, and full corporate branding.',
      items: ['Logo Design', 'Visiting Cards', 'Brochures & Flyers', 'Social Media Posts'],
      color: 'from-orange-500 to-amber-500',
      image: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=900&q=80',
    },
    {
      icon: Printer,
      title: 'Flex & Printing Services',
      desc: 'High quality star flex banner printing, digital printing, sticker printing, posters & certificates.',
      items: ['Flex Banner Printing', 'Digital Printing', 'Sticker Printing', 'Certificate Printing'],
      color: 'from-amber-500 to-orange-600',
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=900&q=80',
    },
    {
      icon: Globe,
      title: 'Web Development',
      desc: 'Modern responsive business websites, e-commerce stores, landing pages, and web application software.',
      items: ['Business Websites', 'E-commerce Platforms', 'Web Applications', 'Website Maintenance'],
      color: 'from-orange-600 to-red-500',
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80',
    },
    {
      icon: Monitor,
      title: 'IT Services & AMC',
      desc: 'Computer/laptop repairs, CCTV installation, networking, printer maintenance & annual maintenance contracts.',
      items: ['Annual Maintenance AMC', 'Computer Repairs', 'CCTV & Security Setup', 'Networking Solutions'],
      color: 'from-amber-600 to-orange-500',
      image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80',
    },
    {
      icon: Megaphone,
      title: 'Digital Marketing',
      desc: 'Social media marketing, SEO, Google ads, content strategy, and growth campaigns that attract qualified leads.',
      items: ['SEO & Local Search', 'Google Ads', 'Social Media Growth', 'Analytics & Reporting'],
      color: 'from-orange-600 to-pink-500',
      image: 'https://images.unsplash.com/photo-1556157382-97eda2d62296?auto=format&fit=crop&w=900&q=80',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#fffcf9] text-slate-800 selection:bg-orange-500 selection:text-white">
      <PublicHeader />

      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 lg:py-24 bg-gradient-to-b from-orange-50/80 via-amber-50/40 to-[#fffcf9] border-b border-orange-100">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-orange-200/40 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-100 border border-orange-200 text-xs font-bold text-orange-700 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-orange-600" />
            <span>Vadodara&apos;s Premier Creative &amp; IT Solutions Partner</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-tight font-heading text-slate-900">
            Elevate Your Business With Premier <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-amber-600 to-orange-500">Graphics, Printing & Digital Tech</span>
          </h1>

          <p className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed font-medium">
            From striking graphic designs and high-impact flex printing to high-performance web applications and complete IT maintenance in Vadodara, Gujarat.
          </p>

          <div className="flex flex-wrap justify-center items-center gap-4 pt-4">
            <Link
              href="/request-quote"
              className="py-3.5 px-7 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-sm font-bold rounded-xl shadow-xl shadow-orange-500/25 flex items-center gap-2 transition-all transform hover:-translate-y-0.5"
            >
              <span>Get Instant Quotation</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/portfolio"
              className="py-3.5 px-6 bg-white hover:bg-orange-50 text-slate-800 border border-orange-200 text-sm font-semibold rounded-xl transition-all shadow-sm"
            >
              View Our Work
            </Link>
          </div>

          {/* Key metrics */}
          <div className="pt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <div className="p-4 rounded-2xl bg-white border border-orange-100 shadow-sm">
              <div className="text-2xl sm:text-3xl font-extrabold text-orange-600 font-heading">1500+</div>
              <div className="text-xs text-slate-500 font-medium">Projects Completed</div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-orange-100 shadow-sm">
              <div className="text-2xl sm:text-3xl font-extrabold text-orange-600 font-heading">850+</div>
              <div className="text-xs text-slate-500 font-medium">Satisfied Clients</div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-orange-100 shadow-sm">
              <div className="text-2xl sm:text-3xl font-extrabold text-orange-600 font-heading">10+ Yrs</div>
              <div className="text-xs text-slate-500 font-medium">Industry Experience</div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-orange-100 shadow-sm">
              <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 font-heading">100%</div>
              <div className="text-xs text-slate-500 font-medium">Quality Guarantee</div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-16 lg:py-24 max-w-7xl mx-auto px-4 sm:px-8 w-full">
        <div className="text-center space-y-3 mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-orange-600 bg-orange-100 px-3 py-1 rounded-full">Our Services</span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 font-heading">
            All-In-One Creative & IT Services
          </h2>
          <p className="text-slate-600 text-sm max-w-xl mx-auto">
            Everything your business needs to build a strong brand presence and maintain smooth technology operations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {serviceCards.map((service, idx) => {
            const Icon = service.icon;
            return (
              <div
                key={idx}
                className="bg-white border border-orange-100 rounded-2xl p-6 hover:border-orange-400 hover:shadow-xl hover:shadow-orange-500/10 transition-all group flex flex-col justify-between"
              >
                <div>
                  <div className="mb-4 overflow-hidden rounded-xl border border-orange-100 bg-orange-50">
                    <img src={service.image} alt={service.title} className="h-40 w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                  </div>
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${service.color} flex items-center justify-center text-white mb-5 shadow-lg group-hover:scale-110 transition-transform`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2 font-heading">{service.title}</h3>
                  <p className="text-xs text-slate-600 mb-4 leading-relaxed">{service.desc}</p>
                  <ul className="space-y-2 mb-6">
                    {service.items.map((item, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href="/request-quote"
                  className="w-full py-2.5 bg-orange-50 hover:bg-orange-500 text-orange-700 hover:text-white text-xs font-bold rounded-xl text-center border border-orange-200 hover:border-orange-500 transition-colors block"
                >
                  Enquire Now
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-16 bg-orange-50/60 border-y border-orange-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-xs font-bold uppercase tracking-wider text-orange-600 bg-orange-100 px-3 py-1 rounded-full">Why Choose Anasoya</span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 font-heading">
              Local Excellence with Global Quality Standards
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed font-medium">
              We combine creative graphics artistry with robust software engineering and responsive IT support right here in Vadodara, Gujarat.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex gap-4 items-start">
                <div className="p-3 bg-white border border-orange-200 rounded-xl text-orange-600 shrink-0 shadow-sm">
                  <Zap className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Fast Turnaround</h4>
                  <p className="text-xs text-slate-600">Rapid printing delivery and swift web development sprints.</p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="p-3 bg-white border border-orange-200 rounded-xl text-orange-600 shrink-0 shadow-sm">
                  <Shield className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Transparent Pricing & GST Invoicing</h4>
                  <p className="text-xs text-slate-600">Clear quotations with zero hidden fees and official GST invoices.</p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="p-3 bg-white border border-orange-200 rounded-xl text-orange-600 shrink-0 shadow-sm">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Dedicated Local Support</h4>
                  <p className="text-xs text-slate-600">Direct phone call & WhatsApp assistance from our Vadodara team.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-tr from-orange-500 to-amber-500 p-8 rounded-3xl text-white shadow-xl space-y-6">
            <h3 className="text-2xl font-extrabold font-heading">Ready to Start Your Next Project?</h3>
            <p className="text-orange-100 text-xs sm:text-sm leading-relaxed">
              Submit your project specifications or design reference file to receive a formal quotation within hours.
            </p>
            <div className="space-y-3">
              <Link
                href="/request-quote"
                className="w-full py-3.5 bg-white hover:bg-orange-50 text-orange-600 text-sm font-bold rounded-xl text-center block shadow-lg transition-all"
              >
                Submit Client Enquiry Form
              </Link>
              <a
                href="tel:+919106123033"
                className="w-full py-3 bg-orange-600/60 hover:bg-orange-600 text-white text-xs font-semibold rounded-xl text-center flex items-center justify-center gap-2 border border-orange-400 transition-colors"
              >
                <PhoneCall className="w-4 h-4 text-white" />
                Call +91 91061 23033 Directly
              </a>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
      <WhatsAppFloatingButton />
    </div>
  );
}
