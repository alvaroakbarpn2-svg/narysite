export type SocialKey = 'instagram' | 'tiktok' | 'youtube' | 'whatsapp' | 'discord' | 'telegram';
export interface LinkItem { id: string; title: string; url: string }
export interface Profile {
  username: string; name: string; bio: string; photo: string;
  links: LinkItem[]; socials: Partial<Record<SocialKey, string>>;
  theme: 'aurora' | 'snow' | 'night' | 'custom'; bg: string; button: string; font: string;
}
