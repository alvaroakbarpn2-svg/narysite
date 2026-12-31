import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

const COLORS = ['#5a48e8', '#17123a', '#0b3d66', '#0f766e', '#9d174d', '#c2410c'];

export default function Card({ name, username }: { name: string; username: string }) {
  const [color, setColor] = useState(COLORS[0]);
  const [qr, setQr] = useState('');
  const url = `${location.host}/${username}`;
  useEffect(() => { QRCode.toDataURL(`${location.origin}/${username}`, { width: 320, margin: 1 }).then(setQr); }, [username]);
  const save = async () => {
    const c = document.createElement('canvas'); c.width = 1050; c.height = 600;
    const x = c.getContext('2d')!, g = x.createLinearGradient(0, 0, 1050, 600);
    g.addColorStop(0, color); g.addColorStop(1, '#a78bfa');
    x.fillStyle = g; x.fillRect(0, 0, 1050, 600);
    const img = new window.Image(); img.src = qr; await img.decode();
    x.drawImage(img, 660, 135, 330, 330);
    x.fillStyle = '#fff'; x.font = 'bold 58px Poppins, sans-serif'; x.fillText(name, 60, 290, 560);
    x.font = '30px Poppins, sans-serif'; x.fillText(url, 60, 350, 560);
    const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = `kartu-${username}.png`; a.click();
  };
  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between gap-3 rounded-3xl p-5 text-white shadow-xl" style={{ background: `linear-gradient(135deg,${color},#a78bfa)` }}>
        <div className="min-w-0 break-all"><b className="text-xl">{name}</b><p className="text-xs">{url}</p></div>
        {qr && <img src={qr} alt="QR profil" className="size-28 rounded-xl" />}
      </div>
      <div className="flex gap-2">{COLORS.map((c) => <button key={c} aria-label={`Warna ${c}`} aria-pressed={c === color} onClick={() => setColor(c)} className={`size-8 rounded-full ${c === color ? 'ring-4 ring-white' : ''}`} style={{ background: c }} />)}</div>
      <button className="btn primary" disabled={!qr} onClick={save}>Unduh kartu nama</button>
    </div>
  );
}
