import { initializeApp } from 'firebase/app';
import { getAuth, signInWithCustomToken } from 'firebase/auth';
import { doc, getDoc, getFirestore } from 'firebase/firestore';
import type { Profile } from '../types';

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY, authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID, appId: import.meta.env.VITE_FIREBASE_APP_ID,
};
const app = config.apiKey && config.projectId ? initializeApp(config) : null;
export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;

export async function api(action: string, data: Record<string, string>): Promise<{ token?: string }> {
  const r = await fetch('/api/auth', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action, ...data }) });
  const json = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(json.error ?? 'Server tidak dapat dihubungi.');
  return json;
}
export async function signIn(action: 'login' | 'register', data: Record<string, string>) {
  if (!auth) throw new Error('Firebase belum dikonfigurasi (lihat README).');
  const { token } = await api(action, data);
  await signInWithCustomToken(auth, token!);
}
export async function profileByName(username: string): Promise<(Profile & { uid: string }) | null> {
  if (!db) throw new Error('Firebase belum dikonfigurasi.');
  const name = await getDoc(doc(db, 'usernames', username.toLowerCase()));
  if (!name.exists()) return null;
  const p = await getDoc(doc(db, 'profiles', name.data().uid));
  if (!p.exists()) return null;
  const d = p.data() as Profile;
  return { ...d, pro: !!d.pro && (!d.proUntil || d.proUntil > Date.now()), uid: name.data().uid };
}
