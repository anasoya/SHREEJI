'use client';

import { MessageSquare } from 'lucide-react';

export default function WhatsAppFloatingButton() {
  const whatsappUrl = `https://wa.me/919106123033?text=${encodeURIComponent(
    "Hello Anasoya Graphics & Web Development! I came from your website and would like to enquire about your services."
  )}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-6 right-6 z-50 p-3.5 bg-emerald-500 hover:bg-emerald-400 text-white rounded-full shadow-2xl shadow-emerald-600/40 hover:scale-110 active:scale-95 transition-all flex items-center justify-center group"
    >
      <MessageSquare className="w-6 h-6 fill-current" />
      <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 ease-in-out whitespace-nowrap text-xs font-semibold pl-0 group-hover:pl-2">
        Chat with Us
      </span>
    </a>
  );
}
