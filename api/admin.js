import supabase from './db-client.js';

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    const { data: { user } } = await supabase.auth.getUser(token);
    if (!user) return res.status(401).json({ error: 'Invalid session' });

    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
    if (profile?.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });

    const [{ data: orders }, { data: products }, { data: subscribers }, { data: messages }, { data: categories }] =
      await Promise.all([
        supabase.from('orders').select('*').order('created_at', { ascending: false }),
        supabase.from('products').select('id, name, stock, price, category_id, images, sku, is_active'),
        supabase.from('newsletter_subscribers').select('id'),
        supabase.from('contact_messages').select('id, status'),
        supabase.from('categories').select('id, name'),
      ]);

    const allOrders = orders || [];
    const allProducts = products || [];
    const nonCancelled = allOrders.filter((o) => o.status !== 'cancelled');
    const totalRevenue = nonCancelled.reduce((sum, o) => sum + Number(o.total || 0), 0);
    const pendingOrders = allOrders.filter((o) => o.status === 'pending' || o.status === 'confirmed').length;
    const lowStockProducts = allProducts.filter((p) => Number(p.stock) <= 5);
    const outOfStockCount = allProducts.filter((p) => Number(p.stock) === 0).length;
    const unreadMessages = (messages || []).filter((m) => m.status === 'new').length;

    const categoryMap = new Map((categories || []).map((c) => [c.id, c.name]));
    const productCatMap = new Map(allProducts.map((p) => [p.id, categoryMap.get(p.category_id) || 'Other']));
    const revenueByCategory = {};

    for (const order of nonCancelled) {
      const items = Array.isArray(order.items) ? order.items : [];
      for (const item of items) {
        const cat = productCatMap.get(item.product_id) || 'Jewellery';
        revenueByCategory[cat] = (revenueByCategory[cat] || 0) + Number(item.line_total || item.price * item.quantity || 0);
      }
    }

    const statusCounts = {};
    for (const order of allOrders) {
      statusCounts[order.status] = (statusCounts[order.status] || 0) + 1;
    }

    return res.status(200).json({
      totalRevenue,
      totalOrders: allOrders.length,
      pendingOrders,
      totalProducts: allProducts.length,
      lowStockCount: lowStockProducts.length,
      outOfStockCount,
      subscribersCount: (subscribers || []).length,
      unreadMessages,
      averageOrderValue: nonCancelled.length ? Math.round(totalRevenue / nonCancelled.length) : 0,
      revenueByCategory: Object.entries(revenueByCategory)
        .map(([name, revenue]) => ({ name, revenue }))
        .sort((a, b) => b.revenue - a.revenue),
      statusCounts,
      recentOrders: allOrders.slice(0, 6),
      lowStockProducts: lowStockProducts.sort((a, b) => a.stock - b.stock).slice(0, 8),
    });
  } catch (err) {
    console.error('Admin API error:', err);
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
}
