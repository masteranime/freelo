import webpush from 'npm:web-push@3.6.7';
import { createClient } from 'npm:@supabase/supabase-js@2.49.4';
import nodemailer from 'npm:nodemailer@6.9.16';
import { build, type Job } from './mail.ts';

const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
let cfg: Record<string, string> | null = null;

function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
const reply = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status, headers: { 'Content-Type': 'application/json' } });

async function mail(id: number) {
  const pass = (Deno.env.get('GMAIL_APP_PASSWORD') ?? '').replace(/\s+/g, '');
  if (!pass) return reply({ mailed: false, why: 'not set up' });
  const { data, error } = await sb.rpc('mail_job', { m: id });
  if (error) return reply({ mailed: false, why: 'job' }, 500);
  const job = data as Job | null;
  const letter = job && build(job);
  if (!letter) return reply({ mailed: false, why: 'not needed' });
  const user = job.from || 'freeloglobal@gmail.com';
  const post = nodemailer.createTransport({ host: 'smtp.gmail.com', port: 465, secure: true, auth: { user, pass }, connectionTimeout: 15000, socketTimeout: 20000 });
  try {
    await post.sendMail({ from: { name: 'Freelo', address: user }, to: job.email, ...letter, headers: { 'Auto-Submitted': 'auto-generated' } });
  } catch (e) {
    const x = e as { code?: string; responseCode?: number };
    console.error('mail failed', x.code, x.responseCode);
    return reply({ mailed: false, why: x.code === 'EAUTH' ? 'login' : 'send' }, 502);
  }
  await sb.rpc('mail_sent', { m: id });
  return reply({ mailed: true });
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  if (!cfg) {
    const { data, error } = await sb.rpc('push_config');
    if (error || !data) return new Response('Config error', { status: 500 });
    cfg = data as Record<string, string>;
    webpush.setVapidDetails('mailto:shaheerawan001@gmail.com', cfg.vapid_public, cfg.vapid_private);
  }
  if (!same(req.headers.get('x-push-secret') ?? '', cfg.push_secret)) return new Response('Unauthorized', { status: 401 });
  let body: { user_id?: string; title?: string; body?: string; url?: string; mail?: number };
  try { body = await req.json(); } catch { return new Response('Bad request', { status: 400 }); }
  if (body.mail !== undefined) {
    const id = Number(body.mail);
    return Number.isSafeInteger(id) && id > 0 ? await mail(id) : new Response('Bad request', { status: 400 });
  }
  const uid = String(body.user_id ?? '');
  if (!/^[0-9a-f-]{36}$/.test(uid)) return new Response('Bad request', { status: 400 });
  const url = String(body.url ?? '/');
  const payload = JSON.stringify({
    title: String(body.title ?? 'Freelo').slice(0, 80),
    body: String(body.body ?? '').slice(0, 140),
    url: url.startsWith('/') && !url.startsWith('//') ? url : '/',
  });
  const { data: subs } = await sb.from('push_subs').select('id, endpoint, p256dh, auth').eq('user_id', uid).limit(10);
  let sent = 0;
  for (const s of subs ?? []) {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 86400, urgency: 'high' });
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await sb.from('push_subs').delete().eq('id', s.id);
    }
  }
  return reply({ sent });
});
