import { BadgeCheck, Share2, UserRound } from 'lucide-react';
import { SiDiscord, SiInstagram, SiTelegram, SiTiktok, SiWhatsapp, SiYoutube } from 'react-icons/si';
import type { IconType } from 'react-icons';
import Block, { embedUrl } from './Block';
import { ANIM, TEMPLATES } from '../services/templates';
import type { LinkItem, Profile, SocialKey } from '../types';

export const SOCIALS: Record<SocialKey, [string, IconType, string]> = {
  instagram: ['Instagram', SiInstagram, '#E4405F'], tiktok: ['TikTok', SiTiktok, '#000000'], youtube: ['YouTube', SiYoutube, '#FF0000'],
  whatsapp: ['WhatsApp', SiWhatsapp, '#25D366'], discord: ['Discord', SiDiscord, '#5865F2'], telegram: ['Telegram', SiTelegram, '#26A5E4'],
};
export const safe = (u: string) => (/^(https?:\/\/|mailto:|tel:)/i.test(u) ? u : `https://${u}`);
const readable = (hex: string) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150 ? '#17123a' : '#fff'; };

export async function share(username: string) {
  const url = `${location.origin}/${username}`;
  try {
    if (navigator.share) await navigator.share({ title: 'Nàrysite', url });
    else { await navigator.clipboard.writeText(url); alert('Link disalin.'); }
  } catch { /* dibatalkan pengguna */ }
}

function saveContact(p: Profile) {
  const clean = (s: string) => s.replace(/[\r\n;,\\]/g, ' ');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([`BEGIN:VCARD\r\nVERSION:3.0\r\nFN:${clean(p.name)}\r\nURL:${location.origin}/${p.username}\r\nEND:VCARD`], { type: 'text/vcard' }));
  a.download = `${p.username}.vcf`;
  a.click();
}

export default function ProfileView({ p, full, onClick }: { p: Profile; full?: boolean; onClick?: (id: string) => void }) {
  const t = TEMPLATES.find((x) => x.id === p.theme && (p.pro || !x.pro));
  const base = p.theme === 'custom' ? p.bg : (t ?? TEMPLATES[0]).bg;
  const wall = p.wallpaper ?? 'template';
  const patterns = { grid: 'linear-gradient(#ffffff80 1px,transparent 1px) 0 0/28px 28px,linear-gradient(90deg,#ffffff80 1px,transparent 1px) 0 0/28px 28px', dots: 'radial-gradient(#ffffffaa 2px,transparent 3px) 0 0/22px 22px', stripes: 'repeating-linear-gradient(45deg,#ffffff55 0 8px,transparent 8px 22px)' };
  const background = wall === 'gradient' ? `linear-gradient(180deg,${p.bg},#201a45)` : wall === 'pattern' ? `${patterns[p.pattern ?? 'grid']},${base}` : wall === 'image' && p.wallImage ? `linear-gradient(#0007,#0007),url(${p.wallImage}) center/cover` : wall === 'blur' ? '#201a45' : base;
  const layout = p.photo ? p.header ?? 'klasik' : 'klasik';
  const shape = p.shape ?? 'pill';
  const [level, fx] = ANIM[t?.id ?? ''] ?? ['none', ''];
  const local = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  const visible = (l: LinkItem) => l.title && (l.url || l.type === 'header') && !l.hidden && (!p.pro || ((!l.start || l.start <= local) && (!l.end || l.end >= local)));
  const dark = wall === 'gradient' || wall === 'blur' || (wall === 'image' && !!p.wallImage) || !!t?.dark || (p.theme === 'custom' && readable(p.bg) === '#fff');
  return (
    <div className={`skin-${t?.id ?? 'custom'} anim-${level} fx-${fx} ${t?.art ? 'has-art' : ''} relative isolate flex flex-col items-center overflow-hidden px-4 py-8 ${full ? 'min-h-screen' : 'min-h-[36rem] rounded-[28px]'}`} style={{ background, fontFamily: `'${p.font}', sans-serif`, color: dark ? '#fff' : '#201a45' }}>
      {wall === 'blur' && p.photo && <div aria-hidden className="absolute -inset-10 -z-10 opacity-70 blur-2xl" style={{ background: `url(${p.photo}) center/cover` }} />}
      {level === 'full' && <div aria-hidden className="fx-layer">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${-i * 0.7}s`, animationDuration: `${6 + (i % 5)}s` }} />)}</div>}
      <div className="p-stack flex w-full max-w-md flex-1 flex-col items-center gap-4 text-center">
        <button className="glass relative z-10 self-end !rounded-full p-3 text-[#201a45]" aria-label="Bagikan profil" onClick={() => share(p.username)}><Share2 size={18} /></button>
         {t?.art ? <img src={t.art} alt="" className="p-art" />
          : layout === 'hero' ? <img src={p.photo} alt={p.name} className="-mt-20 aspect-square w-[calc(100%+2rem)] max-w-none object-cover pointer-events-none [mask-image:linear-gradient(#000_65%,transparent)]" />
          : layout === 'banner' ? <div className="mb-10 h-32 w-full rounded-3xl bg-cover bg-center" style={{ backgroundImage: `url(${p.photo})` }}><img src={p.photo} alt={p.name} className="mx-auto mt-20 size-24 rounded-full border-4 border-white" /></div>
          : p.photo ? <img src={p.photo} alt={p.name} className="p-avatar size-24 rounded-full border-4 border-white object-cover" /> : <div className="glass flex size-24 items-center justify-center !rounded-full text-[#5a48e8]"><UserRound size={40} /></div>}
        <h1 className="p-name break-words text-2xl font-bold">{p.name}{p.verified && <BadgeCheck className="ml-1 inline text-[#3b82f6]" aria-label="Terverifikasi" />}</h1>
        <p className="p-bio max-w-full whitespace-pre-line break-words empty:hidden">{p.bio}</p>
        <div className="flex flex-wrap justify-center gap-3">
          {(Object.keys(SOCIALS) as SocialKey[]).filter((k) => p.socials[k]).map((k) => { const [label, Icon, color] = SOCIALS[k]; return <a key={k} href={safe(p.socials[k]!)} target="_blank" rel="noopener noreferrer" aria-label={label} className="glass !rounded-full p-3"><Icon size={20} color={color} /></a>; })}
        </div>
        {t?.art && <p className="p-label">MY LINKS</p>}
        <div className={`p-links w-full ${t?.grid ? 'grid grid-cols-2 gap-3' : 'flex flex-col gap-4'}`}>
        {p.links.filter(visible).map((l) => (l.type && l.type !== 'link' && l.type !== 'event' && (l.type !== 'embed' || embedUrl(l.url))) ? <Block key={l.id} l={l} onClick={() => onClick?.(l.id)} /> : <a onClick={(e) => { if (l.sensitive && !confirm('Konten sensitif. Lanjutkan?')) e.preventDefault(); else onClick?.(l.id); }} key={l.id} href={safe(l.url)} target="_blank" rel="noopener noreferrer" className={`p-link btn w-full break-all !py-4 ${p.theme === 'liquid' ? 'glass' : ''} ${l.big && l.thumb ? 'flex-col !px-3' : ''} shadow-lg ${p.pro && l.featured ? 'animate-pulse ring-4 ring-white' : ''}`} style={{ borderRadius: { pill: 999, round: 16, square: 4, outline: 999 }[shape], ...(p.theme === 'liquid' ? { color: dark ? '#fff' : '#201a45' } : shape === 'outline' ? { border: `2px solid ${p.button}`, color: dark ? '#fff' : '#201a45' } : { background: p.button, color: readable(p.button) }) }} >{l.thumb && <img src={l.thumb} alt="" className={l.big ? 'aspect-video w-full rounded-2xl object-cover' : 'size-10 rounded-xl object-cover'} />}{l.title}{l.type === 'event' && l.date ? ` (${new Date(l.date).toLocaleDateString('id-ID')})` : ''}</a>)}
        </div>
        <button className="text-sm underline" onClick={() => saveContact(p)}>Simpan kontak</button>
      </div>
      {!(p.pro && p.hideBrand) && <a href="/" className="mt-8 text-xs opacity-70">Nàrysite</a>}
    </div>
  );
}
