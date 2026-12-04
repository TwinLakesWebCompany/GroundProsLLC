const allowedOrigins = new Set(['https://twinlakeswebcompany.github.io', 'https://groundprosky.com', 'https://www.groundprosky.com']);
const pages = new Set(['home','snow','about','privacy','terms','404']);
const services = new Set(['Lawn maintenance','Irrigation','Landscape installation','Snow and ice management','Commercial sweeping','Pressure washing','Porter services','Parking lot maintenance','Multiple services']);
export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const path = new URL(request.url).pathname;
    if (!allowedOrigins.has(origin)) return new Response(null, {status:403});
    const headers = {'Access-Control-Allow-Origin':origin, 'Vary':'Origin', 'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
    const reply = (status, accepted = false) => Response.json({accepted}, {status, headers});
    if (request.method !== 'POST') return reply(405);
    if (path !== '/proposal' && path !== '/view') return reply(404);
    const key = request.headers.get('CF-Connecting-IP');
    const limit = path === '/view' ? env.VIEW_LIMIT : env.FORM_LIMIT;
    if (!(await limit.limit({key:key || 'unknown'})).success) return reply(429);
    const maximum = path === '/view' ? 16 : 16384;
    const reader = request.body?.getReader();
    if (!reader) return reply(400);
    const chunks = [];
    let size = 0;
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      size += value.length;
      if (size > maximum) { await reader.cancel(); return reply(413); }
      chunks.push(value);
    }
    const body = await new Blob(chunks).text();
    if (path === '/view') {
      if (!pages.has(body)) return reply(400);
      await env.COUNTS.prepare("INSERT INTO page_views(day,page,views) VALUES(date('now'),?,1) ON CONFLICT(day,page) DO UPDATE SET views=views+1").bind(body).run();
      return new Response(null,{status:204,headers});
    }
    if (!request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded')) return reply(415);
    const data = new URLSearchParams(body);
    const read = name => (data.get(name) || '').trim();
    const name = read('name'), email = read('email'), phone = read('phone'), city = read('city'), service = read('service'), details = read('details');
    if (read('website') || !name || name.length > 100 || !city || city.length > 120 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
      !/^[+\d().\s-]{7,30}$/.test(phone) || phone.replace(/\D/g,'').length < 7 ||
      !services.has(service) || details.length > 1800) return reply(422);
    const reference = crypto.randomUUID();
    await env.INQUIRIES.prepare("INSERT INTO proposals(id, created_at, name, email, phone, city, service, details) VALUES (?,datetime('now'),?,?,?,?,?,?)")
      .bind(reference,name,email,phone,city,service,details).run();
    try {
      const result = await fetch('https://api.web3forms.com/submit', {
        method:'POST', headers:{'Content-Type':'application/json','Accept':'application/json'},
        body:JSON.stringify({access_key:env.FORM_KEY,subject:'Ground Pros proposal request',name,email,phone,city,service,message:details}),
        signal:AbortSignal.timeout(14000)
      });
      if (result.ok && (await result.json()).success === true) await env.INQUIRIES.prepare('UPDATE proposals SET relay_accepted=1 WHERE id=?').bind(reference).run();
    } catch { /* Staff can still retrieve the saved request in the private intake database. */ }
    return Response.json({accepted:true,reference},{status:201,headers});
  }
};
