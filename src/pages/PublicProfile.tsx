import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { profileByName } from '../services/firebase';
import ProfileView from '../components/ProfileView';
import type { Profile } from '../types';

export default function PublicProfile() {
  const { username = '' } = useParams();
  const [state, setState] = useState<Profile | string>('Memuat...');
  useEffect(() => {
    let active = true;
    setState('Memuat...');
    profileByName(username).then((p) => active && setState(p ?? 'Profil tidak ditemukan.'), () => active && setState('Profil gagal dimuat.'));
    return () => { active = false; };
  }, [username]);
  return typeof state === 'string' ? <p className="p-10 text-center">{state} <Link to="/" className="underline">Beranda</Link></p> : <ProfileView p={state} full />;
}
