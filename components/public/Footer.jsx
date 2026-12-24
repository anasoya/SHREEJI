import Link from 'next/link';
import { Palette, MapPin, Phone, Mail, MessageSquare, Facebook, Instagram, Youtube, Linkedin, Globe, Pin, Sparkles } from 'lucide-react';

export default function PublicFooter() {
  return (
    <footer className="bg-orange-950 text-orange-200 text-sm border-t border-orange-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 lg:py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
        {/* Col 1: Brand */}
        <div className="space-y-4">
          
         <div className="flex items-center gap-3">
              
             <div className="p-2.5 bg-gradient-to-tr from-orange-500 to-amber-500 rounded-xl shadow-md">
               <Palette className="w-5 h-5 text-white" />
                
             </div>
            
            <span className="font-extrabold text-lg text-white font-heading tracking-tight">
                ANASOYA GRAPHICS 
           </span>
          </div>  
          <p className="text-xs leading-relaxed text-orange-200/80">
            Complete Graphics Design, Printing Solutions, Web Development & IT Infrastructure Services based in Vadodara, Gujarat, India.
          </p>
          <div className="text-xs text-orange-400 font-semibold">
            Serving clients across Vadodara, Gujarat & Pan-India.
          </div>
        </div>

        {/* Col 2: Services */}
        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Our Services</h4>
          <ul className="space-y-2 text-xs">
            <li><Link href="/services" className="hover:text-white transition-colors">Graphics & Logo Design</Link></li>
            <li><Link href="/services" className="hover:text-white transition-colors">Flex & Digital Printing</Link></li>
            <li><Link href="/services" className="hover:text-white transition-colors">Business & E-commerce Websites</Link></li>
            <li><Link href="/services" className="hover:text-white transition-colors">Visiting Card & Flyer Printing</Link></li>
            <li><Link href="/services" className="hover:text-white transition-colors">IT AMC & Computer Repair</Link></li>
            <li><Link href="/services" className="hover:text-white transition-colors">CCTV & Networking Setup</Link></li>
          </ul>
        </div>

        {/* Col 3: Quick Links */}
        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Quick Links</h4>
          <ul className="space-y-2 text-xs">
            <li><Link href="/" className="hover:text-white transition-colors">Home</Link></li>
            <li><Link href="/about" className="hover:text-white transition-colors">About Anasoya Graphics</Link></li>
            <li><Link href="/services" className="hover:text-white transition-colors">Services</Link></li>
            <li><Link href="/digital-marketing" className="hover:text-white transition-colors">Digital Marketing</Link></li>
            <li><Link href="/blog" className="hover:text-white transition-colors">Blog</Link></li>
            <li><Link href="/portfolio" className="hover:text-white transition-colors">Project Portfolio</Link></li>
            <li><Link href="/request-quote" className="hover:text-white transition-colors">Request a Quotation</Link></li>
            <li><Link href="/contact" className="hover:text-white transition-colors">Contact Support</Link></li>
          </ul>
        </div>

        {/* Col 4: Contact Info */}
        <div className="space-y-3 text-xs">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Contact Information</h4>
          <div className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
            <span>Off. No. 09, 5th Floor Zillion Landmark, Beside Bansal Mall, Tarsali Road, Vadodara, Gujarat-390009, India</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Phone className="w-4 h-4 text-orange-400 shrink-0" />
            <a href="tel:+919106123033" className="hover:text-white">+91 91061 23033</a>
          </div>
          <div className="flex items-center gap-2.5">
            <MessageSquare className="w-4 h-4 text-emerald-400 shrink-0" />
            <a href="https://wa.me/919106123033" target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline font-medium">
              WhatsApp Chat
            </a>
          </div>
          <div className="flex items-center gap-2.5">
            <Mail className="w-4 h-4 text-orange-400 shrink-0" />
            <a href="mailto:ansoya.ent90@gmail.com" className="hover:text-white">ansoya.ent90@gmail.com</a>
          </div>

          <div className="pt-3 border-t border-orange-900/80">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Social Media</h4>
            <div className="flex flex-wrap gap-2">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-orange-700 bg-orange-900/40 px-3 py-2 text-[11px] font-semibold text-orange-100 hover:text-white hover:border-orange-500 transition-colors">
                <Facebook className="w-3.5 h-3.5" />
                Facebook
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-orange-700 bg-orange-900/40 px-3 py-2 text-[11px] font-semibold text-orange-100 hover:text-white hover:border-orange-500 transition-colors">
                <Instagram className="w-3.5 h-3.5" />
                Instagram
              </a>
              <a href="https://www.linkedin.com" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-orange-700 bg-orange-900/40 px-3 py-2 text-[11px] font-semibold text-orange-100 hover:text-white hover:border-orange-500 transition-colors">
                <Linkedin className="w-3.5 h-3.5" />
                LinkedIn
              </a>
              <a href="https://www.pinterest.com" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-orange-700 bg-orange-900/40 px-3 py-2 text-[11px] font-semibold text-orange-100 hover:text-white hover:border-orange-500 transition-colors">
                <Pin className="w-3.5 h-3.5" />
                Pinterest
              </a>
              <a href="https://www.threads.net" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-orange-700 bg-orange-900/40 px-3 py-2 text-[11px] font-semibold text-orange-100 hover:text-white hover:border-orange-500 transition-colors">
                <Sparkles className="w-3.5 h-3.5" />
                Threads
              </a>
              <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-orange-700 bg-orange-900/40 px-3 py-2 text-[11px] font-semibold text-orange-100 hover:text-white hover:border-orange-500 transition-colors">
                <Youtube className="w-3.5 h-3.5" />
                YouTube
              </a>
              <a href="https://wa.me/919106123033" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-orange-700 bg-orange-900/40 px-3 py-2 text-[11px] font-semibold text-orange-100 hover:text-white hover:border-orange-500 transition-colors">
                <MessageSquare className="w-3.5 h-3.5" />
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-orange-900/80 py-6 text-center text-xs text-orange-300/70">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© {new Date().getFullYear()} Anasoya Graphics & Web Development. All rights reserved.</p>
          <p className="text-orange-400 font-medium">Built for Excellence in Vadodara, Gujarat</p>
        </div>
      </div>
    </footer>
  );
}
