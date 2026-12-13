// Vercel serverless function: checks the Supabase login, then asks Claude.
// Needs one Environment Variable in Vercel: ANTHROPIC_API_KEY
// Optional: CLAUDE_MODEL (default claude-haiku-5-5). Supabase values default to the public ones in config.js.
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { ANTHROPIC_API_KEY, CLAUDE_MODEL } = process.env;
  const SUPABASE_URL = process.env.SUPABASE_URL || 'https://eyumaytsdcpmlijtsrxx.supabase.co';
  const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV5dW1heXRzZGNwbWxpanRzcnh4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcxMzMyODEsImV4cCI6MjExMjcwOTI4MX0.qpwKk_Vhovqegt9kkEGDgOZB00POt_8PGFFV_--uXyc';
  if (!ANTHROPIC_API_KEY || !SUPABASE_URL || !SUPABASE_ANON_KEY)
    return res.status(500).json({ error: 'Add ANTHROPIC_API_KEY in Vercel → Settings → Environment Variables, then redeploy.' });

  // Only signed-in users of your site can use your Claude credits.
  const auth = req.headers.authorization || '';
  const who = await fetch(SUPABASE_URL.replace(/\/$/, '') + '/auth/v1/user', {
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: auth },
  });
  if (!who.ok) return res.status(401).json({ error: 'Please sign in again.' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  const prompt = body && body.prompt;
  const files = Array.isArray(body && body.files) ? body.files.slice(0, 2) : [];
  if (typeof prompt !== 'string' || !prompt || prompt.length > 6000)
    return res.status(400).json({ error: 'Bad request' });

  const content = files
    .filter(f => f && typeof f.data === 'string')
    .map(f => f.type === 'application/pdf'
      ? { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: f.data } }
      : { type: 'image', source: { type: 'base64', media_type: f.type || 'image/jpeg', data: f.data } });
  content.push({ type: 'text', text: prompt });

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: CLAUDE_MODEL || 'claude-haiku-5-5',
        max_tokens: 1024,
        messages: [{ role: 'user', content }],
      }),
    });
    const j = await r.json();
    if (!r.ok) return res.status(r.status === 429 ? 429 : 502).json({ error: (j.error && j.error.message) || 'Claude error' });
    const text = (j.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
    return res.status(200).json({ text });
  } catch (e) {
    return res.status(502).json({ error: 'Could not reach Claude.' });
  }
};
