'use client';

import { useState } from 'react';
import PublicHeader from '@/components/public/Header';
import PublicFooter from '@/components/public/Footer';
import WhatsAppFloatingButton from '@/components/public/WhatsAppFloatingButton';
import { createClient } from '@/lib/supabase/client';
import { generateUniqueId } from '@/lib/utils';
import {
  Send,
  Upload,
  CheckCircle2,
  FileText,
  AlertCircle,
  Sparkles,
  X,
} from 'lucide-react';

export default function RequestQuotePage() {
  const [formData, setFormData] = useState({
    clientName: '',
    companyName: '',
    email: '',
    mobile: '',
    whatsapp: '',
    category: 'Graphics Design',
    productService: 'Logo Design',
    requirementDetails: '',
    quantity: 1,
    preferredDeliveryDate: '',
    budget: '',
    additionalMessage: '',
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [storageWarning, setStorageWarning] = useState(null);
  const [successData, setSuccessData] = useState(null);

  const getSafeErrorMessage = (errorValue) => {
    if (errorValue instanceof Error) return errorValue.message || 'Something went wrong.';
    if (errorValue instanceof Event) {
      return `The browser reported a request event error (${errorValue.type || 'unknown'}). Please try again.`;
    }
    if (typeof errorValue === 'string' && errorValue.trim()) return errorValue;
    if (errorValue && typeof errorValue === 'object') {
      const nestedMessage = errorValue.message || errorValue.reason || errorValue.error || errorValue.detail;
      if (typeof nestedMessage === 'string' && nestedMessage.trim()) return nestedMessage;
      if (typeof errorValue.type === 'string' && errorValue.type.trim()) {
        return `The browser reported a request event error (${errorValue.type}). Please try again.`;
      }
    }

    return 'Something went wrong while submitting your enquiry.';
  };

  const productCategories = {
    'Graphics Design': [
      'Logo Design',
      'Visiting Card',
      'Brochure',
      'Flyer',
      'Poster',
      'Certificate Design',
      'Social Media Post',
      'Banner Design',
      'Flex Banner Design',
      'Festival Poster',
      'Other Graphic Design',
    ],
    'Printing': [
      'Flex Printing',
      'Digital Printing',
      'Visiting Card Printing',
      'Brochure Printing',
      'Flyer Printing',
      'Certificate Printing',
      'Poster Printing',
      'Sticker Printing',
      'Other Printing',
    ],
    'Web Development': [
      'Business Website',
      'Portfolio Website',
      'E-commerce Website',
      'Landing Page',
      'Website Maintenance',
      'Web Application',
      'Custom Software',
      'Other Web Development',
    ],
    'IT Services': [
      'AMC',
      'Computer / Laptop Services',
      'Printer Services',
      'CCTV Services',
      'Networking',
      'Other IT Services',
    ],
    'Digital Marketing': [
      'Social Media Marketing',
      'Google Ads Marketing',
      'SEO Optimization',
      'Content Marketing',
      'Facebook / Instagram Ads',
      'Email Marketing',
      'Online Reputation Management',
      'Other Digital Marketing',
    ],
  };

  const handleCategoryChange = (e) => {
    const newCategory = e.target.value;
    setFormData({
      ...formData,
      category: newCategory,
      productService: productCategories[newCategory][0],
    });
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB');
        return;
      }
      setSelectedFile(file);
      setError(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setStorageWarning(null);
    setSuccessData(null);

    const generatedEnquiryId = generateUniqueId('ENQ');

    try {
      const supabase = createClient();
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      if (!url || !key || url.includes('xyz-dummy') || key.includes('dummy_anon_key')) {
        throw new Error(
          'Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local before submitting enquiries.'
        );
      }

      let uploadedFileUrl = null;
      let uploadedFileName = null;

      if (selectedFile) {
        const fileExt = selectedFile.name.split('.').pop();
        const filePath = `${generatedEnquiryId}/${Date.now()}.${fileExt}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('enquiry-files')
          .upload(filePath, selectedFile);

        if (uploadError) {
          console.warn('Supabase storage upload failed; continuing without attachment:', uploadError);
          const message = uploadError.message || 'Attachment storage is not configured yet.';
          setStorageWarning(
            `The enquiry was saved, but the attachment could not be uploaded: ${message}. Please configure the enquiry-files bucket and its storage RLS policy in Supabase.`
          );
        } else if (uploadData) {
          const { data: publicUrlData } = supabase.storage
            .from('enquiry-files')
            .getPublicUrl(filePath);
          uploadedFileUrl = publicUrlData.publicUrl;
          uploadedFileName = selectedFile.name;
        }
      }

      let clientId = null;
      const normalizedEmail = (formData.email || '').trim().toLowerCase();
      const normalizedMobile = (formData.mobile || '').replace(/\D/g, '');

      if (normalizedEmail || normalizedMobile) {
        let existingClient = null;

        if (normalizedEmail) {
          const { data: emailMatch, error: emailLookupError } = await supabase
            .from('clients')
            .select('id')
            .ilike('email', normalizedEmail)
            .limit(1)
            .maybeSingle();

          if (emailLookupError) throw new Error(emailLookupError.message || 'Could not check client email.');
          existingClient = emailMatch;
        }

        if (!existingClient && normalizedMobile.length >= 10) {
          const { data: mobileMatch, error: mobileLookupError } = await supabase
            .from('clients')
            .select('id')
            .ilike('mobile', `%${normalizedMobile.slice(-10)}%`)
            .limit(1)
            .maybeSingle();

          if (mobileLookupError) throw new Error(mobileLookupError.message || 'Could not check client mobile.');
          existingClient = mobileMatch;
        }

        if (existingClient?.id) {
          clientId = existingClient.id;
        } else {
          const { data: insertedClient, error: clientInsertError } = await supabase
            .from('clients')
            .insert([
              {
                client_id_code: `CLI-${Date.now().toString().slice(-6)}`,
                client_name: formData.clientName,
                company_name: formData.companyName || null,
                email: normalizedEmail || null,
                mobile: normalizedMobile || formData.mobile,
                whatsapp: formData.whatsapp || normalizedMobile || formData.mobile,
                address: '',
                city: 'Vadodara',
                state: 'Gujarat',
                gst_number: '',
                notes: `Created automatically from enquiry ${generatedEnquiryId}`,
              },
            ])
            .select('id')
            .single();

          if (clientInsertError) {
            console.warn('Client auto-create failed; continuing without linked client_id.', clientInsertError);
          } else {
            clientId = insertedClient?.id || null;
          }
        }
      }

      const enquiryPayload = {
        enquiry_id: generatedEnquiryId,
        client_id: clientId,
        client_name: formData.clientName,
        company_name: formData.companyName || null,
        email: formData.email,
        mobile: formData.mobile,
        whatsapp: formData.whatsapp || formData.mobile,
        category_name: formData.category,
        product_service: formData.productService,
        requirement_details: formData.requirementDetails,
        quantity: parseInt(formData.quantity) || 1,
        preferred_delivery_date: formData.preferredDeliveryDate || null,
        budget: formData.budget ? parseFloat(formData.budget) : null,
        additional_message: formData.additionalMessage || null,
        status: 'New',
      };

      const { data: enquiryResult, error: dbError } = await supabase
        .from('enquiries')
        .insert([enquiryPayload])
        .select()
        .single();

      if (dbError) {
        console.error('Supabase enquiry insert failed:', dbError);
        throw new Error(dbError.message || 'Unable to save the enquiry to the database.');
      }

      if (uploadedFileUrl && enquiryResult?.id) {
        const { error: fileInsertError } = await supabase.from('enquiry_files').insert([
          {
            enquiry_id: enquiryResult.id,
            file_name: uploadedFileName,
            file_url: uploadedFileUrl,
            file_type: selectedFile.type,
            file_size: selectedFile.size,
          },
        ]);

        if (fileInsertError) {
          console.error('Supabase enquiry file insert failed:', fileInsertError);
          throw new Error(fileInsertError.message || 'The enquiry was saved, but the attachment could not be stored.');
        }
      }

      setSuccessData({
        enquiryId: generatedEnquiryId,
        clientName: formData.clientName,
        email: formData.email,
        productService: formData.productService,
      });

      setFormData({
        clientName: '',
        companyName: '',
        email: '',
        mobile: '',
        whatsapp: '',
        category: 'Graphics Design',
        productService: 'Logo Design',
        requirementDetails: '',
        quantity: 1,
        preferredDeliveryDate: '',
        budget: '',
        additionalMessage: '',
      });
      setSelectedFile(null);
    } catch (err) {
      const safeMessage = getSafeErrorMessage(err);
      console.error('Enquiry submit failed:', err);
      setError(safeMessage);
      setSuccessData(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fffcf9] text-slate-800">
      <PublicHeader />

      <div className="py-12 sm:py-16 max-w-4xl mx-auto px-4 sm:px-8 w-full space-y-8">
        {/* Page Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-orange-100 border border-orange-200 text-xs font-bold text-orange-700">
            <Sparkles className="w-3.5 h-3.5 text-orange-600" />
            <span>Instant Quote Request • Vadodara, Gujarat</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-heading">
            Submit Client Enquiry Form
          </h1>
          <p className="text-slate-600 text-xs sm:text-sm max-w-xl mx-auto">
            No account creation required. Fill out the requirement details below and our team will get back to you with a formal quotation.
          </p>
        </div>

        {/* Enquiry Form Box */}
        <div className="bg-white border border-orange-100 rounded-3xl p-6 sm:p-10 shadow-xl shadow-orange-500/5">
          {error && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3 text-rose-700 text-xs">
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-500" />
              <div>{error}</div>
            </div>
          )}

          {storageWarning && (
            <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3 text-amber-700 text-xs">
              <AlertCircle className="w-5 h-5 shrink-0 text-amber-500" />
              <div>{storageWarning}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Section 1: Client Info */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-orange-600 uppercase tracking-wider pb-2 border-b border-orange-100">
                1. Client & Contact Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Client Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.clientName}
                    onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                    placeholder="e.g. Rajesh Patel"
                    className="w-full px-4 py-2.5 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Company Name <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    placeholder="e.g. Patel Traders Co"
                    className="w-full px-4 py-2.5 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="rajesh@pateltraders.in"
                    className="w-full px-4 py-2.5 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Mobile Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    placeholder="9825012345"
                    className="w-full px-4 py-2.5 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    value={formData.whatsapp}
                    onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                    placeholder="Same as mobile if empty"
                    className="w-full px-4 py-2.5 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Service & Requirements */}
            <div className="space-y-4 pt-2">
              <h3 className="text-sm font-bold text-orange-600 uppercase tracking-wider pb-2 border-b border-orange-100">
                2. Product & Service Selection
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Service Category <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.category}
                    onChange={handleCategoryChange}
                    className="w-full px-4 py-2.5 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white font-medium"
                  >
                    {Object.keys(productCategories).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Product / Service <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.productService}
                    onChange={(e) => setFormData({ ...formData, productService: e.target.value })}
                    className="w-full px-4 py-2.5 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white font-medium"
                  >
                    {productCategories[formData.category].map((prod) => (
                      <option key={prod} value={prod}>
                        {prod}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Requirement Details <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  value={formData.requirementDetails}
                  onChange={(e) => setFormData({ ...formData, requirementDetails: e.target.value })}
                  placeholder="Describe your exact requirement e.g. Flex size 10x5 ft, Logo theme preferences, website pages needed..."
                  className="w-full px-4 py-3 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    className="w-full px-4 py-2.5 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Preferred Delivery Date
                  </label>
                  <input
                    type="date"
                    value={formData.preferredDeliveryDate}
                    onChange={(e) => setFormData({ ...formData, preferredDeliveryDate: e.target.value })}
                    className="w-full px-4 py-2.5 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Target Budget (₹ INR)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 5000"
                    value={formData.budget}
                    onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                    className="w-full px-4 py-2.5 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white font-medium"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Reference File Upload */}
            <div className="space-y-4 pt-2">
              <h3 className="text-sm font-bold text-orange-600 uppercase tracking-wider pb-2 border-b border-orange-100">
                3. Reference File & Additional Message
              </h3>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Reference File Upload <span className="text-slate-400 font-normal">(Logo, Sample Design, Doc - Max 10MB)</span>
                </label>
                <div className="relative border-2 border-dashed border-orange-200 hover:border-orange-500 rounded-xl p-4 text-center transition-colors bg-orange-50/30">
                  <input
                    type="file"
                    onChange={handleFileChange}
                    accept="image/*,.pdf,.doc,.docx,.zip,.psd,.ai"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="flex flex-col items-center gap-2">
                    <Upload className="w-6 h-6 text-orange-500" />
                    {selectedFile ? (
                      <div className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                        <FileText className="w-4 h-4" />
                        <span>{selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)</span>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-600">
                        <span className="font-bold text-orange-600">Click to upload reference file</span> or drag & drop here
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Additional Message / Special Instructions
                </label>
                <textarea
                  rows={2}
                  value={formData.additionalMessage}
                  onChange={(e) => setFormData({ ...formData, additionalMessage: e.target.value })}
                  placeholder="Any specific instructions or preferences..."
                  className="w-full px-4 py-2.5 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Submit Enquiry Now</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Success Modal */}
      {successData && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-orange-100 rounded-3xl p-6 sm:p-8 max-w-md w-full text-center space-y-6 relative shadow-2xl animate-in fade-in zoom-in duration-200">
            <button
              onClick={() => setSuccessData(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-16 h-16 bg-emerald-100 border border-emerald-200 rounded-full flex items-center justify-center mx-auto text-emerald-600">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-bold text-slate-900 font-heading">Enquiry Submitted Successfully!</h3>
              <p className="text-xs text-slate-600">
                Thank you <span className="font-bold text-slate-900">{successData.clientName}</span>. Your enquiry for <span className="text-orange-600 font-bold">{successData.productService}</span> has been received.
              </p>
            </div>

            <div className="p-4 bg-orange-50 border border-orange-200 rounded-2xl space-y-2">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-bold">Your Unique Enquiry ID</span>
              <div className="text-lg font-extrabold text-orange-600 font-mono tracking-wider">
                {successData.enquiryId}
              </div>
              <p className="text-[11px] text-slate-600">Status: <span className="text-emerald-600 font-bold">New</span></p>
            </div>

            <div className="text-xs text-slate-600 leading-relaxed font-medium">
              Our team in Vadodara will review your details and send a formal quotation to <span className="text-slate-900 font-bold">{successData.email}</span> shortly.
            </div>

            <button
              onClick={() => setSuccessData(null)}
              className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
            >
              Close & Done
            </button>
          </div>
        </div>
      )}

      <PublicFooter />
      <WhatsAppFloatingButton />
    </div>
  );
}
