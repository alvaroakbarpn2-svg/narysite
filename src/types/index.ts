export type SocialKey = 'instagram' | 'tiktok' | 'youtube' | 'whatsapp' | 'discord' | 'telegram';
export interface LinkItem { id: string; title: string; url: string; hidden?: boolean; featured?: boolean; type?: 'link' | 'header' | 'faq' | 'map' | 'embed' | 'promo' | 'event' | 'quote'; date?: string; sensitive?: boolean; redirect?: boolean; thumb?: string; big?: boolean; start?: string; end?: string }
export interface Profile {
  username: string; name: string; bio: string; photo: string;
  links: LinkItem[]; socials: Partial<Record<SocialKey, string>>;
  theme: string; shape?: 'pill' | 'round' | 'square' | 'outline'; pro?: boolean; hideBrand?: boolean; collect?: boolean; verified?: boolean; banned?: boolean; proUntil?: number; header?: 'klasik' | 'hero' | 'banner'; wallpaper?: 'template' | 'gradient' | 'blur' | 'pattern' | 'image'; pattern?: 'grid' | 'dots' | 'stripes'; wallImage?: string; bg: string; button: string; font: string;
}
