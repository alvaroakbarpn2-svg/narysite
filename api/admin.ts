import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

export async function POST(request: Request) {
  const json = (d: unknown, status = 200) => Response.json(d, { status });
  try {
    if (!getApps().length) initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT!)) });
    const auth = getAuth(), db = getFirestore();
    const b = await request.json();
    const me = await auth.verifyIdToken(String(b.idToken), true);
    const isOwner = !!me.email_verified && me.email === process.env.OWNER_EMAIL?.trim().toLowerCase();
    if (b.action === 'claim') {
      if (isOwner && !me.owner) await auth.setCustomUserClaims(me.uid, { owner: true });
      return json({ owner: isOwner });
    }
    if (!isOwner || me.owner !== true) return json({ error: 'Akses ditolak.' }, 403);
    const log = (text: string) => db.collection('logs').add({ text, by: me.email, at: Date.now() });

    if (b.action === 'data') {
      const [users, profiles, items, logs, config] = await Promise.all([db.collection('users').get(), db.collection('profiles').get(), db.collectionGroup('items').get(), db.collection('logs').orderBy('at', 'desc').limit(30).get(), db.doc('config/site').get()]);
      const info = new Map(users.docs.map((d) => [d.id, d.data()]));
      let views = 0, clicks = 0;
      items.docs.filter((d) => d.ref.path.startsWith('stats/')).forEach((d) => { if (d.id === 'view') views += d.data().n; else clicks += d.data().n; });
      return json({
        views, clicks, config: config.data() ?? {}, logs: logs.docs.map((d) => d.data()),
        users: profiles.docs.map((d) => { const p = d.data(); return { uid: d.id, username: p.username, name: p.name, pro: !!p.pro, proUntil: p.proUntil ?? 0, verified: !!p.verified, banned: !!p.banned, email: info.get(d.id)?.email ?? '', createdAt: info.get(d.id)?.createdAt ?? 0 }; }),
      });
    }
    if (b.action === 'config') {
      const c = b.config ?? {};
      await db.doc('config/site').set({ announcement: String(c.announcement ?? '').slice(0, 200), price: String(c.price ?? '').slice(0, 40), maintenance: !!c.maintenance, closed: !!c.closed, blocked: String(c.blocked ?? '').toLowerCase().slice(0, 2000) });
      await log('Mengubah pengaturan website');
      return json({ ok: true });
    }
    if (b.action === 'user') {
      const uid = String(b.uid), op = String(b.op), ref = db.doc(`profiles/${uid}`);
      const p = (await ref.get()).data();
      if (!p) return json({ error: 'User tidak ditemukan.' }, 404);
      if (uid === me.uid && (op === 'ban' || op === 'delete')) return json({ error: 'Tidak bisa pada akun Owner.' }, 400);
      if (op === 'ban' || op === 'unban') { await auth.updateUser(uid, { disabled: op === 'ban' }); await auth.revokeRefreshTokens(uid); await ref.update({ banned: op === 'ban' }); }
      else if (op === 'verify') await ref.update({ verified: !p.verified });
      else if (op === 'pro') await ref.update({ pro: true, proUntil: Date.now() + 30 * 86_400_000 });
      else if (op === 'unpro') await ref.update({ pro: false, proUntil: 0 });
      else if (op === 'rename') {
        const next = String(b.value ?? '').toLowerCase();
        if (!/^[a-z0-9_]{3,20}$/.test(next)) return json({ error: 'Username tidak valid.' }, 400);
        await db.batch().create(db.doc(`usernames/${next}`), { uid }).delete(db.doc(`usernames/${p.username}`)).update(ref, { username: next }).commit();
      } else if (op === 'delete') {
        await auth.deleteUser(uid);
        await Promise.all([db.doc(`usernames/${p.username}`).delete(), ref.delete(), db.doc(`users/${uid}`).delete(), db.recursiveDelete(db.doc(`stats/${uid}`)), db.recursiveDelete(db.doc(`subscribers/${uid}`))]);
      } else return json({ error: 'Aksi tidak dikenal.' }, 400);
      await log(`${op} @${p.username}`);
      return json({ ok: true });
    }
    return json({ error: 'Aksi tidak dikenal.' }, 400);
  } catch (e) { console.error(e); return json({ error: 'Server admin bermasalah atau sesi berakhir.' }, 500); }
}
