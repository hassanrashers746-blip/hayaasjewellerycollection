import supabase from './db-client.js';

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-session-id');
}

async function verifyAdmin(req) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return null;
  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) return null;
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();
  if (profile?.role !== 'admin') return null;
  return user;
}

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  const resource = req.query.resource || 'products';

  try {
    if (resource === 'categories') {
      if (req.method === 'GET') {
        const { data, error } = await supabase
          .from('categories')
          .select('*')
          .order('sort_order', { ascending: true })
          .order('id', { ascending: true });
        if (error) throw error;
        return res.status(200).json(data || []);
      }
      const admin = await verifyAdmin(req);
      if (!admin) return res.status(401).json({ error: 'Admin access required' });
      if (req.method === 'POST') {
        const { name, slug, description, image_url, sort_order } = req.body;
        const { data, error } = await supabase
          .from('categories')
          .insert({ name, slug, description, image_url, sort_order: Number(sort_order || 0) })
          .select()
          .single();
        if (error) throw error;
        return res.status(201).json(data);
      }
      if (req.method === 'PUT') {
        const { id, name, slug, description, image_url, sort_order } = req.body;
        const { data, error } = await supabase
          .from('categories')
          .update({ name, slug, description, image_url, sort_order: Number(sort_order || 0) })
          .eq('id', id)
          .select()
          .single();
        if (error) throw error;
        return res.status(200).json(data);
      }
      if (req.method === 'DELETE') {
        const { id } = req.body;
        const { error } = await supabase.from('categories').delete().eq('id', id);
        if (error) throw error;
        return res.status(200).json({ ok: true });
      }
    }

    if (resource === 'brands') {
      if (req.method === 'GET') {
        const { data, error } = await supabase
          .from('brands')
          .select('*')
          .order('sort_order', { ascending: true })
          .order('id', { ascending: true });
        if (error) throw error;
        return res.status(200).json(data || []);
      }
      const admin = await verifyAdmin(req);
      if (!admin) return res.status(401).json({ error: 'Admin access required' });
      if (req.method === 'POST') {
        const { name, slug, description, origin_note, image_url, sort_order } = req.body;
        const { data, error } = await supabase
          .from('brands')
          .insert({ name, slug, description, origin_note, image_url, sort_order: Number(sort_order || 0) })
          .select()
          .single();
        if (error) throw error;
        return res.status(201).json(data);
      }
    }

    if (resource === 'products') {
      if (req.method === 'GET') {
        const { id, slug, category, brand, search, featured, is_new, bestseller, in_stock, min_price, max_price, sort, include_inactive } = req.query;

        if (id || slug) {
          let q = supabase.from('products').select('*, categories(id, name, slug), brands(id, name, slug, origin_note)');
          if (id) q = q.eq('id', Number(id));
          else q = q.eq('slug', slug);
          const { data, error } = await q.maybeSingle();
          if (error) throw error;
          if (!data) return res.status(404).json({ error: 'Product not found' });
          return res.status(200).json(data);
        }

        let query = supabase
          .from('products')
          .select('*, categories(id, name, slug), brands(id, name, slug, origin_note)');

        if (include_inactive !== 'true') {
          query = query.eq('is_active', true);
        }

        if (featured === 'true') query = query.eq('is_featured', true);
        if (is_new === 'true') query = query.eq('is_new', true);
        if (bestseller === 'true') query = query.eq('is_bestseller', true);
        if (in_stock === 'true') query = query.gt('stock', 0);
        if (min_price) query = query.gte('price', Number(min_price));
        if (max_price) query = query.lte('price', Number(max_price));

        if (category && category !== 'all') {
          const { data: cat } = await supabase.from('categories').select('id').eq('slug', category).maybeSingle();
          if (cat) query = query.eq('category_id', cat.id);
          else return res.status(200).json([]);
        }

        if (brand && brand !== 'all') {
          const { data: br } = await supabase.from('brands').select('id').eq('slug', brand).maybeSingle();
          if (br) query = query.eq('brand_id', br.id);
          else return res.status(200).json([]);
        }

        if (search && String(search).trim()) {
          const term = String(search).trim().replace(/,/g, '');
          query = query.or(`name.ilike.%${term}%,description.ilike.%${term}%,material.ilike.%${term}%,sku.ilike.%${term}%`);
        }

        switch (sort) {
          case 'price_asc':
            query = query.order('price', { ascending: true });
            break;
          case 'price_desc':
            query = query.order('price', { ascending: false });
            break;
          case 'oldest':
            query = query.order('created_at', { ascending: true });
            break;
          case 'name_asc':
            query = query.order('name', { ascending: true });
            break;
          default:
            query = query.order('is_featured', { ascending: false }).order('id', { ascending: false });
        }

        const { data, error } = await query;
        if (error) throw error;
        return res.status(200).json(data || []);
      }

      const admin = await verifyAdmin(req);
      if (!admin) return res.status(401).json({ error: 'Admin access required' });

      if (req.method === 'POST') {
        const body = req.body;
        if (!body.name || body.price === undefined) {
          return res.status(400).json({ error: 'Name and price are required' });
        }
        const slug = (body.slug || body.name)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '') + '-' + Math.floor(Math.random() * 1000);
        const payload = {
          name: body.name.trim(),
          slug,
          category_id: body.category_id ? Number(body.category_id) : null,
          brand_id: body.brand_id ? Number(body.brand_id) : null,
          price: Number(body.price),
          compare_at_price: body.compare_at_price ? Number(body.compare_at_price) : null,
          sku: body.sku || `HY-${Date.now().toString().slice(-5)}`,
          stock: Number(body.stock ?? 0),
          material: body.material || 'Stainless Steel / Brass Base',
          plating: body.plating || '18k Champagne Gold Plated',
          dimensions: body.dimensions || '',
          care_instructions: body.care_instructions || 'Store in the provided pouch away from perfume and moisture.',
          description: body.description || '',
          images: Array.isArray(body.images) && body.images.length > 0 ? body.images : ['/images/cat-necklaces.webp'],
          is_featured: Boolean(body.is_featured),
          is_new: Boolean(body.is_new),
          is_bestseller: Boolean(body.is_bestseller),
          is_active: body.is_active !== false,
        };
        const { data, error } = await supabase
          .from('products')
          .insert(payload)
          .select('*, categories(id, name, slug), brands(id, name, slug, origin_note)')
          .single();
        if (error) throw error;
        return res.status(201).json(data);
      }

      if (req.method === 'PUT') {
        const { id, ...updates } = req.body;
        if (!id) return res.status(400).json({ error: 'Product id is required' });
        const allowed = {};
        if (updates.name !== undefined) allowed.name = updates.name.trim();
        if (updates.category_id !== undefined) allowed.category_id = updates.category_id ? Number(updates.category_id) : null;
        if (updates.brand_id !== undefined) allowed.brand_id = updates.brand_id ? Number(updates.brand_id) : null;
        if (updates.price !== undefined) allowed.price = Number(updates.price);
        if (updates.compare_at_price !== undefined) allowed.compare_at_price = updates.compare_at_price ? Number(updates.compare_at_price) : null;
        if (updates.sku !== undefined) allowed.sku = updates.sku;
        if (updates.stock !== undefined) allowed.stock = Math.max(0, Number(updates.stock));
        if (updates.material !== undefined) allowed.material = updates.material;
        if (updates.plating !== undefined) allowed.plating = updates.plating;
        if (updates.dimensions !== undefined) allowed.dimensions = updates.dimensions;
        if (updates.care_instructions !== undefined) allowed.care_instructions = updates.care_instructions;
        if (updates.description !== undefined) allowed.description = updates.description;
        if (updates.images !== undefined) allowed.images = updates.images;
        if (updates.is_featured !== undefined) allowed.is_featured = Boolean(updates.is_featured);
        if (updates.is_new !== undefined) allowed.is_new = Boolean(updates.is_new);
        if (updates.is_bestseller !== undefined) allowed.is_bestseller = Boolean(updates.is_bestseller);
        if (updates.is_active !== undefined) allowed.is_active = Boolean(updates.is_active);

        const { data, error } = await supabase
          .from('products')
          .update(allowed)
          .eq('id', Number(id))
          .select('*, categories(id, name, slug), brands(id, name, slug, origin_note)')
          .single();
        if (error) throw error;
        return res.status(200).json(data);
      }

      if (req.method === 'DELETE') {
        const { id } = req.body;
        if (!id) return res.status(400).json({ error: 'Product id is required' });
        const { error } = await supabase.from('products').delete().eq('id', Number(id));
        if (error) throw error;
        return res.status(200).json({ ok: true });
      }
    }

    return res.status(405).json({ error: 'Method or resource not allowed' });
  } catch (err) {
    console.error('Catalog API error:', err);
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
}
