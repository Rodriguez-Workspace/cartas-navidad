import {
  Calendar,
  ExternalLink,
  Gift,
  Loader2,
  Pencil,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Wish } from '../types/wish';
import {
  formatRelativeDate,
  getAvatarColors,
  getInitials,
  getLinkHostname,
} from '../utils/format';

interface WishDetailModalProps {
  wish: Wish | null;
  isOwner: boolean;
  onClose: () => void;
  onEdit: (wish: Wish) => void;
  onDelete: (wish: Wish) => Promise<void>;
  onSelectPerson: (personKey: string) => void;
}

export function WishDetailModal({
  wish,
  isOwner,
  onClose,
  onEdit,
  onDelete,
  onSelectPerson,
}: WishDetailModalProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setImageFailed(false);
    setConfirmingDelete(false);
    setIsDeleting(false);
  }, [wish?.id, wish?.imageUrl]);

  useEffect(() => {
    if (!wish) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isDeleting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [wish, isDeleting, onClose]);

  if (!wish) return null;

  const avatarColors = getAvatarColors(wish.personKey);
  const showImage = Boolean(wish.imageUrl && !imageFailed);

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete(wish);
      onClose();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wish-detail-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-stone-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={() => {
        if (!isDeleting) onClose();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:max-w-2xl sm:rounded-3xl"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-red-50 via-amber-50 to-emerald-50">
          {showImage ? (
            <img
              src={wish.imageUrl}
              alt={wish.title}
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/90 text-red-700 shadow-sm">
                <Gift className="h-8 w-8" />
              </div>
              <span className="text-sm font-medium text-stone-500">Sin foto adjunta</span>
            </div>
          )}

          <button
            type="button"
            disabled={isDeleting}
            onClick={onClose}
            aria-label="Cerrar detalle"
            className="absolute top-4 right-4 cursor-pointer rounded-full bg-stone-950/65 p-2 text-white backdrop-blur-sm transition hover:bg-stone-950/85"
          >
            <X className="h-5 w-5" />
          </button>

          <span className="absolute bottom-4 left-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-stone-800 shadow-sm">
            {wish.category}
          </span>
        </div>

        <div className="space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                onSelectPerson(wish.personKey);
                onClose();
              }}
              className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-stone-200 bg-stone-50 py-1 pr-3.5 pl-1.5 text-sm font-semibold text-stone-800 transition hover:border-red-200 hover:bg-red-50"
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ring-1 ${avatarColors.bg} ${avatarColors.text} ${avatarColors.ring}`}
              >
                {getInitials(wish.personName)}
              </span>
              <User className="h-3.5 w-3.5 text-stone-400" />
              <span>{wish.personName}</span>
            </button>

            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500">
              <Calendar className="h-3.5 w-3.5" />
              {formatRelativeDate(wish.createdAt)}
            </span>
          </div>

          <div>
            <h2 id="wish-detail-title" className="font-display text-2xl font-bold text-stone-900">
              {wish.title}
            </h2>
            {wish.description ? (
              <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-stone-700">
                {wish.description}
              </p>
            ) : (
              <p className="mt-2 text-sm italic text-stone-400">
                No se agregaron notas adicionales para este regalo.
              </p>
            )}
          </div>

          {wish.link && (
            <a
              href={wish.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-red-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-800"
            >
              <ExternalLink className="h-4 w-4" />
              Abrir producto en {getLinkHostname(wish.link)}
            </a>
          )}

          {isOwner && (
            <div className="border-t border-stone-100 pt-4">
              {!confirmingDelete ? (
                <div className="flex flex-wrap items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => onEdit(wish)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100"
                  >
                    <Pencil className="h-4 w-4" />
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(true)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
                  >
                    <Trash2 className="h-4 w-4" />
                    Eliminar
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50/70 p-3.5">
                  <span className="text-xs font-semibold text-red-900">
                    ¿Seguro que deseas eliminar este regalo?
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => setConfirmingDelete(false)}
                      className="cursor-pointer rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={handleConfirmDelete}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-red-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-60"
                    >
                      {isDeleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      Sí, eliminar
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
