export interface Template { id: string; label: string; bg: string; button: string; font: string; shape: 'pill' | 'round' | 'square' | 'outline'; dark?: boolean; pro?: boolean; grid?: boolean; hero?: boolean; art?: string }
export const TEMPLATES: Template[] = [
  { id: 'aurora', label: 'Aurora', bg: 'linear-gradient(160deg,#e4d9ff,#cfe8ff 50%,#f8dcff)', button: '#6d5dfc', font: 'Poppins', shape: 'pill' },
  { id: 'liquid', label: 'Liquid Glass', bg: 'radial-gradient(at 15% 10%,#c4b5fd,transparent 45%),radial-gradient(at 90% 30%,#a5d8ff,transparent 45%),radial-gradient(at 30% 90%,#f5c2ff,transparent 50%),#eef0ff', button: '#ffffff', font: 'Poppins', shape: 'pill' },
  { id: 'snow', label: 'Putih', bg: '#f8f8ff', button: '#17123a', font: 'Inter', shape: 'round' },
  { id: 'night', label: 'Malam', bg: 'linear-gradient(160deg,#17123a,#33256b)', button: '#c4b5fd', font: 'Poppins', shape: 'pill', dark: true },
  { id: 'sakura', label: 'Sakura', bg: 'radial-gradient(circle at 20% 10%,#fff,#ffd6e7 60%,#e9d5ff)', button: '#b83280', font: 'Playfair Display', shape: 'pill', pro: true },
  { id: 'ocean', label: 'Laut', bg: 'linear-gradient(180deg,#c7f0ff,#5aa9e6)', button: '#0b3d66', font: 'Space Grotesk', shape: 'round', pro: true },
  { id: 'sunset', label: 'Senja', bg: 'linear-gradient(170deg,#3b1d60,#b8406a 60%,#ff9e6d)', button: '#fff1e0', font: 'Poppins', shape: 'outline', dark: true, pro: true },
  { id: 'mono', label: 'Studio', bg: '#111111', button: '#ffffff', font: 'Space Grotesk', shape: 'square', dark: true, pro: true },
  { id: 'paper', label: 'Editorial', bg: 'repeating-linear-gradient(0deg,#fbfaf7 0 27px,#e6e2f5 28px)', button: '#31297a', font: 'Playfair Display', shape: 'square', pro: true },
  { id: 'elegan', label: 'Elegan', bg: 'linear-gradient(#f4f1ec,#e7e2da)', button: '#262626', font: 'Playfair Display', shape: 'square' },
  { id: 'garis', label: 'Garis Malam', bg: '#0c0c0e', button: '#ffffff', font: 'Cinzel', shape: 'outline', dark: true },
  { id: 'soft', label: 'Soft UI', bg: '#e6e9f2', button: '#e6e9f2', font: 'Poppins', shape: 'round', grid: true },
  { id: 'piksel', label: 'Piksel Retro', bg: 'repeating-linear-gradient(0deg,#101522 0 3px,#141b2b 3px 6px)', button: '#84cc4a', font: 'Press Start 2P', shape: 'square', dark: true, grid: true },
  { id: 'neon', label: 'Neon Grid', bg: 'linear-gradient(#ff2bd622 1px,transparent 1px) 0 0/26px 26px,linear-gradient(90deg,#00e5ff22 1px,transparent 1px) 0 0/26px 26px,#0a0820', button: '#00e5ff', font: 'Space Grotesk', shape: 'round', dark: true, grid: true, pro: true },
  { id: 'brutal', label: 'Brutal Blok', bg: '#f2eee3', button: '#ff4d1c', font: 'Space Grotesk', shape: 'square', grid: true, pro: true },
  { id: 'clay', label: 'Clay Pop', bg: 'radial-gradient(circle at 0 0,#ffc9d6 0 90px,transparent 91px),radial-gradient(circle at 100% 70%,#ffd9b0 0 110px,transparent 111px),#fff3ec', button: '#ffffff', font: 'Poppins', shape: 'round', grid: true, pro: true },
  { id: 'glitch', label: 'Sinyal Glitch', bg: 'radial-gradient(at 50% 0,#3b0a2a,transparent 60%),#08080d', button: '#ff2e88', font: 'Space Grotesk', shape: 'square', dark: true, grid: true, pro: true },
  { id: 'emas', label: 'Emas Gelap', bg: 'radial-gradient(at 50% 0,#4a3a12,transparent 55%),#14110b', button: '#d8b25a', font: 'Cinzel', shape: 'round', dark: true, grid: true, pro: true },
  { id: 'gacha', label: 'Kartu Bintang', bg: 'radial-gradient(#fff9 1px,transparent 2px) 0 0/34px 34px,linear-gradient(170deg,#241352,#6d2a8c 60%,#e8799f)', button: '#ffd84d', font: 'Bebas Neue', shape: 'round', dark: true, grid: true, hero: true, pro: true },
  { id: 'panggung', label: 'Panggung', bg: 'conic-gradient(from 160deg at 50% -10%,transparent,#ff4fd855,transparent 12%,#4fd8ff55,transparent 24%),#120a26', button: '#ff4fbf', font: 'Bebas Neue', shape: 'round', dark: true, grid: true, hero: true, pro: true },
  { id: 'pahlawan', label: 'Aksi Merah', bg: 'linear-gradient(115deg,transparent 60%,#e11d48 60% 66%,transparent 66%),#0d0d0f', button: '#e11d48', font: 'Bebas Neue', shape: 'square', dark: true, grid: true, hero: true, pro: true },
  { id: 'peraknight', label: 'Perak Malam', bg: 'radial-gradient(at 50% 0,#4c2a86,transparent 60%),#0d0a1f', button: '#8ab4ff', font: 'Cinzel', shape: 'square', grid: true, dark: true, pro: true, art: '/chara/perak.webp' },
  { id: 'peraksakura', label: 'Perak Sakura', bg: 'linear-gradient(175deg,#3a1c46,#b4577f 65%,#f3b6cc)', button: '#ffd9e8', font: 'Cinzel', shape: 'square', grid: true, dark: true, pro: false, art: '/chara/perak.webp' },
  { id: 'birukampus', label: 'Biru Kampus', bg: 'radial-gradient(#3b82f622 2px,transparent 3px) 0 0/26px 26px,linear-gradient(#f2f8ff,#cfe3ff)', button: '#2563eb', font: 'Cinzel', shape: 'square', grid: true, dark: false, pro: false, art: '/chara/biru.webp' },
  { id: 'biruroyal', label: 'Biru Royal', bg: 'radial-gradient(at 50% 10%,#1d4ed8,transparent 55%),#070b1c', button: '#f2c75c', font: 'Cinzel', shape: 'square', grid: true, dark: true, pro: true, art: '/chara/biru.webp' },
];

export type Level = 'none' | 'basic' | 'full';
export const ANIM: Record<string, [Level, string]> = {
  snow: ['none', ''], elegan: ['none', ''], garis: ['none', ''], mono: ['none', ''], paper: ['none', ''],
  aurora: ['basic', 'rise'], sakura: ['basic', 'fade'], ocean: ['basic', 'slide'], soft: ['basic', 'pop'], clay: ['basic', 'bounce'], piksel: ['basic', 'step'], brutal: ['basic', 'slide'], emas: ['basic', 'fade'], birukampus: ['basic', 'rise'],
  liquid: ['full', 'bubbles'], night: ['full', 'stars'], sunset: ['full', 'sparks'], neon: ['full', 'scan'], glitch: ['full', 'sparks'], gacha: ['full', 'stars'], panggung: ['full', 'sparks'], pahlawan: ['full', 'sparks'], peraknight: ['full', 'stars'], peraksakura: ['full', 'petals'], biruroyal: ['full', 'sparks'],
};
export const LEVEL_LABEL: Record<Level, string> = { none: 'Tanpa animasi', basic: 'Animasi', full: 'Full animasi' };
