import { collection, getDocs } from 'firebase/firestore';
import QRCode from 'qrcode';
import { db } from './firebase';

function download(href: string, name: string) { const a = document.createElement('a'); a.href = href; a.download = name; a.click(); }
export async function downloadQr(username: string) { download(await QRCode.toDataURL(`${location.origin}/${username}`, { width: 800 }), `qr-${username}.png`); }
export async function exportEmails(uid: string) {
  const s = await getDocs(collection(db!, 'subscribers', uid, 'items'));
  if (s.empty) return alert('Belum ada email.');
  const rows = s.docs.map((d) => `"${d.id.replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`);
  download(URL.createObjectURL(new Blob([['email', ...rows].join('\n')], { type: 'text/csv' })), 'kontak.csv');
}
