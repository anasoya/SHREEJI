'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
  Search,
  Bell,
  Menu,
  User,
  LogOut,
  ExternalLink,
  ChevronDown,
} from 'lucide-react';

export default function AdminHeader({ setMobileOpen }) {
  const router = useRouter();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const sampleNotifications = [
    { id: 1, title: 'New Enquiry Received', desc: 'Rajesh Patel requested Business Website quote', time: '10m ago' },
    { id: 2, title: 'Payment Pending Alert', desc: 'Apex Healthcare invoice balance ₹1,200', time: '1h ago' },
    { id: 3, title: 'Quotation Approved', desc: 'QUO-2026-001 approved by client', time: '3h ago' },
  ];

  const handleLogout = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      document.cookie = "admin_demo_session=; path=/; max-age=0";
      router.push('/admin/login');
    } catch (err) {
      document.cookie = "admin_demo_session=; path=/; max-age=0";
      router.push('/admin/login');
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/admin/enquiries?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-orange-100 text-slate-800 px-4 sm:px-6 py-3 flex items-center justify-between gap-4 shadow-sm">
      {/* Left: Mobile Toggle & Global Search */}
      <div className="flex items-center gap-3 flex-1 max-w-md">
        <button
          onClick={() => setMobileOpen(true)}
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-orange-600 hover:bg-orange-50"
        >
          <Menu className="w-5 h-5" />
        </button>

        <form onSubmit={handleSearchSubmit} className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search clients, enquiries, quotations, orders..."
            className="w-full pl-9 pr-4 py-2 bg-orange-50/60 border border-orange-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
          />
        </form>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3">
        {/* Visit Website Public Button */}
        <Link
          href="/"
          target="_blank"
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 rounded-xl text-xs font-semibold border border-orange-200 transition-colors"
        >
          <span>Public Website</span>
          <ExternalLink className="w-3 h-3 text-orange-600" />
        </Link>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setNotificationsOpen(!notificationsOpen);
              setProfileOpen(false);
            }}
            className="p-2 rounded-xl text-slate-600 hover:text-orange-600 hover:bg-orange-50 relative transition-colors"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-orange-500 rounded-full ring-2 ring-white animate-pulse" />
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-orange-100 rounded-2xl shadow-xl p-4 z-50 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-orange-100">
                <span className="text-xs font-bold text-slate-900">Notifications</span>
                <span className="text-[10px] bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-bold">
                  3 New
                </span>
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {sampleNotifications.map((n) => (
                  <div key={n.id} className="p-2.5 bg-orange-50/50 border border-orange-100 rounded-xl space-y-1">
                    <div className="flex justify-between items-center text-xs font-bold text-slate-900">
                      <span>{n.title}</span>
                      <span className="text-[10px] text-slate-400">{n.time}</span>
                    </div>
                    <p className="text-[11px] text-slate-600">{n.desc}</p>
                  </div>
                ))}
              </div>
              <Link
                href="/admin/enquiries"
                onClick={() => setNotificationsOpen(false)}
                className="block text-center text-xs text-orange-600 hover:underline pt-1 font-semibold"
              >
                View All Notifications
              </Link>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setProfileOpen(!profileOpen);
              setNotificationsOpen(false);
            }}
            className="flex items-center gap-2 p-1.5 bg-orange-50 hover:bg-orange-100 border border-orange-200 rounded-xl text-left transition-colors cursor-pointer"
          >
            <div className="w-7 h-7 rounded-lg bg-orange-500 flex items-center justify-center font-bold text-xs text-white">
              A
            </div>
            <div className="hidden md:block text-xs">
              <div className="font-bold text-slate-900 leading-tight">Admin User</div>
              <div className="text-[10px] text-slate-500">Anasoya Admin</div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white border border-orange-100 rounded-2xl shadow-xl p-3 z-50 space-y-2">
              <div className="px-3 py-2 bg-orange-50 rounded-xl space-y-0.5">
                <div className="text-xs font-bold text-slate-900">Anasoya Admin</div>
                <div className="text-[10px] text-slate-500">ansoya.ent90@gmail.com</div>
              </div>

              <Link
                href="/admin/settings"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-xs text-slate-700 hover:text-orange-600 hover:bg-orange-50 rounded-xl font-medium transition-colors"
              >
                <User className="w-4 h-4 text-orange-500" />
                <span>Account Settings</span>
              </Link>

              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-rose-600 hover:bg-rose-50 rounded-xl font-medium transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
