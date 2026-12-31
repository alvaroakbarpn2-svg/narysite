import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { User } from 'firebase/auth';
import { BarChart3, History, Settings, Users } from 'lucide-react';
import { admin } from '../services/admin';
import type { Config } from '../services/config';

type Row = { uid: string; username: string; name: string; email: string; pro: boolean; proUntil: number; verified: boolean; banned: boolean; createdAt: number };
type Data = { views: number; clicks: number; users: Row[]; logs: { text: string; at: number }[]; config: Config };

export default function Admin({ user }: { user: User | null }) {
  const [d, setD] = useState<Data | null>(null);
  const [tab, setTab] = useState('ringkasan');
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState('Memuat...');
  const load = async () => {
    try { await admin('claim'); await user!.getIdToken(true); setD(await admin<Data>('data')); setMsg(''); } catch (e) { setMsg((e as Error).message); }
  };
  useEffect(() => { if (user) load(); else setMsg('Silakan masuk sebagai Owner.'); }, [user]);
  if (!d) return <p className="p-10 text-center">{msg} <Link to="/dashboard" className="underline">Kembali</Link></p>;

  const act = async (uid: string, op: string) => {
    let value = '';
    if (op === 'rename') value = prompt('Username baru') ?? '';
    if ((op === 'rename' && !value) || (['ban', 'delete'].includes(op) && !confirm(`Yakin ${op}?`))) return;
    try { await admin('user', { uid, op, value }); await load(); } catch (e) { setMsg((e as Error).message); }
  };
  const days = Array.from({ length: 14 }, (_, i) => { const day = new Date(Date.now() - (13 - i) * 86_400_000).toDateString(); return d.users.filter((u) => new Date(u.createdAt).toDateString() === day).length; });
  const since = (n: number) => d.users.filter((u) => u.createdAt > Date.now() - n * 86_400_000).length;
  const stats = [['Total user', d.users.length], ['User aktif', d.users.filter((u) => !u.banned).length], ['Premium', d.users.filter((u) => u.pro).length], ['Pengunjung', d.views], ['Klik link', d.clicks], ['Daftar 24 jam', since(1)], ['7 hari', since(7)], ['30 hari', since(30)]] as const;
  const cfg = d.config;
  const set = (patch: Config) => setD({ ...d, config: { ...cfg, ...patch } });
  const exportUsers = () => {
    const cell = (s: string) => `"${s.replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([['username,email,nama,pro', ...d.users.map((u) => [u.username, u.email, u.name, String(u.pro)].map(cell).join(','))].join('\n')], { type: 'text/csv' }));
    a.download = 'user-narysite.csv'; a.click();
  };

  return (
    <div className="aurora mx-auto grid min-h-screen max-w-6xl content-start gap-4 p-3 md:grid-cols-[200px_1fr]">
      <aside className="glass flex gap-1 overflow-x-auto p-2 md:sticky md:top-3 md:flex-col md:self-start">
        <Link to="/dashboard" className="btn text-sm font-bold">Owner Panel</Link>
        {([['ringkasan', BarChart3], ['user', Users], ['pengaturan', Settings], ['log', History]] as const).map(([id, Icon]) => <button key={id} onClick={() => setTab(id)} className={`btn text-sm capitalize md:justify-start ${tab === id ? 'primary' : ''}`}><Icon size={18} />{id}</button>)}
      </aside>
      <main className="grid content-start gap-3">
        <p role="status" className="text-sm">{msg}</p>
        {tab === 'ringkasan' && <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{stats.map(([k, v]) => <div key={k} className="glass p-4"><b className="text-2xl">{v}</b><p className="text-xs">{k}</p></div>)}</div>
          <div className="glass p-4"><b>User baru, 14 hari</b><div className="mt-3 flex h-32 items-end gap-1">{days.map((n, i) => <span key={i} title={`${n} user`} className="flex-1 rounded-t-lg bg-[#7c5cfc]" style={{ height: `${Math.max(3, (n / Math.max(1, ...days)) * 100)}%` }} />)}</div></div>
        </>}
        {tab === 'user' && <>
          <input className="field" placeholder="Cari username atau email" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn glass" onClick={exportUsers}>Export data user</button>
          {d.users.filter((u) => `${u.username} ${u.email}`.toLowerCase().includes(q.toLowerCase())).map((u) => (
            <details key={u.uid} className="glass p-4 text-sm">
              <summary><b>@{u.username}</b> {u.pro && '· Pro'} {u.verified && '· Terverifikasi'} {u.banned && '· Diban'}</summary>
              <p className="my-2 break-all">{u.name}, {u.email}<br />Daftar {new Date(u.createdAt).toLocaleDateString('id-ID')}{u.proUntil > 0 && `, Pro sampai ${new Date(u.proUntil).toLocaleDateString('id-ID')}`}</p>
              <div className="flex flex-wrap gap-2">
                {([[u.banned ? 'unban' : 'ban', u.banned ? 'Unban' : 'Ban'], ['verify', u.verified ? 'Cabut verified' : 'Verified'], ['pro', 'Pro 30 hari'], ['unpro', 'Cabut Pro'], ['rename', 'Ganti username'], ['delete', 'Hapus akun']] as const).map(([op, label]) => <button key={op} className="btn glass" onClick={() => act(u.uid, op)}>{label}</button>)}
                <a className="btn glass" href={`/${u.username}`} target="_blank">Lihat profil</a>
              </div>
            </details>
          ))}
        </>}
        {tab === 'pengaturan' && <div className="glass grid gap-3 p-4 text-sm">
          <label>Pengumuman global<input className="field" value={cfg.announcement ?? ''} onChange={(e) => set({ announcement: e.target.value })} /></label>
          <label>Harga Pro (teks)<input className="field" placeholder="Rp15.000 / 30 hari" value={cfg.price ?? ''} onChange={(e) => set({ price: e.target.value })} /></label>
          <label>Username diblokir (pisahkan koma)<textarea className="field" value={cfg.blocked ?? ''} onChange={(e) => set({ blocked: e.target.value })} /></label>
          <label><input type="checkbox" checked={!!cfg.closed} onChange={(e) => set({ closed: e.target.checked })} /> Tutup registrasi</label>
          <label><input type="checkbox" checked={!!cfg.maintenance} onChange={(e) => set({ maintenance: e.target.checked })} /> Mode maintenance</label>
          <button className="btn primary" onClick={() => admin('config', { config: cfg }).then(() => setMsg('Pengaturan tersimpan.'), (e) => setMsg(e.message))}>Simpan</button>
        </div>}
        {tab === 'log' && d.logs.map((l, i) => <div key={i} className="glass p-3 text-sm">{l.text}<br /><small>{new Date(l.at).toLocaleString('id-ID')}</small></div>)}
      </main>
    </div>
  );
}
