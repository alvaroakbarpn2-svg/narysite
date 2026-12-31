import { useState } from 'react';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { FcGoogle } from 'react-icons/fc';
import { auth } from '../services/firebase';

export default function GoogleButton() {
  const [msg, setMsg] = useState('');
  const login = async () => {
    setMsg('');
    if (!auth) return setMsg('Firebase belum dikonfigurasi.');
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try { await signInWithPopup(auth, provider); } catch (e) {
      const code = (e as { code?: string }).code ?? '';
      if (code === 'auth/unauthorized-domain') setMsg('Domain ini belum diizinkan di Firebase.');
      else if (!code.includes('popup-closed')) setMsg('Login Google gagal. Coba buka di Chrome atau Safari.');
    }
  };
  return (
    <>
      <button type="button" className="btn glass" onClick={login}><FcGoogle size={20} />Lanjutkan dengan Google</button>
      {msg && <p role="status" className="text-sm">{msg}</p>}
    </>
  );
}
