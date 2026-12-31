import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import type { User } from 'firebase/auth';
import GoogleButton from '../components/GoogleButton';
import { api, signIn } from '../services/firebase';

export default function Login({ user }: { user: User | null }) {
  const [f, setF] = useState({ username: '', password: '' });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/dashboard" replace />;
  const run = async (task: () => Promise<unknown>, done = '') => {
    setBusy(true); setMsg('');
    try { await task(); setMsg(done); } catch (e) { setMsg((e as Error).message); }
    setBusy(false);
  };
  return (
    <form className="glass mx-auto my-12 grid max-w-sm gap-3 p-6 w-[calc(100%-1.5rem)]" onSubmit={(e: FormEvent) => { e.preventDefault(); run(() => signIn('login', f)); }}>
      <h1 className="text-2xl font-bold">Masuk</h1>
      <GoogleButton />
      <p className="text-center text-xs">atau pakai username</p>
      <input className="field" required placeholder="Username" autoComplete="username" value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} />
      <input className="field" required type="password" placeholder="Password" autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
      <button className="btn primary" disabled={busy}>Masuk</button>
      <button type="button" className="text-sm underline" disabled={busy} onClick={() => f.username ? run(() => api('reset', f), 'Jika akun ada, tautan reset sudah dikirim ke emailnya.') : setMsg('Isi username dulu.')}>Lupa Password</button>
      <p role="status" className="text-sm">{msg}</p>
      <Link to="/daftar" className="text-center text-sm underline">Belum punya akun? Daftar</Link>
    </form>
  );
}
