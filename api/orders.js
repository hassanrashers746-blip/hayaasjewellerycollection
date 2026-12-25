import supabase from './db-client.js';

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-session-id');
}

async function getUser(req) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return null;
  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) return null;
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
  return { ...user, role: profile?.role || 'customer' };
}

function generateOrderNumber() {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  const suffix = Date.now().toString().slice(-2);
  return `HY-${year}-${rand}${suffix}`;
}

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { order_number, contact, scope } = req.query;

      // Public order tracking by order_number + email or phone
      if (order_number) {
        const cleanOrder = String(order_number).trim().toUpperCase();
        const { data: order, error } = await supabase
          .from('orders')
          .select('*')
          .eq('order_number', cleanOrder)
          .maybeSingle();
        if (error) throw error;
        if (!order) return res.status(404).json({ error: 'No order found with that order number.' });

        const user = await getUser(req);
        const isOwner = user && (order.user_id === user.id || user.role === 'admin');
        if (!isOwner && contact) {
          const cleanContact = String(contact).trim().toLowerCase();
          const emailMatch = order.customer_email?.toLowerCase() === cleanContact;
          const phoneMatch = order.customer_phone?.replace(/\D/g, '').endsWith(cleanContact.replace(/\D/g, '')) && cleanContact.replace(/\D/g, '').length >= 7;
          if (!emailMatch && !phoneMatch) {
            return res.status(403).json({ error: 'Email or phone number does not match this order.' });
          }
        }
        return res.status(200).json(order);
      }

      const user = await getUser(req);
      if (!user) return res.status(401).json({ error: 'Authentication required' });

      if (scope === 'all') {
        if (user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
        let q = supabase.from('orders').select('*').order('created_at', { ascending: false });
        if (req.query.status && req.query.status !== 'all') q = q.eq('status', req.query.status);
        const { data, error } = await q;
        if (error) throw error;
        return res.status(200).json(data || []);
      }

      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .or(`user_id.eq.${user.id},customer_email.eq.${user.email}`)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return res.status(200).json(data || []);
    }

    if (req.method === 'POST') {
      const user = await getUser(req);
      const sessionId = req.headers['x-session-id'];
      const body = req.body;

      const required = ['customer_name', 'customer_email', 'customer_phone', 'shipping_address', 'city', 'province', 'payment_method'];
      for (const field of required) {
        if (!body[field] || !String(body[field]).trim()) {
          return res.status(400).json({ error: `Missing required field: ${field.replace('_', ' ')}` });
        }
      }

      const requestedItems = Array.isArray(body.items) ? body.items : [];
      if (requestedItems.length === 0) {
        return res.status(400).json({ error: 'Your bag is empty.' });
      }

      // Fetch real product records & validate stock server-side
      const productIds = requestedItems.map((i) => Number(i.product_id));
      const { data: products, error: prodErr } = await supabase
        .from('products')
        .select('id, name, slug, price, stock, images, sku')
        .in('id', productIds);
      if (prodErr) throw prodErr;

      const productMap = new Map((products || []).map((p) => [p.id, p]));
      let subtotal = 0;
      const orderItems = [];

      for (const reqItem of requestedItems) {
        const prod = productMap.get(Number(reqItem.product_id));
        const qty = Math.max(1, Number(reqItem.quantity || 1));
        if (!prod) return res.status(400).json({ error: 'One or more products are no longer available.' });
        if (prod.stock < qty) {
          return res.status(400).json({ error: `Only ${prod.stock} left in stock for ${prod.name}.` });
        }
        const lineTotal = Number(prod.price) * qty;
        subtotal += lineTotal;
        orderItems.push({
          product_id: prod.id,
          name: prod.name,
          slug: prod.slug,
          sku: prod.sku,
          price: Number(prod.price),
          quantity: qty,
          line_total: lineTotal,
          image: Array.isArray(prod.images) ? prod.images[0] : '/images/cat-necklaces.webp',
        });
      }

      // Fetch shipping settings from store_settings
      const { data: shippingRow } = await supabase
        .from('store_settings')
        .select('value')
        .eq('key', 'shipping_config')
        .maybeSingle();
      const shippingConfig = shippingRow?.value || {
        standard_fee: 250,
        express_fee: 500,
        free_shipping_threshold: 5000,
        cod_fee: 0,
      };

      // Validate discount code server-side
      let discountAmount = 0;
      let appliedCode = null;
      let matchedDiscount = null;

      if (body.discount_code && String(body.discount_code).trim()) {
        const codeUpper = String(body.discount_code).trim().toUpperCase();
        const { data: disc } = await supabase
          .from('discount_codes')
          .select('*')
          .eq('code', codeUpper)
          .eq('is_active', true)
          .maybeSingle();

        if (!disc) {
          return res.status(400).json({ error: 'Invalid or inactive discount code.' });
        }
        if (disc.expires_at && new Date(disc.expires_at) < new Date()) {
          return res.status(400).json({ error: 'This discount code has expired.' });
        }
        if (disc.max_uses && Number(disc.used_count) >= Number(disc.max_uses)) {
          return res.status(400).json({ error: 'This discount code has reached its usage limit.' });
        }
        if (subtotal < Number(disc.min_order || 0)) {
          return res.status(400).json({ error: `Minimum order of Rs. ${Number(disc.min_order).toLocaleString()} required for ${codeUpper}.` });
        }

        if (disc.type === 'percentage') {
          discountAmount = Math.round((subtotal * Number(disc.value)) / 100);
        } else {
          discountAmount = Math.min(subtotal, Math.round(Number(disc.value)));
        }
        appliedCode = codeUpper;
        matchedDiscount = disc;
      }

      const discountedSubtotal = Math.max(0, subtotal - discountAmount);
      const method = body.shipping_method === 'express' ? 'express' : 'standard';
      let shippingFee = 0;
      if (method === 'express') {
        shippingFee = Number(shippingConfig.express_fee ?? 500);
      } else if (discountedSubtotal >= Number(shippingConfig.free_shipping_threshold ?? 5000)) {
        shippingFee = 0;
      } else {
        shippingFee = Number(shippingConfig.standard_fee ?? 250);
      }
      if (body.payment_method === 'cod' && Number(shippingConfig.cod_fee || 0) > 0) {
        shippingFee += Number(shippingConfig.cod_fee);
      }

      const total = discountedSubtotal + shippingFee;
      const orderNumber = generateOrderNumber();

      const { data: order, error: insertErr } = await supabase
        .from('orders')
        .insert({
          order_number: orderNumber,
          user_id: user?.id || sessionId || null,
          customer_name: String(body.customer_name).trim(),
          customer_email: String(body.customer_email).trim().toLowerCase(),
          customer_phone: String(body.customer_phone).trim(),
          shipping_address: String(body.shipping_address).trim(),
          city: String(body.city).trim(),
          province: String(body.province).trim(),
          postal_code: body.postal_code ? String(body.postal_code).trim() : null,
          payment_method: body.payment_method,
          payment_status: body.payment_method === 'bank_transfer' ? 'awaiting_verification' : 'pending',
          status: 'pending',
          subtotal,
          discount_code: appliedCode,
          discount_amount: discountAmount,
          shipping_fee: shippingFee,
          total,
          notes: body.notes ? String(body.notes).trim() : null,
          items: orderItems,
        })
        .select()
        .single();

      if (insertErr) throw insertErr;

      // Decrement stock for ordered products
      for (const item of orderItems) {
        const prod = productMap.get(item.product_id);
        await supabase
          .from('products')
          .update({ stock: Math.max(0, Number(prod.stock) - item.quantity) })
          .eq('id', item.product_id);
      }

      // Increment discount usage
      if (matchedDiscount) {
        await supabase
          .from('discount_codes')
          .update({ used_count: Number(matchedDiscount.used_count || 0) + 1 })
          .eq('id', matchedDiscount.id);
      }

      // Clear cart for user and/or session
      if (user?.id) await supabase.from('cart_items').delete().eq('user_id', user.id);
      if (sessionId) await supabase.from('cart_items').delete().eq('user_id', String(sessionId));

      return res.status(201).json(order);
    }

    if (req.method === 'PUT') {
      const user = await getUser(req);
      if (!user || user.role !== 'admin') {
        return res.status(401).json({ error: 'Admin access required' });
      }
      const { id, status, payment_status, tracking_number, courier } = req.body;
      if (!id) return res.status(400).json({ error: 'Order id is required' });
      const updates = { updated_at: new Date().toISOString() };
      if (status) updates.status = status;
      if (payment_status) updates.payment_status = payment_status;
      if (tracking_number !== undefined) updates.tracking_number = tracking_number;
      if (courier !== undefined) updates.courier = courier;

      const { data, error } = await supabase
        .from('orders')
        .update(updates)
        .eq('id', Number(id))
        .select()
        .single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Orders API error:', err);
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
}
