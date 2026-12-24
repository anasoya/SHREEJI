'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  FileText,
  Plus,
  Search,
  Printer,
  MessageSquare,
  Eye,
  X,
  Pencil,
} from 'lucide-react';

export default function AdminQuotationsPage() {
  const router = useRouter();
  const [quotations, setQuotations] = useState([]);

  const [search, setSearch] = useState('');
  const [selectedQuotation, setSelectedQuotation] = useState(null);
  const [selectedQuotationItems, setSelectedQuotationItems] = useState([]);

  const normalizePhone = (value) => String(value || '').replace(/\D/g, '');

  const numberToWords = (value) => {
    const ones = [
      'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
      'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'
    ];
    const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

    const convertUnderHundred = (num) => {
      if (num < 20) return ones[num];
      const ten = Math.floor(num / 10);
      const one = num % 10;
      return one ? `${tens[ten]} ${ones[one]}` : tens[ten];
    };

    const convertUnderThousand = (num) => {
      if (num < 100) return convertUnderHundred(num);
      const hundred = Math.floor(num / 100);
      const rem = num % 100;
      return rem ? `${ones[hundred]} hundred ${convertUnderHundred(rem)}` : `${ones[hundred]} hundred`;
    };

    const convertUnderLakh = (num) => {
      if (num < 1000) return convertUnderThousand(num);
      const thousand = Math.floor(num / 1000);
      const rem = num % 1000;
      return rem ? `${convertUnderThousand(thousand)} thousand ${convertUnderThousand(rem)}` : `${convertUnderThousand(thousand)} thousand`;
    };

    const convertUnderCrore = (num) => {
      if (num < 100000) return convertUnderLakh(num);
      const crore = Math.floor(num / 10000000);
      const rem = num % 10000000;
      return rem ? `${convertUnderThousand(crore)} crore ${convertUnderLakh(rem)}` : `${convertUnderThousand(crore)} crore`;
    };

    const safeValue = Math.max(0, Math.floor(Number(value) || 0));
    if (safeValue === 0) return 'zero';
    return convertUnderCrore(safeValue);
  };

  const formatAmountInWords = (amount) => {
    const numeric = Number(amount || 0);
    const rupees = Math.floor(numeric);
    const paise = Math.round((numeric - rupees) * 100);
    let words = `${numberToWords(rupees)} Rupees`;

    if (paise > 0) {
      words += ` and ${numberToWords(paise)} Paise`;
    }

    return `${words} Only`;
  };

  const loadQuotations = async () => {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('quotations')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Failed to load quotations:', error);
        setQuotations([]);
        return;
      }

      setQuotations(data || []);
    } catch (err) {
      console.error('Quotations fetch failed:', err);
      setQuotations([]);
    }
  };

  useEffect(() => {
    loadQuotations();
  }, []);

  useEffect(() => {
    if (!selectedQuotation?.id) {
      setSelectedQuotationItems([]);
      return;
    }

    const fetchQuotationItems = async () => {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from('quotation_items')
          .select('*')
          .eq('quotation_id', selectedQuotation.id)
          .order('created_at', { ascending: true });

        if (error) throw new Error(error.message || 'Quotation items could not be loaded.');
        setSelectedQuotationItems(data || []);
      } catch (err) {
        console.error('Failed to load quotation preview items:', err);
        setSelectedQuotationItems([]);
      }
    };

    fetchQuotationItems();
  }, [selectedQuotation?.id]);

  const filteredQuotations = quotations.filter((q) =>
    q.quotation_number?.toLowerCase().includes(search.toLowerCase()) ||
    q.client_name?.toLowerCase().includes(search.toLowerCase()) ||
    q.company_name?.toLowerCase().includes(search.toLowerCase())
  );

  const buildQuotationPrintHtml = () => {
    if (!selectedQuotation) return '';

    const items = selectedQuotationItems.length ? selectedQuotationItems : [{
      product_name: selectedQuotation.company_name || 'Service',
      description: 'Quotation services / packages',
      quantity: 1,
      rate: Number(selectedQuotation.total_amount || 0),
      gst_rate: 18,
      amount: Number(selectedQuotation.total_amount || 0),
    }];

    const rows = items.map((item, index) => {
      const qty = Number(item.quantity || 0);
      const rate = Number(item.rate || 0);
      const gst = Number(item.gst_rate || 18);
      const lineAmount = qty * rate;

      return `
        <tr>
          <td>${index + 1}</td>
          <td>
            <strong>${(item.product_name || 'Product / Service').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</strong>
            <div>${(item.description || 'Quotation item details').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
          </td>
          <td>${qty}</td>
          <td>${formatCurrency(rate)}</td>
          <td>${gst}%</td>
          <td>${formatCurrency(lineAmount)}</td>
        </tr>
      `;
    }).join('');

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Quotation ${selectedQuotation.quotation_number}</title>
          <style>
            body { font-family: Arial, sans-serif; color: #1f2937; margin: 0; padding: 28px; background: white; }
            .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #fdba74; padding-bottom: 18px; margin-bottom: 20px; }
            .company { font-size: 20px; font-weight: 700; color: #c2410c; letter-spacing: 0.02em; }
            .meta { font-size: 11px; color: #475569; margin-top: 4px; line-height: 1.5; }
            .doc-title { text-align: right; }
            .doc-title .label { font-size: 16px; font-weight: 700; color: #c2410c; text-transform: uppercase; }
            .doc-title .num { font-size: 12px; font-weight: 700; margin-top: 4px; }
            .client-box { background: #fff7ed; border: 1px solid #fed7aa; border-radius: 12px; padding: 14px; display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 20px; }
            .label { font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: #64748b; }
            .detail { margin-top: 6px; font-size: 12px; }
            table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 11px; }
            th, td { border: 1px solid #fed7aa; padding: 8px; text-align: left; vertical-align: top; }
            th { background: #ffedd5; color: #334155; font-size: 10px; text-transform: uppercase; letter-spacing: 0.08em; }
            .totals { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 20px; margin-top: 18px; }
            .words { font-size: 11px; color: #475569; }
            .amounts { font-size: 12px; }
            .amount-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #fed7aa; }
            .amount-row.total { border-bottom: 2px solid #f97316; font-weight: 700; font-size: 13px; }
            .advance { background: #ffedd5; padding: 8px 12px; border-radius: 10px; color: #9a4d10; font-weight: 700; }
            .terms { margin-top: 18px; border-top: 1px solid #fdba74; padding-top: 12px; font-size: 11px; line-height: 1.6; }
            .signature { margin-top: 26px; display: flex; justify-content: flex-end; }
            .signature-box { width: 190px; text-align: center; border-top: 1px solid #475569; padding-top: 8px; font-size: 12px; font-weight: 700; }
            @page { size: A4; margin: 18mm; }
          </style>
        </head>
        <body>
          <div class="header">
            <div style="display:flex; align-items:flex-start; gap:12px;">
              <img src="/logo.png" alt="Anasoya Graphics logo" style="width:52px; height:52px; object-fit:contain; border-radius:10px; border:1px solid #fed7aa; background:#fff;" />
              <div>
                <div class="company">ANASOYA GRAPHICS & WEB DEVELOPMENT</div>
                <div class="meta">
                  Off. No. 09, 5th Floor, Zillion Landmark, Beside Bansal Mall, Tarsali Road, Vadodara, Gujarat-390009, India<br>
                  Phone: +91 91061 23033 • Email: ansoya.ent90@gmail.com • Website: www.anasoyagraphics.com
                </div>
              </div>
            </div>
            <div class="doc-title">
              <div class="label">Quotation</div>
              <div class="num">${selectedQuotation.quotation_number}</div>
              <div class="meta">Date: ${formatDate(selectedQuotation.quotation_date)}</div>
              <div class="meta">Valid Until: ${formatDate(selectedQuotation.valid_until)}</div>
            </div>
          </div>

          <div class="client-box">
            <div>
              <div class="label">Client Details</div>
              <div class="detail"><strong>${(selectedQuotation.client_name || 'Client').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</strong></div>
              <div class="detail">${(selectedQuotation.company_name || 'Individual Client').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
              <div class="detail">${(selectedQuotation.email || 'No email').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
              <div class="detail">${(selectedQuotation.mobile || 'No mobile').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
            </div>
            <div style="text-align: right;">
              <div class="label">Enquiry / Reference</div>
              <div class="detail"><strong>${(selectedQuotation.company_name || selectedQuotation.client_name || 'Client').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</strong></div>
              <div class="detail">Quotation Status: ${selectedQuotation.status || 'Sent'}</div>
              <div class="detail">GSTIN: 24ABCD1234F1Z5</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Description</th>
                <th>Qty</th>
                <th>Rate</th>
                <th>GST</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>

          <div class="totals">
            <div class="words">
              <div class="label">Amount in Words</div>
              <div style="margin-top: 8px; font-weight: 600; color: #0f172a;">${formatAmountInWords(Number(selectedQuotation.total_amount || 0))}</div>
            </div>
            <div class="amounts">
              <div class="amount-row"><span>Subtotal</span><span>${formatCurrency(Number(selectedQuotation.subtotal || 0))}</span></div>
              <div class="amount-row"><span>Discount</span><span>-${formatCurrency(Number(selectedQuotation.discount_amount || 0))}</span></div>
              <div class="amount-row"><span>GST</span><span>${formatCurrency(Number(selectedQuotation.gst_amount || 0))}</span></div>
              <div class="amount-row total"><span>Grand Total</span><span>${formatCurrency(Number(selectedQuotation.total_amount || 0))}</span></div>
              <div class="amount-row advance"><span>Advance</span><span>${formatCurrency(Number(selectedQuotation.advance_amount || 0))}</span></div>
            </div>
          </div>

          <div class="terms">
            <div class="label">Terms & Conditions</div>
            <div style="margin-top: 8px; white-space: pre-line;">${(selectedQuotation.terms_and_conditions || '50% Advance required upon quotation approval. Balance payment before final delivery.').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
          </div>

          <div class="signature">
            <div class="signature-box">ANASOYA GRAPHICS & WEB DEVELOPMENT</div>
          </div>
        </body>
      </html>
    `;
  };

  const handlePrintQuotation = () => {
    if (!selectedQuotation) return;

    const printWindow = window.open('', '_blank', 'width=1200,height=900');
    if (!printWindow) {
      alert('Please allow pop-ups to print the quotation PDF.');
      return;
    }

    printWindow.document.write(buildQuotationPrintHtml());
    printWindow.document.close();
    printWindow.focus();

    setTimeout(() => {
      printWindow.print();
      printWindow.onafterprint = () => printWindow.close();
    }, 500);
  };

  const buildQuotationWhatsAppMessage = (quotation) => {
    const total = Number(quotation.total_amount || 0);
    const advance = Number(quotation.advance_amount || 0);
    const remaining = Number(quotation.remaining_amount ?? total - advance);

    return [
      `Hello ${quotation.client_name || 'Client'},`,
      `Your quotation ${quotation.quotation_number} is ready.`,
      `Company: ${quotation.company_name || 'Individual Client'}`,
      `Email: ${quotation.email || 'Not provided'}`,
      `Mobile: ${quotation.mobile || 'Not provided'}`,
      `Quotation Date: ${formatDate(quotation.quotation_date)}`,
      `Valid Until: ${formatDate(quotation.valid_until)}`,
      `Subtotal: ${formatCurrency(quotation.subtotal || 0)}`,
      `GST: ${formatCurrency(quotation.gst_amount || 0)}`,
      `Total Amount: ${formatCurrency(total)}`,
      `Advance: ${formatCurrency(advance)}`,
      `Balance: ${formatCurrency(remaining)}`,
      `Terms: ${quotation.terms_and_conditions || 'Please review and confirm the quotation.'}`,
      `View / download the PDF here: ${typeof window !== 'undefined' ? `${window.location.origin}/admin/quotations` : 'Quotation PDF available in the admin panel.'}`,
      'Thank you.',
    ].join('\n');
  };

  const getQuotationWhatsAppLink = (quotation) => {
    const mobileNumber = normalizePhone(quotation.mobile);

    if (!mobileNumber) {
      return null;
    }

    return `https://wa.me/91${mobileNumber}?text=${encodeURIComponent(buildQuotationWhatsAppMessage(quotation))}`;
  };

  const handleCreateOrderFromQuotation = async (quotation) => {
    try {
      const supabase = createClient();
      let enquiry = null;
      if (quotation.enquiry_id) {
        const { data, error } = await supabase
          .from('enquiries')
          .select('id, client_id, client_name, company_name, email, mobile')
          .eq('id', quotation.enquiry_id)
          .maybeSingle();

        if (error) throw new Error(`Linked enquiry could not be loaded: ${error.message}`);
        enquiry = data;
      }

      const clientName = enquiry?.client_name || quotation.client_name || 'Client';
      const companyName = enquiry?.company_name || quotation.company_name || 'Individual Client';
      const email = (enquiry?.email || quotation.email || '').trim().toLowerCase() || null;
      const mobile = normalizePhone(enquiry?.mobile || quotation.mobile);

      let clientId = quotation.client_id || enquiry?.client_id || null;
      let clientWarning = '';

      if (!clientId && (mobile || email)) {
        let emailClient = null;
        let mobileClient = null;

        if (email) {
          const { data, error } = await supabase
            .from('clients')
            .select('id')
            .ilike('email', email.trim())
            .limit(1)
            .maybeSingle();

          if (error) throw new Error(`Client lookup failed: ${error.message}`);
          emailClient = data;
        }

        if (mobile.length >= 10) {
          const { data, error } = await supabase
            .from('clients')
            .select('id')
            .ilike('mobile', `%${mobile.slice(-10)}%`)
            .limit(1)
            .maybeSingle();

          if (error) throw new Error(`Client lookup failed: ${error.message}`);
          mobileClient = data;
        }

        const existingClientId = emailClient?.id && mobileClient?.id
          ? emailClient.id === mobileClient.id ? emailClient.id : null
          : emailClient?.id || mobileClient?.id || null;

        if (existingClientId) {
          clientId = existingClientId;
        } else {
          const { data: insertedClient, error: clientInsertError } = await supabase
            .from('clients')
            .insert([
              {
                client_id_code: `CL-${Date.now().toString().slice(-6)}`,
                client_name: clientName,
                company_name: companyName,
                email,
                mobile,
                whatsapp: mobile,
                city: 'Vadodara',
                state: 'Gujarat',
                notes: `Created from quotation ${quotation.quotation_number}`,
              },
            ])
            .select('id')
            .single();

          if (clientInsertError) {
            const isPolicyBlocked = /row-level security|policy|permission|permission denied|insufficient/i.test(
              clientInsertError.message || ''
            );

            if (isPolicyBlocked) {
              console.warn('Client insert blocked by RLS policy. Continuing without creating a client record.', clientInsertError);
              clientWarning = `The order will use the quotation's client details, but the CRM client record could not be created: ${clientInsertError.message}`;
            } else {
              throw new Error(clientInsertError.message || 'Unable to create client record.');
            }
          } else {
            clientId = insertedClient?.id || null;
          }
        }
      }

      const { data: existingOrder, error: existingOrderError } = await supabase
        .from('orders')
        .select('id')
        .eq('quotation_id', quotation.id)
        .maybeSingle();

      if (existingOrderError) {
        throw new Error(`Could not check for an existing order: ${existingOrderError.message}`);
      }

      if (existingOrder?.id) {
        alert('A work order already exists for this quotation.');
        return;
      }

      const orderNumber = `ORD-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(
        1000 + Math.random() * 9000
      )}`;
      const totalAmount = Number(quotation.total_amount || 0);
      const advanceAmount = Number(quotation.advance_amount || 0);
      const balanceAmount = Number(quotation.remaining_amount ?? totalAmount - advanceAmount);

      const { error: orderInsertError } = await supabase.from('orders').insert([
        {
          order_number: orderNumber,
          client_id: clientId,
          quotation_id: quotation.id,
          order_date: new Date().toISOString().slice(0, 10),
          delivery_date: new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10),
          total_amount: totalAmount,
          advance_amount: advanceAmount,
          balance_amount: balanceAmount,
          assigned_person: 'Auto Assigned',
          priority: 'Medium',
          status: 'Confirmed',
          notes: `Created from quotation ${quotation.quotation_number}`,
        },
      ]);

      if (orderInsertError) {
        throw new Error(orderInsertError.message || 'Work order could not be created.');
      }

      const { error: quotationUpdateError } = await supabase
        .from('quotations')
        .update({ status: 'Order Created' })
        .eq('id', quotation.id);

      const statusWarnings = [];
      if (quotationUpdateError) {
        statusWarnings.push(`Order created, but quotation status could not be updated: ${quotationUpdateError.message}`);
      }

      if (quotation.enquiry_id) {
        const { error: enquiryUpdateError } = await supabase
          .from('enquiries')
          .update({ status: 'Order Created' })
          .eq('id', quotation.enquiry_id);

        if (enquiryUpdateError) {
          statusWarnings.push(`Order created, but enquiry status could not be updated: ${enquiryUpdateError.message}`);
        }
      }

      const warnings = [clientWarning, ...statusWarnings].filter(Boolean);
      if (warnings.length) alert(warnings.join('\n\n'));

      await loadQuotations();
      setSelectedQuotation(null);
      router.push('/admin/orders');
    } catch (err) {
      console.error('Failed to create work order:', err);
      alert(err instanceof Error ? err.message : 'Unable to create work order.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading">
            Quotation Management
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Create professional GST quotations, generate PDFs, and send via WhatsApp & Email.
          </p>
        </div>

        <Link
          href="/admin/quotations/new"
          className="py-2.5 px-4 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl flex items-center gap-2 transition-all shadow-md shadow-orange-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Quotation</span>
        </Link>
      </div>

      {/* Search Toolbar */}
      <div className="bg-white border border-orange-100 p-4 rounded-2xl shadow-sm">
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by quotation number, client, company..."
            className="w-full pl-10 pr-4 py-2.5 bg-orange-50/50 border border-orange-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
      </div>

      {/* Quotations Table */}
      <div className="bg-white border border-orange-100 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-orange-50/70 text-slate-600 uppercase tracking-wider font-bold border-b border-orange-100">
              <tr>
                <th className="py-3.5 px-4">Quotation No</th>
                <th className="py-3.5 px-4">Client Name</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Valid Until</th>
                <th className="py-3.5 px-4">Grand Total</th>
                <th className="py-3.5 px-4">50% Advance</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-100/60">
              {filteredQuotations.map((q) => {
                const whatsappHref = getQuotationWhatsAppLink(q);

                return (
                  <tr key={q.id} className="hover:bg-orange-50/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-orange-600">
                      {q.quotation_number}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{q.client_name}</div>
                      <div className="text-[10px] text-slate-500">{q.company_name || q.mobile || 'No company / mobile'}</div>
                    </td>
                  <td className="py-3.5 px-4 text-slate-500 font-medium">{formatDate(q.quotation_date)}</td>
                  <td className="py-3.5 px-4 text-slate-500 font-medium">{formatDate(q.valid_until)}</td>
                  <td className="py-3.5 px-4 font-bold text-emerald-600">
                    {formatCurrency(q.total_amount)}
                  </td>
                  <td className="py-3.5 px-4 text-slate-800 font-semibold">
                    {formatCurrency(q.advance_amount)}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-orange-100 text-orange-700 border border-orange-200">
                      {q.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => setSelectedQuotation(q)}
                        title="View / Print PDF"
                        className="p-1.5 text-slate-500 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {whatsappHref ? (
                        <a
                          href={whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Send via WhatsApp"
                          className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                        >
                          <MessageSquare className="w-4 h-4" />
                        </a>
                      ) : (
                        <span
                          title="No mobile number available"
                          className="p-1.5 text-slate-300 rounded-lg"
                        >
                          <MessageSquare className="w-4 h-4" />
                        </span>
                      )}

                      <Link
                        href={`/admin/quotations/new?quotationId=${q.id}`}
                        title="Edit quotation"
                        className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </Link>

                      {q.status !== 'Order Created' && (
                        <button
                          onClick={() => handleCreateOrderFromQuotation(q)}
                          title="Create work order"
                          className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* PDF View & Print Modal */}
      {selectedQuotation && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 print:bg-transparent print:backdrop-blur-none">
          <div className="quotation-print-sheet bg-white text-slate-900 rounded-3xl p-5 sm:p-8 max-w-4xl w-full relative max-h-[90vh] overflow-y-auto shadow-2xl print:max-w-none print:max-h-none print:overflow-visible print:rounded-none print:shadow-none print:p-0 print:mt-0 print:mx-0 print:overflow-visible">
            <button
              onClick={() => setSelectedQuotation(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-900 print:hidden"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="print:visible">
              <div className="flex flex-col gap-5 pb-6 border-b border-orange-200 print:pb-4">
                <div className="flex justify-between items-start gap-4">
                  <div className="flex items-start gap-3">
                    <img
                      src="/logo.png"
                      alt="Anasoya Graphics logo"
                      className="h-12 w-12 rounded-lg object-contain border border-orange-200 bg-white shadow-sm print:h-10 print:w-10"
                    />
                    <div>
                      <div className="text-xl sm:text-2xl font-extrabold text-orange-600 tracking-tight">ANASOYA GRAPHICS & WEB DEVELOPMENT</div>
                      <p className="text-[11px] text-slate-600 font-medium mt-1">
                        Off. No. 09, 5th Floor, Zillion Landmark, Beside Bansal Mall, Tarsali Road, Vadodara, Gujarat-390009, India
                      </p>
                      <p className="text-[11px] text-slate-600 font-medium">
                        Phone: +91 91061 23033 • Email: ansoya.ent90@gmail.com • Website: www.anasoyagraphics.com
                      </p>
                    </div>
                  </div>
                  <div className="text-right min-w-[180px]">
                    <span className="text-sm sm:text-lg font-extrabold text-orange-600 uppercase tracking-wide">Quotation</span>
                    <div className="text-xs font-mono font-bold text-slate-900 mt-1">{selectedQuotation.quotation_number}</div>
                    <div className="text-[11px] text-slate-500 font-medium">Date: {formatDate(selectedQuotation.quotation_date)}</div>
                    <div className="text-[11px] text-slate-500 font-medium">Valid Until: {formatDate(selectedQuotation.valid_until)}</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-5 text-xs bg-orange-50/60 p-4 rounded-2xl border border-orange-100 print:gap-2 print:p-3">
                <div>
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Client Details</div>
                  <div className="font-bold text-slate-900 text-sm mt-1">{selectedQuotation.client_name}</div>
                  <div className="text-slate-600 font-medium">{selectedQuotation.company_name || 'Individual Client'}</div>
                  <div className="text-slate-600 font-medium">{selectedQuotation.email || 'No email'}</div>
                  <div className="text-slate-600 font-medium">{selectedQuotation.mobile || 'No mobile'}</div>
                </div>
                <div className="md:text-right">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Enquiry / Reference</div>
                  <div className="font-bold text-slate-900 mt-1">{selectedQuotation.company_name || selectedQuotation.client_name}</div>
                  <div className="text-slate-600 font-medium">Quotation Status: {selectedQuotation.status}</div>
                  <div className="text-slate-600 font-medium">GSTIN: 24ABCD1234F1Z5</div>
                </div>
              </div>

              <div className="pt-4">
                <table className="w-full border-collapse text-left text-[11px] print:text-[10px]">
                  <thead>
                    <tr className="bg-orange-50 text-slate-700 uppercase tracking-wider text-[10px] font-bold">
                      <th className="py-2.5 px-2 border border-orange-200">#</th>
                      <th className="py-2.5 px-2 border border-orange-200">Description</th>
                      <th className="py-2.5 px-2 border border-orange-200 text-right">Qty</th>
                      <th className="py-2.5 px-2 border border-orange-200 text-right">Rate</th>
                      <th className="py-2.5 px-2 border border-orange-200 text-right">GST</th>
                      <th className="py-2.5 px-2 border border-orange-200 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(selectedQuotationItems.length ? selectedQuotationItems : [{
                      product_name: selectedQuotation.company_name || 'Service',
                      description: 'Quotation services / packages',
                      quantity: 1,
                      rate: Number(selectedQuotation.total_amount || 0),
                      gst_rate: 18,
                      amount: Number(selectedQuotation.total_amount || 0),
                    }]).map((item, index) => {
                      const qty = Number(item.quantity || 0);
                      const rate = Number(item.rate || 0);
                      const gst = Number(item.gst_rate || 18);
                      const lineAmount = qty * rate;

                      return (
                        <tr key={item.id || `report-item-${index}`} className="align-top">
                          <td className="py-2 px-2 border border-orange-200 text-slate-700">{index + 1}</td>
                          <td className="py-2 px-2 border border-orange-200">
                            <div className="font-bold text-slate-900">{item.product_name || 'Product / Service'}</div>
                            <div className="text-slate-600 mt-0.5">{item.description || 'Quotation item details'}</div>
                          </td>
                          <td className="py-2 px-2 border border-orange-200 text-right text-slate-700">{qty}</td>
                          <td className="py-2 px-2 border border-orange-200 text-right text-slate-700">{formatCurrency(rate)}</td>
                          <td className="py-2 px-2 border border-orange-200 text-right text-slate-700">{gst}%</td>
                          <td className="py-2 px-2 border border-orange-200 text-right font-bold text-slate-900">{formatCurrency(lineAmount)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="text-[11px] text-slate-600 leading-relaxed">
                  <div className="font-bold text-slate-800 uppercase text-[10px] tracking-wider">Amount in Words</div>
                  <div className="mt-1 font-medium text-slate-700">{formatAmountInWords(Number(selectedQuotation.total_amount || 0))}</div>
                </div>

                <div className="space-y-2 text-xs font-medium">
                  <div className="flex justify-between py-1.5 border-b border-orange-100">
                    <span>Subtotal</span>
                    <span className="font-bold text-slate-900">{formatCurrency(Number(selectedQuotation.subtotal || 0))}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-orange-100 text-rose-600">
                    <span>Discount</span>
                    <span className="font-bold">-{formatCurrency(Number(selectedQuotation.discount_amount || 0))}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-orange-100">
                    <span>GST</span>
                    <span className="font-bold text-slate-900">{formatCurrency(Number(selectedQuotation.gst_amount || 0))}</span>
                  </div>
                  <div className="flex justify-between py-2.5 border-b-2 border-orange-500 text-sm font-extrabold text-slate-900">
                    <span>Grand Total</span>
                    <span className="text-orange-600">{formatCurrency(Number(selectedQuotation.total_amount || 0))}</span>
                  </div>
                  <div className="flex justify-between py-1.5 bg-orange-100 p-3 rounded-xl font-bold text-orange-800">
                    <span>Advance</span>
                    <span>{formatCurrency(Number(selectedQuotation.advance_amount || 0))}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 border-t border-orange-200 pt-4 text-[11px] text-slate-700">
                <div className="font-bold uppercase tracking-wider text-[10px] text-slate-800">Terms & Conditions</div>
                <div className="mt-2 leading-relaxed whitespace-pre-line">
                  {selectedQuotation.terms_and_conditions || '50% Advance required upon quotation approval. Balance payment before final delivery.'}
                </div>
              </div>

              <div className="mt-10 flex justify-end">
                <div className="text-center">
                  <div className="border-t border-slate-300 w-44 pt-3 text-xs font-bold text-slate-900">ANASOYA GRAPHICS & WEB DEVELOPMENT</div>
                  <div className="text-[10px] text-slate-500">Authorized Signatory</div>
                </div>
              </div>
            </div>

            <div className="pt-4 flex gap-3 print:hidden">
              <button
                onClick={handlePrintQuotation}
                className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save PDF</span>
              </button>
              {selectedQuotation.mobile ? (
                <a
                  href={getQuotationWhatsAppLink(selectedQuotation)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 shadow-md"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Send WhatsApp</span>
                </a>
              ) : (
                <span className="flex-1 py-3 bg-slate-200 text-slate-500 text-xs font-bold rounded-xl flex items-center justify-center gap-2 shadow-md">
                  <MessageSquare className="w-4 h-4" />
                  <span>No WhatsApp number</span>
                </span>
              )}
            </div>

            {selectedQuotation.status !== 'Order Created' && (
              <button
                onClick={() => handleCreateOrderFromQuotation(selectedQuotation)}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 shadow-md mt-3 print:hidden"
              >
                <FileText className="w-4 h-4" />
                <span>Create Work Order</span>
              </button>
            )}
          </div>
        </div>
      )}

      <style>{`
        @media print {
          body {
            background: white !important;
          }

          .quotation-print-sheet {
            max-width: none !important;
            width: 100% !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
            overflow: visible !important;
            display: block !important;
          }

          .print\:hidden {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
