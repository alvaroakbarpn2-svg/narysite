import { Share2, UserRound } from 'lucide-react';
import { SiDiscord, SiInstagram, SiTelegram, SiTiktok, SiWhatsapp, SiYoutube } from 'react-icons/si';
import type { IconType } from 'react-icons';
import type { Profile, SocialKey } from '../types';

export const SOCIALS: Record<SocialKey, [string, IconType, string]> = {
  instagram: ['Instagram', SiInstagram, '#E4405F'], tiktok: ['TikTok', SiTiktok, '#000000'], youtube: ['YouTube', SiYoutube, '#FF0000'],
  whatsapp: ['WhatsApp', SiWhatsapp, '#25D366'], discord: ['Discord', SiDiscord, '#5865F2'], telegram: ['Telegram', SiTelegram, '#26A5E4'],
};
const BG = { aurora: 'linear-gradient(160deg,#e4d9ff,#cfe8ff 50%,#f8dcff)', snow: '#f8f8ff', night: 'linear-gradient(160deg,#17123a,#33256b)' };
const safe = (u: string) => (/^(https?:\/\/|mailto:|tel:)/i.test(u) ? u : `https://${u}`);
const readable = (hex: string) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150 ? '#17123a' : '#fff'; };

export async function share(username: string) {
  const url = `${location.origin}/${username}`;
  try {
    if (navigator.share) await navigator.share({ title: 'Nàrysite', url });
    else { await navigator.clipboard.writeText(url); alert('Link disalin.'); }
  } catch { /* dibatalkan pengguna */ }
}

export default function ProfileView({ p, full }: { p: Profile; full?: boolean }) {
  const background = p.theme === 'custom' ? p.bg : BG[p.theme];
  const dark = p.theme === 'night' || (p.theme === 'custom' && readable(p.bg) === '#fff');
  return (
    <div className={`flex flex-col items-center px-4 py-8 ${full ? 'min-h-screen' : 'min-h-[36rem] rounded-[28px]'}`} style={{ background, fontFamily: `'${p.font}', sans-serif`, color: dark ? '#fff' : '#201a45' }}>
      <div className="flex w-full max-w-md flex-1 flex-col items-center gap-4 text-center">
        <button className="glass self-end !rounded-full p-3 text-[#201a45]" aria-label="Bagikan profil" onClick={() => share(p.username)}><Share2 size={18} /></button>
        {p.photo ? <img src={p.photo} alt={p.name} className="size-24 rounded-full border-4 border-white object-cover" /> : <div className="glass flex size-24 items-center justify-center !rounded-full text-[#5a48e8]"><UserRound size={40} /></div>}
        <h1 className="break-words text-2xl font-bold">{p.name}</h1>
        <p className="max-w-full whitespace-pre-line break-words">{p.bio}</p>
        <div className="flex flex-wrap justify-center gap-3">
          {(Object.keys(SOCIALS) as SocialKey[]).filter((k) => p.socials[k]).map((k) => { const [label, Icon, color] = SOCIALS[k]; return <a key={k} href={safe(p.socials[k]!)} target="_blank" rel="noopener noreferrer" aria-label={label} className="glass !rounded-full p-3"><Icon size={20} color={color} /></a>; })}
        </div>
        {p.links.filter((l) => l.title && l.url).map((l) => <a key={l.id} href={safe(l.url)} target="_blank" rel="noopener noreferrer" className="btn w-full break-all py-4 shadow-lg ring-1 ring-white/60" style={{ background: p.button, color: readable(p.button) }}>{l.title}</a>)}
      </div>
      <a href="/" className="mt-8 text-xs opacity-70">Nàrysite</a>
    </div>
  );
}
