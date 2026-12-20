export type AvatarGender = 'boy' | 'girl';

export interface AvatarOption {
  id: string;
  label: string;
  gender: AvatarGender;
  src: string;
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  // Boy avatars (12)
  { id: 'boy-headphones', label: 'Headphones', gender: 'boy', src: '/avatars/boy-headphones.png' },
  { id: 'boy-glasses', label: 'Glasses', gender: 'boy', src: '/avatars/boy-glasses.png' },
  { id: 'boy-jacket', label: 'Casual Jacket', gender: 'boy', src: '/avatars/boy-jacket.png' },
  { id: 'boy-beard-shirt', label: 'Classic Shirt', gender: 'boy', src: '/avatars/boy-beard-shirt.png' },
  { id: 'boy-plaid', label: 'Plaid & Specs', gender: 'boy', src: '/avatars/boy-plaid.png' },
  { id: 'boy-curly-mint', label: 'Curly Mint', gender: 'boy', src: '/avatars/boy-curly-mint.png' },
  { id: 'boy-kimono', label: 'Indigo Kimono', gender: 'boy', src: '/avatars/boy-kimono.png' },
  { id: 'boy-scarf', label: 'Scarf', gender: 'boy', src: '/avatars/boy-scarf.png' },
  { id: 'boy-dreads', label: 'Dreadlocks', gender: 'boy', src: '/avatars/boy-dreads.png' },
  { id: 'boy-keffiyeh', label: 'Keffiyeh', gender: 'boy', src: '/avatars/boy-keffiyeh.png' },
  { id: 'boy-sailor', label: 'Red Scarf', gender: 'boy', src: '/avatars/boy-sailor.png' },
  { id: 'boy-sombrero', label: 'Sombrero', gender: 'boy', src: '/avatars/boy-sombrero.png' },

  // Girl avatars (12)
  { id: 'girl-glasses-bun', label: 'Glasses & Bun', gender: 'girl', src: '/avatars/girl-glasses-bun.png' },
  { id: 'girl-bob-hoodie', label: 'Hoodie & Shades', gender: 'girl', src: '/avatars/girl-bob-hoodie.png' },
  { id: 'girl-saree', label: 'Jasmine & Saree', gender: 'girl', src: '/avatars/girl-saree.png' },
  { id: 'girl-long-pink', label: 'Pink Classic', gender: 'girl', src: '/avatars/girl-long-pink.png' },
  { id: 'girl-braids', label: 'Braids & Hoops', gender: 'girl', src: '/avatars/girl-braids.png' },
  { id: 'girl-sakura', label: 'Sakura Kimono', gender: 'girl', src: '/avatars/girl-sakura.png' },
  { id: 'girl-blonde-shades', label: 'Sunny Waves', gender: 'girl', src: '/avatars/girl-blonde-shades.png' },
  { id: 'girl-bandana', label: 'Red Bandana', gender: 'girl', src: '/avatars/girl-bandana.png' },
  { id: 'girl-flower', label: 'Flower Braids', gender: 'girl', src: '/avatars/girl-flower.png' },
  { id: 'girl-puff', label: 'Gold Hoops', gender: 'girl', src: '/avatars/girl-puff.png' },
  { id: 'girl-hijab', label: 'Hijab', gender: 'girl', src: '/avatars/girl-hijab.png' },
  { id: 'girl-conical', label: 'Conical Hat', gender: 'girl', src: '/avatars/girl-conical.png' },
];

export const DEFAULT_AVATAR_URL = '/avatars/boy-headphones.png';
export const AVATAR_STORAGE_KEY = 'skye_selected_avatar_v1';
export const AVATAR_EVENT_NAME = 'skye-avatar-updated';

export function getStoredAvatarUrl(): string {
  if (typeof window === 'undefined') return DEFAULT_AVATAR_URL;
  try {
    const saved = window.localStorage.getItem(AVATAR_STORAGE_KEY);
    if (saved && saved.trim()) return saved;
  } catch {
    // ignore storage errors
  }
  return DEFAULT_AVATAR_URL;
}

export function setStoredAvatarUrl(url: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AVATAR_STORAGE_KEY, url);
    window.dispatchEvent(new CustomEvent(AVATAR_EVENT_NAME, { detail: url }));
  } catch {
    // ignore storage errors
  }
}
