'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency, formatDate, generateUniqueId } from '@/lib/utils';
import { CreditCard, Plus, Search, CheckCircle2 } from 'lucide-react';

const paymentMethods = ['Cash', 'UPI', 'Bank Transfer', 'Cheque'];

const defaultForm = {
  client_id: '',
  order_id: '',
  payment_date: new Date().toISOString().slice(0, 10),
  amount: '',
  payment_method: 'UPI',
  transaction_reference: '',
  notes: '',
};

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const supabase = createClient();

        const { data: orderRows, error: orderError } = await supabase
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false });

        if (orderError) throw new Error(orderError.message || 'Orders could not be loaded.');

        const quotationIds = [...new Set((orderRows || []).map((order) => order.quotation_id).filter(Boolean))];
        const clientIds = [...new Set((orderRows || []).map((order) => order.client_id).filter(Boolean))];

        let quotationRows = [];
        let enquiryRows = [];
        let clientRows = [];

        if (quotationIds.length) {
          const { data: quotationData, error: quotationError } = await supabase
            .from('quotations')
            .select('id, enquiry_id, client_id, client_name, company_name, email, mobile')
            .in('id', quotationIds);

          if (quotationError) throw new Error(quotationError.message || 'Quotation details could not be loaded.');
          quotationRows = quotationData || [];

          const enquiryIds = [...new Set((quotationRows || []).map((quotation) => quotation.enquiry_id).filter(Boolean))];
          if (enquiryIds.length) {
            const { data: enquiryData, error: enquiryError } = await supabase
              .from('enquiries')
              .select('id, client_id, client_name, company_name, email, mobile')
              .in('id', enquiryIds);

            if (enquiryError) throw new Error(enquiryError.message || 'Enquiry details could not be loaded.');
            enquiryRows = enquiryData || [];
          }
        }

        if (clientIds.length) {
          const { data: clientData, error: clientError } = await supabase
            .from('clients')
            .select('id, client_name, company_name, email, mobile')
            .in('id', clientIds);

          if (clientError) throw new Error(clientError.message || 'Client details could not be loaded.');
          clientRows = clientData || [];
        }

        const clientsById = new Map(clientRows.map((client) => [client.id, client]));
        const quotationsById = new Map(quotationRows.map((quotation) => [quotation.id, quotation]));
        const enquiriesById = new Map(enquiryRows.map((enquiry) => [enquiry.id, enquiry]));

        const enrichedOrders = (orderRows || []).map((order) => {
          const quotation = quotationsById.get(order.quotation_id) || null;
          const enquiry = quotation ? enquiriesById.get(quotation.enquiry_id) || null : null;
          const resolvedClientId = order.client_id || quotation?.client_id || enquiry?.client_id || null;
          const client = clientsById.get(resolvedClientId) || null;
          const clientName = enquiry?.client_name || quotation?.client_name || client?.client_name || order.client_name || 'Client';
          const companyName = enquiry?.company_name || quotation?.company_name || client?.company_name || order.company_name || 'Individual Client';

          return {
            ...order,
            client_id: resolvedClientId,
            client: client,
            quotation_details: quotation,
            enquiry_details: enquiry,
            client_name: clientName,
            company_name: companyName,
          };
        });

        const { data: paymentRows, error: paymentError } = await supabase
          .from('payments')
          .select('*')
          .order('created_at', { ascending: false });

        if (paymentError) throw new Error(paymentError.message || 'Payment records could not be loaded.');

        const enrichedPayments = (paymentRows || []).map((payment) => {
          const order = enrichedOrders.find((item) => item.id === payment.order_id) || null;
          const client = order?.client || null;
          const clientName = order?.client_name || client?.client_name || client?.company_name || 'Client';
          return {
            ...payment,
            order_number: order?.order_number || 'N/A',
            client_name: clientName,
          };
        });

        setOrders(enrichedOrders);
        setPayments(enrichedPayments);
        setLoadError('');
      } catch (err) {
        setLoadError(err instanceof Error ? err.message : 'Unable to load payment data.');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const filteredPayments = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return payments;

    return payments.filter((payment) => {
      const combined = [
        payment.payment_number,
        payment.client_name,
        payment.order_number,
        payment.payment_method,
        payment.transaction_reference,
        payment.notes,
      ].join(' ').toLowerCase();

      return combined.includes(query);
    });
  }, [payments, search]);

  const selectedOrder = useMemo(
    () => orders.find((order) => order.id === form.order_id) || null,
    [form.order_id, orders]
  );

  const remainingBalance = selectedOrder
    ? Number(selectedOrder.balance_amount || 0)
    : 0;

  useEffect(() => {
    if (!selectedOrder) return;
    const nextValue = Number(selectedOrder.balance_amount || 0);
    if (Number(form.amount || 0) > nextValue) {
      setForm((prev) => ({ ...prev, amount: String(nextValue) }));
    }
  }, [selectedOrder, form.amount]);

  const handleOrderSelection = (orderId) => {
    const selected = orders.find((order) => order.id === orderId) || null;

    setForm((prev) => ({
      ...prev,
      order_id: orderId,
      client_id: selected?.client_id || prev.client_id,
      amount: selected ? String(Number(selected.balance_amount || 0)) : '',
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.order_id) {
      alert('Please select an order before saving a payment.');
      return;
    }

    const amount = Number(form.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      alert('Enter a valid payment amount greater than zero.');
      return;
    }

    if (amount > remainingBalance) {
      alert(`Payment amount cannot exceed the remaining balance of ${formatCurrency(remainingBalance)}.`);
      return;
    }

    setSaving(true);

    try {
      const supabase = createClient();
      const paymentNumber = generateUniqueId('PAY');
      const paymentDate = form.payment_date || new Date().toISOString().slice(0, 10);

      const { data: insertedPayment, error: paymentError } = await supabase
        .from('payments')
        .insert({
          payment_number: paymentNumber,
          client_id: form.client_id || selectedOrder?.client_id || null,
          order_id: form.order_id,
          payment_date: paymentDate,
          amount,
          payment_method: form.payment_method,
          transaction_reference: form.transaction_reference || `AUTO-${Date.now()}`,
          notes: form.notes || `Received payment against ${selectedOrder?.order_number || 'order'}`,
        })
        .select('*')
        .single();

      if (paymentError) throw new Error(paymentError.message || 'Payment could not be recorded.');

      const updatedAdvance = Number(selectedOrder?.advance_amount || 0) + amount;
      const updatedBalance = Math.max(Number(selectedOrder?.total_amount || 0) - updatedAdvance, 0);

      const { error: orderError } = await supabase
        .from('orders')
        .update({
          advance_amount: updatedAdvance,
          balance_amount: updatedBalance,
          status: updatedBalance > 0 ? 'In Progress' : 'Completed',
        })
        .eq('id', form.order_id);

      if (orderError) throw new Error(orderError.message || 'Order balance could not be updated.');

      const newPayment = {
        ...insertedPayment,
        order_number: selectedOrder?.order_number || 'N/A',
        client_name: selectedOrder?.client_name || selectedOrder?.client?.client_name || 'Client',
      };

      setPayments((prev) => [newPayment, ...prev]);
      setOrders((prev) => prev.map((order) =>
        order.id === form.order_id
          ? {
              ...order,
              advance_amount: updatedAdvance,
              balance_amount: updatedBalance,
              status: updatedBalance > 0 ? 'In Progress' : 'Completed',
            }
          : order
      ));

      setForm({
        ...defaultForm,
        payment_date: new Date().toISOString().slice(0, 10),
      });
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Payment could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            Payment Management
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Record payments via Cash, UPI, Bank Transfer & Cheque against client orders.
          </p>
        </div>
      </div>

      {loadError && (
        <div role="alert" className="rounded-xl border border-rose-800 bg-rose-950/50 px-4 py-3 text-xs text-rose-200">
          Payments could not be loaded from Supabase: {loadError}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-[1.25fr_0.75fr] gap-6">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="border-b border-slate-800 px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <CreditCard className="h-4 w-4 text-indigo-400" />
              Payment Records
            </div>
            <div className="relative w-full max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search payment records"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 pl-9 pr-3 text-[11px] text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {loading ? (
            <p className="p-6 text-sm text-slate-400">Loading payment records...</p>
          ) : filteredPayments.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-400">
              No payment records found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4">Payment ID</th>
                    <th className="py-3.5 px-4">Client</th>
                    <th className="py-3.5 px-4">Order</th>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-4">Amount</th>
                    <th className="py-3.5 px-4">Method</th>
                    <th className="py-3.5 px-4">Reference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredPayments.map((payment) => (
                    <tr key={payment.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-indigo-300">{payment.payment_number}</td>
                      <td className="py-3.5 px-4 font-bold text-white">{payment.client_name}</td>
                      <td className="py-3.5 px-4 text-slate-300">{payment.order_number}</td>
                      <td className="py-3.5 px-4 text-slate-400">{formatDate(payment.payment_date)}</td>
                      <td className="py-3.5 px-4 font-bold text-emerald-400">{formatCurrency(payment.amount)}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                          {payment.payment_method}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px]">{payment.transaction_reference}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Plus className="h-4 w-4 text-emerald-400" />
            <h2 className="text-base font-bold text-white">Record Payment</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] uppercase tracking-[0.14em] text-slate-400 mb-1.5">Order</label>
              <select
                value={form.order_id}
                onChange={(event) => handleOrderSelection(event.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select order</option>
                {orders.map((order) => (
                  <option key={order.id} value={order.id}>
                    {order.order_number} - {order.client_name || order.client?.client_name || 'Client'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.14em] text-slate-400 mb-1.5">Payment Date</label>
              <input
                type="date"
                value={form.payment_date}
                onChange={(event) => setForm((prev) => ({ ...prev, payment_date: event.target.value }))}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.14em] text-slate-400 mb-1.5">Amount</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.amount}
                onChange={(event) => setForm((prev) => ({ ...prev, amount: event.target.value }))}
                placeholder="Enter amount"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {selectedOrder && (
                <p className="mt-1 text-[10px] text-slate-400">
                  Remaining balance: <span className="font-semibold text-amber-300">{formatCurrency(remainingBalance)}</span>
                </p>
              )}
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.14em] text-slate-400 mb-1.5">Payment Method</label>
              <select
                value={form.payment_method}
                onChange={(event) => setForm((prev) => ({ ...prev, payment_method: event.target.value }))}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {paymentMethods.map((method) => (
                  <option key={method} value={method}>{method}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.14em] text-slate-400 mb-1.5">Transaction Reference</label>
              <input
                type="text"
                value={form.transaction_reference}
                onChange={(event) => setForm((prev) => ({ ...prev, transaction_reference: event.target.value }))}
                placeholder="UPI/NEFT/cheque no."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.14em] text-slate-400 mb-1.5">Notes</label>
              <textarea
                rows="3"
                value={form.notes}
                onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
                placeholder="Payment notes"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Saving payment...' : 'Save payment'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
