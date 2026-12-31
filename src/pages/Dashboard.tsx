import { useEffect, useState, type ChangeEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { signOut, type User } from 'firebase/auth';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { ArrowDown, ArrowUp, Copy, LogOut, Plus, Share2, Trash2 } from 'lucide-react';
import { api, auth, db } from '../services/firebase';
import ProfileView, { share, SOCIALS } from '../components/ProfileView';
import { TEMPLATES } from '../services/templates';
import { readStats } from '../services/stats';
import { downloadQr, exportEmails } from '../services/tools';
import type { LinkItem, Profile, SocialKey } from '../types';

const TYPES = { link: ['Link', 'https://...'], header: ['Judul kelompok', ''], embed: ['Video/musik', 'Link YouTube atau Spotify'], faq: ['FAQ', 'Jawaban'], map: ['Peta', 'Alamat lokasi'], promo: ['Kode promo', 'Kode'], event: ['Acara', 'Link tiket/info'], quote: ['Ulasan', 'Isi ulasan'] } as const;

export default function Dashboard({ user, loading }: { user: User | null; loading: boolean }) {
  const [p, setP] = useState<Profile | null>(null);
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');
  const [stats, setStats] = useState<Record<string, number>>({});
  useEffect(() => {
    if (!user || !db) return;
    readStats(user.uid).then(setStats).catch(() => {});
    getDoc(doc(db, 'profiles', user.uid)).then((s) => { const d = s.data() as Profile | undefined; if (d) { setP(d); setName(d.username); } else setMsg('Profil tidak ditemukan.'); }).catch(() => setMsg('Gagal memuat profil.'));
  }, [user]);
  if (!loading && !user) return <Navigate to="/masuk" replace />;
  if (!p || !user) return <p className="p-10 text-center">{msg || 'Memuat...'}</p>;

  const set = (patch: Partial<Profile>) => { setP({ ...p, ...patch }); setMsg('Ada perubahan yang belum disimpan.'); };
  const setLink = (id: string, patch: Partial<LinkItem>) => set({ links: p.links.map((l) => (l.id === id ? { ...l, ...patch } : l)) });
  const move = (i: number, d: number) => { const links = [...p.links]; [links[i], links[i + d]] = [links[i + d], links[i]]; set({ links }); };
  const save = async () => {
    setMsg('Menyimpan...');
    try {
      const { username, pro, ...data } = p;
      await updateDoc(doc(db!, 'profiles', user.uid), data);
      if (name !== username) { await api('rename', { username: name, idToken: await user.getIdToken() }); setP({ ...p, username: name }); }
      setMsg('Tersimpan.');
    } catch (e) { setMsg((e as Error).message); }
  };
  const upload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const img = await createImageBitmap(file), c = document.createElement('canvas');
      const s = Math.min(img.width, img.height);
      c.width = c.height = 256;
      c.getContext('2d')!.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 256, 256);
      set({ photo: c.toDataURL('image/jpeg', 0.82) });
    } catch { setMsg('Gambar tidak dapat dibaca.'); }
  };
  const copy = () => navigator.clipboard.writeText(`${location.origin}/${p.username}`).then(() => setMsg('Link disalin.'), () => setMsg(`${location.origin}/${p.username}`));

  return (
    <main className="mx-auto grid max-w-5xl gap-4 p-3 lg:grid-cols-2">
      <section className="grid content-start gap-4">
        <div className="glass flex flex-wrap gap-2 p-4 text-sm">
          <button className="btn glass" onClick={copy}><Copy size={16} />Salin link</button>
          <button className="btn glass" onClick={() => share(p.username)}><Share2 size={16} />Bagikan</button>
          <button className="btn glass" onClick={() => downloadQr(p.username)}>Unduh QR</button>
          <button className="btn glass" onClick={() => exportEmails(user.uid).catch(() => setMsg('Gagal ekspor. Cek Firestore Rules.'))}>Ekspor email</button>
          <label className="w-full"><input type="checkbox" checked={!!p.collect} onChange={(e) => set({ collect: e.target.checked })} /> Tampilkan form kumpulkan email (lalu Simpan)</label>
          <button className="btn glass" onClick={() => signOut(auth!)}><LogOut size={16} />Logout</button>
        </div>
        <div className="glass grid gap-2 p-5 text-sm">
          <h2 className="text-base font-bold">{p.pro ? 'Paket Pro aktif' : 'Paket Gratis'}</h2>
          <p>{stats.view ?? 0} kunjungan, {Object.entries(stats).reduce((a, [k, n]) => (k === 'view' ? a : a + n), 0)} klik</p>
          {!p.pro && <><p>Pro membuka 5 template tambahan, jadwal dan sorot link, statistik per link, serta tanpa branding.</p>
            {import.meta.env.VITE_ADMIN_WA
              ? <a className="btn primary" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${import.meta.env.VITE_ADMIN_WA}?text=${encodeURIComponent(`Halo, saya mau Pro Nàrysite untuk username ${p.username}`)}`}>Upgrade ke Pro</a>
              : <p>Hubungi admin untuk upgrade.</p>}</>}
        </div>
        <div className="glass grid gap-3 p-5">
          <h2 className="font-bold">Profil</h2>
          <label className="text-sm">Foto profil<input type="file" accept="image/*" className="field" onChange={upload} /></label>
          <label className="text-sm">Nama<input className="field" maxLength={60} value={p.name} onChange={(e) => set({ name: e.target.value })} /></label>
          <label className="text-sm">Username<input className="field" maxLength={20} value={name} onChange={(e) => { setName(e.target.value.toLowerCase()); set({}); }} /></label>
          <label className="text-sm">Bio<textarea className="field" maxLength={200} value={p.bio} onChange={(e) => set({ bio: e.target.value })} /></label>
        </div>
        <div className="glass grid gap-3 p-5">
          <h2 className="font-bold">Link</h2>
          {p.links.map((l, i) => (
            <div key={l.id} className="grid gap-2 rounded-2xl bg-white/50 p-3">
              <select className="field" aria-label="Jenis blok" value={l.type ?? 'link'} onChange={(e) => setLink(l.id, { type: e.target.value as LinkItem['type'] })}>{Object.entries(TYPES).map(([k, [label]]) => <option key={k} value={k}>{label}</option>)}</select>
              <input className="field" placeholder="Judul" value={l.title} onChange={(e) => setLink(l.id, { title: e.target.value })} />
              {l.type !== 'header' && <input className="field" placeholder={TYPES[l.type ?? 'link'][1]} value={l.url} onChange={(e) => setLink(l.id, { url: e.target.value })} />}
              {l.type === 'event' && <input type="date" aria-label="Tanggal acara" className="field" value={l.date ?? ''} onChange={(e) => setLink(l.id, { date: e.target.value })} />}
              {(!l.type || l.type === 'link') && <div className="flex gap-4 text-sm"><label><input type="checkbox" checked={!!l.sensitive} onChange={(e) => setLink(l.id, { sensitive: e.target.checked })} /> Sensitif</label><label><input type="checkbox" checked={!!l.redirect} onChange={(e) => setLink(l.id, { redirect: e.target.checked })} /> Redirect ke sini</label></div>}
              {p.pro && <div className="grid gap-1 text-sm">
                <label><input type="checkbox" checked={!!l.featured} onChange={(e) => setLink(l.id, { featured: e.target.checked })} /> Sorot link</label>
                <label>Mulai tampil<input type="datetime-local" className="field" value={l.start ?? ''} onChange={(e) => setLink(l.id, { start: e.target.value })} /></label>
                <label>Berhenti tampil<input type="datetime-local" className="field" value={l.end ?? ''} onChange={(e) => setLink(l.id, { end: e.target.value })} /></label>
                <span>{stats[l.id] ?? 0} klik</span>
              </div>}
              <div className="flex items-center justify-end">
                <label className="mr-auto text-sm"><input type="checkbox" checked={!l.hidden} onChange={(e) => setLink(l.id, { hidden: !e.target.checked })} /> Tampilkan</label>
                <button className="btn" aria-label="Naikkan" disabled={!i} onClick={() => move(i, -1)}><ArrowUp size={18} /></button>
                <button className="btn" aria-label="Turunkan" disabled={i === p.links.length - 1} onClick={() => move(i, 1)}><ArrowDown size={18} /></button>
                <button className="btn" aria-label="Hapus" onClick={() => set({ links: p.links.filter((x) => x.id !== l.id) })}><Trash2 size={18} /></button>
              </div>
            </div>
          ))}
          <button className="btn glass" disabled={p.links.length >= 30} onClick={() => set({ links: [...p.links, { id: crypto.randomUUID(), title: '', url: '' }] })}><Plus size={18} />Tambah link</button>
        </div>
        <div className="glass grid gap-2 p-5">
          <h2 className="font-bold">Media sosial (URL lengkap)</h2>
          {(Object.keys(SOCIALS) as SocialKey[]).map((k) => { const [label, Icon, color] = SOCIALS[k]; return <label key={k} className="flex items-center gap-3"><Icon color={color} size={22} /><input className="field" placeholder={label} aria-label={label} value={p.socials[k] ?? ''} onChange={(e) => set({ socials: { ...p.socials, [k]: e.target.value } })} /></label>; })}
        </div>
        <div className="glass grid gap-3 p-5 text-sm">
          <h2 className="text-base font-bold">Tampilan</h2>
          <div className="grid grid-cols-4 gap-2">
            {TEMPLATES.map((t) => <button key={t.id} disabled={t.pro && !p.pro} aria-pressed={p.theme === t.id} onClick={() => set({ theme: t.id, button: t.button, font: t.font, shape: t.shape })} className={`grid gap-1 text-center text-xs disabled:opacity-50 ${p.theme === t.id ? 'font-bold' : ''}`}>
              <span className={`flex h-20 items-end rounded-xl p-2 ${p.theme === t.id ? 'ring-4 ring-[#6d5dfc]' : 'ring-1 ring-black/10'}`} style={{ background: t.bg }}><span className="h-3 w-full rounded-full" style={{ background: t.button }} /></span>{t.label}{t.pro ? ' (Pro)' : ''}</button>)}
          </div>
          <label>Bentuk tombol<select className="field" value={p.shape ?? 'pill'} onChange={(e) => set({ shape: e.target.value as Profile['shape'] })}><option value="pill">Pil</option><option value="round">Membulat</option><option value="square">Kotak</option><option value="outline">Garis</option></select></label>
          <label><input type="checkbox" disabled={!p.pro} checked={!!p.hideBrand} onChange={(e) => set({ hideBrand: e.target.checked })} /> Sembunyikan branding Nàrysite (Pro)</label>
          <label className="flex justify-between">Warna background<input type="color" value={p.bg} onChange={(e) => set({ bg: e.target.value, theme: 'custom' })} /></label>
          <label className="flex justify-between">Warna tombol<input type="color" value={p.button} onChange={(e) => set({ button: e.target.value })} /></label>
          <label>Font<select className="field" value={p.font} onChange={(e) => set({ font: e.target.value })}>{['Poppins', 'Inter', 'Playfair Display', 'Space Grotesk'].map((x) => <option key={x}>{x}</option>)}</select></label>
        </div>
        <div className="glass sticky bottom-2 z-10 flex items-center justify-between gap-3 p-3">
          <p role="status" className="text-sm">{msg}</p><button className="btn primary" onClick={save}>Simpan</button>
        </div>
      </section>
      <aside className="lg:sticky lg:top-20 lg:self-start"><h2 className="mb-2 font-bold">Live preview</h2><ProfileView p={p} /></aside>
    </main>
  );
}
