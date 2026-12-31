import { ImageResponse } from '@vercel/og';
import { findProfile } from './_profile.js';

const el = (type: string, style: object, children?: unknown, extra: object = {}) => ({ type, props: { style: { display: 'flex', ...style }, children, ...extra } });

export async function GET(request: Request) {
  const p = await findProfile(new URL(request.url).searchParams.get('u') ?? '');
  if (!p) return new Response('Tidak ditemukan', { status: 404 });
  const avatar = p.photo?.startsWith('data:image/')
    ? el('img', { width: 320, height: 320, borderRadius: 160, objectFit: 'cover' }, undefined, { src: p.photo, width: 320, height: 320 })
    : el('div', { width: 320, height: 320, borderRadius: 160, background: '#000', alignItems: 'center', justifyContent: 'center', fontSize: 140 }, p.name.slice(0, 1).toUpperCase());
  const card = el('div', { width: '100%', height: '100%', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#2d2d2d', color: '#fff' }, [
    avatar,
    el('div', { fontSize: 68, marginTop: 40 }, p.name),
    el('div', { fontSize: 46, marginTop: 8, alignItems: 'center' }, [
      el('div', { width: 46, height: 46, borderRadius: 14, background: '#6d5dfc', alignItems: 'center', justifyContent: 'center', fontSize: 30, marginRight: 10 }, 'N'),
      `/${p.username}`,
    ]),
  ]);
  return new ImageResponse(card as never, { width: 1200, height: 630 });
}
