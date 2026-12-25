import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, Package, User, ShieldCheck, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';
import { apiFetch } from '../lib/api';
import { formatDate, ORDER_STATUS_META, PAKISTAN_PROVINCES } from '../lib/format';
import type { Order } from '../types';

export function AccountPage() {
  const { user, profile, isAdmin, refreshProfile, signOut } = useAuth();
  const { showToast } = useStore();
  const [tab, setTab] = useState<'orders' | 'profile'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    address: '',
    city: '',
    province: 'Punjab',
  });

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        phone: profile.phone || '',
        address: profile.address || '',
        city: profile.city || '',
        province: profile.province || 'Punjab',
      });
    }
  }, [profile]);

  useEffect(() => {
    apiFetch<Order[]>('/api/orders')
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoadingOrders(false));
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/api/profile', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      await refreshProfile();
      showToast('Profile details updated');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-[#FAF7F2] min-h-[80vh]">
      <div className="bg-[#F4EFE7] border-b border-[#E6DDD0]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#8A7152]">My Account</p>
            <h1 className="font-serif text-4xl text-[#252525] mt-1">
              {profile?.full_name || user?.email?.split('@')[0]}
            </h1>
            <p className="text-xs text-[#6A6258] mt-1">{user?.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {isAdmin && (
              <Link
                to="/admin"
                className="px-5 py-2.5 bg-[#252525] text-[#D8C5A5] text-[10px] uppercase tracking-[0.2em] hover:bg-[#A58B68] hover:text-white transition-colors inline-flex items-center gap-2"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Admin Dashboard
              </Link>
            )}
            <button
              onClick={signOut}
              className="px-5 py-2.5 border border-[#D8C5A5] bg-white text-[#252525] text-[10px] uppercase tracking-[0.2em] hover:border-[#252525] inline-flex items-center gap-2"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 grid grid-cols-1 md:grid-cols-12 gap-8">
        <aside className="md:col-span-3 space-y-2">
          <button
            onClick={() => setTab('orders')}
            className={`w-full flex items-center gap-2.5 px-4 py-3 text-xs uppercase tracking-[0.18em] border transition-colors ${
              tab === 'orders'
                ? 'bg-[#252525] text-[#F4EFE7] border-[#252525]'
                : 'bg-white text-[#5C564E] border-[#E6DDD0] hover:border-[#A58B68]'
            }`}
          >
            <Package className="w-4 h-4 stroke-[1.5]" /> Order History
          </button>
          <button
            onClick={() => setTab('profile')}
            className={`w-full flex items-center gap-2.5 px-4 py-3 text-xs uppercase tracking-[0.18em] border transition-colors ${
              tab === 'profile'
                ? 'bg-[#252525] text-[#F4EFE7] border-[#252525]'
                : 'bg-white text-[#5C564E] border-[#E6DDD0] hover:border-[#A58B68]'
            }`}
          >
            <User className="w-4 h-4 stroke-[1.5]" /> Profile &amp; Address
          </button>
        </aside>

        <div className="md:col-span-9">
          {tab === 'orders' ? (
            <div className="space-y-4">
              {loadingOrders ? (
                <div className="p-10 bg-white border border-[#E6DDD0] text-center text-xs uppercase tracking-[0.2em] text-[#8A7152]">
                  Loading orders…
                </div>
              ) : orders.length === 0 ? (
                <div className="p-14 bg-white border border-[#E6DDD0] text-center">
                  <Package className="w-9 h-9 text-[#D8C5A5] mx-auto mb-3 stroke-[1.3]" />
                  <h2 className="font-serif text-3xl text-[#252525]">No orders yet</h2>
                  <p className="text-sm text-[#5C564E] mt-2">
                    When you place an order, it will appear here with full tracking details.
                  </p>
                  <Link
                    to="/shop"
                    className="inline-flex items-center gap-2 mt-6 px-7 py-3 bg-[#252525] text-[#F4EFE7] text-[11px] uppercase tracking-[0.2em]"
                  >
                    Start Shopping <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                orders.map((ord) => (
                  <div key={ord.id} className="bg-white border border-[#E6DDD0] p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0E9DE] pb-4">
                      <div>
                        <p className="font-medium text-[#252525] tracking-wider">{ord.order_number}</p>
                        <p className="text-xs text-[#7A7267]">{formatDate(ord.created_at)} · {ord.city}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`px-3 py-1 text-[10px] uppercase tracking-[0.16em] border ${
                            ORDER_STATUS_META[ord.status]?.color || 'bg-[#F4EFE7]'
                          }`}
                        >
                          {ORDER_STATUS_META[ord.status]?.label || ord.status}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      {(ord.items || []).map((item, i) => (
                        <div key={i} className="flex items-center gap-3 bg-[#FAF7F2] pr-3 border border-[#ECE4D8]">
                          <img
                            src={item.image || '/images/cat-necklaces.webp'}
                            alt={item.name}
                            className="w-11 h-14 object-cover"
                          />
                          <div className="text-xs py-1">
                            <p className="text-[#252525] font-medium max-w-[180px] truncate">{item.name}</p>
                            <p className="text-[#8A7152]">Qty {item.quantity}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-2 text-xs">
                      <span className="text-[#7A7267]">
                        {ord.tracking_number
                          ? `Tracking: ${ord.courier || ''} ${ord.tracking_number}`
                          : 'Dispatch updates appear here once shipped'}
                      </span>
                      <Link
                        to={`/track-order?order=${encodeURIComponent(ord.order_number)}`}
                        className="text-[#A58B68] hover:text-[#252525] uppercase tracking-[0.16em]"
                      >
                        Track →
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <form onSubmit={handleSaveProfile} className="bg-white border border-[#E6DDD0] p-6 sm:p-8 space-y-5">
              <h2 className="font-serif text-2xl text-[#252525] border-b border-[#F0E9DE] pb-3">
                Saved Shipping Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    className="w-full border border-[#E2D7C5] px-3.5 py-2.5 text-sm outline-none focus:border-[#A58B68]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="0300-1234567"
                    className="w-full border border-[#E2D7C5] px-3.5 py-2.5 text-sm outline-none focus:border-[#A58B68]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1.5">
                    Street Address
                  </label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full border border-[#E2D7C5] px-3.5 py-2.5 text-sm outline-none focus:border-[#A58B68]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1.5">
                    City
                  </label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full border border-[#E2D7C5] px-3.5 py-2.5 text-sm outline-none focus:border-[#A58B68]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1.5">
                    Province
                  </label>
                  <select
                    value={form.province}
                    onChange={(e) => setForm({ ...form, province: e.target.value })}
                    className="w-full border border-[#E2D7C5] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#A58B68]"
                  >
                    {PAKISTAN_PROVINCES.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="px-8 py-3 bg-[#252525] text-[#F4EFE7] text-[11px] uppercase tracking-[0.2em] hover:bg-[#A58B68] transition-colors"
              >
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
