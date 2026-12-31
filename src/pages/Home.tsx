import { Link } from 'react-router-dom';
import { Link2, Palette, Smartphone } from 'lucide-react';
import gsap from 'gsap';
import { Magnetic, ScrollTitle, Spotlight, useAnim, Words } from '../animations';

const features = [
  [Palette, 'Desain Sendiri', 'Atur tema, latar, warna tombol, dan font sesuai gayamu.'],
  [Link2, 'Semua Link', 'Kumpulkan media sosial, toko, dan karyamu dalam satu alamat.'],
  [Smartphone, 'Live Preview', 'Lihat perubahan profil langsung saat kamu mengeditnya.'],
] as const;

export default function Home() {
  const hero = useAnim<HTMLElement>(() => {
    gsap.from('.word', { y: 30, opacity: 0, stagger: 0.12, duration: 0.6 });
    gsap.from('.marker', { backgroundSize: '0% 40%', duration: 0.9, delay: 0.4 });
  });
  return (
    <main className="mx-auto max-w-5xl px-4">
      <header ref={hero} className="py-20 text-center sm:py-28">
        <span className="glass inline-block !rounded-full px-4 py-1 text-xs font-medium tracking-widest">YOUR DIGITAL SPACE</span>
        <h1 className="mt-6 text-5xl font-bold leading-tight sm:text-7xl"><Words text="Satu Profile." /><br /><span className="marker">Semua linkmu.</span></h1>
        <p className="mx-auto my-6 max-w-md">Nàrysite menyatukan semua link pentingmu di satu halaman yang bisa kamu desain dan bagikan.</p>
        <Magnetic><Link to="/daftar" className="btn primary !px-8 !py-4">Buat Profil Gratis</Link></Magnetic>
      </header>
      <section className="grid gap-4 md:grid-cols-3">
        {features.map(([Icon, title, text]) => <Spotlight key={title}><Icon className="mb-4 text-[#5a48e8]" /><ScrollTitle text={title} /><p className="mt-2">{text}</p></Spotlight>)}
      </section>
      <section className="py-20 text-center"><ScrollTitle text="Tentang Nàrysite" /><p className="mx-auto mt-4 max-w-xl">Nàrysite adalah platform link-in-bio: daftar, buat halaman profilmu, lalu bagikan satu link ke siapa saja.</p></section>
      <footer className="border-t border-white py-8 text-center text-sm">Nàrysite. Your Digital Space.</footer>
    </main>
  );
}
