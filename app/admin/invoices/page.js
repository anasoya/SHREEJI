'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency, formatDate, generateUniqueId } from '@/lib/utils';
import { Receipt, Plus, Search, Eye, Printer, X } from 'lucide-react';

const invoiceStatusMap = (paidAmount, totalAmount) => {
  if (!totalAmount) return 'Unpaid';
  if (paidAmount >= totalAmount) return 'Paid';
  if (paidAmount > 0) return 'Partially Paid';
  return 'Unpaid';
};

const getInvoiceStatusMeta = (invoice) => {
  const totalAmount = Number(invoice?.total_amount || 0);
  const paidAmount = Number(invoice?.paid_amount || 0);
  const balanceAmount = Number(invoice?.balance_amount ?? Math.max(totalAmount - paidAmount, 0));
  const status = invoice?.status || invoiceStatusMap(paidAmount, totalAmount);

  if (status === 'Paid') {
    return { label: 'Paid', style: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25' };
  }
  if (status === 'Partially Paid') {
    return { label: 'Partially Paid', style: 'bg-amber-500/15 text-amber-300 border border-amber-500/20' };
  }
  if (status === 'Cancelled') {
    return { label: 'Cancelled', style: 'bg-rose-500/10 text-rose-300 border border-rose-500/20' };
  }

  return {
    label: balanceAmount > 0 ? 'Balance Due' : 'Unpaid',
    style: 'bg-slate-700/40 text-slate-200 border border-slate-600',
  };
};

const defaultForm = {
  order_id: '',
  invoice_date: new Date().toISOString().slice(0, 10),
  due_date: '',
  notes: '',
};

const businessProfile = {
  name: 'Anasoya Graphics & Web Development',
  shortName: 'ANASOYA GRAPHICS & WEB DEVELOPMENT',
  address: 'Off. No. 09, 5th Floor, Zillion Landmark, Beside Bansal Mall, Tarsali Road, Vadodara, Gujarat-390009, India',
  phone: '+91 91061 23033',
  email: 'ansoya.ent90@gmail.com',
  website: 'www.anasoyagraphics.com',
  gstin: '24AAAAA0000A1Z5',
  logo: '/logo.png',
};

const getOrderClientDetails = (order = {}) => {
  const client = order.client || {};
  const quotation = order.quotation_details || {};
  const enquiry = order.enquiry_details || {};

  return {
    client_name: enquiry.client_name || quotation.client_name || client.client_name || order.client_name || 'Client',
    company_name: enquiry.company_name || quotation.company_name || client.company_name || order.company_name || 'Individual Client',
    gst_number: client.gst_number || order.gst_number || quotation.gst_number || '',
    billing_address: client.address || order.billing_address || '',
    email: enquiry.email || quotation.email || client.email || order.email || '',
    mobile: enquiry.mobile || quotation.mobile || client.mobile || order.mobile || '',
  };
};

export default function AdminInvoicesPage() {
  const [orders, setOrders] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(defaultForm);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        const supabase = createClient();

        const { data: orderRows, error: orderError } = await supabase
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false });

        if (orderError) throw new Error(orderError.message || 'Orders could not be loaded.');

        const clientIds = [...new Set((orderRows || []).map((order) => order.client_id).filter(Boolean))];
        const quotationIds = [...new Set((orderRows || []).map((order) => order.quotation_id).filter(Boolean))];

        let clientRows = [];
        let quotationRows = [];
        let enquiryRows = [];

        if (clientIds.length) {
          const { data: clientData, error: clientError } = await supabase
            .from('clients')
            .select('id, client_name, company_name, gst_number, address, email, mobile')
            .in('id', clientIds);

          if (clientError) throw new Error(clientError.message || 'Client details could not be loaded.');
          clientRows = clientData || [];
        }

        if (quotationIds.length) {
          const { data: quotationData, error: quotationError } = await supabase
            .from('quotations')
            .select('id, quotation_number, enquiry_id, client_id, client_name, company_name, email, mobile, subtotal, discount_amount, gst_amount, total_amount, advance_amount, remaining_amount')
            .in('id', quotationIds);

          if (quotationError) throw new Error(quotationError.message || 'Quotation details could not be loaded.');
          quotationRows = quotationData || [];

          const enquiryIds = [...new Set((quotationRows || []).map((quotation) => quotation.enquiry_id).filter(Boolean))];
          if (enquiryIds.length) {
            const { data: enquiryData, error: enquiryError } = await supabase
              .from('enquiries')
              .select('id, client_name, company_name, email, mobile')
              .in('id', enquiryIds);

            if (enquiryError) throw new Error(enquiryError.message || 'Enquiry details could not be loaded.');
            enquiryRows = enquiryData || [];
          }
        }

        const clientsById = new Map(clientRows.map((client) => [client.id, client]));
        const quotationsById = new Map(quotationRows.map((quotation) => [quotation.id, quotation]));
        const enquiriesById = new Map(enquiryRows.map((enquiry) => [enquiry.id, enquiry]));

        const enrichedOrders = (orderRows || []).map((order) => {
          const quotation = quotationsById.get(order.quotation_id) || null;
          const enquiry = quotation ? enquiriesById.get(quotation.enquiry_id) || null : null;
          const client = clientsById.get(order.client_id) || null;
          const clientDetails = getOrderClientDetails({ ...order, client, quotation_details: quotation, enquiry_details: enquiry });

          return {
            ...order,
            client,
            quotation_details: quotation,
            enquiry_details: enquiry,
            client_name: clientDetails.client_name,
            company_name: clientDetails.company_name,
            gst_number: clientDetails.gst_number,
            billing_address: clientDetails.billing_address,
          };
        });

        const { data: invoiceRows, error: invoiceError } = await supabase
          .from('invoices')
          .select('*')
          .order('created_at', { ascending: false });

        if (invoiceError) throw new Error(invoiceError.message || 'Invoice records could not be loaded.');

        setOrders(enrichedOrders);
        setInvoices(invoiceRows || []);
        setLoadError('');
      } catch (err) {
        setLoadError(err instanceof Error ? err.message : 'Unable to load invoice data.');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const selectedOrder = useMemo(
    () => orders.find((order) => order.id === form.order_id) || null,
    [form.order_id, orders]
  );

  const filteredInvoices = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return invoices;

    return invoices.filter((invoice) => {
      const combined = [
        invoice.invoice_number,
        invoice.client_name,
        invoice.company_name,
        invoice.status,
      ].join(' ').toLowerCase();
      return combined.includes(query);
    });
  }, [invoices, search]);

  const buildInvoicePrintHtml = () => {
    if (!selectedInvoice) return '';

    const invoice = selectedInvoice;
    const statusMeta = getInvoiceStatusMeta(invoice);
    const subtotal = Number(invoice.subtotal || invoice.total_amount || 0);
    const gstAmount = Number(invoice.gst_amount || 0);
    const paidAmount = Number(invoice.paid_amount || 0);
    const balanceAmount = Number(invoice.balance_amount || Math.max((Number(invoice.total_amount || 0) - paidAmount), 0));

    return `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>${invoice.invoice_number} - Invoice</title>
          <style>
            :root {
              --bg: #ffffff;
              --panel: #fff7ed;
              --line: #fed7aa;
              --text: #0f172a;
              --muted: #475569;
              --accent: #c2410c;
              --green: #166534;
              --rose: #b91c1c;
            }
            * { box-sizing: border-box; }
            body {
              margin: 0;
              padding: 0;
              font-family: Arial, Helvetica, sans-serif;
              background: var(--bg);
              color: var(--text);
            }
            @page {
              size: A4 portrait;
              margin: 10mm;
            }
            .page {
              width: 100%;
              min-height: 100vh;
              padding: 18px;
              background: #fff;
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              gap: 16px;
              padding-bottom: 18px;
              border-bottom: 1px solid var(--line);
            }
            .brand {
              display: flex;
              align-items: flex-start;
              gap: 12px;
            }
            .brand img {
              width: 56px;
              height: 56px;
              border-radius: 12px;
              border: 1px solid var(--line);
              background: #fff;
              object-fit: contain;
            }
            .company {
              font-size: 22px;
              font-weight: 700;
              color: var(--accent);
              letter-spacing: 0.02em;
              margin-bottom: 4px;
            }
            .company-meta {
              font-size: 11px;
              line-height: 1.5;
              color: var(--muted);
            }
            .doc-title {
              text-align: right;
              min-width: 180px;
            }
            .doc-title .label {
              font-size: 16px;
              font-weight: 700;
              color: var(--accent);
              text-transform: uppercase;
            }
            .doc-title .num {
              font-size: 14px;
              font-weight: 700;
              margin-top: 8px;
            }
            .doc-title .meta {
              font-size: 11px;
              color: var(--muted);
              margin-top: 3px;
            }
            .top-row {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 18px;
              margin: 20px 0;
            }
            .panel {
              background: var(--panel);
              border: 1px solid var(--line);
              border-radius: 12px;
              padding: 14px;
            }
            .label {
              font-size: 10px;
              letter-spacing: 0.12em;
              text-transform: uppercase;
              color: var(--muted);
            }
            .detail {
              margin-top: 6px;
              font-size: 12px;
              line-height: 1.5;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 12px;
              font-size: 11px;
            }
            th, td {
              border: 1px solid var(--line);
              padding: 8px 10px;
              text-align: left;
              vertical-align: top;
            }
            th {
              background: #ffedd5;
              color: #334155;
              font-size: 10px;
              text-transform: uppercase;
              letter-spacing: 0.08em;
            }
            .totals {
              display: grid;
              grid-template-columns: 1.1fr 0.9fr;
              gap: 20px;
              margin-top: 18px;
            }
            .words {
              font-size: 11px;
              color: var(--muted);
            }
            .amounts {
              font-size: 12px;
            }
            .amount-row {
              display: flex;
              justify-content: space-between;
              padding: 6px 0;
              border-bottom: 1px solid var(--line);
            }
            .amount-row.total {
              border-bottom: 2px solid var(--accent);
              font-weight: 700;
              font-size: 13px;
            }
            .terms {
              margin-top: 18px;
              border-top: 1px solid #fdba74;
              padding-top: 12px;
              font-size: 11px;
              line-height: 1.6;
              color: var(--muted);
            }
            .signature {
              margin-top: 26px;
              display: flex;
              justify-content: flex-end;
            }
            .signature-box {
              width: 190px;
              text-align: center;
              border-top: 1px solid #475569;
              padding-top: 8px;
              font-size: 12px;
              font-weight: 700;
            }
            .status-badge {
              display: inline-block;
              padding: 4px 8px;
              border-radius: 999px;
              font-size: 10px;
              font-weight: 700;
              letter-spacing: 0.08em;
              text-transform: uppercase;
              border: 1px solid transparent;
              background: ${statusMeta.style.includes('emerald') ? '#dcfce7' : statusMeta.style.includes('amber') ? '#fef3c7' : '#e2e8f0'};
              color: ${statusMeta.style.includes('emerald') ? '#166534' : statusMeta.style.includes('amber') ? '#92400e' : '#334155'};
            }
          </style>
        </head>
        <body>
          <div class="page">
            <div class="header">
              <div class="brand">
                <img src="${businessProfile.logo}" alt="Anasoya logo" />
                <div>
                  <div class="company">${businessProfile.shortName}</div>
                  <div class="company-meta">
                    ${businessProfile.address}<br />
                    Phone: ${businessProfile.phone} • Email: ${businessProfile.email} • Website: ${businessProfile.website}
                  </div>
                </div>
              </div>
              <div class="doc-title">
                <div class="label">Tax Invoice</div>
                <div class="num">${invoice.invoice_number}</div>
                <div class="meta">Date: ${formatDate(invoice.invoice_date)}</div>
                <div class="meta">Due: ${formatDate(invoice.due_date)}</div>
              </div>
            </div>

            <div class="top-row">
              <div class="panel">
                <div class="label">Bill To</div>
                <div class="detail"><strong>${invoice.client_name || 'Client'}</strong></div>
                <div class="detail">${invoice.company_name || 'Individual Client'}</div>
                <div class="detail">${invoice.billing_address || 'Address not provided'}</div>
                <div class="detail">GSTIN: ${invoice.gst_number || 'Not available'}</div>
              </div>

              <div class="panel">
                <div class="label">Invoice Status</div>
                <div class="detail"><span class="status-badge">${statusMeta.label}</span></div>
                <div class="detail">Gross Total: ${formatCurrency(Number(invoice.total_amount || 0))}</div>
                <div class="detail">Paid: ${formatCurrency(paidAmount)}</div>
                <div class="detail">Balance: ${formatCurrency(balanceAmount)}</div>
              </div>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Description</th>
                  <th style="text-align:right;">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <div style="font-weight:700;">Service order</div>
                    <div style="margin-top:5px; color:#475569;">${invoice.notes || 'Invoice generated from order'}</div>
                  </td>
                  <td style="text-align:right; font-weight:700;">${formatCurrency(Number(invoice.total_amount || 0))}</td>
                </tr>
              </tbody>
            </table>

            <div class="totals">
              <div class="words">
                <div class="label">Amount in Words</div>
                <div style="margin-top:8px; font-weight:600; color:#0f172a;">${formatCurrency(Number(invoice.total_amount || 0))}</div>
              </div>
              <div class="amounts">
                <div class="amount-row"><span>Subtotal</span><span>${formatCurrency(subtotal)}</span></div>
                <div class="amount-row"><span>GST</span><span>${formatCurrency(gstAmount)}</span></div>
                <div class="amount-row"><span>Paid Amount</span><span>${formatCurrency(paidAmount)}</span></div>
                <div class="amount-row total"><span>Balance Due</span><span>${formatCurrency(balanceAmount)}</span></div>
              </div>
            </div>

            <div class="terms">
              <div class="label">Terms & Conditions</div>
              <div style="margin-top:8px; white-space: pre-line;">Payment is due within 7 days. Goods and services remain the property of the company until full payment is received. GST as applicable will be added as per Government rules.</div>
            </div>

            <div class="signature">
              <div class="signature-box">${businessProfile.shortName}</div>
            </div>
          </div>
        </body>
      </html>
    `;
  };

  const handlePrintInvoice = () => {
    if (!selectedInvoice) return;

    const printWindow = window.open('', '_blank', 'width=1200,height=900');
    if (!printWindow) {
      alert('Please allow pop-ups to print the invoice PDF.');
      return;
    }

    printWindow.document.write(buildInvoicePrintHtml());
    printWindow.document.close();
    printWindow.focus();

    setTimeout(() => {
      printWindow.print();
      printWindow.onafterprint = () => printWindow.close();
    }, 500);
  };

  const handleCreateInvoice = async (event) => {
    event.preventDefault();

    if (!form.order_id) {
      alert('Select an order before generating an invoice.');
      return;
    }

    const order = selectedOrder;
    const quotation = order?.quotation_details || null;
    const enquiry = order?.enquiry_details || null;
    const client = order?.client || {};
    const derivedClient = getOrderClientDetails({ ...order, client, quotation_details: quotation, enquiry_details: enquiry });
    const totalAmount = Number(quotation?.total_amount ?? order?.total_amount ?? 0);
    const paidAmount = Number(order?.advance_amount ?? quotation?.advance_amount ?? 0);
    const balanceAmount = Math.max(totalAmount - paidAmount, 0);
    const subtotal = Number(quotation?.subtotal ?? totalAmount ?? 0);
    const gstAmount = Number(quotation?.gst_amount ?? 0);

    setSaving(true);

    try {
      const supabase = createClient();
      const invoiceNumber = generateUniqueId('INV');
      const invoiceDate = form.invoice_date || new Date().toISOString().slice(0, 10);
      const dueDate = form.due_date || new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

      const { data: createdInvoice, error } = await supabase
        .from('invoices')
        .insert({
          invoice_number: invoiceNumber,
          invoice_date: invoiceDate,
          due_date: dueDate,
          client_id: order.client_id,
          order_id: order.id,
          client_name: derivedClient.client_name,
          company_name: derivedClient.company_name || '',
          gst_number: derivedClient.gst_number || '',
          billing_address: derivedClient.billing_address || '',
          subtotal,
          discount_amount: Number(quotation?.discount_amount ?? 0),
          gst_amount: gstAmount,
          total_amount: totalAmount,
          paid_amount: paidAmount,
          balance_amount: balanceAmount,
          status: invoiceStatusMap(paidAmount, totalAmount),
          notes: form.notes || `Generated from order ${order.order_number}${quotation ? ` / quotation ${quotation.quotation_number}` : ''}`,
        })
        .select('*')
        .single();

      if (error) throw new Error(error.message || 'Invoice could not be generated.');

      setInvoices((prev) => [createdInvoice, ...prev]);
      setSelectedInvoice(createdInvoice);
      setForm({ ...defaultForm, invoice_date: new Date().toISOString().slice(0, 10) });
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Invoice could not be generated.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            GST Invoice Module
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Generate GST invoices, track paid & balance amounts, and maintain billing records.
          </p>
        </div>
      </div>

      {loadError && (
        <div role="alert" className="rounded-xl border border-rose-800 bg-rose-950/50 px-4 py-3 text-xs text-rose-200">
          Invoice data could not be loaded from Supabase: {loadError}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-[1.2fr_0.8fr] gap-6">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="border-b border-slate-800 px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Receipt className="h-4 w-4 text-indigo-400" />
              Invoice Records
            </div>
            <div className="relative w-full max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search invoice"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 pl-9 pr-3 text-[11px] text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {loading ? (
            <p className="p-6 text-sm text-slate-400">Loading invoice records...</p>
          ) : filteredInvoices.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-400">No invoices found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4">Invoice No</th>
                    <th className="py-3.5 px-4">Client</th>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-4">Total</th>
                    <th className="py-3.5 px-4">Paid</th>
                    <th className="py-3.5 px-4">Balance</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredInvoices.map((invoice) => {
                    const statusMeta = getInvoiceStatusMeta(invoice);
                    return (
                      <tr key={invoice.id} className="hover:bg-slate-800/40 transition-colors align-top">
                        <td className="py-3.5 px-4 font-mono font-bold text-indigo-300">{invoice.invoice_number}</td>
                        <td className="py-3.5 px-4 font-bold text-white">{invoice.client_name}</td>
                        <td className="py-3.5 px-4 text-slate-400">{formatDate(invoice.invoice_date)}</td>
                        <td className="py-3.5 px-4 font-bold text-white">{formatCurrency(invoice.total_amount)}</td>
                        <td className="py-3.5 px-4 font-semibold text-emerald-400">{formatCurrency(invoice.paid_amount)}</td>
                        <td className="py-3.5 px-4 font-semibold text-rose-400">{formatCurrency(invoice.balance_amount)}</td>
                        <td className="py-3.5 px-4">
                          <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold ${statusMeta.style}`}>
                            {statusMeta.label}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <button
                            type="button"
                            onClick={() => setSelectedInvoice(invoice)}
                            className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-2.5 py-1.5 text-[10px] font-semibold text-indigo-200 transition hover:bg-indigo-500/20"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Plus className="h-4 w-4 text-emerald-400" />
            <h2 className="text-base font-bold text-white">Generate Invoice</h2>
          </div>

          <form onSubmit={handleCreateInvoice} className="space-y-4">
            <div>
              <label className="block text-[10px] uppercase tracking-[0.14em] text-slate-400 mb-1.5">Order</label>
              <select
                value={form.order_id}
                onChange={(event) => setForm((prev) => ({ ...prev, order_id: event.target.value }))}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select order</option>
                {orders.map((order) => {
                  const clientDetails = getOrderClientDetails(order);
                  return (
                    <option key={order.id} value={order.id}>
                      {order.order_number} - {clientDetails.client_name}
                    </option>
                  );
                })}
              </select>
            </div>

            {selectedOrder && (
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 space-y-2 text-[10px] text-slate-300">
                <div className="flex justify-between"><span>Order Total</span><span className="font-bold text-white">{formatCurrency(selectedOrder.total_amount || 0)}</span></div>
                <div className="flex justify-between"><span>Advance Paid</span><span className="font-bold text-emerald-400">{formatCurrency(selectedOrder.advance_amount || 0)}</span></div>
                <div className="flex justify-between"><span>Balance</span><span className="font-bold text-rose-400">{formatCurrency(Math.max((selectedOrder.total_amount || 0) - (selectedOrder.advance_amount || 0), 0))}</span></div>
              </div>
            )}

            <div>
              <label className="block text-[10px] uppercase tracking-[0.14em] text-slate-400 mb-1.5">Invoice Date</label>
              <input
                type="date"
                value={form.invoice_date}
                onChange={(event) => setForm((prev) => ({ ...prev, invoice_date: event.target.value }))}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.14em] text-slate-400 mb-1.5">Due Date</label>
              <input
                type="date"
                value={form.due_date}
                onChange={(event) => setForm((prev) => ({ ...prev, due_date: event.target.value }))}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.14em] text-slate-400 mb-1.5">Notes</label>
              <textarea
                rows="3"
                value={form.notes}
                onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
                placeholder="Invoice notes"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Generating invoice...' : 'Generate invoice'}
            </button>
          </form>
        </div>
      </div>

      {selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
          <div className="invoice-modal max-h-[90vh] w-full max-w-4xl overflow-auto rounded-2xl border border-slate-700 bg-white text-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Tax Invoice</p>
                <h3 className="mt-1 text-xl font-black text-slate-900">{selectedInvoice.invoice_number}</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrintInvoice}
                  className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-[11px] font-bold text-indigo-700 transition hover:bg-indigo-100"
                >
                  <Printer className="h-4 w-4" />
                  Print
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedInvoice(null)}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] font-bold text-slate-600 transition hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                  Close
                </button>
              </div>
            </div>

            <div className="invoice-sheet p-6 md:p-8">
              <div className="flex flex-col gap-6 border-b border-slate-200 pb-6 md:flex-row md:items-start md:justify-between">
                <div className="flex items-start gap-3">
                  <img
                    src={businessProfile.logo}
                    alt="Anasoya Graphics logo"
                    className="h-14 w-14 rounded-xl border border-orange-200 bg-white object-contain"
                  />
                  <div>
                    <div className="mb-2 inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-700">
                      {businessProfile.shortName}
                    </div>
                    <p className="text-sm text-slate-700">GSTIN: {businessProfile.gstin}</p>
                    <p className="text-sm text-slate-700">{businessProfile.address}</p>
                    <p className="text-sm text-slate-700">{businessProfile.email} | {businessProfile.phone} | {businessProfile.website}</p>
                  </div>
                </div>

                <div className="w-full max-w-xs rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between text-sm text-slate-600">
                    <span>Invoice No.</span>
                    <span className="font-bold text-slate-900">{selectedInvoice.invoice_number}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-sm text-slate-600">
                    <span>Invoice Date</span>
                    <span className="font-bold text-slate-900">{formatDate(selectedInvoice.invoice_date)}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-sm text-slate-600">
                    <span>Due Date</span>
                    <span className="font-bold text-slate-900">{formatDate(selectedInvoice.due_date)}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-sm text-slate-600">
                    <span>Status</span>
                    <span className={`rounded-full px-2 py-1 text-[10px] font-bold ${getInvoiceStatusMeta(selectedInvoice).style}`}>
                      {getInvoiceStatusMeta(selectedInvoice).label}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid gap-6 py-6 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Bill To</p>
                  <h4 className="mt-3 text-lg font-black text-slate-900">{selectedInvoice.client_name || 'Client'}</h4>
                  <p className="mt-2 text-sm text-slate-700">{selectedInvoice.company_name || 'Individual Client'}</p>
                  <p className="mt-2 text-sm text-slate-700">{selectedInvoice.billing_address || 'Billing address not provided'}</p>
                  <p className="mt-2 text-sm text-slate-700">GSTIN: {selectedInvoice.gst_number || 'Not available'}</p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Payment Summary</p>
                  <div className="mt-4 space-y-2 text-sm text-slate-700">
                    <div className="flex items-center justify-between"><span>Subtotal</span><span className="font-bold text-slate-900">{formatCurrency(selectedInvoice.subtotal || selectedInvoice.total_amount || 0)}</span></div>
                    <div className="flex items-center justify-between"><span>GST</span><span className="font-bold text-slate-900">{formatCurrency(selectedInvoice.gst_amount || 0)}</span></div>
                    <div className="flex items-center justify-between"><span>Paid</span><span className="font-bold text-emerald-700">{formatCurrency(selectedInvoice.paid_amount || 0)}</span></div>
                    <div className="flex items-center justify-between"><span>Balance</span><span className="font-bold text-rose-700">{formatCurrency(selectedInvoice.balance_amount || 0)}</span></div>
                  </div>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-100 text-slate-700">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Description</th>
                      <th className="px-4 py-3 font-semibold text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-t border-slate-200 bg-white">
                      <td className="px-4 py-4 text-slate-700">
                        <div className="font-semibold text-slate-900">Service order</div>
                        <div className="mt-1 text-xs text-slate-500">{selectedInvoice.notes || 'Invoice generated from order'}</div>
                      </td>
                      <td className="px-4 py-4 text-right font-bold text-slate-900">{formatCurrency(selectedInvoice.total_amount || 0)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="mt-6 flex flex-col items-end">
                <div className="w-full max-w-sm space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                  <div className="flex items-center justify-between"><span>Gross Total</span><span className="font-bold text-slate-900">{formatCurrency(selectedInvoice.total_amount || 0)}</span></div>
                  <div className="flex items-center justify-between"><span>Paid Amount</span><span className="font-bold text-emerald-700">{formatCurrency(selectedInvoice.paid_amount || 0)}</span></div>
                  <div className="flex items-center justify-between border-t border-slate-200 pt-2"><span>Balance Due</span><span className="font-black text-rose-700">{formatCurrency(selectedInvoice.balance_amount || 0)}</span></div>
                </div>
              </div>

              <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">
                <p className="font-semibold text-slate-700">Terms</p>
                <p className="mt-2">Payment is due within 7 days. Goods and services remain the property of the company until full payment is received. GST as applicable will be added as per Government rules.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
