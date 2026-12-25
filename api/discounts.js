import supabase from './db-client.js';

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

async function verifyAdmin(req) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return null;
  const { data: { user } } = await supabase.auth.getUser(token);
  if (!user) return null;
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
  return profile?.role === 'admin' ? user : null;
}

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'POST' && req.body?.action === 'validate') {
      const code = String(req.body.code || '').trim().toUpperCase();
      const subtotal = Number(req.body.subtotal || 0);
      if (!code) return res.status(400).json({ error: 'Please enter a promo code.' });

      const { data: disc, error } = await supabase
        .from('discount_codes')
        .select('*')
        .eq('code', code)
        .eq('is_active', true)
        .maybeSingle();
      if (error) throw error;
      if (!disc) return res.status(404).json({ error: 'Promo code not found or inactive.' });
      if (disc.expires_at && new Date(disc.expires_at) < new Date()) {
        return res.status(400).json({ error: 'This promo code has expired.' });
      }
      if (disc.max_uses && Number(disc.used_count) >= Number(disc.max_uses)) {
        return res.status(400).json({ error: 'This promo code has reached its usage limit.' });
      }
      if (subtotal < Number(disc.min_order || 0)) {
        return res.status(400).json({
          error: `Add Rs. ${(Number(disc.min_order) - subtotal).toLocaleString()} more to unlock ${code}.`,
        });
      }

      const discountAmount =
        disc.type === 'percentage'
          ? Math.round((subtotal * Number(disc.value)) / 100)
          : Math.min(subtotal, Math.round(Number(disc.value)));

      return res.status(200).json({
        code: disc.code,
        type: disc.type,
        value: Number(disc.value),
        discount_amount: discountAmount,
        description:
          disc.type === 'percentage'
            ? `${disc.value}% off your order`
            : `Rs. ${Number(disc.value).toLocaleString()} off your order`,
      });
    }

    const admin = await verifyAdmin(req);
    if (!admin) return res.status(401).json({ error: 'Admin access required' });

    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('discount_codes')
        .select('*')
        .order('id', { ascending: false });
      if (error) throw error;
      return res.status(200).json(data || []);
    }

    if (req.method === 'POST') {
      const { code, type, value, min_order, max_uses, expires_at, is_active } = req.body;
      if (!code || !value) return res.status(400).json({ error: 'Code and value are required.' });
      const { data, error } = await supabase
        .from('discount_codes')
        .insert({
          code: String(code).trim().toUpperCase(),
          type: type === 'fixed' ? 'fixed' : 'percentage',
          value: Number(value),
          min_order: Number(min_order || 0),
          max_uses: max_uses ? Number(max_uses) : null,
          expires_at: expires_at || null,
          is_active: is_active !== false,
          used_count: 0,
        })
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const { id, is_active, value, min_order, max_uses, expires_at, type } = req.body;
      if (!id) return res.status(400).json({ error: 'id is required' });
      const updates = {};
      if (is_active !== undefined) updates.is_active = Boolean(is_active);
      if (value !== undefined) updates.value = Number(value);
      if (min_order !== undefined) updates.min_order = Number(min_order);
      if (max_uses !== undefined) updates.max_uses = max_uses ? Number(max_uses) : null;
      if (expires_at !== undefined) updates.expires_at = expires_at || null;
      if (type !== undefined) updates.type = type;

      const { data, error } = await supabase
        .from('discount_codes')
        .update(updates)
        .eq('id', Number(id))
        .select()
        .single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('discount_codes').delete().eq('id', Number(id));
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Discounts API error:', err);
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
}
