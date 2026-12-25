import { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  Gem,
  Package,
  Tag,
  Settings,
  Mail,
  Plus,
  Pencil,
  Trash2,
  X,
  AlertTriangle,
  Download,
} from 'lucide-react';
import { apiFetch, asArray } from '../lib/api';
import { useStore } from '../contexts/StoreContext';
import {
  formatPKR,
  formatDate,
  ORDER_STATUS_META,
  AVAILABLE_STUDIO_IMAGES,
} from '../lib/format';
import type {
  AdminStats,
  Product,
  Category,
  Brand,
  Order,
  DiscountCode,
  ShippingConfig,
  BrandContactConfig,
} from '../types';

type AdminTab = 'overview' | 'products' | 'orders' | 'discounts' | 'settings' | 'messages';

interface SubscriberRow {
  id: number;
  email: string;
  created_at: string;
}

interface MessageRow {
  id: number;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}

export function AdminPage() {
  const { showToast, refreshSettings } = useStore();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [discounts, setDiscounts] = useState<DiscountCode[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRow[]>([]);
  const [messages, setMessages] = useState<MessageRow[]>([]);

  const [productSearch, setProductSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');

  // Product modal
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState({
    name: '',
    category_id: '',
    brand_id: '',
    price: '',
    compare_at_price: '',
    sku: '',
    stock: '10',
    material: 'Stainless Steel / Brass Base',
    plating: '18k Champagne Gold Plated',
    dimensions: '',
    description: '',
    care_instructions: 'Store dry in your Hayaas pouch away from perfume and humidity.',
    image_url: '/images/cat-necklaces.webp',
    is_featured: false,
    is_new: true,
    is_bestseller: false,
    is_active: true,
  });

  // Discount modal
  const [discountForm, setDiscountForm] = useState({
    code: '',
    type: 'percentage' as 'percentage' | 'fixed',
    value: '10',
    min_order: '0',
    max_uses: '',
  });

  // Settings state
  const [shipForm, setShipForm] = useState<ShippingConfig>({
    standard_fee: 250,
    express_fee: 500,
    free_shipping_threshold: 5000,
    cod_fee: 0,
    estimated_days_major: '2–4 business days',
    estimated_days_other: '4–6 business days',
    announcement: 'Discover Your Everyday Elegance  |  Delivery Across Pakistan',
  });
  const [contactForm, setContactForm] = useState<BrandContactConfig>({
    whatsapp_number: '923222295508',
    instagram_handle: '@hayaasjewellerycollection',
    instagram_url: 'https://www.instagram.com/hayaasjewellerycollection/',
    email: 'concierge@hayaas.pk',
    phone_display: '03222295508',
    studio_hours: 'Mon – Sat, 10:00 AM – 8:00 PM PKT',
    bank_name: 'Meezan Bank Limited',
    account_title: 'Hayaas Jewellery Collection',
    account_number: '0214-0105928371',
    iban: 'PK42MEZN0002140105928371',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [st, prods, cats, brs, ords, discs, sets, subs, msgs] = await Promise.all([
        apiFetch<AdminStats>('/api/admin'),
        apiFetch<Product[]>('/api/catalog?resource=products&include_inactive=true'),
        apiFetch<Category[]>('/api/catalog?resource=categories'),
        apiFetch<Brand[]>('/api/catalog?resource=brands'),
        apiFetch<Order[]>('/api/orders?scope=all'),
        apiFetch<DiscountCode[]>('/api/discounts'),
        apiFetch<{ shipping_config?: ShippingConfig; brand_contact?: BrandContactConfig }>('/api/settings'),
        apiFetch<SubscriberRow[]>('/api/engagement?type=newsletter'),
        apiFetch<MessageRow[]>('/api/engagement?type=contact'),
      ]);
      setStats(st);
      setProducts(asArray<Product>(prods));
      setCategories(asArray<Category>(cats));
      setBrands(asArray<Brand>(brs));
      setOrders(asArray<Order>(ords));
      setDiscounts(asArray<DiscountCode>(discs));
      if (sets.shipping_config) setShipForm((prev) => ({ ...prev, ...sets.shipping_config }));
      if (sets.brand_contact) setContactForm((prev) => ({ ...prev, ...sets.brand_contact }));
      setSubscribers(asArray<SubscriberRow>(subs));
      setMessages(asArray<MessageRow>(msgs));
    } catch (err) {
      showToast((err as Error).message || 'Failed to load admin data', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openNewProduct = () => {
    setEditingProduct(null);
    setProductForm({
      name: '',
      category_id: String(categories[0]?.id || ''),
      brand_id: String(brands[0]?.id || ''),
      price: '',
      compare_at_price: '',
      sku: `HY-${Math.floor(1000 + Math.random() * 9000)}`,
      stock: '10',
      material: 'Stainless Steel / Brass Base',
      plating: '18k Champagne Gold Plated',
      dimensions: '',
      description: '',
      care_instructions: 'Store dry in your Hayaas pouch away from perfume and humidity.',
      image_url: '/images/cat-necklaces.webp',
      is_featured: false,
      is_new: true,
      is_bestseller: false,
      is_active: true,
    });
    setProductModalOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProduct(p);
    setProductForm({
      name: p.name,
      category_id: String(p.category_id || ''),
      brand_id: String(p.brand_id || ''),
      price: String(p.price),
      compare_at_price: p.compare_at_price ? String(p.compare_at_price) : '',
      sku: p.sku || '',
      stock: String(p.stock),
      material: p.material || '',
      plating: p.plating || '',
      dimensions: p.dimensions || '',
      description: p.description || '',
      care_instructions: p.care_instructions || '',
      image_url: p.images?.[0] || '/images/cat-necklaces.webp',
      is_featured: p.is_featured,
      is_new: p.is_new,
      is_bestseller: p.is_bestseller,
      is_active: p.is_active,
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...productForm,
        price: Number(productForm.price),
        compare_at_price: productForm.compare_at_price ? Number(productForm.compare_at_price) : null,
        stock: Number(productForm.stock),
        images: [productForm.image_url],
      };
      if (editingProduct) {
        await apiFetch('/api/catalog?resource=products', {
          method: 'PUT',
          body: JSON.stringify({ id: editingProduct.id, ...payload }),
        });
        showToast('Product updated');
      } else {
        await apiFetch('/api/catalog?resource=products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('New piece added to catalogue');
      }
      setProductModalOpen(false);
      await loadAll();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleQuickStock = async (p: Product, nextStock: number) => {
    try {
      await apiFetch('/api/catalog?resource=products', {
        method: 'PUT',
        body: JSON.stringify({ id: p.id, stock: Math.max(0, nextStock) }),
      });
      setProducts((prev) =>
        prev.map((row) => (row.id === p.id ? { ...row, stock: Math.max(0, nextStock) } : row))
      );
      showToast('Inventory updated', 'info');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleDeleteProduct = async (p: Product) => {
    if (!window.confirm(`Delete "${p.name}" from the catalogue?`)) return;
    try {
      await apiFetch('/api/catalog?resource=products', {
        method: 'DELETE',
        body: JSON.stringify({ id: p.id }),
      });
      showToast('Product deleted', 'info');
      await loadAll();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleUpdateOrder = async (
    orderId: number,
    updates: { status?: string; payment_status?: string; courier?: string; tracking_number?: string }
  ) => {
    try {
      await apiFetch('/api/orders', {
        method: 'PUT',
        body: JSON.stringify({ id: orderId, ...updates }),
      });
      showToast('Order updated');
      await loadAll();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleCreateDiscount = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/discounts', {
        method: 'POST',
        body: JSON.stringify({
          code: discountForm.code,
          type: discountForm.type,
          value: Number(discountForm.value),
          min_order: Number(discountForm.min_order || 0),
          max_uses: discountForm.max_uses ? Number(discountForm.max_uses) : null,
        }),
      });
      setDiscountForm({ code: '', type: 'percentage', value: '10', min_order: '0', max_uses: '' });
      showToast('Discount code created');
      await loadAll();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleToggleDiscount = async (d: DiscountCode) => {
    try {
      await apiFetch('/api/discounts', {
        method: 'PUT',
        body: JSON.stringify({ id: d.id, is_active: !d.is_active }),
      });
      await loadAll();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleDeleteDiscount = async (d: DiscountCode) => {
    try {
      await apiFetch('/api/discounts', {
        method: 'DELETE',
        body: JSON.stringify({ id: d.id }),
      });
      await loadAll();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await Promise.all([
        apiFetch('/api/settings', {
          method: 'PUT',
          body: JSON.stringify({ key: 'shipping_config', value: shipForm }),
        }),
        apiFetch('/api/settings', {
          method: 'PUT',
          body: JSON.stringify({ key: 'brand_contact', value: contactForm }),
        }),
      ]);
      await refreshSettings();
      showToast('Store settings saved live');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const exportSubscribersCsv = () => {
    const csv = ['email,created_at', ...subscribers.map((s) => `${s.email},${s.created_at}`)].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hayaas-subscribers.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products & Stock', icon: Gem },
    { id: 'orders', label: 'Orders', icon: Package },
    { id: 'discounts', label: 'Discounts', icon: Tag },
    { id: 'settings', label: 'Shipping & Store', icon: Settings },
    { id: 'messages', label: 'Inbox & List', icon: Mail },
  ];

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      (p.sku || '').toLowerCase().includes(productSearch.toLowerCase())
  );
  const filteredOrders = orders.filter(
    (o) => orderStatusFilter === 'all' || o.status === orderStatusFilter
  );

  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6DDD0] pb-6 mb-8">
          <div>
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#A58B68]">Management Console</p>
            <h1 className="font-serif text-4xl text-[#252525] mt-1">Hayaas Admin Studio</h1>
          </div>
          <button
            onClick={openNewProduct}
            className="px-6 py-3 bg-[#252525] text-[#F4EFE7] text-[11px] uppercase tracking-[0.2em] hover:bg-[#A58B68] transition-colors inline-flex items-center gap-2 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" /> Add New Piece
          </button>
        </div>

        {/* Horizontal Tab Bar */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-4 mb-6">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 text-[11px] uppercase tracking-[0.16em] border transition-colors ${
                tab === id
                  ? 'bg-[#252525] text-[#F4EFE7] border-[#252525]'
                  : 'bg-white text-[#5C564E] border-[#E6DDD0] hover:border-[#A58B68]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 stroke-[1.6]" />
              {label}
              {id === 'messages' && stats && stats.unreadMessages > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-[#A58B68] text-white text-[9px]">
                  {stats.unreadMessages}
                </span>
              )}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-20 text-center text-xs uppercase tracking-[0.2em] text-[#8A7152]">
            Loading studio metrics…
          </div>
        ) : (
          <>
            {/* OVERVIEW */}
            {tab === 'overview' && stats && (
              <div className="space-y-8">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white border border-[#E6DDD0] p-6">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#8A7152]">Total Revenue</p>
                    <p className="font-serif text-3xl sm:text-4xl text-[#252525] mt-2">
                      {formatPKR(stats.totalRevenue)}
                    </p>
                    <p className="text-xs text-[#7A7267] mt-1">
                      Avg order {formatPKR(stats.averageOrderValue)}
                    </p>
                  </div>
                  <div className="bg-white border border-[#E6DDD0] p-6">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#8A7152]">Total Orders</p>
                    <p className="font-serif text-3xl sm:text-4xl text-[#252525] mt-2">{stats.totalOrders}</p>
                    <p className="text-xs text-[#A58B68] mt-1">{stats.pendingOrders} awaiting dispatch</p>
                  </div>
                  <div className="bg-white border border-[#E6DDD0] p-6">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#8A7152]">Active Pieces</p>
                    <p className="font-serif text-3xl sm:text-4xl text-[#252525] mt-2">{stats.totalProducts}</p>
                    <p className="text-xs text-[#8B3A3A] mt-1">
                      {stats.lowStockCount} low stock ({stats.outOfStockCount} out)
                    </p>
                  </div>
                  <div className="bg-white border border-[#E6DDD0] p-6">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#8A7152]">Subscribers</p>
                    <p className="font-serif text-3xl sm:text-4xl text-[#252525] mt-2">
                      {stats.subscribersCount}
                    </p>
                    <p className="text-xs text-[#7A7267] mt-1">{stats.unreadMessages} unread messages</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Category Revenue */}
                  <div className="lg:col-span-5 bg-white border border-[#E6DDD0] p-6 space-y-4">
                    <h2 className="font-serif text-2xl text-[#252525]">Revenue by Collection</h2>
                    {stats.revenueByCategory.length === 0 ? (
                      <p className="text-xs text-[#7A7267]">No sales recorded yet.</p>
                    ) : (
                      <div className="space-y-3.5">
                        {stats.revenueByCategory.map((cat) => {
                          const max = Math.max(...stats.revenueByCategory.map((r) => r.revenue), 1);
                          return (
                            <div key={cat.name}>
                              <div className="flex justify-between text-xs mb-1">
                                <span className="text-[#252525] font-medium">{cat.name}</span>
                                <span className="text-[#8A7152]">{formatPKR(cat.revenue)}</span>
                              </div>
                              <div className="h-2 bg-[#F4EFE7]">
                                <div
                                  className="h-full bg-[#A58B68]"
                                  style={{ width: `${(cat.revenue / max) * 100}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Low stock alerts */}
                  <div className="lg:col-span-7 bg-white border border-[#E6DDD0] p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="font-serif text-2xl text-[#252525] flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-[#A58B68]" /> Inventory Alerts
                      </h2>
                      <button
                        onClick={() => setTab('products')}
                        className="text-[10px] uppercase tracking-[0.18em] text-[#A58B68] hover:text-[#252525]"
                      >
                        Manage All →
                      </button>
                    </div>
                    {stats.lowStockProducts.length === 0 ? (
                      <p className="text-sm text-[#5C564E]">All jewellery pieces are well stocked.</p>
                    ) : (
                      <div className="divide-y divide-[#F0E9DE]">
                        {stats.lowStockProducts.map((p) => (
                          <div key={p.id} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={p.images?.[0] || '/images/cat-necklaces.webp'}
                                alt={p.name}
                                className="w-10 h-12 object-cover bg-[#F4EFE7]"
                              />
                              <div className="min-w-0">
                                <p className="font-medium text-[#252525] truncate">{p.name}</p>
                                <p className="text-[11px] text-[#8A7152]">{p.sku}</p>
                              </div>
                            </div>
                            <span
                              className={`px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] shrink-0 ${
                                p.stock === 0
                                  ? 'bg-[#F6EAEA] text-[#8B3A3A]'
                                  : 'bg-[#F4EFE7] text-[#8A7152]'
                              }`}
                            >
                              {p.stock} left
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* PRODUCTS & INVENTORY */}
            {tab === 'products' && (
              <div className="bg-white border border-[#E6DDD0]">
                <div className="p-5 border-b border-[#ECE4D8] flex flex-col sm:flex-row gap-3 justify-between">
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Filter by name or SKU..."
                    className="border border-[#E2D7C5] px-3.5 py-2 text-sm outline-none focus:border-[#A58B68] sm:w-80"
                  />
                  <span className="text-xs text-[#7A7267] self-center">{filteredProducts.length} items</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[#FAF7F2] text-[10px] uppercase tracking-[0.18em] text-[#8A7152] border-b border-[#ECE4D8]">
                      <tr>
                        <th className="px-5 py-3.5">Piece</th>
                        <th className="px-4 py-3.5">Category / Brand</th>
                        <th className="px-4 py-3.5">Price (PKR)</th>
                        <th className="px-4 py-3.5">Stock</th>
                        <th className="px-4 py-3.5">Status</th>
                        <th className="px-5 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0E9DE]">
                      {filteredProducts.map((p) => (
                        <tr key={p.id} className="hover:bg-[#FAF7F2]/60">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <img
                                src={p.images?.[0] || '/images/cat-necklaces.webp'}
                                alt={p.name}
                                className="w-11 h-14 object-cover bg-[#F4EFE7] shrink-0"
                              />
                              <div>
                                <p className="font-medium text-[#252525]">{p.name}</p>
                                <p className="text-[11px] text-[#8A7152]">{p.sku}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-xs text-[#5C564E]">
                            <div>{p.categories?.name || '—'}</div>
                            <div className="text-[#A58B68]">{p.brands?.name || '—'}</div>
                          </td>
                          <td className="px-4 py-3.5 font-medium">{formatPKR(p.price)}</td>
                          <td className="px-4 py-3.5">
                            <div className="inline-flex items-center border border-[#E2D7C5]">
                              <button
                                onClick={() => handleQuickStock(p, p.stock - 1)}
                                className="w-6 h-7 hover:bg-[#F4EFE7]"
                              >
                                -
                              </button>
                              <span
                                className={`w-9 text-center text-xs font-medium ${
                                  p.stock <= 3 ? 'text-[#8B3A3A]' : 'text-[#252525]'
                                }`}
                              >
                                {p.stock}
                              </span>
                              <button
                                onClick={() => handleQuickStock(p, p.stock + 1)}
                                className="w-6 h-7 hover:bg-[#F4EFE7]"
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-[10px] uppercase tracking-[0.14em]">
                            {p.is_active ? (
                              <span className="text-[#4B7A5A]">Active</span>
                            ) : (
                              <span className="text-[#9E9589]">Hidden</span>
                            )}
                          </td>
                          <td className="px-5 py-3.5 text-right whitespace-nowrap">
                            <button
                              onClick={() => openEditProduct(p)}
                              className="p-2 text-[#8A7152] hover:text-[#252525]"
                              title="Edit"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p)}
                              className="p-2 text-[#8A7152] hover:text-[#8B3A3A]"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ORDERS */}
            {tab === 'orders' && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map(
                    (st) => (
                      <button
                        key={st}
                        onClick={() => setOrderStatusFilter(st)}
                        className={`px-3.5 py-1.5 text-[10px] uppercase tracking-[0.16em] border ${
                          orderStatusFilter === st
                            ? 'bg-[#252525] text-[#F4EFE7] border-[#252525]'
                            : 'bg-white text-[#5C564E] border-[#E6DDD0]'
                        }`}
                      >
                        {st}
                      </button>
                    )
                  )}
                </div>

                {filteredOrders.length === 0 ? (
                  <div className="p-12 bg-white border border-[#E6DDD0] text-center text-sm text-[#6A6258]">
                    No orders in this status.
                  </div>
                ) : (
                  filteredOrders.map((ord) => (
                    <div key={ord.id} className="bg-white border border-[#E6DDD0] p-5 sm:p-6 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F0E9DE] pb-4">
                        <div>
                          <p className="font-medium text-[#252525] tracking-wider">{ord.order_number}</p>
                          <p className="text-xs text-[#7A7267]">
                            {formatDate(ord.created_at)} · {ord.customer_name} ({ord.city}) · {ord.customer_phone}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-serif text-2xl text-[#252525]">{formatPKR(ord.total)}</p>
                          <p className="text-[10px] uppercase tracking-[0.16em] text-[#8A7152]">
                            {ord.payment_method} · {ord.payment_status}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 text-xs">
                        {(ord.items || []).map((i, idx) => (
                          <span key={idx} className="px-2.5 py-1 bg-[#FAF7F2] border border-[#ECE4D8]">
                            {i.quantity}× {i.name}
                          </span>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
                        <select
                          value={ord.status}
                          onChange={(e) => handleUpdateOrder(ord.id, { status: e.target.value })}
                          className={`border px-3 py-2 text-xs outline-none ${ORDER_STATUS_META[ord.status]?.color || ''}`}
                        >
                          <option value="pending">Placed (Pending)</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="processing">Preparing</option>
                          <option value="shipped">Dispatched</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                        <select
                          value={ord.payment_status}
                          onChange={(e) => handleUpdateOrder(ord.id, { payment_status: e.target.value })}
                          className="border border-[#E2D7C5] bg-white px-3 py-2 text-xs outline-none"
                        >
                          <option value="pending">Payment Pending</option>
                          <option value="awaiting_verification">Awaiting Verification</option>
                          <option value="paid">Paid</option>
                          <option value="refunded">Refunded</option>
                        </select>
                        <input
                          type="text"
                          defaultValue={ord.courier || ''}
                          placeholder="Courier (TCS / Leopards)"
                          onBlur={(e) => {
                            if (e.target.value !== (ord.courier || '')) {
                              handleUpdateOrder(ord.id, { courier: e.target.value });
                            }
                          }}
                          className="border border-[#E2D7C5] px-3 py-2 text-xs outline-none"
                        />
                        <input
                          type="text"
                          defaultValue={ord.tracking_number || ''}
                          placeholder="Tracking #"
                          onBlur={(e) => {
                            if (e.target.value !== (ord.tracking_number || '')) {
                              handleUpdateOrder(ord.id, { tracking_number: e.target.value });
                            }
                          }}
                          className="border border-[#E2D7C5] px-3 py-2 text-xs outline-none"
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* DISCOUNTS */}
            {tab === 'discounts' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <form
                  onSubmit={handleCreateDiscount}
                  className="lg:col-span-4 bg-white border border-[#E6DDD0] p-6 space-y-4 self-start"
                >
                  <h2 className="font-serif text-2xl text-[#252525]">Create Promo Code</h2>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">Code *</label>
                    <input
                      required
                      type="text"
                      value={discountForm.code}
                      onChange={(e) => setDiscountForm({ ...discountForm, code: e.target.value.toUpperCase() })}
                      placeholder="EID15"
                      className="w-full border border-[#E2D7C5] px-3 py-2 text-sm uppercase outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">Type</label>
                      <select
                        value={discountForm.type}
                        onChange={(e) => setDiscountForm({ ...discountForm, type: e.target.value as 'percentage' | 'fixed' })}
                        className="w-full border border-[#E2D7C5] bg-white px-3 py-2 text-sm outline-none"
                      >
                        <option value="percentage">% Off</option>
                        <option value="fixed">PKR Off</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">Value *</label>
                      <input
                        required
                        type="number"
                        min="1"
                        value={discountForm.value}
                        onChange={(e) => setDiscountForm({ ...discountForm, value: e.target.value })}
                        className="w-full border border-[#E2D7C5] px-3 py-2 text-sm outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">Min Order (PKR)</label>
                      <input
                        type="number"
                        value={discountForm.min_order}
                        onChange={(e) => setDiscountForm({ ...discountForm, min_order: e.target.value })}
                        className="w-full border border-[#E2D7C5] px-3 py-2 text-sm outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">Usage Limit</label>
                      <input
                        type="number"
                        placeholder="∞"
                        value={discountForm.max_uses}
                        onChange={(e) => setDiscountForm({ ...discountForm, max_uses: e.target.value })}
                        className="w-full border border-[#E2D7C5] px-3 py-2 text-sm outline-none"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 bg-[#252525] text-[#F4EFE7] text-[11px] uppercase tracking-[0.2em] hover:bg-[#A58B68] transition-colors"
                  >
                    Save Discount Code
                  </button>
                </form>

                <div className="lg:col-span-8 bg-white border border-[#E6DDD0] divide-y divide-[#F0E9DE]">
                  {discounts.map((d) => (
                    <div key={d.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="font-medium tracking-wider text-[#252525]">{d.code}</p>
                        <p className="text-xs text-[#6A6258] mt-0.5">
                          {d.type === 'percentage' ? `${d.value}% off` : `${formatPKR(d.value)} off`} · Min order{' '}
                          {formatPKR(d.min_order)} · Used {d.used_count}
                          {d.max_uses ? ` / ${d.max_uses}` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleToggleDiscount(d)}
                          className={`px-3 py-1 text-[10px] uppercase tracking-[0.16em] border ${
                            d.is_active
                              ? 'bg-[#252525] text-[#F4EFE7] border-[#252525]'
                              : 'bg-white text-[#8A7152] border-[#D8C5A5]'
                          }`}
                        >
                          {d.is_active ? 'Active' : 'Paused'}
                        </button>
                        <button
                          onClick={() => handleDeleteDiscount(d)}
                          className="p-1.5 text-[#8A7152] hover:text-[#8B3A3A]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SHIPPING & SETTINGS */}
            {tab === 'settings' && (
              <form onSubmit={handleSaveSettings} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white border border-[#E6DDD0] p-6 space-y-4">
                  <h2 className="font-serif text-2xl text-[#252525] border-b border-[#F0E9DE] pb-3">
                    Shipping &amp; Delivery Configuration
                  </h2>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">
                      Announcement Bar Text
                    </label>
                    <input
                      type="text"
                      value={shipForm.announcement}
                      onChange={(e) => setShipForm({ ...shipForm, announcement: e.target.value })}
                      className="w-full border border-[#E2D7C5] px-3 py-2 text-sm outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">Standard Fee (PKR)</label>
                      <input
                        type="number"
                        value={shipForm.standard_fee}
                        onChange={(e) => setShipForm({ ...shipForm, standard_fee: Number(e.target.value) })}
                        className="w-full border border-[#E2D7C5] px-3 py-2 text-sm outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">Express Fee (PKR)</label>
                      <input
                        type="number"
                        value={shipForm.express_fee}
                        onChange={(e) => setShipForm({ ...shipForm, express_fee: Number(e.target.value) })}
                        className="w-full border border-[#E2D7C5] px-3 py-2 text-sm outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">Free Shipping Over</label>
                      <input
                        type="number"
                        value={shipForm.free_shipping_threshold}
                        onChange={(e) => setShipForm({ ...shipForm, free_shipping_threshold: Number(e.target.value) })}
                        className="w-full border border-[#E2D7C5] px-3 py-2 text-sm outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">COD Extra Fee</label>
                      <input
                        type="number"
                        value={shipForm.cod_fee}
                        onChange={(e) => setShipForm({ ...shipForm, cod_fee: Number(e.target.value) })}
                        className="w-full border border-[#E2D7C5] px-3 py-2 text-sm outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">Major Cities ETA</label>
                      <input
                        type="text"
                        value={shipForm.estimated_days_major}
                        onChange={(e) => setShipForm({ ...shipForm, estimated_days_major: e.target.value })}
                        className="w-full border border-[#E2D7C5] px-3 py-2 text-sm outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">Other Cities ETA</label>
                      <input
                        type="text"
                        value={shipForm.estimated_days_other}
                        onChange={(e) => setShipForm({ ...shipForm, estimated_days_other: e.target.value })}
                        className="w-full border border-[#E2D7C5] px-3 py-2 text-sm outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-[#E6DDD0] p-6 space-y-4">
                  <h2 className="font-serif text-2xl text-[#252525] border-b border-[#F0E9DE] pb-3">
                    Contact &amp; Bank Transfer Details
                  </h2>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">WhatsApp Number</label>
                      <input
                        type="text"
                        value={contactForm.whatsapp_number}
                        onChange={(e) => setContactForm({ ...contactForm, whatsapp_number: e.target.value })}
                        className="w-full border border-[#E2D7C5] px-3 py-2 text-sm outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">Instagram Handle</label>
                      <input
                        type="text"
                        value={contactForm.instagram_handle}
                        onChange={(e) => setContactForm({ ...contactForm, instagram_handle: e.target.value })}
                        className="w-full border border-[#E2D7C5] px-3 py-2 text-sm outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">Bank Name</label>
                      <input
                        type="text"
                        value={contactForm.bank_name}
                        onChange={(e) => setContactForm({ ...contactForm, bank_name: e.target.value })}
                        className="w-full border border-[#E2D7C5] px-3 py-2 text-sm outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">Account Title</label>
                      <input
                        type="text"
                        value={contactForm.account_title}
                        onChange={(e) => setContactForm({ ...contactForm, account_title: e.target.value })}
                        className="w-full border border-[#E2D7C5] px-3 py-2 text-sm outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">Account Number</label>
                      <input
                        type="text"
                        value={contactForm.account_number}
                        onChange={(e) => setContactForm({ ...contactForm, account_number: e.target.value })}
                        className="w-full border border-[#E2D7C5] px-3 py-2 text-sm outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">IBAN</label>
                      <input
                        type="text"
                        value={contactForm.iban}
                        onChange={(e) => setContactForm({ ...contactForm, iban: e.target.value })}
                        className="w-full border border-[#E2D7C5] px-3 py-2 text-sm outline-none"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3.5 bg-[#252525] text-[#F4EFE7] text-[11px] uppercase tracking-[0.22em] hover:bg-[#A58B68] transition-colors mt-2"
                  >
                    Save Store Configuration
                  </button>
                </div>
              </form>
            )}

            {/* MESSAGES & SUBSCRIBERS */}
            {tab === 'messages' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7 bg-white border border-[#E6DDD0] divide-y divide-[#F0E9DE]">
                  <div className="p-5 font-serif text-2xl text-[#252525]">Contact Inquiries</div>
                  {messages.length === 0 ? (
                    <p className="p-6 text-sm text-[#7A7267]">No inquiries yet.</p>
                  ) : (
                    messages.map((m) => (
                      <div key={m.id} className="p-5 space-y-2">
                        <div className="flex justify-between gap-3">
                          <div>
                            <p className="font-medium text-sm text-[#252525]">{m.name} — {m.subject}</p>
                            <p className="text-xs text-[#8A7152]">{m.email} {m.phone ? `· ${m.phone}` : ''}</p>
                          </div>
                          <select
                            value={m.status}
                            onChange={async (e) => {
                              await apiFetch('/api/engagement?type=contact', {
                                method: 'PUT',
                                body: JSON.stringify({ id: m.id, status: e.target.value }),
                              });
                              await loadAll();
                            }}
                            className="border border-[#E2D7C5] bg-white px-2 py-1 text-[10px] uppercase"
                          >
                            <option value="new">New</option>
                            <option value="read">Read</option>
                            <option value="replied">Replied</option>
                          </select>
                        </div>
                        <p className="text-sm text-[#5C564E]">{m.message}</p>
                      </div>
                    ))
                  )}
                </div>

                <div className="lg:col-span-5 bg-white border border-[#E6DDD0] self-start">
                  <div className="p-5 border-b border-[#ECE4D8] flex items-center justify-between">
                    <h2 className="font-serif text-2xl text-[#252525]">
                      Newsletter ({subscribers.length})
                    </h2>
                    <button
                      onClick={exportSubscribersCsv}
                      className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-[#A58B68] hover:text-[#252525]"
                    >
                      <Download className="w-3.5 h-3.5" /> CSV
                    </button>
                  </div>
                  <div className="divide-y divide-[#F0E9DE] max-h-[420px] overflow-y-auto">
                    {subscribers.map((s) => (
                      <div key={s.id} className="px-5 py-3 flex justify-between text-xs">
                        <span className="text-[#252525]">{s.email}</span>
                        <span className="text-[#8A7152]">{formatDate(s.created_at)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Product Add/Edit Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#252525]/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E6DDD0] w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl">
            <div className="px-6 py-4 border-b border-[#ECE4D8] flex items-center justify-between sticky top-0 bg-white z-10">
              <h2 className="font-serif text-2xl text-[#252525]">
                {editingProduct ? 'Edit Jewellery Piece' : 'Add New Piece'}
              </h2>
              <button onClick={() => setProductModalOpen(false)} className="p-1 text-[#5C564E]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveProduct} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">
                    Product Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="w-full border border-[#E2D7C5] px-3 py-2 text-sm outline-none focus:border-[#A58B68]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">Category</label>
                  <select
                    value={productForm.category_id}
                    onChange={(e) => setProductForm({ ...productForm, category_id: e.target.value })}
                    className="w-full border border-[#E2D7C5] bg-white px-3 py-2 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">Curated Brand</label>
                  <select
                    value={productForm.brand_id}
                    onChange={(e) => setProductForm({ ...productForm, brand_id: e.target.value })}
                    className="w-full border border-[#E2D7C5] bg-white px-3 py-2 text-sm"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">Price (PKR) *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    className="w-full border border-[#E2D7C5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">Compare Price</label>
                  <input
                    type="number"
                    min="0"
                    value={productForm.compare_at_price}
                    onChange={(e) => setProductForm({ ...productForm, compare_at_price: e.target.value })}
                    className="w-full border border-[#E2D7C5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">SKU</label>
                  <input
                    type="text"
                    value={productForm.sku}
                    onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                    className="w-full border border-[#E2D7C5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">Stock Quantity *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                    className="w-full border border-[#E2D7C5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">Material</label>
                  <input
                    type="text"
                    value={productForm.material}
                    onChange={(e) => setProductForm({ ...productForm, material: e.target.value })}
                    className="w-full border border-[#E2D7C5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">Finish / Plating</label>
                  <input
                    type="text"
                    value={productForm.plating}
                    onChange={(e) => setProductForm({ ...productForm, plating: e.target.value })}
                    className="w-full border border-[#E2D7C5] px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">
                    Image Path or URL
                  </label>
                  <input
                    type="text"
                    value={productForm.image_url}
                    onChange={(e) => setProductForm({ ...productForm, image_url: e.target.value })}
                    className="w-full border border-[#E2D7C5] px-3 py-2 text-sm mb-2"
                  />
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {AVAILABLE_STUDIO_IMAGES.slice(0, 10).map((img) => (
                      <button
                        type="button"
                        key={img}
                        onClick={() => setProductForm({ ...productForm, image_url: img })}
                        className={`w-10 h-12 shrink-0 border overflow-hidden ${
                          productForm.image_url === img ? 'border-[#252525]' : 'border-[#E6DDD0]'
                        }`}
                      >
                        <img src={img} alt="Option" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                    className="w-full border border-[#E2D7C5] px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2 flex flex-wrap gap-5 text-xs pt-1">
                  <label className="flex items-center gap-2"><input type="checkbox" checked={productForm.is_featured} onChange={(e) => setProductForm({ ...productForm, is_featured: e.target.checked })} className="accent-[#A58B68]" /> Featured</label>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={productForm.is_new} onChange={(e) => setProductForm({ ...productForm, is_new: e.target.checked })} className="accent-[#A58B68]" /> New Arrival</label>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={productForm.is_bestseller} onChange={(e) => setProductForm({ ...productForm, is_bestseller: e.target.checked })} className="accent-[#A58B68]" /> Curated Pick</label>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={productForm.is_active} onChange={(e) => setProductForm({ ...productForm, is_active: e.target.checked })} className="accent-[#A58B68]" /> Visible in Store</label>
                </div>
              </div>
              <div className="pt-4 border-t border-[#ECE4D8] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-6 py-2.5 border border-[#D8C5A5] text-[11px] uppercase tracking-[0.18em]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-7 py-2.5 bg-[#252525] text-[#F4EFE7] text-[11px] uppercase tracking-[0.18em] hover:bg-[#A58B68]"
                >
                  {editingProduct ? 'Save Changes' : 'Create Piece'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
