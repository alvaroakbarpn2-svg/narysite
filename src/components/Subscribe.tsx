import { useState, type FormEvent } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';

export default function Subscribe({ uid }: { uid: string }) {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const send = async (e: FormEvent) => {
    e.preventDefault();
    const id = email.trim().toLowerCase();
    try { await setDoc(doc(db!, 'subscribers', uid, 'items', id), { email: id, at: serverTimestamp() }); setMsg('Terima kasih, email terdaftar.'); }
    catch { setMsg('Gagal, atau email ini sudah terdaftar.'); }
  };
  return (
    <form onSubmit={send} className="glass mx-auto grid w-full max-w-md gap-2 p-4 text-[#201a45]">
      <b>Dapatkan kabar terbaru</b>
      <input className="field" type="email" required placeholder="Email kamu" value={email} onChange={(e) => setEmail(e.target.value)} />
      <button className="btn primary">Daftar</button>
      <small role="status">{msg || 'Emailmu akan diterima pemilik halaman ini.'}</small>
    </form>
  );
}
