import { useState, useEffect } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { CheckCircle2, Copy, MessageCircle, Package, ArrowRight } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useStore } from '../contexts/StoreContext';
import { formatDate, PAYMENT_METHOD_LABEL, buildWhatsAppLink } from '../lib/format';
import { INSTAGRAM_PROFILE_URL } from '../components/InstagramInquiryLink';
import type { Order } from '../types';

export function OrderConfirmationPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const location = useLocation();
  const { brandContact, showToast } = useStore();
  const [order, setOrder] = useState<Order | null>(
    (location.state as { order?: Order } | null)?.order || null
  );
  const [loading, setLoading] = useState(!order);

  useEffect(() => {
    if (order || !orderNumber) return;
    apiFetch<Order>(`/api/orders?order_number=${encodeURIComponent(orderNumber)}`)
      .then(setOrder)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [order, orderNumber]);

  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    showToast(`${label} copied`);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-7 h-7 border border-[#D8C5A5] border-t-[#252525] rounded-full animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-6 text-center">
        <h1 className="font-serif text-4xl">Order Confirmation</h1>
        <p className="text-sm text-[#5C564E] mt-2">
          Thank you for shopping with Hayaas. Order reference: {orderNumber}
        </p>
        <Link
          to="/track-order"
          className="mt-6 px-7 py-3 bg-[#252525] text-[#F4EFE7] text-[11px] uppercase tracking-[0.2em]"
        >
          Track Order
        </Link>
      </div>
    );
  }

  const waConfirmMsg = `Assalam-o-Alaikum Hayaas! I have placed order ${order.order_number}. Payment method: ${PAYMENT_METHOD_LABEL[order.payment_method] || order.payment_method}.`;

  return (
    <div className="bg-[#FAF7F2] py-14 lg:py-20 min-h-screen">
      <div className="max-w-3xl mx-auto px-5 sm:px-8">
        <div className="bg-white border border-[#E6DDD0] p-7 sm:p-12 text-center">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#F4EFE7] border border-[#D8C5A5] flex items-center justify-center text-[#A58B68]">
            <CheckCircle2 className="w-7 h-7 stroke-[1.4]" />
          </div>
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#A58B68] mt-5">
            Thank You For Your Order
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#252525] mt-2">
            Your Elegance Awaits
          </h1>
          <p className="text-sm text-[#5C564E] mt-3 max-w-md mx-auto leading-relaxed">
            We have received your order and begun preparing it in our signature keepsake packaging.
            A confirmation summary has been recorded for <strong className="text-[#252525]">{order.customer_email}</strong>.
          </p>

          {/* Order Ref Pill */}
          <div className="mt-7 inline-flex items-center gap-3 px-6 py-3 bg-[#F4EFE7] border border-[#D8C5A5]">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#8A7152]">Order #</span>
            <span className="font-medium tracking-wider text-[#252525]">{order.order_number}</span>
            <button
              onClick={() => copyText(order.order_number, 'Order number')}
              className="text-[#8A7152] hover:text-[#252525]"
              aria-label="Copy order number"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Bank Transfer Instructions */}
          {order.payment_method === 'bank_transfer' && (
            <div className="mt-8 text-left p-5 bg-[#FAF7F2] border border-[#D8C5A5] space-y-2 text-xs text-[#3B3833]">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#8A7152] font-medium mb-2">
                Bank Transfer Instructions
              </p>
              <p>Please contact our Instagram concierge for payment instructions and share your order reference <strong>{order.order_number}</strong>.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-2">
                <p><span className="text-[#8A7152]">Bank:</span> {brandContact.bank_name}</p>
                <p><span className="text-[#8A7152]">Title:</span> {brandContact.account_title}</p>
                <p><span className="text-[#8A7152]">Account #:</span> {brandContact.account_number}</p>
                <p><span className="text-[#8A7152]">IBAN:</span> {brandContact.iban}</p>
              </div>
            </div>
          )}

          {/* Details Grid */}
          <div className="mt-9 text-left grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-[#ECE4D8] pt-8 text-sm">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#8A7152] mb-2">Shipping To</p>
              <p className="font-medium text-[#252525]">{order.customer_name}</p>
              <p className="text-[#5C564E] mt-0.5">{order.shipping_address}</p>
              <p className="text-[#5C564E]">
                {order.city}, {order.province}
              </p>
              <p className="text-[#5C564E] mt-1">{order.customer_phone}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#8A7152] mb-2">Order Info</p>
              <p className="text-[#5C564E]">Date: <span className="text-[#252525]">{formatDate(order.created_at)}</span></p>
              <p className="text-[#5C564E] mt-0.5">
                Payment: <span className="text-[#252525]">{PAYMENT_METHOD_LABEL[order.payment_method]}</span>
              </p>
            </div>
          </div>

          {/* Items */}
          <div className="mt-8 text-left border-t border-[#ECE4D8] pt-6">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#8A7152] mb-4">
              Pieces in Your Parcel
            </p>
            <div className="divide-y divide-[#F0E9DE]">
              {(order.items || []).map((item, idx) => (
                <div key={idx} className="py-3 flex items-center gap-4">
                  <img
                    src={item.image || '/images/cat-necklaces.webp'}
                    alt={item.name}
                    className="w-12 h-16 object-cover bg-[#F4EFE7]"
                  />
                  <div className="flex-1">
                    <p className="text-sm text-[#252525] font-medium">{item.name}</p>
                    <p className="text-xs text-[#8A7152]">Qty {item.quantity}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={INSTAGRAM_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-7 py-3.5 bg-[#252525] text-[#F4EFE7] text-[11px] uppercase tracking-[0.2em] hover:bg-[#A58B68] transition-colors inline-flex items-center justify-center"
            >
              Contact Us on Instagram
            </a>
            <a
              href={buildWhatsAppLink(brandContact.whatsapp_number, waConfirmMsg)}
              target="_blank"
              rel="noreferrer"
              className="px-7 py-3.5 bg-[#252525] text-[#F4EFE7] text-[11px] uppercase tracking-[0.2em] hover:bg-[#A58B68] transition-colors inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" /> Share on WhatsApp
            </a>
            <Link
              to={`/track-order?order=${encodeURIComponent(order.order_number)}`}
              className="px-7 py-3.5 border border-[#D8C5A5] text-[#252525] text-[11px] uppercase tracking-[0.2em] hover:border-[#252525] transition-colors inline-flex items-center justify-center gap-2"
            >
              <Package className="w-4 h-4 text-[#A58B68]" /> Track Order
            </Link>
            <Link
              to="/shop"
              className="px-7 py-3.5 text-[#5C564E] text-[11px] uppercase tracking-[0.2em] hover:text-[#252525] inline-flex items-center justify-center gap-1.5"
            >
              Continue Shopping <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
