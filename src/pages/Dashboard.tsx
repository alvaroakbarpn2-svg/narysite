import { useEffect, useState, type ChangeEvent, type ReactNode } from 'react';
import gsap from 'gsap';
import { Navigate } from 'react-router-dom';
import { signOut, type User } from 'firebase/auth';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { ArrowDown, ArrowUp, BarChart3, Check, ChevronRight, Contact, Download, Image, LayoutGrid, LogOut, Menu, Palette, PanelBottom, Plus, QrCode, RectangleHorizontal, Share2, Trash2, Type, User as UserIcon, Users, X } from 'lucide-react';
import { api, auth, db } from '../services/firebase';
import ProfileView, { share, SOCIALS } from '../components/ProfileView';
import Card from '../components/Card';
import { TEMPLATES } from '../services/templates';
import { readStats } from '../services/stats';
import { downloadQr, exportEmails } from '../services/tools';
import { readImage } from '../services/image';
import { admin } from '../services/admin';
import { useConfig } from '../services/config';
import { Link } from 'react-router-dom';
import { CreditCard, HelpCircle, KeyRound, Shield } from 'lucide-react';
import { useAnim } from '../animations';
import type { LinkItem, Profile, SocialKey } from '../types';

const TYPES = { link: ['Link', 'https://...'], header: ['Judul koleksi', ''], embed: ['Video/musik', 'Link YouTube atau Spotify'], faq: ['FAQ', 'Jawaban'], map: ['Peta', 'Alamat lokasi'], promo: ['Kode promo', 'Kode'], event: ['Acara', 'Link tiket/info'], quote: ['Ulasan', 'Isi ulasan'] } as const;
const TOOLS = [['tema', 'Tema', LayoutGrid], ['header', 'Header', UserIcon], ['wallpaper', 'Wallpaper', Image], ['teks', 'Teks', Type], ['tombol', 'Tombol', RectangleHorizontal], ['warna', 'Warna', Palette], ['footer', 'Footer', PanelBottom]] as const;
const input = 'field text-sm';
const gray = 'btn glass text-sm';
const box = 'glass p-4';

const Tile = ({ label, on, off, onClick, bg, children }: { label: string; on: boolean; off?: boolean; onClick: () => void; bg?: string; children?: ReactNode }) => (
  <button disabled={off} aria-pressed={on} onClick={onClick} className="grid w-20 shrink-0 gap-1 text-center text-xs disabled:opacity-40">
    <span className={`flex h-20 items-center justify-center rounded-2xl ${on ? 'ring-2 ring-black' : 'ring-1 ring-black/10'}`} style={{ background: bg ?? '#f1f0ee' }}>{children}</span>{label}
  </button>
);

export default function Dashboard({ user, loading }: { user: User | null; loading: boolean }) {
  const [p, setP] = useState<Profile | null>(null);
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');
  const [tab, setTab] = useState('link');
  const [tool, setTool] = useState('');
  const [open, setOpen] = useState('');
  const [picker, setPicker] = useState('');
  const [owner, setOwner] = useState(false);
  const config = useConfig();
  const [stats, setStats] = useState<Record<string, number>>({});
  useEffect(() => {
    if (!user || !db) return;
    admin<{ owner: boolean }>('claim').then((r) => setOwner(r.owner)).catch(() => {});
    readStats(user.uid).then(setStats).catch(() => {});
    const ref = doc(db, 'profiles', user.uid);
    getDoc(ref).then(async (s) => {
      if (s.exists()) return s;
      await api('google', { idToken: await user.getIdToken() });
      return getDoc(ref);
    }).then((s) => { const d = s.data() as Profile | undefined; if (d) { setP({ ...d, pro: !!d.pro && (!d.proUntil || d.proUntil > Date.now()) }); setName(d.username); } else setMsg('Profil tidak ditemukan.'); }).catch((e) => setMsg((e as Error).message || 'Gagal memuat profil.'));
  }, [user]);
  const content = useAnim<HTMLDivElement>((el) => { gsap.from(el.children, { y: 24, opacity: 0, scale: 0.97, duration: 0.45, stagger: 0.06, ease: 'back.out(1.4)', clearProps: 'all' }); }, `${tab}-${!!p}`);
  if (!loading && !user) return <Navigate to="/masuk" replace />;
  if (!p || !user) return <p className="p-10 text-center">{msg || 'Memuat...'}</p>;

  const set = (patch: Partial<Profile>) => { setP({ ...p, ...patch }); setMsg('Belum dipublikasikan'); };
  const setLink = (id: string, patch: Partial<LinkItem>) => set({ links: p.links.map((l) => (l.id === id ? { ...l, ...patch } : l)) });
  const move = (i: number, d: number) => { const links = [...p.links]; [links[i], links[i + d]] = [links[i + d], links[i]]; set({ links }); };
  const add = (type: LinkItem['type']) => { const id = crypto.randomUUID(); set({ links: [{ id, title: '', url: '', type }, ...p.links] }); setOpen(id); };
  const save = async () => {
    setMsg('Menyimpan...');
    try {
      const { username, pro, ...data } = p;
      await updateDoc(doc(db!, 'profiles', user.uid), data);
      if (name !== username) { await api('rename', { username: name, idToken: await user.getIdToken() }); setP({ ...p, username: name }); }
      setMsg('Dipublikasikan');
    } catch (e) { setMsg((e as Error).message); }
  };
  const pick = async (e: ChangeEvent<HTMLInputElement>, width: number, ratio: number, done: (data: string) => void) => {
    const file = e.target.files?.[0];
    if (file) await readImage(file, width, ratio).then(done, () => setMsg('Gambar tidak dapat dibaca.'));
  };
  const publish = <button className="btn bg-[#7c3aed] text-sm text-white" onClick={save}>Publikasikan</button>;
  const colors = (
    <>
      <label className="flex justify-between">Warna latar<input type="color" value={p.bg} onChange={(e) => set({ bg: e.target.value, theme: 'custom' })} /></label>
      <label className="flex justify-between">Warna tombol<input type="color" value={p.button} onChange={(e) => set({ button: e.target.value })} /></label>
    </>
  );
  const photo = <label>Foto profil<input type="file" accept="image/*" className={input} onChange={(e) => pick(e, 600, 1, (v) => set({ photo: v }))} /></label>;

  if (tab === 'desain') return (
    <main className="aurora min-h-screen pb-28">
      <header className="glass sticky top-2 z-20 mx-2 mb-3 flex items-center gap-3 p-3">
        <button aria-label="Tutup" onClick={() => { setTool(''); setTab('link'); }}><X /></button><b>Desain</b>
        <span role="status" className="mr-auto truncate text-xs">{msg}</span>{publish}
      </header>
      <div className={`mx-auto max-w-sm px-3 ${tool ? 'pb-[45vh]' : ''}`}><ProfileView p={p} /></div>
      {tool && (
        <section className="glass sheet fixed inset-x-0 bottom-0 z-40 mx-auto grid max-h-[50vh] max-w-lg gap-3 overflow-y-auto !bg-white/85 p-4 text-sm">
          <div className="flex items-center justify-between"><b className="mx-auto capitalize">{tool}</b><button aria-label="Selesai" className={gray} onClick={() => setTool('')}><Check size={18} /></button></div>
          {tool === 'tema' && <div className="flex gap-3 overflow-x-auto p-1">{TEMPLATES.map((t) => <Tile key={t.id} label={t.label + (t.pro ? ' (Pro)' : '')} on={p.theme === t.id} off={t.pro && !p.pro} bg={t.bg} onClick={() => set({ theme: t.id, button: t.button, font: t.font, shape: t.shape, wallpaper: 'template' })}><span className="h-3 w-12 rounded-full" style={{ background: t.button }} /></Tile>)}</div>}
          {tool === 'header' && <><div className="flex gap-3 overflow-x-auto p-1">{(['klasik', 'hero', 'banner'] as const).map((h) => <Tile key={h} label={h} on={(p.header ?? 'klasik') === h} onClick={() => set({ header: h })}><span className={h === 'klasik' ? 'size-9 rounded-full bg-[#a78bfa]' : h === 'hero' ? 'h-16 w-14 rounded-lg bg-[#a78bfa]' : 'h-7 w-16 rounded-md bg-[#a78bfa]'} /></Tile>)}</div>{photo}</>}
          {tool === 'wallpaper' && <>
            <div className="flex gap-3 overflow-x-auto p-1">{([['template', 'Tema', '#e4d9ff'], ['gradient', 'Gradasi', `linear-gradient(${p.bg},#201a45)`], ['blur', 'Buram', '#b9b4cc'], ['pattern', 'Pola', 'repeating-linear-gradient(90deg,#ddd 0 1px,#f5f5f5 1px 14px)'], ['image', 'Gambar', '#d6d3d1']] as const).map(([id, label, bg]) => <Tile key={id} label={label} bg={bg} on={(p.wallpaper ?? 'template') === id} onClick={() => set({ wallpaper: id })} />)}</div>
            {p.wallpaper === 'pattern' && <div className="flex gap-2">{(['grid', 'dots', 'stripes'] as const).map((x) => <button key={x} aria-pressed={p.pattern === x} className={`${gray} ${p.pattern === x ? 'ring-2 ring-black' : ''}`} onClick={() => set({ pattern: x })}>{{ grid: 'Kotak', dots: 'Titik', stripes: 'Garis' }[x]}</button>)}</div>}
            {p.wallpaper === 'image' && <input type="file" accept="image/*" aria-label="Gambar wallpaper" className={input} onChange={(e) => pick(e, 640, 1.8, (wallImage) => set({ wallImage }))} />}
            {colors}</>}
          {tool === 'teks' && <>
            <label>Nama<input className={input} maxLength={60} value={p.name} onChange={(e) => set({ name: e.target.value })} /></label>
            <label>Bio<textarea className={input} maxLength={200} value={p.bio} onChange={(e) => set({ bio: e.target.value })} /></label>
            <label>Font<select className={input} value={p.font} onChange={(e) => set({ font: e.target.value })}>{['Poppins', 'Inter', 'Playfair Display', 'Space Grotesk'].map((x) => <option key={x}>{x}</option>)}</select></label></>}
          {tool === 'tombol' && <div className="flex gap-3 overflow-x-auto p-1">{(['pill', 'round', 'square', 'outline'] as const).map((s) => <Tile key={s} label={{ pill: 'Pil', round: 'Bulat', square: 'Kotak', outline: 'Garis' }[s]} on={(p.shape ?? 'pill') === s} onClick={() => set({ shape: s })}><span className={`h-6 w-14 ${s === 'outline' ? 'rounded-full border-2 border-black' : 'bg-black'} ${s === 'pill' ? 'rounded-full' : s === 'round' ? 'rounded-lg' : ''}`} /></Tile>)}</div>}
          {tool === 'warna' && colors}
          {tool === 'footer' && <label><input type="checkbox" disabled={!p.pro} checked={!(p.pro && p.hideBrand)} onChange={(e) => set({ hideBrand: !e.target.checked })} /> Footer Nàrysite {!p.pro && '(matikan dengan Pro)'}</label>}
        </section>
      )}
      <nav aria-label="Alat desain" className="glass fixed inset-x-2 bottom-2 z-30 flex justify-start gap-1 overflow-x-auto p-2 sm:justify-center">
        {TOOLS.map(([id, label, Icon]) => <button key={id} onClick={() => setTool(id)} className="press grid w-16 shrink-0 justify-items-center gap-1 text-[11px]"><span className={`rounded-2xl p-3 ${tool === id ? 'bg-[#5a48e8] text-white' : 'bg-white/60'}`}><Icon size={20} /></span>{label}</button>)}
      </nav>
    </main>
  );

  const clicks = Object.entries(stats).reduce((a, [k, n]) => (k === 'view' ? a : a + n), 0);
  const upgrade = !p.pro && (import.meta.env.VITE_ADMIN_WA
    ? <a className={gray} target="_blank" rel="noopener noreferrer" href={`https://wa.me/${import.meta.env.VITE_ADMIN_WA}?text=${encodeURIComponent(`Halo, saya mau Pro Nàrysite untuk username ${p.username}`)}`}>Aktifkan Pro</a>
    : <span className="text-xs">Pro: hubungi admin</span>);
  const summary = <div className="grid grid-cols-3 gap-2 text-center">{[['Kunjungan', stats.view ?? 0], ['Klik', clicks], ['Rasio klik', `${stats.view ? Math.round((clicks / stats.view) * 100) : 0}%`]].map(([k, v]) => <div key={k} className={box}><b className="text-xl">{v}</b><p className="text-xs">{k}</p></div>)}</div>;

  return (
    <main className="aurora min-h-screen pb-28">
      <div className="mx-auto grid max-w-lg gap-4 p-3">
        <header className="glass sticky top-2 z-20 flex items-center gap-2 !bg-white/90 p-2">
          {p.photo ? <img src={p.photo} alt="" className="size-10 rounded-full" /> : <UserIcon />}
          <span className="mr-auto">{upgrade}</span>
          <button aria-label="Bagikan" className={gray} onClick={() => share(p.username)}><Share2 size={18} /></button>{publish}
        </header>
        <p role="status" className="text-center text-xs">{msg}</p>

        <div ref={content} key={tab} className="grid gap-4">
        {tab === 'link' && <>
          <div><h1 className="text-3xl font-bold">{p.name}</h1><a className="break-all text-sm" href={`/${p.username}`} target="_blank">{location.host}/{p.username}</a></div>
          <div className="flex gap-2"><button className={gray} onClick={() => add('header')}><LayoutGrid size={16} />Tambah koleksi</button><button className="btn flex-1 bg-black text-sm text-white" onClick={() => add('link')}><Plus size={16} />Tambah</button></div>
          {p.links.map((l, i) => (
            <div key={l.id} className={`${box} grid gap-2`}>
              <div className="flex items-center gap-3">
                {l.thumb ? <img src={l.thumb} alt="" className="size-11 rounded-xl object-cover" /> : <span className="size-11 shrink-0 rounded-xl bg-[#f1f0ee]" />}
                <button className="min-w-0 flex-1 text-left" aria-expanded={open === l.id} onClick={() => setOpen(open === l.id ? '' : l.id)}><b className="block truncate">{l.title || 'Tanpa judul'}</b><small>{stats[l.id] ?? 0} klik, ketuk untuk edit</small></button>
                <button role="switch" aria-checked={!l.hidden} aria-label="Tampilkan" className="switch" onClick={() => setLink(l.id, { hidden: !l.hidden })} />
              </div>
              {open === l.id && <>
                <button className={`${gray} justify-between`} onClick={() => setPicker(l.id)}>Jenis: {TYPES[l.type ?? 'link'][0]}<ChevronRight size={16} /></button>
                <input className={input} placeholder="Judul" value={l.title} onChange={(e) => setLink(l.id, { title: e.target.value })} />
                {l.type !== 'header' && <input className={input} placeholder={TYPES[l.type ?? 'link'][1]} value={l.url} onChange={(e) => setLink(l.id, { url: e.target.value })} />}
                {l.type === 'event' && <input type="date" aria-label="Tanggal" className={input} value={l.date ?? ''} onChange={(e) => setLink(l.id, { date: e.target.value })} />}
                {l.type === 'header' && <label className="text-sm">Foto koleksi<input type="file" accept="image/*" className={input} onChange={(e) => pick(e, 480, 0.56, (thumb) => setLink(l.id, { thumb }))} /></label>}
                {(!l.type || l.type === 'link') && <div className="flex flex-wrap gap-3 text-sm">
                  <input type="file" accept="image/*" aria-label="Gambar link" className={input} onChange={(e) => pick(e, 320, 0.56, (thumb) => setLink(l.id, { thumb }))} />
                  {([['big', 'Kartu besar'], ['sensitive', 'Sensitif'], ['redirect', 'Redirect']] as const).map(([k, label]) => <label key={k}><input type="checkbox" checked={!!l[k]} onChange={(e) => setLink(l.id, { [k]: e.target.checked })} /> {label}</label>)}
                  {l.thumb && <button className="underline" onClick={() => setLink(l.id, { thumb: '', big: false })}>Hapus gambar</button>}
                </div>}
                {p.pro && <div className="grid gap-2 text-sm"><label><input type="checkbox" checked={!!l.featured} onChange={(e) => setLink(l.id, { featured: e.target.checked })} /> Sorot link</label>
                  {(['start', 'end'] as const).map((k) => <label key={k}>{k === 'start' ? 'Mulai tampil' : 'Berhenti tampil'}<input type="datetime-local" className={input} value={l[k] ?? ''} onChange={(e) => setLink(l.id, { [k]: e.target.value })} /></label>)}</div>}
                <div className="flex justify-end gap-2">
                  <button className={gray} aria-label="Naikkan" disabled={!i} onClick={() => move(i, -1)}><ArrowUp size={16} /></button>
                  <button className={gray} aria-label="Turunkan" disabled={i === p.links.length - 1} onClick={() => move(i, 1)}><ArrowDown size={16} /></button>
                  <button className={gray} aria-label="Hapus" onClick={() => set({ links: p.links.filter((x) => x.id !== l.id) })}><Trash2 size={16} /></button>
                </div>
              </>}
            </div>
          ))}
          <details className={box}><summary className="font-medium">Profil dan ikon sosmed</summary>
            <div className="mt-3 grid gap-2 text-sm">{photo}
              <label>Username<input className={input} maxLength={20} value={name} onChange={(e) => { setName(e.target.value.toLowerCase()); set({}); }} /></label>
              {(Object.keys(SOCIALS) as SocialKey[]).map((k) => { const [label, Icon, color] = SOCIALS[k]; return <label key={k} className="flex items-center gap-3"><Icon color={color} size={22} /><input className={input} placeholder={`URL ${label}`} aria-label={label} value={p.socials[k] ?? ''} onChange={(e) => set({ socials: { ...p.socials, [k]: e.target.value } })} /></label>; })}
            </div>
          </details>
        </>}

        {tab === 'audiens' && <><h1 className="text-2xl font-bold">Audiens</h1>
          <div className={`${box} grid gap-3 text-sm`}><label><input type="checkbox" checked={!!p.collect} onChange={(e) => set({ collect: e.target.checked })} /> Form kumpulkan email (lalu Publikasikan)</label>
            <button className={gray} onClick={() => exportEmails(user.uid).catch(() => setMsg('Gagal ekspor.'))}><Download size={16} />Ekspor kontak</button></div></>}

        {tab === 'statistik' && <><h1 className="text-2xl font-bold">Analitik</h1>{summary}
          {p.pro ? p.links.map((l) => <div key={l.id} className={`${box} flex justify-between gap-3`}><span className="truncate">{l.title}</span><b>{stats[l.id] ?? 0}</b></div>) : <p className="text-sm">Klik per link tersedia di Pro.</p>}</>}

        {tab === 'lainnya' && <><h1 className="text-2xl font-bold">Lainnya</h1>
          {owner && <Link to="/admin" className={`${box} flex gap-3`}><Shield />Owner Panel</Link>}
          <details className={box}><summary className="flex gap-3"><CreditCard />Kelola langganan<ChevronRight className="ml-auto" /></summary>
            <div className="mt-3 grid gap-2 text-sm">
              <b>Paket aktif: {p.pro ? 'Pro' : 'Gratis'}{p.pro && p.proUntil ? ` sampai ${new Date(p.proUntil).toLocaleDateString('id-ID')}` : ''}</b>
              <p>Gratis: link, template dasar, total statistik.</p>
              <p>Pro{config.price ? ` (${config.price})` : ''}: semua template, jadwal dan sorot link, statistik per link, tanpa branding.</p>
              {import.meta.env.VITE_ADMIN_WA ? (p.pro ? ['Perpanjang', 'Berhenti berlangganan'] : ['Berlangganan Pro']).map((x) => <a key={x} className={gray} target="_blank" rel="noopener noreferrer" href={`https://wa.me/${import.meta.env.VITE_ADMIN_WA}?text=${encodeURIComponent(`${x}, username ${p.username}`)}`}>{x}</a>) : <p>Hubungi admin untuk berlangganan.</p>}
            </div>
          </details>
          <details className={box}><summary className="flex gap-3"><Contact />Kartu nama<ChevronRight className="ml-auto" /></summary><div className="mt-3"><Card name={p.name} username={p.username} /></div></details>
          <button className={`${box} flex gap-3`} onClick={() => downloadQr(p.username)}><QrCode />Unduh kode QR</button>
          <button className={`${box} flex gap-3`} onClick={() => share(p.username)}><Share2 />Bagikan profil</button>
          <button className={`${box} flex gap-3`} onClick={() => api('reset', { username: p.username }).then(() => setMsg('Tautan ganti password dikirim ke email.'), (e) => setMsg(e.message))}><KeyRound />Ganti password</button>
          {import.meta.env.VITE_ADMIN_WA && <a className={`${box} flex gap-3`} target="_blank" rel="noopener noreferrer" href={`https://wa.me/${import.meta.env.VITE_ADMIN_WA}`}><HelpCircle />Bantuan</a>}
          <button className={`${box} flex gap-3`} onClick={() => signOut(auth!)}><LogOut />Keluar</button></>}
        </div>
      </div>
      {picker && <div className="fixed inset-0 z-50 flex items-end bg-black/30 p-3" onClick={() => setPicker('')}>
        <div className="glass sheet mx-auto grid w-full max-w-md grid-cols-2 gap-2 !bg-white/80 p-4" onClick={(e) => e.stopPropagation()}>
          {(Object.keys(TYPES) as (keyof typeof TYPES)[]).map((k) => <button key={k} className={`btn ${(p.links.find((l) => l.id === picker)?.type ?? 'link') === k ? 'primary' : 'glass'}`} onClick={() => { setLink(picker, { type: k }); setPicker(''); }}>{TYPES[k][0]}</button>)}
        </div>
      </div>}
      <nav aria-label="Menu" className="glass fixed inset-x-2 bottom-2 z-30 mx-auto grid max-w-lg grid-cols-5 p-1 text-[11px]">
        {([['link', 'Halamanku', LayoutGrid], ['desain', 'Desain', Palette], ['audiens', 'Audiens', Users], ['statistik', 'Analitik', BarChart3], ['lainnya', 'Lainnya', Menu]] as const).map(([id, label, Icon]) => <button key={id} aria-current={tab === id} onClick={() => setTab(id)} className={`press grid justify-items-center gap-1 rounded-3xl py-2 ${tab === id ? 'bg-[#5a48e8] text-white shadow-lg' : ''}`}><Icon size={22} />{label}</button>)}
      </nav>
    </main>
  );
}
