# Nàrysite: Your Digital Space

## 1. Instalasi
Pasang Node.js 20+, ekstrak ZIP, lalu:

    cd narysite
    npm install
    cp .env.example .env      # Windows: copy .env.example .env
    npm run dev               # http://localhost:5173

Halaman utama tampil tanpa konfigurasi. Daftar/masuk butuh langkah 2 dan 3.

## 2. Firebase (paket gratis Spark cukup)
1. console.firebase.google.com > Add project.
2. Authentication > Get started > aktifkan **Email/Password**.
3. Firestore Database > Create database (production mode).
4. Firestore > Rules > tempel isi `firestore.rules` > Publish.
5. Project settings > General > tambah Web app. Isi 4 variabel `VITE_FIREBASE_*`; isi `FIREBASE_WEB_API_KEY` dengan apiKey yang sama.
6. Project settings > Service accounts > Generate new private key. Jadikan isi JSON **satu baris**, tempel ke `FIREBASE_SERVICE_ACCOUNT` diapit tanda kutip tunggal di `.env` (di Vercel tanpa tanda kutip). Satu baris:

       node -e "console.log(JSON.stringify(require('./kunci.json')))"

   Hapus `kunci.json` setelahnya.
7. `CODE_SECRET`: teks acak panjang, mis. `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.

Jika API key dibatasi di Google Cloud, jangan pakai batasan "HTTP referrer" (server ikut memakainya).

## 3. Email (kode 6 digit)
Contoh Gmail: aktifkan verifikasi 2 langkah, buat **App Password**, lalu isi `SMTP_USER` (alamat Gmail), `SMTP_PASS` (app password), `MAIL_FROM` (mis. `Nàrysite <alamat@gmail.com>`). Layanan SMTP lain (Brevo, Resend, dll.) juga bisa.

Restart `npm run dev` setelah mengubah `.env`.

## 4. Build dan deploy ke Vercel
    npm run typecheck
    npm run build

1. Unggah folder ke repository GitHub (`.env` otomatis diabaikan).
2. vercel.com > Add New > Project > pilih repo (preset Vite).
3. Settings > Environment Variables: masukkan semua isi `.env`. Lalu Redeploy.
4. Firebase > Authentication > Settings > Authorized domains: tambahkan domain `*.vercel.app` Anda.
5. Nanti untuk narysite.biz.id: Vercel > Settings > Domains, ikuti DNS-nya, dan tambahkan juga di Authorized domains.

## Catatan
- Backend ada di `api/auth.ts` (Vercel Functions, pengganti folder `functions/`, sehingga tidak perlu paket Blaze).
- Foto profil diperkecil menjadi 256px dan disimpan di Firestore (tanpa Firebase Storage).
- Lupa password: email berisi tautan reset dikirim oleh Firebase (cek folder spam).
