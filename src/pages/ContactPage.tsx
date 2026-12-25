import { useState } from 'react';
import { Mail, MessageCircle, Instagram, Clock, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useStore } from '../contexts/StoreContext';
import { buildWhatsAppLink } from '../lib/format';
import { INSTAGRAM_HANDLE, INSTAGRAM_PROFILE_URL } from '../components/InstagramInquiryLink';

export function ContactPage() {
  const { brandContact, showToast } = useStore();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Order Inquiry',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch('/api/engagement?type=contact', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setSent(true);
      setForm({ name: '', email: '', phone: '', subject: 'Order Inquiry', message: '' });
      showToast('Message received! We will respond shortly.');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF7F2] min-h-[78vh]">
      <div className="bg-[#F4EFE7] border-b border-[#E6DDD0] py-14 lg:py-20 text-center px-6">
        <p className="text-[10px] uppercase tracking-[0.26em] text-[#8A7152]">Get in Touch</p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#252525] mt-2">
          Concierge &amp; Support
        </h1>
        <p className="text-sm text-[#5C564E] mt-3 max-w-xl mx-auto">
          Whether you need styling advice, order updates, or gifting assistance across Pakistan, our
          team is delighted to help.
        </p>
      </div>

      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E6DDD0] p-7 space-y-6">
            <div className="flex items-start gap-4">
              <MessageCircle className="w-5 h-5 text-[#A58B68] mt-0.5 stroke-[1.5]" />
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#8A7152]">WhatsApp</p>
                <a
                  href={buildWhatsAppLink(
                    brandContact.whatsapp_number,
                    'Assalam-o-Alaikum Hayaas Jewellery Collection!'
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium text-[#252525] hover:text-[#A58B68]"
                >
                  {brandContact.phone_display}
                </a>
                <p className="text-xs text-[#7A7267] mt-0.5">Fastest response for orders &amp; styling</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <Mail className="w-5 h-5 text-[#A58B68] mt-0.5 stroke-[1.5]" />
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#8A7152]">Email</p>
                <p className="text-sm font-medium text-[#252525]">{brandContact.email}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <Instagram className="w-5 h-5 text-[#A58B68] mt-0.5 stroke-[1.5]" />
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#8A7152]">Instagram</p>
                <a
                  href={INSTAGRAM_PROFILE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium text-[#252525] hover:text-[#A58B68]"
                >
                  {INSTAGRAM_HANDLE}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <Clock className="w-5 h-5 text-[#A58B68] mt-0.5 stroke-[1.5]" />
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#8A7152]">Client Hours</p>
                <p className="text-sm text-[#252525]">{brandContact.studio_hours}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {sent ? (
            <div className="bg-white border border-[#E6DDD0] p-12 text-center">
              <CheckCircle2 className="w-10 h-10 text-[#A58B68] mx-auto stroke-[1.4]" />
              <h2 className="font-serif text-3xl text-[#252525] mt-4">Message Received</h2>
              <p className="text-sm text-[#5C564E] mt-2">
                Thank you for writing to Hayaas. Our concierge will reply within one business day.
              </p>
              <button
                onClick={() => setSent(false)}
                className="mt-6 px-7 py-3 border border-[#252525] text-[11px] uppercase tracking-[0.2em]"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-white border border-[#E6DDD0] p-7 sm:p-9 space-y-4">
              <h2 className="font-serif text-3xl text-[#252525] mb-2">Write to Us</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full border border-[#E2D7C5] px-3.5 py-2.5 text-sm outline-none focus:border-[#A58B68]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1.5">
                    Email *
                  </label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full border border-[#E2D7C5] px-3.5 py-2.5 text-sm outline-none focus:border-[#A58B68]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1.5">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full border border-[#E2D7C5] px-3.5 py-2.5 text-sm outline-none focus:border-[#A58B68]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1.5">
                    Topic
                  </label>
                  <select
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="w-full border border-[#E2D7C5] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#A58B68]"
                  >
                    <option>Order Inquiry</option>
                    <option>Product &amp; Sizing Question</option>
                    <option>Gift Packaging Request</option>
                    <option>Return or Exchange</option>
                    <option>General Feedback</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1.5">
                  Message *
                </label>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full border border-[#E2D7C5] px-3.5 py-2.5 text-sm outline-none focus:border-[#A58B68] resize-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-3.5 bg-[#252525] text-[#F4EFE7] text-[11px] uppercase tracking-[0.22em] hover:bg-[#A58B68] transition-colors"
              >
                {submitting ? 'Sending…' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
