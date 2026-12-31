import { collection, doc, getDocs, increment, setDoc } from 'firebase/firestore';
import { db } from './firebase';

export function track(uid: string, id: string) {
  if (db) setDoc(doc(db, 'stats', uid, 'items', id), { n: increment(1) }, { merge: true }).catch(() => {});
}
export async function readStats(uid: string): Promise<Record<string, number>> {
  const s = await getDocs(collection(db!, 'stats', uid, 'items'));
  return Object.fromEntries(s.docs.map((d) => [d.id, d.data().n as number]));
}
