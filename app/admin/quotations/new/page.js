'use client';

import { useState, useMemo, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency, generateUniqueId } from '@/lib/utils';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  IndianRupee,
  FileText,
} from 'lucide-react';

function CreateQuotationPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const enquiryId = searchParams.get('enquiryId');
  const quotationId = searchParams.get('quotationId');
  const isEditing = Boolean(quotationId);

  const [quotationNumber, setQuotationNumber] = useState('');
  const [quotationDate, setQuotationDate] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [clientName, setClientName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [formError, setFormError] = useState('');

  const [items, setItems] = useState([
    {
      id: '1',
      product_name: 'Business Website Development',
      description: '5-7 Pages responsive website with Next.js & React',
      quantity: 1,
      rate: 18000,
      gst_rate: 18,
    },
  ]);

  const [discountAmount, setDiscountAmount] = useState(0);
  const [advancePercentage, setAdvancePercentage] = useState(50);
  const [terms, setTerms] = useState(
    '50% Advance required upon quotation approval. Balance payment before final delivery.'
  );

  const getSafeDate = (value, fallback) => {
    if (typeof value === 'string' && value.trim().length === 10 && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
      return value.trim();
    }

    return fallback;
  };

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    const validUntilDefault = new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10);

    if (!quotationId && !enquiryId) {
      setQuotationNumber((current) => current || generateUniqueId('QUO'));
    }

    setQuotationDate((current) => getSafeDate(current, today));
    setValidUntil((current) => getSafeDate(current, validUntilDefault));

    async function loadEnquiry() {
      if (!enquiryId) return;

      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from('enquiries')
          .select('*')
          .eq('id', enquiryId)
          .single();

        if (error || !data) return;

        setClientName(data.client_name || '');
        setCompanyName(data.company_name || '');
        setEmail(data.email || '');
        setMobile(data.mobile || '');

        if (data.product_service) {
          setItems([
            {
              id: '1',
              product_name: data.product_service,
              description: data.requirement_details || '',
              quantity: data.quantity || 1,
              rate: data.budget || 0,
              gst_rate: 18,
            },
          ]);
        }
      } catch (err) {
        console.error('Failed to load linked enquiry:', err);
      }
    }

    async function loadQuotation() {
      if (!quotationId) return;

      try {
        const supabase = createClient();
        const { data: quotation, error: quotationError } = await supabase
          .from('quotations')
          .select('*')
          .eq('id', quotationId)
          .single();

        if (quotationError || !quotation) return;

        setQuotationNumber(quotation.quotation_number || generateUniqueId('QUO'));
        setClientName(quotation.client_name || '');
        setCompanyName(quotation.company_name || '');
        setEmail(quotation.email || '');
        setMobile(quotation.mobile || '');
        setDiscountAmount(String(quotation.discount_amount ?? 0));
        setAdvancePercentage(String(quotation.advance_percentage ?? 50));
        setTerms(quotation.terms_and_conditions || '50% Advance required upon quotation approval. Balance payment before final delivery.');
        setQuotationDate(quotation.quotation_date || new Date().toISOString().slice(0, 10));
        setValidUntil(quotation.valid_until || new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10));

        const { data: quotationItems, error: itemsError } = await supabase
          .from('quotation_items')
          .select('*')
          .eq('quotation_id', quotationId)
          .order('created_at', { ascending: true });

        if (!itemsError && quotationItems?.length) {
          setItems(
            quotationItems.map((item, index) => ({
              id: item.id || `item-${index}`,
              product_name: item.product_name || 'Service / Product',
              description: item.description || '',
              quantity: Number(item.quantity || 1),
              rate: Number(item.rate || 0),
              gst_rate: Number(item.gst_rate || 18),
            }))
          );
        }
      } catch (err) {
        console.error('Failed to load quotation for editing:', err);
      }
    }

    loadEnquiry();
    loadQuotation();
  }, [enquiryId, quotationId]);

  const addItem = () => {
    setItems([
      ...items,
      {
        id: Date.now().toString(),
        product_name: 'New Product / Service',
        description: '',
        quantity: 1,
        rate: 1000,
        gst_rate: 18,
      },
    ]);
  };

  const removeItem = (id) => {
    setItems(items.filter((item) => item.id !== id));
  };

  const updateItem = (id, field, value) => {
    setItems(
      items.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  };

  // Automated Math Calculations
  const subtotal = useMemo(() => {
    return items.reduce(
      (sum, item) => sum + (parseFloat(item.quantity) || 0) * (parseFloat(item.rate) || 0),
      0
    );
  }, [items]);

  const normalizePercentage = (value, fallback = 50) => {
    const parsed = Number.parseFloat(value);
    if (!Number.isFinite(parsed)) return fallback;
    return Math.min(100, Math.max(0, parsed));
  };

  const afterDiscount = useMemo(() => {
    return Math.max(0, subtotal - (parseFloat(discountAmount) || 0));
  }, [subtotal, discountAmount]);

  const gstAmount = useMemo(() => {
    return items.reduce((sum, item) => {
      const lineSubtotal = (parseFloat(item.quantity) || 0) * (parseFloat(item.rate) || 0);
      const lineGstRate = parseFloat(item.gst_rate) || 18;
      return sum + lineSubtotal * (lineGstRate / 100);
    }, 0);
  }, [items]);

  const grandTotal = useMemo(() => {
    return afterDiscount + gstAmount;
  }, [afterDiscount, gstAmount]);

  const safeAdvancePercentage = useMemo(
    () => normalizePercentage(advancePercentage, 50),
    [advancePercentage]
  );

  const advanceAmount = useMemo(() => {
    return grandTotal * (safeAdvancePercentage / 100);
  }, [grandTotal, safeAdvancePercentage]);

  const remainingBalance = useMemo(() => {
    return Math.max(0, grandTotal - advanceAmount);
  }, [grandTotal, advanceAmount]);

  const ensureClientLink = async (clientData) => {
    const supabase = createClient();
    const email = (clientData.email || '').trim().toLowerCase();
    const mobile = (clientData.mobile || '').replace(/\D/g, '');

    if (!email && !mobile) return null;

    let matchedClient = null;

    if (email) {
      const { data, error } = await supabase
        .from('clients')
        .select('id')
        .ilike('email', email)
        .limit(1)
        .maybeSingle();

      if (error) throw new Error(error.message || 'Client lookup failed.');
      matchedClient = data;
    }

    if (!matchedClient && mobile.length >= 10) {
      const { data, error } = await supabase
        .from('clients')
        .select('id')
        .ilike('mobile', `%${mobile.slice(-10)}%`)
        .limit(1)
        .maybeSingle();

      if (error) throw new Error(error.message || 'Client lookup failed.');
      matchedClient = data;
    }

    if (matchedClient?.id) return matchedClient.id;

    const { data: insertedClient, error: insertError } = await supabase
      .from('clients')
      .insert([
        {
          client_id_code: `CLI-${Date.now().toString().slice(-6)}`,
          client_name: clientData.client_name || 'Client',
          company_name: clientData.company_name || null,
          email: email || null,
          mobile: mobile || clientData.mobile,
          whatsapp: mobile || clientData.mobile,
          address: clientData.address || '',
          city: 'Vadodara',
          state: 'Gujarat',
          gst_number: clientData.gst_number || '',
          notes: `Created automatically from quotation ${quotationNumber || 'new quotation'}`,
        },
      ])
      .select('id')
      .single();

    if (insertError) {
      console.warn('Quotation client creation failed; continuing without linked client_id.', insertError);
      return null;
    }

    return insertedClient?.id || null;
  };

  const handleSaveQuotation = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!clientName.trim()) {
      setFormError('Client name is required.');
      return;
    }

    if (!email.trim()) {
      setFormError('Email is required.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }

    if (!mobile.trim()) {
      setFormError('Mobile number is required.');
      return;
    }

    if (mobile.trim().length < 10) {
      setFormError('Mobile number should contain at least 10 digits.');
      return;
    }

    const validItems = items.filter((item) => item.product_name && item.product_name.trim());

    if (validItems.length === 0) {
      setFormError('Add at least one valid product or service item.');
      return;
    }

    if (validItems.some((item) => (parseFloat(item.quantity) || 0) <= 0)) {
      setFormError('Each item quantity must be greater than zero.');
      return;
    }

    if (validItems.some((item) => (parseFloat(item.rate) || 0) < 0)) {
      setFormError('Each item rate cannot be negative.');
      return;
    }

    const safeQuotationDate = getSafeDate(quotationDate, new Date().toISOString().slice(0, 10));
    const safeValidUntil = getSafeDate(validUntil, new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10));

    const clientId = await ensureClientLink({
      client_name: clientName.trim(),
      company_name: companyName.trim() || null,
      email: email.trim(),
      mobile: mobile.trim(),
      gst_number: '',
      address: '',
    });

    const payload = {
      quotation_number: quotationNumber || generateUniqueId('QUO'),
      enquiry_id: enquiryId || null,
      client_id: clientId,
      client_name: clientName.trim(),
      company_name: companyName.trim() || null,
      email: email.trim(),
      mobile: mobile.trim(),
      quotation_date: safeQuotationDate,
      valid_until: safeValidUntil,
      subtotal,
      discount_amount: parseFloat(discountAmount) || 0,
      gst_amount: gstAmount,
      total_amount: grandTotal,
      advance_percentage: normalizePercentage(advancePercentage, 50),
      advance_amount: advanceAmount,
      remaining_amount: remainingBalance,
      status: isEditing ? 'Sent' : 'Sent',
      terms_and_conditions: terms,
    };

    try {
      const supabase = createClient();

      if (enquiryId) {
        await supabase
          .from('enquiries')
          .update({ client_id: clientId })
          .eq('id', enquiryId);
      }

      if (isEditing && quotationId) {
        const { error: updateError } = await supabase
          .from('quotations')
          .update(payload)
          .eq('id', quotationId);

        if (updateError) {
          throw new Error(updateError.message || 'Quotation could not be updated.');
        }

        const { error: deleteError } = await supabase
          .from('quotation_items')
          .delete()
          .eq('quotation_id', quotationId);

        if (deleteError) {
          throw new Error(deleteError.message || 'Existing quotation items could not be removed.');
        }

        const itemsToInsert = validItems.map((item) => ({
          quotation_id: quotationId,
          product_name: item.product_name,
          description: item.description || '',
          quantity: Number(item.quantity || 1),
          rate: Number(item.rate || 0),
          gst_rate: Number(item.gst_rate || 18),
          amount: (Number(item.quantity || 1) * Number(item.rate || 0)),
        }));

        if (itemsToInsert.length) {
          const { error: itemsError } = await supabase
            .from('quotation_items')
            .insert(itemsToInsert);

          if (itemsError) {
            throw new Error(itemsError.message || 'Quotation items could not be updated.');
          }
        }
      } else {
        const { data: insertedQuotation, error: insertError } = await supabase
          .from('quotations')
          .insert([payload])
          .select('id')
          .single();

        if (insertError) {
          throw new Error(insertError.message || 'Quotation could not be saved.');
        }

        const itemsToInsert = validItems.map((item) => ({
          quotation_id: insertedQuotation?.id,
          product_name: item.product_name,
          description: item.description || '',
          quantity: Number(item.quantity || 1),
          rate: Number(item.rate || 0),
          gst_rate: Number(item.gst_rate || 18),
          amount: (Number(item.quantity || 1) * Number(item.rate || 0)),
        }));

        if (itemsToInsert.length) {
          const { error: itemsError } = await supabase
            .from('quotation_items')
            .insert(itemsToInsert);

          if (itemsError) {
            throw new Error(itemsError.message || 'Quotation items could not be saved.');
          }
        }
      }
    } catch (err) {
      console.error('Quotation save failed:', err);
      setFormError(err instanceof Error ? err.message : 'Unable to save quotation.');
      return;
    }

    router.push('/admin/quotations');
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <Link
          href="/admin/quotations"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Quotations List
        </Link>
        <div className="text-right">
          <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Quotation Number</span>
          <span className="text-sm font-extrabold text-indigo-400 font-mono">{quotationNumber}</span>
        </div>
      </div>

      <form onSubmit={handleSaveQuotation} className="space-y-6">
        {formError && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs">
            {formError}
          </div>
        )}

        {/* Client Info */}
        <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-4">
          <h3 className="text-sm font-bold text-white font-heading">1. Client Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Client Name *</label>
              <input
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-medium mb-1">Company Name</label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-medium mb-1">Email *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-medium mb-1">Mobile *</label>
              <input
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Quotation Date</label>
              <input
                type="date"
                value={quotationDate}
                onChange={(e) => setQuotationDate(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-medium mb-1">Valid Until</label>
              <input
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Line Items */}
        <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-white font-heading">2. Products & Services Line Items</h3>
            <button
              type="button"
              onClick={addItem}
              className="py-1.5 px-3 bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Line Item</span>
            </button>
          </div>

          <div className="space-y-3">
            {items.map((item, index) => (
              <div
                key={item.id}
                className="p-4 bg-slate-950 border border-slate-800 rounded-xl grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
              >
                <div className="sm:col-span-4 space-y-1">
                  <input
                    type="text"
                    required
                    placeholder="Product / Service Name"
                    value={item.product_name}
                    onChange={(e) => updateItem(item.id, 'product_name', e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                  />
                  <input
                    type="text"
                    placeholder="Description / Specs"
                    value={item.description}
                    onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                    className="w-full px-3 py-1 bg-slate-900 border border-slate-800 rounded-lg text-[11px] text-slate-400"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[10px] text-slate-500 block">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => updateItem(item.id, 'quantity', e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="text-[10px] text-slate-500 block">Rate (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={item.rate}
                    onChange={(e) => updateItem(item.id, 'rate', e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                  />
                </div>

                <div className="sm:col-span-2 text-right">
                  <span className="text-[10px] text-slate-500 block">Item Subtotal</span>
                  <span className="text-xs font-bold text-emerald-400">
                    {formatCurrency((parseFloat(item.quantity) || 0) * (parseFloat(item.rate) || 0))}
                  </span>
                </div>

                <div className="sm:col-span-1 text-right">
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="p-1.5 text-rose-400 hover:bg-rose-950/40 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Calculations & Terms */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-4">
            <h3 className="text-sm font-bold text-white font-heading">3. Terms & Conditions</h3>
            <textarea
              rows={4}
              value={terms}
              onChange={(e) => setTerms(e.target.value)}
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-3 text-xs">
            <h3 className="text-sm font-bold text-white font-heading pb-2 border-b border-slate-800">
              4. Automated Calculations
            </h3>

            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">Subtotal:</span>
              <span className="font-semibold text-white">{formatCurrency(subtotal)}</span>
            </div>

            <div className="flex justify-between items-center py-1 border-b border-slate-800">
              <span className="text-slate-400">Discount Amount (₹):</span>
              <input
                type="number"
                value={discountAmount}
                onChange={(e) => setDiscountAmount(e.target.value)}
                className="w-24 px-2 py-1 bg-slate-950 border border-slate-800 rounded text-right text-xs text-rose-400 font-semibold"
              />
            </div>

            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">GST (18%):</span>
              <span className="font-semibold text-slate-200">{formatCurrency(gstAmount)}</span>
            </div>

            <div className="flex justify-between py-2 border-b-2 border-indigo-500 text-sm font-extrabold text-white">
              <span>Grand Total:</span>
              <span className="text-emerald-400">{formatCurrency(grandTotal)}</span>
            </div>

            <div className="flex justify-between items-center py-1">
              <span className="text-indigo-300 font-medium">Advance Percentage (%):</span>
              <input
                type="number"
                min="0"
                max="100"
                value={advancePercentage}
                onChange={(e) => setAdvancePercentage(e.target.value)}
                className="w-20 px-2 py-1 bg-slate-950 border border-slate-800 rounded text-right text-xs text-indigo-300 font-semibold"
              />
            </div>

            <div className="flex justify-between py-2 bg-indigo-950/60 p-3 rounded-xl font-bold text-indigo-200 border border-indigo-800/50">
              <span>{safeAdvancePercentage}% Advance Payable:</span>
              <span className="text-emerald-300">{formatCurrency(advanceAmount)}</span>
            </div>

            <div className="flex justify-between py-1 text-slate-400">
              <span>{safeAdvancePercentage === 0 ? 'Total Amount Due' : 'Remaining Balance'}:</span>
              <span>{formatCurrency(remainingBalance)}</span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            className="py-3.5 px-8 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-xl shadow-indigo-600/30 flex items-center gap-2 transition-all cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{isEditing ? 'Update Quotation' : 'Generate & Save Quotation'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export default function CreateQuotationPage() {
  return (
    <Suspense fallback={<div className="py-10 text-center text-sm text-slate-400">Loading quotation form...</div>}>
      <CreateQuotationPageContent />
    </Suspense>
  );
}
