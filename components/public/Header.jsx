'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Phone, MessageSquare, Menu, X, ArrowRight, Palette } from 'lucide-react';
import Image from "next/image";

export default function PublicHeader() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'About Us', href: '/about' },
    { name: 'Services', href: '/services' },
    { name: 'Digital Marketing', href: '/digital-marketing' },
    { name: 'Blog', href: '/blog' },
    { name: 'Portfolio', href: '/portfolio' },
    { name: 'Contact Us', href: '/contact' },
  ];

  const isActive = (path) => pathname === path;

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-orange-100 shadow-sm text-slate-800">
      {/* Top mini bar */}
      <div className="bg-orange-50 border-b border-orange-100 text-slate-600 text-xs py-1.5 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 font-medium text-slate-700">
              <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
              Vadodara, Gujarat, India
            </span>
            <span className="hidden md:inline text-orange-200">|</span>
            <span className="hidden md:inline text-slate-500">Mon - Sat: 9:30 AM - 8:00 PM</span>
          </div>
          <div className="flex items-center gap-4 font-medium">
            <a href="tel:+919106123033" className="hover:text-orange-600 transition-colors flex items-center gap-1">
              <Phone className="w-3 h-3 text-orange-500" /> +91 91061 23033
            </a>
            <a
              href="https://wa.me/919106123033?text=Hello%20Anasoya%20Graphics!%20I%20want%20an%20enquiry."
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-600 hover:text-emerald-700 transition-colors flex items-center gap-1"
            >
              <MessageSquare className="w-3 h-3" /> WhatsApp Us
            </a>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3 flex items-center justify-between">
       
    <Link href="/" className="flex items-center gap-3 group">
          <Image
            src="/logo.png"
            alt="Anasoya Graphics & Web Development"
            width={120}
            height={68}
            priority
            sizes="(max-width: 768px) 88px, 120px"
            className="h-12 w-auto sm:h-14 md:h-16 object-contain transition-transform group-hover:scale-105"
          />

            <div className="leading-tight">
              <div className="font-extrabold text-lg sm:text-xl tracking-tight text-blue-900">
                 ANASOYA
              </div>

              <div className="text-[10px] sm:text-xs text-orange-600 font-semibold tracking-wider">
                Graphics & Web Development
              </div>
            </div>
          </Link>



        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                isActive(link.href)
                  ? 'bg-orange-100 text-orange-600 border border-orange-200'
                  : 'text-slate-600 hover:text-orange-600 hover:bg-orange-50'
              }`}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* CTA Request Quote Button (Admin link REMOVED for public users) */}
        <div className="hidden lg:flex items-center gap-3">
          <Link
            href="/request-quote"
            className="py-2.5 px-5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-bold rounded-xl shadow-md shadow-orange-500/25 flex items-center gap-2 transition-all transform hover:-translate-y-0.5"
          >
            <span>Request Quote</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-orange-600 hover:bg-orange-50 transition-colors"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-orange-100 px-4 pt-2 pb-6 space-y-3 shadow-lg">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-4 py-2.5 rounded-xl text-sm font-semibold ${
                isActive(link.href)
                  ? 'bg-orange-100 text-orange-600 border border-orange-200'
                  : 'text-slate-600 hover:bg-orange-50'
              }`}
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-4 border-t border-orange-100">
            <Link
              href="/request-quote"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center py-3 bg-orange-500 text-white text-xs font-bold rounded-xl shadow-md block"
            >
              Request Quote
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
