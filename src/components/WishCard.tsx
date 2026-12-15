import { ExternalLink, Eye, Gift } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Wish } from '../types/wish';
import {
  getAvatarColors,
  getInitials,
  getLinkHostname,
} from '../utils/format';

interface WishCardProps {
  wish: Wish;
  isOwner: boolean;
  onSelectWish: (wishId: string) => void;
  onSelectPerson: (personKey: string) => void;
}

export function WishCard({
  wish,
  isOwner,
  onSelectWish,
  onSelectPerson,
}: WishCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [wish.imageUrl]);

  const avatarColors = getAvatarColors(wish.personKey);
  const showImage = Boolean(wish.imageUrl && !imageFailed);

  return (
    <article
      onClick={() => onSelectWish(wish.id)}
      className="animate-wish-enter group flex cursor-pointer flex-row overflow-hidden rounded-3xl border border-stone-200/90 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-red-200 hover:shadow-md"
    >
      <div className="relative min-h-[164px] w-32 shrink-0 overflow-hidden bg-gradient-to-br from-red-50 via-amber-50/70 to-emerald-50 sm:min-h-[188px] sm:w-44 md:w-48">
        {showImage ? (
          <img
            src={wish.imageUrl}
            alt={wish.title}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 p-4 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/90 text-red-700 shadow-xs ring-1 ring-red-100">
              <Gift className="h-6 w-6" />
            </div>
            <span className="text-[11px] font-medium text-stone-500">Sin foto</span>
          </div>
        )}

        {isOwner && (
          <span className="absolute top-2.5 left-2.5 rounded-full bg-emerald-900/90 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-50 shadow-xs backdrop-blur-sm">
            Tuyo
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-3.5 sm:p-4">
        <div className="mb-1.5 flex items-center">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectPerson(wish.personKey);
            }}
            title={`Ver carta de ${wish.personName}`}
            className="inline-flex min-w-0 cursor-pointer items-center gap-2 rounded-full pr-2 text-left transition hover:bg-stone-100"
          >
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ring-1 ${avatarColors.bg} ${avatarColors.text} ${avatarColors.ring}`}
            >
              {getInitials(wish.personName)}
            </span>
            <span className="truncate text-xs font-semibold text-stone-700">
              {wish.personName}
            </span>
          </button>
        </div>

        <h3 className="line-clamp-2 text-base font-bold leading-snug text-stone-900 group-hover:text-red-800">
          {wish.title}
        </h3>

        {wish.description ? (
          <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-stone-600">
            {wish.description}
          </p>
        ) : (
          <p className="mt-1.5 text-sm italic text-stone-400">Sin notas adicionales</p>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
          {wish.link && (
            <a
              href={wish.link}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50/70 px-3 py-2 text-xs font-semibold text-red-800 transition hover:bg-red-100"
            >
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{getLinkHostname(wish.link)}</span>
            </a>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectWish(wish.id);
            }}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-100"
          >
            <Eye className="h-3.5 w-3.5" />
            Ver detalle
          </button>
        </div>
      </div>
    </article>
  );
}
