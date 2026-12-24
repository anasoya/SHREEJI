import PublicHeader from '@/components/public/Header';
import PublicFooter from '@/components/public/Footer';
import WhatsAppFloatingButton from '@/components/public/WhatsAppFloatingButton';
import { CheckCircle } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#fffcf9] text-slate-800">
      <PublicHeader />

      <div className="py-16 max-w-7xl mx-auto px-4 sm:px-8 w-full space-y-12">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-orange-600 bg-orange-100 px-3 py-1 rounded-full">About Our Company</span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 font-heading">
            Anasoya Graphics & Web Development
          </h1>
          <p className="text-slate-600 text-sm leading-relaxed font-medium">
            Based in the heart of Vadodara, Gujarat, we are a multi-disciplinary design studio, digital print production house, software development company, and IT services vendor.
          </p>
        </div>

        {/* Story Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-white border border-orange-100 rounded-3xl p-8 shadow-sm">
          <div className="space-y-4">
            <h2 className="text-2xl font-extrabold text-slate-900 font-heading">Our Mission</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
              We empower businesses in Gujarat and across India by delivering high-impact visual graphic assets, premium physical print marketing materials, cutting-edge web applications, and seamless IT network maintenance.
            </p>
            <div className="space-y-2 text-xs text-slate-700 font-medium">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-orange-500 shrink-0" />
                <span>Single-window solution for design, printing, web tech & IT</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-orange-500 shrink-0" />
                <span>State-of-the-art star flex printing & digital print press</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-orange-500 shrink-0" />
                <span>Modern Next.js / React full-stack web applications</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-orange-500 shrink-0" />
                <span>Prompt local on-site IT support across Vadodara</span>
              </div>
            </div>
          </div>

          <div className="p-6 bg-orange-50/60 border border-orange-200 rounded-2xl space-y-4">
            <h3 className="text-sm font-bold text-orange-700 uppercase tracking-wider">Business Information</h3>
            <div className="space-y-3 text-xs text-slate-700 font-medium">
              <div>
                <span className="text-slate-500 block text-[11px]">Business Name:</span>
                <span className="font-bold text-slate-900">Anasoya Graphics & Web Development</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[11px]">Location:</span>
                <span className="font-bold text-slate-900">Off. No. 09, 5th Floor Zillion Landmark, Beside Bansal Mall, Tarsali Road, Vadodara, Gujarat-390009, India</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[11px]">GSTIN:</span>
                <span className="font-bold text-orange-600 font-mono">24AAAAA0000A1Z5</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[11px]">Core Services:</span>
                <span className="text-slate-800">Graphics Design, Flex Printing, Web Development, IT Services & AMC</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <PublicFooter />
      <WhatsAppFloatingButton />
    </div>
  );
}
