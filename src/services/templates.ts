export interface Template { id: string; label: string; bg: string; button: string; font: string; shape: 'pill' | 'round' | 'square' | 'outline'; dark?: boolean; pro?: boolean }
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
];
