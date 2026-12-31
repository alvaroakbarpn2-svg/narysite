import { useState } from 'react';
import ProfileView from './ProfileView';
import { ANIM, LEVEL_LABEL, TEMPLATES, type Template } from '../services/templates';
import type { Profile } from '../types';

const sample = (t: Template): Profile => ({
  username: 'namakamu', name: 'Nama Kamu', bio: 'Contoh bio singkat buat lihat template ini.', photo: '', pro: true,
  links: ['Instagram', 'TikTok', 'WhatsApp'].map((x) => ({ id: x, title: x, url: 'https://example.com' })),
  socials: {}, theme: t.id, bg: '#ede9fe', button: t.button, font: t.font, shape: t.shape,
});

export default function TemplateStore({ p, set }: { p: Profile; set: (patch: Partial<Profile>) => void }) {
  const [q, setQ] = useState('');
  const [kind, setKind] = useState('semua');
  const list = TEMPLATES.filter((t) => t.label.toLowerCase().includes(q.toLowerCase()) && (kind === 'semua' || (kind === 'gratis' ? !t.pro : kind === 'pro' ? !!t.pro : ANIM[t.id]?.[0] === kind)));
  return (
    <div className="grid gap-3">
      <input className="field" placeholder="Cari template" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="flex flex-wrap gap-2">{['semua', 'gratis', 'pro', 'none', 'basic', 'full'].map((k) => <button key={k} className={`btn capitalize ${kind === k ? 'primary' : 'glass'}`} onClick={() => setKind(k)}>{k in LEVEL_LABEL ? LEVEL_LABEL[k as keyof typeof LEVEL_LABEL] : k}</button>)}</div>
      <div className="grid grid-cols-2 gap-3">
        {list.map((t) => (
          <div key={t.id} className={`glass grid content-between gap-2 p-2 ${p.theme === t.id ? 'ring-4 ring-[#5a48e8]' : ''}`}>
            <div className="still pointer-events-none h-64 overflow-hidden rounded-2xl" aria-hidden><div style={{ zoom: 0.45 }}><ProfileView p={sample(t)} /></div></div>
            <b className="text-center text-xs">{t.label}{t.pro ? ' · Pro' : ''}<br /><small>{LEVEL_LABEL[ANIM[t.id]?.[0] ?? 'none']}</small></b>
            <button className="btn primary text-xs" disabled={t.pro && !p.pro} onClick={() => set({ theme: t.id, button: t.button, font: t.font, shape: t.shape, wallpaper: 'template', header: t.hero ? 'hero' : 'klasik' })}>{t.pro && !p.pro ? 'Khusus Pro' : p.theme === t.id ? 'Digunakan' : 'Gunakan'}</button>
          </div>
        ))}
      </div>
    </div>
  );
}
