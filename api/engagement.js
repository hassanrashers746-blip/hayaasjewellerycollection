import supabase from './db-client.js';

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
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

  const type = req.query.type || 'newsletter';

  try {
    if (type === 'newsletter') {
      if (req.method === 'POST') {
        const email = String(req.body?.email || '').trim().toLowerCase();
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return res.status(400).json({ error: 'Please enter a valid email address.' });
        }
        const { data: existing } = await supabase
          .from('newsletter_subscribers')
          .select('id')
          .eq('email', email)
          .maybeSingle();
        if (existing) {
          return res.status(200).json({ message: 'You are already subscribed to Hayaas updates.', alreadySubscribed: true });
        }
        const { data, error } = await supabase
          .from('newsletter_subscribers')
          .insert({ email })
          .select()
          .single();
        if (error) throw error;
        return res.status(201).json({ message: 'Welcome to Hayaas. Expect early access to our newest arrivals.', subscriber: data });
      }

      if (req.method === 'GET') {
        const admin = await verifyAdmin(req);
        if (!admin) return res.status(401).json({ error: 'Admin access required' });
        const { data, error } = await supabase
          .from('newsletter_subscribers')
          .select('*')
          .order('created_at', { ascending: false });
        if (error) throw error;
        return res.status(200).json(data || []);
      }
    }

    if (type === 'contact') {
      if (req.method === 'POST') {
        const { name, email, phone, subject, message } = req.body || {};
        if (!name || !email || !message) {
          return res.status(400).json({ error: 'Name, email, and message are required.' });
        }
        const { data, error } = await supabase
          .from('contact_messages')
          .insert({
            name: String(name).trim(),
            email: String(email).trim().toLowerCase(),
            phone: phone ? String(phone).trim() : null,
            subject: subject ? String(subject).trim() : 'General Inquiry',
            message: String(message).trim(),
            status: 'new',
          })
          .select()
          .single();
        if (error) throw error;
        return res.status(201).json({ message: 'Thank you for reaching out. Our team will respond shortly.', item: data });
      }

      const admin = await verifyAdmin(req);
      if (!admin) return res.status(401).json({ error: 'Admin access required' });

      if (req.method === 'GET') {
        const { data, error } = await supabase
          .from('contact_messages')
          .select('*')
          .order('created_at', { ascending: false });
        if (error) throw error;
        return res.status(200).json(data || []);
      }

      if (req.method === 'PUT') {
        const { id, status } = req.body;
        const { data, error } = await supabase
          .from('contact_messages')
          .update({ status })
          .eq('id', Number(id))
          .select()
          .single();
        if (error) throw error;
        return res.status(200).json(data);
      }
    }

    return res.status(400).json({ error: 'Invalid type parameter' });
  } catch (err) {
    console.error('Engagement API error:', err);
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
}
