import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Package, Truck, CheckCircle2, Clock, Box } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { formatDate, ORDER_STATUS_META, PAYMENT_METHOD_LABEL } from '../lib/format';
import type { Order } from '../types';

const STEPS = [
  { key: 'pending', label: 'Placed', icon: Clock },
  { key: 'confirmed', label: 'Confirmed', icon: CheckCircle2 },
  { key: 'processing', label: 'Preparing', icon: Box },
  { key: 'shipped', label: 'Dispatched', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: Package },
];

export function TrackOrderPage() {
  const [searchParams] = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get('order') || '');
  const [contact, setContact] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const performLookup = async (ordNo: string, contactVal: string) => {
    if (!ordNo.trim()) return;
    setLoading(true);
    setError('');
    setOrder(null);
    try {
      const qs = new URLSearchParams({ order_number: ordNo.trim() });
      if (contactVal.trim()) qs.set('contact', contactVal.trim());
      const res = await apiFetch<Order>(`/api/orders?${qs.toString()}`);
      setOrder(res);
    } catch (err) {
      setError((err as Error).message || 'Could not locate that order.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initial = searchParams.get('order');
    if (initial) performLookup(initial, '');
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLookup(orderNumber, contact);
  };

  const currentStep = order ? ORDER_STATUS_META[order.status]?.step ?? 0 : 0;

  return (
    <div className="bg-[#FAF7F2] min-h-[75vh]">
      <div className="bg-[#F4EFE7] border-b border-[#E6DDD0]">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 py-12 lg:py-16 text-center">
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#8A7152]">Order Status</p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#252525] mt-2">Track Your Parcel</h1>
          <p className="text-sm text-[#5C564E] mt-3">
            Enter your Hayaas order reference number (e.g., HY-2026-1001) to view real-time
            fulfillment updates.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 bg-white border border-[#E6DDD0] p-5 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
              placeholder="Order # (e.g. HY-2026-1001)"
              className="flex-1 border border-[#E2D7C5] px-4 py-3 text-sm uppercase outline-none focus:border-[#A58B68]"
            />
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="Email or Phone (optional)"
              className="flex-1 border border-[#E2D7C5] px-4 py-3 text-sm outline-none focus:border-[#A58B68]"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-7 py-3 bg-[#252525] text-[#F4EFE7] text-[11px] uppercase tracking-[0.2em] hover:bg-[#A58B68] transition-colors inline-flex items-center justify-center gap-2 shrink-0"
            >
              <Search className="w-3.5 h-3.5" /> {loading ? 'Checking…' : 'Track'}
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-12">
        {error && (
          <div className="p-5 bg-[#F6EAEA] border border-[#E0BDBD] text-sm text-[#8B3A3A] text-center">
            {error}
          </div>
        )}

        {order && (
          <div className="bg-white border border-[#E6DDD0] p-6 sm:p-10 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F0E9DE] pb-5">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#8A7152]">Order Reference</p>
                <h2 className="font-serif text-3xl text-[#252525]">{order.order_number}</h2>
                <p className="text-xs text-[#7A7267] mt-0.5">Placed on {formatDate(order.created_at)}</p>
              </div>
              <span
                className={`self-start sm:self-auto px-3.5 py-1.5 text-[10px] uppercase tracking-[0.18em] border ${
                  ORDER_STATUS_META[order.status]?.color || 'bg-[#F4EFE7]'
                }`}
              >
                {ORDER_STATUS_META[order.status]?.label || order.status}
              </span>
            </div>

            {/* Timeline */}
            {order.status !== 'cancelled' && (
              <div className="grid grid-cols-5 gap-2 py-2">
                {STEPS.map(({ key, label, icon: Icon }, idx) => {
                  const active = currentStep >= idx;
                  return (
                    <div key={key} className="flex flex-col items-center text-center relative">
                      <div
                        className={`w-10 h-10 rounded-full border flex items-center justify-center z-10 transition-colors ${
                          active
                            ? 'bg-[#252525] border-[#252525] text-[#D8C5A5]'
                            : 'bg-white border-[#E2D7C5] text-[#B8B0A4]'
                        }`}
                      >
                        <Icon className="w-4 h-4 stroke-[1.5]" />
                      </div>
                      <span
                        className={`text-[10px] uppercase tracking-[0.12em] mt-2 ${
                          active ? 'text-[#252525] font-medium' : 'text-[#9E9589]'
                        }`}
                      >
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Courier info */}
            {(order.courier || order.tracking_number) && (
              <div className="p-4 bg-[#F4EFE7] border border-[#D8C5A5] text-sm flex flex-wrap gap-6">
                {order.courier && (
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.18em] text-[#8A7152] block">Courier</span>
                    <span className="font-medium text-[#252525]">{order.courier}</span>
                  </div>
                )}
                {order.tracking_number && (
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.18em] text-[#8A7152] block">Tracking Number</span>
                    <span className="font-medium text-[#252525] tracking-wider">{order.tracking_number}</span>
                  </div>
                )}
              </div>
            )}

            {/* Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm border-t border-[#F0E9DE] pt-6">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#8A7152] mb-1.5">Destination</p>
                <p className="text-[#252525] font-medium">{order.customer_name}</p>
                <p className="text-[#5C564E]">{order.city}, {order.province}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#8A7152] mb-1.5">Payment</p>
                <p className="text-[#252525]">{PAYMENT_METHOD_LABEL[order.payment_method]}</p>
              </div>
            </div>

            <div className="border-t border-[#F0E9DE] pt-6 divide-y divide-[#F0E9DE]">
              {(order.items || []).map((item, idx) => (
                <div key={idx} className="py-3 flex items-center gap-3.5 text-sm">
                  <img
                    src={item.image || '/images/cat-necklaces.webp'}
                    alt={item.name}
                    className="w-12 h-15 object-cover bg-[#F4EFE7]"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-[#252525]">{item.name}</p>
                    <p className="text-xs text-[#8A7152]">Qty {item.quantity}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
