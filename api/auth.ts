import { createHash, createHmac, randomInt } from 'node:crypto';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import nodemailer from 'nodemailer';

type Req = { method?: string; headers: Record<string, string | string[] | undefined>; body: Record<string, string> };
type Res = { status(code: number): Res; json(data: unknown): void };

class Fail extends Error {}
const env = (k: string) => { const v = process.env[k]; if (!v) throw new Error(`ENV ${k} kosong`); return v; };
const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const RESERVED = ['daftar', 'masuk', 'dashboard', 'api', 'admin', 'assets'];
const checkName = (u: string) => { if (!/^[a-z0-9_]{3,20}$/.test(u) || RESERVED.includes(u)) throw new Fail('Username tidak valid atau tidak tersedia.'); };

async function identity(method: string, body: object) {
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:${method}?key=${env('FIREBASE_WEB_API_KEY')}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return r.ok;
}

export default async function handler(req: Req, res: Res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Metode tidak didukung.' });
  try {
    if (!getApps().length) initializeApp({ credential: cert(JSON.parse(env('FIREBASE_SERVICE_ACCOUNT'))) });
    const auth = getAuth(), db = getFirestore();
    const b = req.body ?? {};
    const action = String(b.action);
    const username = String(b.username ?? '').trim().toLowerCase();
    const email = String(b.email ?? '').trim().toLowerCase();
    const password = String(b.password ?? '');
    const hash = (code: string) => createHmac('sha256', env('CODE_SECRET')).update(email + code).digest('hex');
    const codeRef = db.doc(`codes/${sha(email)}`);

    if (action === 'send') {
      if (!/^\S+@\S+\.\S+$/.test(email)) throw new Fail('Email tidak valid.');
      const ip = String(req.headers['x-forwarded-for'] ?? 'local').split(',')[0];
      const ipRef = db.doc(`limits/${sha(ip)}`);
      await db.runTransaction(async (t) => {
        const [c, l] = [await t.get(codeRef), await t.get(ipRef)];
        const now = Date.now();
        if (c.exists && now - c.data()!.sentAt < 60_000) throw new Fail('Tunggu 60 detik sebelum mengirim ulang.');
        const fresh = !l.exists || now - l.data()!.start > 3_600_000;
        if (!fresh && l.data()!.count >= 10) throw new Fail('Terlalu banyak permintaan. Coba lagi nanti.');
        t.set(ipRef, fresh ? { start: now, count: 1 } : { start: l.data()!.start, count: l.data()!.count + 1 });
        t.set(codeRef, { sentAt: now, attempts: 0, hash: '' });
      });
      const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
      await codeRef.update({ hash: hash(code), expires: Date.now() + 600_000 });
      const port = Number(env('SMTP_PORT'));
      await nodemailer.createTransport({ host: env('SMTP_HOST'), port, secure: port === 465, auth: { user: env('SMTP_USER'), pass: env('SMTP_PASS') } })
        .sendMail({ from: env('MAIL_FROM'), to: email, subject: 'Kode verifikasi Nàrysite', text: `Kode verifikasi Anda: ${code}\nBerlaku 10 menit. Abaikan email ini jika Anda tidak mendaftar.` });
      return res.status(200).json({ ok: true });
    }

    if (action === 'register') {
      checkName(username);
      const site = (await db.doc('config/site').get()).data();
      if (site?.closed) throw new Fail('Pendaftaran sedang ditutup.');
      if (String(site?.blocked ?? '').split(',').map((x) => x.trim()).includes(username)) throw new Fail('Username tidak tersedia.');
      if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/\d/.test(password)) throw new Fail('Password minimal 8 karakter, berisi huruf dan angka.');
      const nameRef = db.doc(`usernames/${username}`);
      if ((await nameRef.get()).exists) throw new Fail('Username sudah dipakai.');
      const problem = await db.runTransaction(async (t) => {
        const c = (await t.get(codeRef)).data();
        if (!c || !c.hash || Date.now() > c.expires) return 'Kode kedaluwarsa. Kirim kode baru.';
        if (c.attempts >= 5) return 'Percobaan habis. Kirim kode baru.';
        if (c.hash !== hash(String(b.code))) { t.update(codeRef, { attempts: c.attempts + 1 }); return 'Kode salah.'; }
        t.update(codeRef, { hash: '' });
        return null;
      });
      if (problem) throw new Fail(problem);
      const user = await auth.createUser({ email, password, emailVerified: true }).catch(() => { throw new Fail('Akun tidak dapat dibuat. Email mungkin sudah terdaftar.'); });
      try {
        await db.batch()
          .create(nameRef, { uid: user.uid })
          .create(db.doc(`profiles/${user.uid}`), { username, name: username, bio: '', photo: '', links: [], socials: {}, theme: 'aurora', bg: '#ede9fe', button: '#6d5dfc', font: 'Poppins' })
          .create(db.doc(`users/${user.uid}`), { email, createdAt: Date.now() })
          .commit();
      } catch (e) { await auth.deleteUser(user.uid); throw e; }
      return res.status(200).json({ token: await auth.createCustomToken(user.uid) });
    }

    if (action === 'login' || action === 'reset') {
      const uid = /^[a-z0-9_]{3,20}$/.test(username) ? (await db.doc(`usernames/${username}`).get()).data()?.uid : undefined;
      const mail = uid ? (await auth.getUser(uid)).email : undefined;
      if (action === 'reset') {
        if (mail) await identity('sendOobCode', { requestType: 'PASSWORD_RESET', email: mail });
        return res.status(200).json({ ok: true });
      }
      if (!mail || !(await identity('signInWithPassword', { email: mail, password }))) throw new Fail('Username atau password salah, atau terlalu banyak percobaan.');
      return res.status(200).json({ token: await auth.createCustomToken(uid!) });
    }

    if (action === 'rename') {
      const { uid } = await auth.verifyIdToken(String(b.idToken));
      checkName(username);
      const blocked = String((await db.doc('config/site').get()).data()?.blocked ?? '').split(',').map((x) => x.trim());
      if (blocked.includes(username)) throw new Fail('Username tidak tersedia.');
      await db.runTransaction(async (t) => {
        const ref = db.doc(`profiles/${uid}`), next = db.doc(`usernames/${username}`);
        const [p, n] = [await t.get(ref), await t.get(next)];
        if (n.exists) throw new Fail('Username sudah dipakai.');
        t.delete(db.doc(`usernames/${p.data()!.username}`));
        t.create(next, { uid });
        t.update(ref, { username });
      });
      return res.status(200).json({ ok: true });
    }
    if (action === 'google') {
      const t = await auth.verifyIdToken(String(b.idToken));
      if (t.firebase.sign_in_provider !== 'google.com' || !t.email_verified || !t.email) throw new Fail('Login Google tidak valid.');
      const ref = db.doc(`profiles/${t.uid}`);
      if ((await ref.get()).exists) return res.status(200).json({ ok: true });
      const site = (await db.doc('config/site').get()).data();
      if (site?.closed) { await auth.deleteUser(t.uid); throw new Fail('Pendaftaran sedang ditutup.'); }
      const blocked = [...RESERVED, ...String(site?.blocked ?? '').split(',').map((x) => x.trim())];
      const base = t.email.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 15) || 'user';
      let name = base;
      for (let i = 0; i < 5 && (name.length < 3 || blocked.includes(name) || (await db.doc(`usernames/${name}`).get()).exists); i++) name = base + randomInt(100, 100_000);
      await db.batch()
        .create(db.doc(`usernames/${name}`), { uid: t.uid })
        .create(ref, { username: name, name: String(t.name ?? name).slice(0, 60), bio: '', photo: '', links: [], socials: {}, theme: 'aurora', bg: '#ede9fe', button: '#6d5dfc', font: 'Poppins' })
        .set(db.doc(`users/${t.uid}`), { email: t.email, createdAt: Date.now() })
        .commit();
      return res.status(200).json({ ok: true });
    }
    throw new Fail('Aksi tidak dikenal.');
  } catch (e) {
    if (e instanceof Fail) return res.status(400).json({ error: e.message });
    console.error(e);
    return res.status(500).json({ error: 'Server bermasalah. Periksa konfigurasi.' });
  }
}
