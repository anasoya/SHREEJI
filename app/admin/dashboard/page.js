'use client';

import { useState } from 'react';
import Link from 'next/link';
import { formatCurrency } from '@/lib/utils';
import {
  Inbox,
  UserCheck,
  FileText,
  Clock,
  ShoppingBag,
  FolderKanban,
  CheckCircle2,
  AlertCircle,
  IndianRupee,
  TrendingUp,
  Plus,
  Phone,
  MessageSquare,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [kpis] = useState({
    totalEnquiries: 48,
    newEnquiries: 12,
    contactedClients: 24,
    quotationsSent: 18,
    pendingQuotations: 6,
    approvedOrders: 15,
    activeProjects: 8,
    completedProjects: 32,
    pendingPayments: 45000,
    totalRevenue: 284000,
    thisMonthRevenue: 64500,
  });

  const recentEnquiries = [
    {
      id: '1',
      enquiry_id: 'ENQ-20260920-1001',
      client_name: 'Rajesh Patel',
      company_name: 'Patel Traders & Cotton Co',
      email: 'rajesh@pateltraders.in',
      mobile: '9825012345',
      product_service: 'Business Website',
      category_name: 'Web Development',
      budget: 20000,
      status: 'New',
    },
    {
      id: '2',
      enquiry_id: 'ENQ-20260920-1002',
      client_name: 'Sunita Sharma',
      company_name: 'Apex Healthcare Institute',
      email: 'sunita@apexhealth.org',
      mobile: '9898098765',
      product_service: 'Visiting Card Printing',
      category_name: 'Printing',
      budget: 1500,
      status: 'Contacted',
    },
    {
      id: '3',
      enquiry_id: 'ENQ-20260920-1003',
      client_name: 'Vikram Shah',
      company_name: 'Shah Digital Solutions',
      email: 'vikram@shahdigital.com',
      mobile: '9727044556',
      product_service: 'Logo Design',
      category_name: 'Graphics Design',
      budget: 4000,
      status: 'Quotation Sent',
    },
  ];

  const todayFollowups = [
    { id: 1, client: 'Rajesh Patel', task: 'Send formal quotation for website', time: '2:00 PM', type: 'WhatsApp' },
    { id: 2, client: 'Sunita Sharma', task: 'Confirm card design proofing', time: '4:30 PM', type: 'Phone Call' },
  ];

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 p-6 rounded-3xl text-white shadow-xl shadow-orange-500/15">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-orange-100 mb-1">
            <Sparkles className="w-4 h-4 text-amber-200" />
            <span>Vadodara Admin Operations Overview</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-heading">
            Dashboard & Business KPIs
          </h1>
          <p className="text-orange-100 text-xs mt-1 font-medium">
            Anasoya Graphics & Web Development • Live Operations Summary
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/enquiries"
            className="py-2.5 px-4 bg-white text-orange-600 text-xs font-bold rounded-xl shadow-md flex items-center gap-1.5 transition-all hover:bg-orange-50"
          >
            <Plus className="w-4 h-4 text-orange-600" />
            <span>New Quotation</span>
          </Link>
          <Link
            href="/admin/clients"
            className="py-2.5 px-4 bg-orange-600/40 hover:bg-orange-600 text-white text-xs font-semibold rounded-xl border border-orange-400 transition-colors"
          >
            View Clients
          </Link>
        </div>
      </div>

      {/* 11 KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        <div className="bg-white border border-orange-100 p-4 rounded-2xl space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-semibold">Total Enquiries</span>
            <Inbox className="w-4 h-4 text-orange-500" />
          </div>
          <div className="text-xl font-extrabold text-slate-900 font-heading">{kpis.totalEnquiries}</div>
          <div className="text-[10px] text-slate-400 font-medium">+12% from last month</div>
        </div>

        <div className="bg-white border border-orange-100 p-4 rounded-2xl space-y-2 border-l-4 border-l-orange-500 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-semibold">New Enquiries</span>
            <Inbox className="w-4 h-4 text-orange-500" />
          </div>
          <div className="text-xl font-extrabold text-orange-600 font-heading">{kpis.newEnquiries}</div>
          <div className="text-[10px] text-orange-600 font-medium">Requires attention</div>
        </div>

        <div className="bg-white border border-orange-100 p-4 rounded-2xl space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-semibold">Contacted Clients</span>
            <UserCheck className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-xl font-extrabold text-slate-900 font-heading">{kpis.contactedClients}</div>
          <div className="text-[10px] text-slate-400 font-medium">Follow-up active</div>
        </div>

        <div className="bg-white border border-orange-100 p-4 rounded-2xl space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-semibold">Quotations Sent</span>
            <FileText className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-xl font-extrabold text-slate-900 font-heading">{kpis.quotationsSent}</div>
          <div className="text-[10px] text-slate-400 font-medium">Sent to clients</div>
        </div>

        <div className="bg-white border border-orange-100 p-4 rounded-2xl space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-semibold">Pending Quotes</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-xl font-extrabold text-amber-600 font-heading">{kpis.pendingQuotations}</div>
          <div className="text-[10px] text-slate-400 font-medium">Draft / Waiting</div>
        </div>

        <div className="bg-white border border-orange-100 p-4 rounded-2xl space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-semibold">Approved Orders</span>
            <ShoppingBag className="w-4 h-4 text-teal-500" />
          </div>
          <div className="text-xl font-extrabold text-slate-900 font-heading">{kpis.approvedOrders}</div>
          <div className="text-[10px] text-slate-400 font-medium">Confirmed</div>
        </div>

        <div className="bg-white border border-orange-100 p-4 rounded-2xl space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-semibold">Active Projects</span>
            <FolderKanban className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-xl font-extrabold text-slate-900 font-heading">{kpis.activeProjects}</div>
          <div className="text-[10px] text-slate-400 font-medium">Work in progress</div>
        </div>

        <div className="bg-white border border-orange-100 p-4 rounded-2xl space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-semibold">Completed Projects</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-xl font-extrabold text-slate-900 font-heading">{kpis.completedProjects}</div>
          <div className="text-[10px] text-slate-400 font-medium">Delivered</div>
        </div>

        <div className="bg-white border border-orange-100 p-4 rounded-2xl space-y-2 border-l-4 border-l-rose-500 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-semibold">Pending Payments</span>
            <AlertCircle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-lg font-extrabold text-rose-600 font-heading">
            {formatCurrency(kpis.pendingPayments)}
          </div>
          <div className="text-[10px] text-rose-500 font-medium">Balance due</div>
        </div>

        <div className="bg-white border border-orange-100 p-4 rounded-2xl space-y-2 col-span-2 sm:col-span-1 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-semibold">Total Revenue</span>
            <IndianRupee className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-lg font-extrabold text-emerald-600 font-heading">
            {formatCurrency(kpis.totalRevenue)}
          </div>
          <div className="text-[10px] text-slate-400 font-medium">All-time revenue</div>
        </div>

        <div className="bg-orange-50 border border-orange-200 p-4 rounded-2xl space-y-2 col-span-2 sm:col-span-1 shadow-sm">
          <div className="flex items-center justify-between text-orange-700">
            <span className="text-[11px] font-bold">This Month</span>
            <TrendingUp className="w-4 h-4 text-orange-600" />
          </div>
          <div className="text-lg font-extrabold text-orange-600 font-heading">
            {formatCurrency(kpis.thisMonthRevenue)}
          </div>
          <div className="text-[10px] text-orange-700 font-semibold">Current Month</div>
        </div>
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-orange-100 p-6 rounded-2xl space-y-6 shadow-sm">
          <div className="flex justify-between items-center pb-4 border-b border-orange-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 font-heading">Monthly Enquiries & Revenue Growth</h3>
              <p className="text-xs text-slate-500">Performance for current year (INR ₹)</p>
            </div>
            <span className="text-xs px-2.5 py-1 bg-orange-100 text-orange-700 rounded-full font-bold">
              2026 YTD
            </span>
          </div>

          <div className="h-48 w-full flex items-end justify-between gap-2 pt-6 px-2">
            {[
              { month: 'Apr', enquiries: 12, height: '40%' },
              { month: 'May', enquiries: 18, height: '55%' },
              { month: 'Jun', enquiries: 24, height: '70%' },
              { month: 'Jul', enquiries: 19, height: '60%' },
              { month: 'Aug', enquiries: 28, height: '85%' },
              { month: 'Sep', enquiries: 34, height: '100%' },
            ].map((bar, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                <div className="text-[10px] text-orange-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                  {bar.enquiries} Enq
                </div>
                <div
                  style={{ height: bar.height }}
                  className="w-full max-w-[36px] bg-gradient-to-t from-orange-500 to-amber-400 rounded-t-lg transition-all group-hover:from-orange-600 group-hover:to-amber-500"
                />
                <span className="text-[11px] text-slate-600 font-semibold">{bar.month}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-orange-100 p-6 rounded-2xl space-y-6 shadow-sm">
          <div className="pb-4 border-b border-orange-100">
            <h3 className="text-sm font-bold text-slate-900 font-heading">Service-wise Enquiries</h3>
            <p className="text-xs text-slate-500">Demand distribution</p>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-700 font-medium">Graphics Design</span>
                <span className="text-orange-600 font-bold">35%</span>
              </div>
              <div className="w-full bg-orange-50 h-2 rounded-full overflow-hidden">
                <div className="bg-orange-500 h-full rounded-full w-[35%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-700 font-medium">Printing & Flex</span>
                <span className="text-orange-600 font-bold">30%</span>
              </div>
              <div className="w-full bg-orange-50 h-2 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full rounded-full w-[30%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-700 font-medium">Web Development</span>
                <span className="text-orange-600 font-bold">25%</span>
              </div>
              <div className="w-full bg-orange-50 h-2 rounded-full overflow-hidden">
                <div className="bg-orange-600 h-full rounded-full w-[25%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-700 font-medium">IT Services & AMC</span>
                <span className="text-orange-600 font-bold">10%</span>
              </div>
              <div className="w-full bg-orange-50 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full w-[10%]" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lower Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-orange-100 p-6 rounded-2xl space-y-4 shadow-sm">
          <div className="flex justify-between items-center pb-2">
            <h3 className="text-sm font-bold text-slate-900 font-heading">Recent Client Enquiries</h3>
            <Link
              href="/admin/enquiries"
              className="text-xs text-orange-600 hover:text-orange-700 flex items-center gap-1 font-semibold"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-orange-50/70 text-slate-600 uppercase tracking-wider font-bold border-b border-orange-100">
                <tr>
                  <th className="py-3 px-3">Enquiry ID</th>
                  <th className="py-3 px-3">Client</th>
                  <th className="py-3 px-3">Service</th>
                  <th className="py-3 px-3">Budget</th>
                  <th className="py-3 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-100/60">
                {recentEnquiries.map((enq) => (
                  <tr key={enq.id} className="hover:bg-orange-50/40 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-orange-600">
                      {enq.enquiry_id}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{enq.client_name}</div>
                      <div className="text-[10px] text-slate-500">{enq.company_name || enq.mobile}</div>
                    </td>
                    <td className="py-3 px-3 text-slate-700 font-medium">{enq.product_service}</td>
                    <td className="py-3 px-3 font-bold text-emerald-600">
                      {formatCurrency(enq.budget)}
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-orange-100 text-orange-700 border border-orange-200">
                        {enq.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white border border-orange-100 p-6 rounded-2xl space-y-4 shadow-sm">
          <div className="flex justify-between items-center pb-2">
            <h3 className="text-sm font-bold text-slate-900 font-heading">Today&apos;s CRM Follow-ups</h3>
            <span className="text-[10px] bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-bold">
              2 Pending
            </span>
          </div>

          <div className="space-y-3">
            {todayFollowups.map((f) => (
              <div key={f.id} className="p-3 bg-orange-50/40 border border-orange-100 rounded-xl space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-slate-900">
                  <span>{f.client}</span>
                  <span className="text-[10px] text-slate-500 flex items-center gap-1 font-medium">
                    <Clock className="w-3 h-3 text-orange-500" />
                    {f.time}
                  </span>
                </div>
                <p className="text-xs text-slate-600">{f.task}</p>
                <div className="flex gap-2 pt-1">
                  <a
                    href={`https://wa.me/919825012345?text=${encodeURIComponent(`Hello ${f.client}, following up regarding your enquiry.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-1 px-2.5 bg-emerald-100 hover:bg-emerald-600 text-emerald-700 hover:text-white rounded-lg text-[10px] font-bold flex items-center gap-1 transition-colors"
                  >
                    <MessageSquare className="w-3 h-3" /> WhatsApp
                  </a>
                  <a
                    href="tel:+919825012345"
                    className="py-1 px-2.5 bg-orange-100 hover:bg-orange-500 text-orange-700 hover:text-white rounded-lg text-[10px] font-bold flex items-center gap-1 transition-colors"
                  >
                    <Phone className="w-3 h-3" /> Call Client
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
