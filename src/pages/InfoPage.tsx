import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';

export function InfoPage({ type }: { type: 'faqs' | 'shipping' | 'returns' | 'privacy' }) {
  const { shippingConfig, brandContact } = useStore();
  const [openFaq, setOpenFaq] = useState<number>(0);

  if (type === 'faqs') {
    const faqs = [
      {
        q: 'Do you deliver across all of Pakistan?',
        a: `Yes! We deliver nationwide via trusted courier partners. Major cities (Karachi, Lahore, Islamabad, Rawalpindi) arrive in ${shippingConfig.estimated_days_major}, while other cities receive parcels in ${shippingConfig.estimated_days_other}.`,
      },
      {
        q: 'What payment methods do you accept?',
        a: 'We currently offer Cash on Delivery (COD) nationwide and Direct Bank Transfer (Raast / IBFT). Online card and mobile wallet gateways are coming soon.',
      },
      {
        q: 'Are your H&M, Zara, and Mango pieces authentic?',
        a: 'Yes—when we carry pieces under those labels, they are genuinely sourced fashion jewellery items procured independently. Hayaas is an independent multi-brand retailer and is not officially affiliated with or endorsed by those brands.',
      },
      {
        q: 'How should I care for fashion jewellery in humid weather?',
        a: 'Keep your pieces away from direct perfume, lotions, and water. Wipe softly with a dry microfibre cloth after wear and store individually inside the provided Hayaas pouch to maintain the warm champagne gold finish.',
      },
      {
        q: 'Can I exchange an item or return a damaged piece?',
        a: 'Unworn pieces in original packaging may be exchanged within 7 days of delivery. If a piece arrives damaged in transit, please share a photo on WhatsApp within 48 hours and we will arrange a prompt replacement.',
      },
    ];

    return (
      <div className="bg-[#FAF7F2] min-h-[75vh]">
        <div className="bg-[#F4EFE7] border-b border-[#E6DDD0] py-14 text-center px-6">
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#8A7152]">Client Care</p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#252525] mt-2">
            Frequently Asked Questions
          </h1>
        </div>
        <div className="max-w-3xl mx-auto px-5 sm:px-8 py-14">
          <div className="bg-white border border-[#E6DDD0] divide-y divide-[#ECE4D8]">
            {faqs.map((faq, i) => (
              <div key={i} className="p-6">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                  className="w-full flex items-center justify-between gap-4 text-left"
                >
                  <span className="font-serif text-2xl text-[#252525]">{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#A58B68] shrink-0 transition-transform ${
                      openFaq === i ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === i && (
                  <p className="text-sm text-[#5C564E] mt-3 leading-relaxed">{faq.a}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const contentMap = {
    shipping: {
      eyebrow: 'Delivery Nationwide',
      title: 'Shipping Policy',
      sections: [
        {
          h: 'Shipping Options (Pakistan)',
          p: 'Our Instagram concierge will confirm available delivery options and shipping details when you enquire about an item.',
        },
        {
          h: 'Estimated Delivery Timelines',
          p: `Orders are carefully packed and dispatched within 24–48 business hours. Delivery to Karachi, Lahore, Islamabad, and Rawalpindi takes ${shippingConfig.estimated_days_major}. Other cities and towns across Pakistan take ${shippingConfig.estimated_days_other}.`,
        },
        {
          h: 'Cash on Delivery Verification',
          p: 'For first-time or high-value COD orders, our concierge may send a brief WhatsApp confirmation message before dispatch to ensure smooth delivery.',
        },
      ],
    },
    returns: {
      eyebrow: 'After-Care',
      title: 'Return & Exchange Policy',
      sections: [
        {
          h: '7-Day Exchange Window',
          p: 'We gladly accept exchanges on unworn, unused jewellery within 7 days of delivery in its original Hayaas box and pouch.',
        },
        {
          h: 'Hygiene Exception',
          p: 'For hygiene reasons, pierced earrings cannot be exchanged unless they arrive faulty or damaged during transit.',
        },
        {
          h: 'Damaged or Incorrect Parcels',
          p: `Please notify us within 48 hours of receiving your parcel via WhatsApp (${brandContact.phone_display}) or email (${brandContact.email}) with your order number and a clear photo, and we will resolve it immediately.`,
        },
      ],
    },
    privacy: {
      eyebrow: 'Trust & Security',
      title: 'Privacy Policy',
      sections: [
        {
          h: 'Information We Collect',
          p: 'We collect only the details necessary to fulfill your orders smoothly: your name, email address, Pakistani phone number, shipping address, and order history.',
        },
        {
          h: 'How We Use Your Data',
          p: 'Your contact details are used solely to dispatch orders, send tracking updates, respond to inquiries, and share newsletter updates if you subscribe. We never sell or rent customer data to third parties.',
        },
        {
          h: 'Your Rights',
          p: `You may update your saved details anytime from your account page or request removal of your data by emailing ${brandContact.email}.`,
        },
      ],
    },
  };

  const page = contentMap[type];

  return (
    <div className="bg-[#FAF7F2] min-h-[75vh]">
      <div className="bg-[#F4EFE7] border-b border-[#E6DDD0] py-14 text-center px-6">
        <p className="text-[10px] uppercase tracking-[0.26em] text-[#8A7152]">{page.eyebrow}</p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#252525] mt-2">{page.title}</h1>
      </div>
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-14">
        <div className="bg-white border border-[#E6DDD0] p-7 sm:p-11 space-y-8">
          {page.sections.map((s) => (
            <div key={s.h}>
              <h2 className="font-serif text-2xl text-[#252525] mb-2">{s.h}</h2>
              <p className="text-sm text-[#5C564E] leading-relaxed">{s.p}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
