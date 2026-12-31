import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { profileByName } from '../services/firebase';
import Subscribe from '../components/Subscribe';
import ProfileView, { safe } from '../components/ProfileView';
import { track } from '../services/stats';
import type { Profile } from '../types';

export default function PublicProfile() {
  const { username = '' } = useParams();
  const [state, setState] = useState<(Profile & { uid: string }) | string>('Memuat...');
  useEffect(() => {
    let active = true;
    setState('Memuat...');
    profileByName(username).then((p) => { if (!active) return; setState(p ?? 'Profil tidak ditemukan.'); if (!p) return; track(p.uid, 'view'); const r = p.links.find((l) => l.redirect && !l.hidden && l.url); if (r) location.replace(safe(r.url)); }, () => active && setState('Profil gagal dimuat.'));
    return () => { active = false; };
  }, [username]);
  if (typeof state !== 'string' && state.banned) return <p className="p-10 text-center">Profil ini dinonaktifkan.</p>;
  return typeof state === 'string' ? <p className="p-10 text-center">{state} <Link to="/" className="underline">Beranda</Link></p> : <><ProfileView p={state} full onClick={(id) => track(state.uid, id)} />{state.collect && <div className="p-4"><Subscribe uid={state.uid} /></div>}</>;
}
