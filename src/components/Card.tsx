import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

const COLORS = ['#5a48e8', '#17123a', '#0b3d66', '#0f766e', '#9d174d', '#c2410c'];

export default function Card({ name, username }: { name: string; username: string }) {
  const [color, setColor] = useState(COLORS[0]);
  const [qr, setQr] = useState('');
  const url = `${location.host}/${username}`;
  useEffect(() => { QRCode.toDataURL(`${location.origin}/${username}`, { width: 320, margin: 1 }).then(setQr); }, [username]);
  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between gap-3 rounded-3xl p-5 text-white shadow-xl" style={{ background: `linear-gradient(135deg,${color},#a78bfa)` }}>
        <div className="min-w-0 break-all"><b className="text-xl">{name}</b><p className="text-xs">{url}</p></div>
        {qr && <img src={qr} alt="QR profil" className="size-28 rounded-xl" />}
      </div>
      <div className="flex gap-2">{COLORS.map((c) => <button key={c} aria-label={`Warna ${c}`} aria-pressed={c === color} onClick={() => setColor(c)} className={`size-8 rounded-full ${c === color ? 'ring-4 ring-white' : ''}`} style={{ background: c }} />)}</div>
    </div>
  );
}
