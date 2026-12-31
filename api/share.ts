import { findProfile } from './_profile.js';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

// Hanya untuk bot pratinjau link (WhatsApp, Telegram, dll.).
export async function GET(request: Request) {
  const url = new URL(request.url);
  const host = request.headers.get('x-forwarded-host') ?? url.host;
  const p = await findProfile(url.searchParams.get('u') ?? '').catch(() => null);
  const origin = `https://${host}`;
  const title = p ? `${p.name} Official | Nàrysite` : 'Nàrysite: Your Digital Space';
  const desc = p?.bio || 'Satu profil untuk semua linkmu.';
  const image = p ? `${origin}/api/og?u=${p.username}&t=${Math.floor(Date.now() / 3_600_000)}` : `${origin}/banner.jpg`;
  const meta = { 'og:title': title, 'og:description': desc, 'og:image': image, 'og:url': p ? `${origin}/${p.username}` : origin, 'og:type': 'website', 'twitter:card': 'summary_large_image' };
  return new Response(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title>${Object.entries(meta).map(([k, v]) => `<meta property="${k}" content="${esc(v)}">`).join('')}</head><body></body></html>`, { headers: { 'content-type': 'text/html; charset=utf-8' } });
}
