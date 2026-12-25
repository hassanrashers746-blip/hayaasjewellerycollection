import supabase from './db-client.js';

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-session-id');
}

async function resolveOwnerId(req) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (token) {
    const { data: { user } } = await supabase.auth.getUser(token);
    if (user?.id) return user.id;
  }
  const sessionId = req.headers['x-session-id'];
  if (sessionId && String(sessionId).length > 4) return String(sessionId);
  return null;
}

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  const type = req.query.type || 'cart';
  const ownerId = await resolveOwnerId(req);

  if (!ownerId) {
    return res.status(400).json({ error: 'Missing session identifier' });
  }

  try {
    if (type === 'cart') {
      if (req.method === 'GET') {
        const { data, error } = await supabase
          .from('cart_items')
          .select('id, quantity, product_id, products(id, name, slug, price, compare_at_price, stock, images, is_active, brands(name), categories(name))')
          .eq('user_id', ownerId)
          .order('id', { ascending: true });
        if (error) throw error;
        const valid = (data || []).filter((item) => item.products && item.products.is_active !== false);
        return res.status(200).json(valid);
      }

      if (req.method === 'POST') {
        const { product_id, quantity = 1 } = req.body;
        if (!product_id) return res.status(400).json({ error: 'product_id is required' });

        const { data: product, error: prodErr } = await supabase
          .from('products')
          .select('id, stock, name')
          .eq('id', Number(product_id))
          .single();
        if (prodErr || !product) return res.status(404).json({ error: 'Product not found' });
        if (product.stock <= 0) return res.status(400).json({ error: 'This piece is currently out of stock' });

        const { data: existing } = await supabase
          .from('cart_items')
          .select('id, quantity')
          .eq('user_id', ownerId)
          .eq('product_id', Number(product_id))
          .maybeSingle();

        const desiredQty = Math.min(product.stock, (existing?.quantity || 0) + Math.max(1, Number(quantity)));

        if (existing) {
          const { data, error } = await supabase
            .from('cart_items')
            .update({ quantity: desiredQty })
            .eq('id', existing.id)
            .select()
            .single();
          if (error) throw error;
          return res.status(200).json(data);
        }

        const { data, error } = await supabase
          .from('cart_items')
          .insert({ user_id: ownerId, product_id: Number(product_id), quantity: desiredQty })
          .select()
          .single();
        if (error) throw error;
        return res.status(201).json(data);
      }

      if (req.method === 'PUT') {
        const { id, quantity } = req.body;
        if (!id) return res.status(400).json({ error: 'Cart item id required' });
        if (Number(quantity) <= 0) {
          const { error } = await supabase.from('cart_items').delete().eq('id', Number(id)).eq('user_id', ownerId);
          if (error) throw error;
          return res.status(200).json({ removed: true });
        }
        const { data: item } = await supabase
          .from('cart_items')
          .select('id, product_id, products(stock)')
          .eq('id', Number(id))
          .eq('user_id', ownerId)
          .single();
        if (!item) return res.status(404).json({ error: 'Cart item not found' });
        const maxStock = item.products?.stock ?? 99;
        const nextQty = Math.min(Math.max(1, Number(quantity)), maxStock);
        const { data, error } = await supabase
          .from('cart_items')
          .update({ quantity: nextQty })
          .eq('id', Number(id))
          .eq('user_id', ownerId)
          .select()
          .single();
        if (error) throw error;
        return res.status(200).json(data);
      }

      if (req.method === 'DELETE') {
        const { id, clear } = req.body || {};
        if (clear) {
          const { error } = await supabase.from('cart_items').delete().eq('user_id', ownerId);
          if (error) throw error;
          return res.status(200).json({ ok: true });
        }
        const { error } = await supabase.from('cart_items').delete().eq('id', Number(id)).eq('user_id', ownerId);
        if (error) throw error;
        return res.status(200).json({ ok: true });
      }
    }

    if (type === 'wishlist') {
      if (req.method === 'GET') {
        const { data, error } = await supabase
          .from('wishlist_items')
          .select('id, product_id, products(id, name, slug, price, compare_at_price, stock, images, is_active, is_new, is_bestseller, brands(id, name, slug), categories(id, name, slug))')
          .eq('user_id', ownerId)
          .order('id', { ascending: false });
        if (error) throw error;
        return res.status(200).json((data || []).filter((item) => item.products && item.products.is_active !== false));
      }

      if (req.method === 'POST') {
        const { product_id } = req.body;
        if (!product_id) return res.status(400).json({ error: 'product_id required' });

        const { data: existing } = await supabase
          .from('wishlist_items')
          .select('id')
          .eq('user_id', ownerId)
          .eq('product_id', Number(product_id))
          .maybeSingle();

        if (existing) {
          const { error } = await supabase.from('wishlist_items').delete().eq('id', existing.id);
          if (error) throw error;
          return res.status(200).json({ wishlisted: false });
        }

        const { data, error } = await supabase
          .from('wishlist_items')
          .insert({ user_id: ownerId, product_id: Number(product_id) })
          .select()
          .single();
        if (error) throw error;
        return res.status(201).json({ wishlisted: true, item: data });
      }

      if (req.method === 'DELETE') {
        const { id, product_id } = req.body || {};
        let q = supabase.from('wishlist_items').delete().eq('user_id', ownerId);
        if (id) q = q.eq('id', Number(id));
        else if (product_id) q = q.eq('product_id', Number(product_id));
        const { error } = await q;
        if (error) throw error;
        return res.status(200).json({ ok: true });
      }
    }

    return res.status(400).json({ error: 'Invalid type parameter' });
  } catch (err) {
    console.error('Bag API error:', err);
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
}
