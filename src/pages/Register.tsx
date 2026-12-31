import { useEffect, useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import type { User } from 'firebase/auth';
import GoogleButton from '../components/GoogleButton';
import { api, signIn } from '../services/firebase';

export default function Register({ user }: { user: User | null }) {
  const [f, setF] = useState({ username: '', email: '', password: '', confirm: '', code: '' });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  useEffect(() => { if (!wait) return; const t = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(t); }, [wait]);
  if (user) return <Navigate to="/dashboard" replace />;

  const nameOk = /^[a-z0-9_]{3,20}$/.test(f.username);
  const score = [f.password.length >= 8, /[a-zA-Z]/.test(f.password) && /\d/.test(f.password), f.password.length >= 12 || /[^a-zA-Z0-9]/.test(f.password)].filter(Boolean).length;
  const valid = nameOk && score >= 2 && f.password === f.confirm && /^\d{6}$/.test(f.code);
  const input = (k: keyof typeof f, placeholder: string, type = 'text') => <input className="field" type={type} required placeholder={placeholder} value={f[k]} onChange={(e) => setF({ ...f, [k]: k === 'username' ? e.target.value.toLowerCase() : e.target.value })} />;

  const send = async () => {
    setBusy(true); setMsg('Mengirim kode...');
    try { await api('send', { email: f.email }); setMsg('Kode terkirim. Cek inbox atau spam. Berlaku 10 menit.'); setWait(60); } catch (e) { setMsg((e as Error).message); }
    setBusy(false);
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setMsg('Membuat akun...');
    try { await signIn('register', f); } catch (err) { setMsg((err as Error).message); setBusy(false); }
  };
  return (
    <form className="glass mx-auto my-8 grid max-w-sm gap-3 p-6 w-[calc(100%-1.5rem)]" onSubmit={submit}>
      <h1 className="text-2xl font-bold">Daftar</h1>
      <GoogleButton />
      <p className="text-center text-xs">atau daftar pakai email</p>
      {input('username', 'Username')}
      {f.username && !nameOk && <small>3 sampai 20 karakter: huruf kecil, angka, atau garis bawah.</small>}
      {input('email', 'Alamat Email', 'email')}
      {input('password', 'Password', 'password')}
      <small>Kekuatan: {['lemah', 'kurang', 'cukup', 'kuat'][score]} (minimal 8 karakter, huruf dan angka)</small>
      {input('confirm', 'Konfirmasi Password', 'password')}
      {f.confirm && f.confirm !== f.password && <small className="text-red-700">Password belum sama.</small>}
      <button type="button" className="btn glass" disabled={busy || wait > 0 || !f.email.includes('@')} onClick={send}>{wait ? `Kirim ulang (${wait}s)` : 'Kirim Kode 6 Digit ke Email'}</button>
      {input('code', 'Kode verifikasi')}
      <button className="btn primary" disabled={busy || !valid}>Daftar</button>
      <p role="status" className="text-sm">{msg}</p>
    </form>
  );
}
