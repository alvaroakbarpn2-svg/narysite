import type { LinkItem } from '../types';

export function embedUrl(u: string) {
  const yt = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/))([\w-]{11})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const sp = u.match(/open\.spotify\.com\/(?:intl-\w+\/)?(track|album|playlist|episode|show)\/(\w+)/);
  return sp ? `https://open.spotify.com/embed/${sp[1]}/${sp[2]}` : null;
}
const card = 'glass w-full break-words p-4 text-[#201a45]';

export default function Block({ l, onClick }: { l: LinkItem; onClick: () => void }) {
  if (l.type === 'header') return <div className="mt-2 grid w-full gap-2">{l.thumb && <img src={l.thumb} alt="" className="aspect-video w-full rounded-3xl object-cover" />}<h2 className="text-lg font-bold">{l.title}</h2></div>;
  if (l.type === 'faq') return <details className={card} onToggle={(e) => e.currentTarget.open && onClick()}><summary className="cursor-pointer font-medium">{l.title}</summary><p className="mt-2 whitespace-pre-line">{l.url}</p></details>;
  if (l.type === 'quote') return <blockquote className={card}>“{l.url}”<footer className="mt-1 text-sm font-medium">{l.title}</footer></blockquote>;
  if (l.type === 'promo') return <button className={card} onClick={() => { onClick(); navigator.clipboard.writeText(l.url).then(() => alert('Kode disalin.'), () => alert(l.url)); }}>{l.title}<br /><b>{l.url}</b><br /><small>Ketuk untuk menyalin</small></button>;
  const src = l.type === 'map' ? `https://maps.google.com/maps?q=${encodeURIComponent(l.url)}&output=embed` : embedUrl(l.url);
  return src ? <figure className={card}><figcaption className="mb-2 font-medium">{l.title}</figcaption><iframe title={l.title} src={src} loading="lazy" allow="encrypted-media; fullscreen" className="h-48 w-full rounded-2xl" /></figure> : null;
}
