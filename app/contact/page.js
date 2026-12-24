import PublicHeader from '@/components/public/Header';
import PublicFooter from '@/components/public/Footer';
import WhatsAppFloatingButton from '@/components/public/WhatsAppFloatingButton';
import Link from 'next/link';
import { MapPin, Phone, Mail, MessageSquare, Clock, ArrowRight } from 'lucide-react';

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#fffcf9] text-slate-800">
      <PublicHeader />

      <div className="py-16 max-w-7xl mx-auto px-4 sm:px-8 w-full space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-orange-600 bg-orange-100 px-3 py-1 rounded-full">Get In Touch</span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 font-heading">
            Contact Anasoya Graphics
          </h1>
          <p className="text-slate-600 text-sm font-medium">
            We are here to assist with graphics design, printing press orders, web development, and IT support in Vadodara.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Card 1: Address */}
          <div className="bg-white border border-orange-100 rounded-3xl p-6 space-y-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-orange-100 border border-orange-200 flex items-center justify-center text-orange-600">
              <MapPin className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-extrabold text-slate-900 font-heading">Anasoya Graphics & Web Development  Office</h3>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Off.+No.+09,+5th+Floor,+Zillion+Landmark,+Beside+Bansal+Mall,+Tarsali+Road,+Vadodara,+Gujarat+390009,+India"
              target="_blank"
              rel="noopener noreferrer"
              className="block text-xs text-slate-600 leading-relaxed font-medium hover:text-orange-600 transition-colors underline decoration-dotted underline-offset-4"
            >
              Off. No. 09, 5th Floor, Zillion Landmark, Beside Bansal Mall, Tarsali Road, Vadodara, Gujarat 390009, India
            </a>
            <div className="text-[11px] text-slate-500 pt-2 border-t border-orange-100">
              Premium graphics, printing, web, and IT solutions office in the heart of Vadodara.
            </div>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Off.+No.+09,+5th+Floor,+Zillion+Landmark,+Beside+Bansal+Mall,+Tarsali+Road,+Vadodara,+Gujarat+390009,+India"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[11px] font-bold text-orange-600 hover:text-orange-700"
            >
              Open in Google Maps
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Card 2: Phone & WhatsApp */}
          <div className="bg-white border border-orange-100 rounded-3xl p-6 space-y-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <MessageSquare className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-extrabold text-slate-900 font-heading">Direct Contact</h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-orange-50">
                <span className="text-slate-500 font-medium">Phone Call:</span>
                <a href="tel:+919106123033" className="font-bold text-slate-900 hover:text-orange-600">
                  +91 91061 23033
                </a>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-orange-50">
                <span className="text-slate-500 font-medium">WhatsApp:</span>
                <a
                  href="https://wa.me/919106123033"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-emerald-600 hover:underline"
                >
                  +91 91061 23033
                </a>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-slate-500 font-medium">Email:</span>
                <a href="mailto:ansoya.ent90@gmail.com" className="font-bold text-slate-900 hover:text-orange-600">
                  ansoya.ent90@gmail.com
                </a>
              </div>
            </div>
          </div>

          {/* Card 3: Working Hours */}
          <div className="bg-white border border-orange-100 rounded-3xl p-6 space-y-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-600">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-extrabold text-slate-900 font-heading">Business Hours</h3>
            <div className="space-y-2 text-xs text-slate-700 font-medium">
              <div className="flex justify-between py-1 border-b border-orange-100">
                <span>Monday - Saturday:</span>
                <span className="font-bold text-slate-900">9:30 AM - 8:00 PM</span>
              </div>
              <div className="flex justify-between py-1">
                <span>Sunday:</span>
                <span className="font-bold text-rose-600">Closed (Emergency Only)</span>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-orange-100 bg-white p-3 shadow-sm overflow-hidden">
          <div className="rounded-2xl overflow-hidden border border-orange-100">
            <iframe
              title="Anasoya Graphics Office Location"
              src="https://www.google.com/maps?q=Zillion%20Landmark%20Tarsali%20Road%20Vadodara%20Gujarat%20390009&z=15&output=embed&iwloc=near&markers=color:red%7CZillion%20Landmark%20Tarsali%20Road%20Vadodara"
              className="w-full h-[320px] sm:h-[420px] border-0"
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

        {/* CTA banner */}
        <div className="bg-gradient-to-r from-orange-500 to-amber-500 rounded-3xl p-8 text-center text-white space-y-4 shadow-xl">
          <h2 className="text-xl sm:text-2xl font-extrabold font-heading">
            Need an Immediate Price Quote for Your Business?
          </h2>
          <p className="text-orange-100 text-xs sm:text-sm max-w-2xl mx-auto font-medium">
            Fill out our online Client Enquiry Form to specify product details, preferred delivery date, budget, and upload design references.
          </p>
          <Link
            href="/request-quote"
            className="inline-flex items-center gap-2 py-3 px-6 bg-white hover:bg-orange-50 text-orange-600 text-xs font-bold rounded-xl shadow-md transition-all"
          >
            <span>Open Online Enquiry Form</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <PublicFooter />
      <WhatsAppFloatingButton />
    </div>
  );
}
