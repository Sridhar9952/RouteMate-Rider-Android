const json = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra },
});

function cors(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(x => x.trim()).filter(Boolean);
  const headers = new Headers({ 'Vary': 'Origin', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Authorization' });
  if (allowed.includes(origin)) headers.set('Access-Control-Allow-Origin', origin);
  return headers;
}

async function sbFetch(env, path, init = {}) {
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) throw new Error('Supabase server configuration is incomplete.');
  const headers = new Headers(init.headers || {});
  headers.set('apikey', env.SUPABASE_PUBLISHABLE_KEY);
  headers.set('Authorization', `Bearer ${env.SUPABASE_PUBLISHABLE_KEY}`);
  headers.set('Content-Type', 'application/json');
  const response = await fetch(`${env.SUPABASE_URL.replace(/\\/$/, '')}${path}`, { ...init, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.msg || data.message || data.error_description || 'Supabase request failed.');
  return data;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    const headers = cors(request, env);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    try {
      if (url.pathname === '/api/health' && request.method === 'GET') return json({ ok: true, app: 'RouteMate Rider' }, 200, headers);
      if (url.pathname === '/api/auth/otp' && request.method === 'POST') {
        const body = await request.json();
        const phone = String(body.phone || '').trim();
        if (!/^\\+?[0-9]{10,15}$/.test(phone)) return json({ error: 'Enter a valid phone number.' }, 400, headers);
        const result = await sbFetch(env, '/auth/v1/otp', { method: 'POST', body: JSON.stringify({ phone, create_user: false }) });
        return json({ ok: true, result }, 200, headers);
      }
      if (url.pathname === '/api/auth/verify' && request.method === 'POST') {
        const body = await request.json();
        const phone = String(body.phone || '').trim();
        const token = String(body.token || '').trim();
        if (!/^\\+?[0-9]{10,15}$/.test(phone) || !/^\\d{6}$/.test(token)) return json({ error: 'Phone number or OTP is invalid.' }, 400, headers);
        const result = await sbFetch(env, '/auth/v1/verify', { method: 'POST', body: JSON.stringify({ phone, token, type: 'sms' }) });
        return json({ ok: true, access_token: result.access_token, refresh_token: result.refresh_token, expires_in: result.expires_in, user: result.user }, 200, headers);
      }
      return json({ error: 'Not found' }, 404, headers);
    } catch (error) {
      return json({ error: error.message || 'Request failed.' }, 500, headers);
    }
  }
};
