'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency, formatDate } from '@/lib/utils';
import { BarChart3, Download, Calendar } from 'lucide-react';

const REPORT_TYPES = ['Sales', 'Enquiry', 'Revenue', 'Payment', 'Expense', 'Profit Summary'];

const defaultSummary = {
  totalEnquiries: 0,
  totalSales: 0,
  totalAdvanceReceived: 0,
  outstandingBalance: 0,
  totalExpenses: 0,
  netProfit: 0,
};

const getDefaultDateRange = () => {
  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - 30);

  return {
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
  };
};

export default function AdminReportsPage() {
  const [reportType, setReportType] = useState('Sales');
  const [summary, setSummary] = useState(defaultSummary);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [dateRange, setDateRange] = useState(getDefaultDateRange());
  const [reportData, setReportData] = useState({
    Sales: [],
    Enquiry: [],
    Revenue: [],
    Payment: [],
    Expense: [],
    'Profit Summary': [],
  });

  useEffect(() => {
    async function loadReportData() {
      if (!dateRange.from || !dateRange.to) {
        setSummary(defaultSummary);
        setLoading(false);
        return;
      }

      const fromDate = new Date(`${dateRange.from}T00:00:00`);
      const toDate = new Date(`${dateRange.to}T23:59:59`);

      if (fromDate > toDate) {
        setLoadError('From date cannot be later than To date.');
        setSummary(defaultSummary);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const supabase = createClient();

        const [ordersResult, paymentsResult, expensesResult, enquiriesResult, invoicesResult] = await Promise.all([
          supabase.from('orders').select('*').gte('created_at', fromDate.toISOString()).lte('created_at', toDate.toISOString()),
          supabase.from('payments').select('*').gte('created_at', fromDate.toISOString()).lte('created_at', toDate.toISOString()),
          supabase.from('expenses').select('*').gte('created_at', fromDate.toISOString()).lte('created_at', toDate.toISOString()),
          supabase.from('enquiries').select('*').gte('created_at', fromDate.toISOString()).lte('created_at', toDate.toISOString()),
          supabase.from('invoices').select('*').gte('invoice_date', dateRange.from).lte('invoice_date', dateRange.to),
        ]);

        if (ordersResult.error) throw new Error(ordersResult.error.message || 'Orders could not be loaded.');
        if (paymentsResult.error) throw new Error(paymentsResult.error.message || 'Payments could not be loaded.');
        if (expensesResult.error) throw new Error(expensesResult.error.message || 'Expenses could not be loaded.');
        if (enquiriesResult.error) throw new Error(enquiriesResult.error.message || 'Enquiries could not be loaded.');
        if (invoicesResult.error) throw new Error(invoicesResult.error.message || 'Invoices could not be loaded.');

        const orders = ordersResult.data || [];
        const payments = paymentsResult.data || [];
        const expenses = expensesResult.data || [];
        const enquiries = enquiriesResult.data || [];
        const invoices = invoicesResult.data || [];

        const totalSales = orders.reduce((sum, order) => sum + Number(order.total_amount || 0), 0);
        const totalAdvanceReceived = payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
        const outstandingBalance = invoices.reduce((sum, invoice) => sum + Number(invoice.balance_amount || 0), 0)
          + orders.reduce((sum, order) => sum + Number(order.balance_amount || 0), 0);
        const totalExpenses = expenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
        const totalEnquiries = enquiries.length;
        const netProfit = totalSales - totalExpenses;

        const salesRows = orders.map((order) => ({
          Order: order.order_number || order.id,
          Date: formatDate(order.order_date || order.created_at),
          Client: 'Client',
          Amount: Number(order.total_amount || 0),
          Advance: Number(order.advance_amount || 0),
          Balance: Number(order.balance_amount || 0),
        }));

        const enquiryRows = enquiries.map((enquiry) => ({
          Ref: enquiry.enquiry_id || enquiry.id,
          Date: formatDate(enquiry.created_at),
          Client: enquiry.client_name || 'Client',
          Company: enquiry.company_name || 'N/A',
          Category: enquiry.category_name || 'N/A',
          Product: enquiry.product_service || 'N/A',
        }));

        const revenueRows = invoices.map((invoice) => ({
          Invoice: invoice.invoice_number || invoice.id,
          Date: formatDate(invoice.invoice_date),
          Client: invoice.client_name || 'Client',
          Total: Number(invoice.total_amount || 0),
          Paid: Number(invoice.paid_amount || 0),
          Balance: Number(invoice.balance_amount || 0),
        }));

        const paymentRows = payments.map((payment) => ({
          Date: formatDate(payment.payment_date || payment.created_at),
          Client: 'Client',
          Amount: Number(payment.amount || 0),
          Method: payment.payment_method || 'N/A',
          Notes: payment.notes || 'N/A',
        }));

        const expenseRows = expenses.map((expense) => ({
          Date: formatDate(expense.expense_date || expense.created_at),
          Vendor: expense.vendor_name || 'N/A',
          Category: expense.category || 'General',
          Amount: Number(expense.amount || 0),
          Notes: expense.notes || 'N/A',
        }));

        const profitRows = [
          { Metric: 'Total Sales', Value: totalSales },
          { Metric: 'Advance Received', Value: totalAdvanceReceived },
          { Metric: 'Outstanding Balance', Value: outstandingBalance },
          { Metric: 'Total Expenses', Value: totalExpenses },
          { Metric: 'Net Profit', Value: netProfit },
        ];

        setSummary({
          totalEnquiries,
          totalSales,
          totalAdvanceReceived,
          outstandingBalance,
          totalExpenses,
          netProfit,
        });

        setReportData({
          Sales: salesRows,
          Enquiry: enquiryRows,
          Revenue: revenueRows,
          Payment: paymentRows,
          Expense: expenseRows,
          'Profit Summary': profitRows,
        });

        setLoadError('');
      } catch (err) {
        setLoadError(err instanceof Error ? err.message : 'Unable to load report data.');
      } finally {
        setLoading(false);
      }
    }

    loadReportData();
  }, [dateRange.from, dateRange.to]);

  const chartSummary = useMemo(() => [
    { label: 'Sales', value: summary.totalSales },
    { label: 'Advance', value: summary.totalAdvanceReceived },
    { label: 'Balance', value: summary.outstandingBalance },
    { label: 'Expense', value: summary.totalExpenses },
    { label: 'Profit', value: summary.netProfit },
  ], [summary]);

  const activeReportRows = reportData[reportType] || [];

  const handleExportCSV = () => {
    if (!activeReportRows.length) {
      alert('No data available for the selected report and date range.');
      return;
    }

    let rows;

    if (reportType === 'Profit Summary') {
      rows = [['Metric', 'Value'], ...activeReportRows.map((row) => [row.Metric, row.Value])];
    } else {
      const columns = Object.keys(activeReportRows[0]);
      rows = [columns, ...activeReportRows.map((row) => columns.map((column) => row[column] ?? ''))];
    }

    const csvContent = rows
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Anasoya_${reportType.replace(/\s+/g, '_')}_Report_${dateRange.from}_to_${dateRange.to}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const formatCellValue = (key, value) => {
    if (value === null || value === undefined || value === '') return '-';
    if (typeof value === 'number') {
      return /amount|total|paid|advance|balance|value|profit|sales|expense/i.test(String(key))
        ? formatCurrency(value)
        : value;
    }
    return String(value);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            Business Reports & Analytics
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Generate Enquiry, Sales, Revenue, Payment, Expense & Profit Summary reports.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/30"
        >
          <Download className="w-4 h-4" />
          <span>Export Excel Report</span>
        </button>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <Calendar className="h-4 w-4 text-indigo-400" />
          <h2 className="text-sm font-bold text-white">Duration Filter</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block text-[10px] uppercase tracking-[0.14em] text-slate-400">
            From Date
            <input
              type="date"
              value={dateRange.from}
              onChange={(event) => setDateRange((prev) => ({ ...prev, from: event.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </label>

          <label className="block text-[10px] uppercase tracking-[0.14em] text-slate-400">
            To Date
            <input
              type="date"
              value={dateRange.to}
              onChange={(event) => setDateRange((prev) => ({ ...prev, to: event.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </label>
        </div>
      </div>

      {loadError && (
        <div role="alert" className="rounded-xl border border-rose-800 bg-rose-950/50 px-4 py-3 text-xs text-rose-200">
          Reports could not be loaded from Supabase: {loadError}
        </div>
      )}

      <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl flex flex-wrap gap-2">
        {REPORT_TYPES.map((type) => (
          <button
            key={type}
            onClick={() => setReportType(type)}
            className={`py-2 px-4 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              reportType === type ? 'bg-indigo-600 text-white' : 'bg-slate-950 text-slate-400 hover:text-white'
            }`}
          >
            {type} Report
          </button>
        ))}
      </div>

      {loading ? (
        <p className="py-10 text-center text-sm text-slate-400">Loading business reports...</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-2">
              <span className="text-xs text-slate-400">Total Enquiries</span>
              <div className="text-2xl font-extrabold text-cyan-400 font-heading">
                {summary.totalEnquiries}
              </div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-2">
              <span className="text-xs text-slate-400">Total Gross Sales</span>
              <div className="text-2xl font-extrabold text-emerald-400 font-heading">
                {formatCurrency(summary.totalSales)}
              </div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-2">
              <span className="text-xs text-slate-400">Advance Received</span>
              <div className="text-2xl font-extrabold text-amber-400 font-heading">
                {formatCurrency(summary.totalAdvanceReceived)}
              </div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-2">
              <span className="text-xs text-slate-400">Outstanding Balance</span>
              <div className="text-2xl font-extrabold text-rose-400 font-heading">
                {formatCurrency(summary.outstandingBalance)}
              </div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-2">
              <span className="text-xs text-slate-400">Total Operating Expenses</span>
              <div className="text-2xl font-extrabold text-rose-300 font-heading">
                {formatCurrency(summary.totalExpenses)}
              </div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-2 bg-gradient-to-tr from-indigo-950 to-slate-900">
              <span className="text-xs text-indigo-300">Estimated Net Profit</span>
              <div className="text-2xl font-extrabold text-indigo-300 font-heading">
                {formatCurrency(summary.netProfit)}
              </div>
            </div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="h-4 w-4 text-indigo-400" />
              <h2 className="text-base font-bold text-white">Current Summary</h2>
            </div>

            <div className="space-y-3">
              {chartSummary.map((item) => (
                <div key={item.label} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-300">
                    <span>{item.label}</span>
                    <span className="font-semibold text-white">{formatCurrency(item.value)}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-950 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
                      style={{ width: `${Math.min((item.value / Math.max(summary.totalSales || 1, 1)) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-bold text-white">{reportType} Detail</h2>
                <p className="text-[11px] text-slate-400">Filtered from {formatDate(dateRange.from)} to {formatDate(dateRange.to)}</p>
              </div>
            </div>

            {activeReportRows.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-700 p-6 text-center text-sm text-slate-400">
                No records found for this date range.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider">
                    <tr>
                      {Object.keys(activeReportRows[0]).map((header) => (
                        <th key={header} className="px-3 py-3 font-semibold whitespace-nowrap">{header}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {activeReportRows.map((row, index) => (
                      <tr key={`${reportType}-${index}`} className="align-top hover:bg-slate-800/40">
                        {Object.keys(activeReportRows[0]).map((header) => (
                          <td key={`${reportType}-${index}-${header}`} className="px-3 py-3 text-slate-200">
                            {formatCellValue(header, row[header])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
