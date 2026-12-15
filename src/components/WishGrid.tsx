import { Gift, Plus, SearchX } from 'lucide-react';
import type { Wish } from '../types/wish';
import { WishCard } from './WishCard';

interface WishGridProps {
  wishes: Wish[];
  totalUnfilteredCount: number;
  isLoading: boolean;
  currentUid: string | null;
  onSelectWish: (wishId: string) => void;
  onSelectPerson: (personKey: string) => void;
  onOpenNewWish: () => void;
  onClearFilters: () => void;
}

export function WishGrid({
  wishes,
  totalUnfilteredCount,
  isLoading,
  currentUid,
  onSelectWish,
  onSelectPerson,
  onOpenNewWish,
  onClearFilters,
}: WishGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-3xl border border-stone-200 bg-white p-4 shadow-xs"
          >
            <div className="aspect-[4/3] w-full animate-pulse rounded-2xl bg-stone-200/70" />
            <div className="mt-4 space-y-2.5">
              <div className="h-4 w-28 animate-pulse rounded-full bg-stone-200/70" />
              <div className="h-5 w-3/4 animate-pulse rounded-full bg-stone-200/70" />
              <div className="h-4 w-full animate-pulse rounded-full bg-stone-100" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (totalUnfilteredCount === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-amber-300 bg-white/80 px-6 py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-700 ring-1 ring-red-100">
          <Gift className="h-8 w-8" />
        </div>
        <h2 className="font-display mt-4 text-2xl font-bold text-stone-900">
          Todavía no hay regalos en la lista
        </h2>
        <p className="mt-2 max-w-md text-sm text-stone-600">
          Sé la primera persona en subir lo que deseas esta Navidad. Todos los demás podrán verlo
          al instante.
        </p>
        <button
          type="button"
          onClick={onOpenNewWish}
          className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-red-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-800"
        >
          <Plus className="h-4 w-4" />
          Pedir el primer regalo
        </button>
      </div>
    );
  }

  if (wishes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-stone-200 bg-white/80 px-6 py-14 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-stone-100 text-stone-500">
          <SearchX className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-stone-900">
          No encontramos regalos con esos filtros
        </h2>
        <p className="mt-1 text-sm text-stone-600">
          Prueba limpiando la búsqueda o seleccionando otra persona o categoría.
        </p>
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-5 cursor-pointer rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100"
        >
          Mostrar todos los regalos
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {wishes.map((wish) => (
        <WishCard
          key={wish.id}
          wish={wish}
          isOwner={Boolean(currentUid && wish.createdByUid === currentUid)}
          onSelectWish={onSelectWish}
          onSelectPerson={onSelectPerson}
        />
      ))}
    </div>
  );
}
