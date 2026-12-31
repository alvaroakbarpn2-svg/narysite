import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

export type Info = { name: string; username: string; bio: string; photo: string };

export async function findProfile(username: string): Promise<Info | null> {
  const u = username.toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(u)) return null;
  if (!getApps().length) initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT!)) });
  const db = getFirestore();
  const uid = (await db.doc(`usernames/${u}`).get()).data()?.uid;
  return uid ? ((await db.doc(`profiles/${uid}`).get()).data() as Info) ?? null : null;
}
