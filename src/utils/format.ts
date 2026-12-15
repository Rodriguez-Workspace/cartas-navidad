const AVATAR_PALETTES = [
  { bg: 'bg-red-100', text: 'text-red-800', ring: 'ring-red-200' },
  { bg: 'bg-emerald-100', text: 'text-emerald-900', ring: 'ring-emerald-200' },
  { bg: 'bg-amber-100', text: 'text-amber-900', ring: 'ring-amber-200' },
  { bg: 'bg-rose-100', text: 'text-rose-800', ring: 'ring-rose-200' },
  { bg: 'bg-teal-100', text: 'text-teal-900', ring: 'ring-teal-200' },
  { bg: 'bg-orange-100', text: 'text-orange-900', ring: 'ring-orange-200' },
] as const;

const shortDateFormatter = new Intl.DateTimeFormat('es', {
  day: 'numeric',
  month: 'short',
});

export function formatRelativeDate(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);

  if (diffSeconds < 45) {
    return 'Hace un momento';
  }
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return diffMinutes === 1 ? 'Hace 1 min' : `Hace ${diffMinutes} min`;
  }
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return diffHours === 1 ? 'Hace 1 h' : `Hace ${diffHours} h`;
  }
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) {
    return 'Ayer';
  }
  if (diffDays < 7) {
    return `Hace ${diffDays} días`;
  }
  return shortDateFormatter.format(date);
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getAvatarColors(personKey: string): (typeof AVATAR_PALETTES)[number] {
  let hash = 0;
  for (let i = 0; i < personKey.length; i += 1) {
    hash = (hash * 31 + personKey.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTES[hash % AVATAR_PALETTES.length];
}

export function getLinkHostname(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return 'Ver tienda';
  }
}
