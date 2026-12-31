import { auth } from './firebase';

export async function admin<T = { ok?: boolean }>(action: string, data: object = {}): Promise<T> {
  const idToken = await auth!.currentUser!.getIdToken();
  const r = await fetch('/api/admin', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action, idToken, ...data }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error ?? 'Server tidak dapat dihubungi.');
  return j;
}
