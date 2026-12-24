'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
  LayoutDashboard,
  Inbox,
  Users,
  FileText,
  ShoppingBag,
  FolderKanban,
  Package,
  CreditCard,
  Receipt,
  TrendingDown,
  Truck,
  CalendarCheck,
  BarChart3,
  Settings,
  LogOut,
  Palette,
  X,
} from 'lucide-react';

export default function AdminSidebar({ mobileOpen, setMobileOpen }) {
  const pathname = usePathname();
  const router = useRouter();

  const navItems = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Enquiries', href: '/admin/enquiries', icon: Inbox, badge: 'New' },
    { name: 'Clients / CRM', href: '/admin/clients', icon: Users },
    { name: 'Quotations', href: '/admin/quotations', icon: FileText },
    { name: 'Orders', href: '/admin/orders', icon: ShoppingBag },
    { name: 'Projects', href: '/admin/projects', icon: FolderKanban },
    { name: 'Products & Services', href: '/admin/products', icon: Package },
    { name: 'Payments', href: '/admin/payments', icon: CreditCard },
    { name: 'Invoices', href: '/admin/invoices', icon: Receipt },
    { name: 'Expenses', href: '/admin/expenses', icon: TrendingDown },
    { name: 'Vendors', href: '/admin/vendors', icon: Truck },
    { name: 'Follow-ups', href: '/admin/followups', icon: CalendarCheck },
    { name: 'Reports', href: '/admin/reports', icon: BarChart3 },
    { name: 'Settings', href: '/admin/settings', icon: Settings },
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

  const isActive = (path) => pathname === path || pathname.startsWith(path + '/');

  return (
    <>
      {/* Backdrop for mobile */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:static top-0 bottom-0 left-0 z-50 w-64 bg-white border-r border-orange-100 flex flex-col justify-between shadow-sm transition-transform duration-300 ease-in-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          {/* Header */}
          <div className="p-5 border-b border-orange-100 flex items-center justify-between bg-orange-50/50">
            <Link href="/admin/dashboard" className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-tr from-orange-500 to-amber-500 rounded-xl shadow-md">
                <Palette className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-extrabold text-sm text-slate-900 font-heading tracking-tight">
                  ANASOYA
                </div>
                <div className="text-[10px] text-orange-600 font-semibold uppercase">ERP & CRM Admin</div>
              </div>
            </Link>

            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden text-slate-400 hover:text-slate-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-140px)]">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    active
                      ? 'bg-orange-500 text-white shadow-md shadow-orange-500/25'
                      : 'text-slate-600 hover:text-orange-600 hover:bg-orange-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-slate-400'}`} />
                    <span>{item.name}</span>
                  </div>
                  {item.badge && !active && (
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-orange-100 text-orange-600 border border-orange-200 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer Logout */}
        <div className="p-3 border-t border-orange-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout Admin</span>
          </button>
        </div>
      </aside>
    </>
  );
}
