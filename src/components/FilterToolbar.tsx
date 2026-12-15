import { ArrowUpDown, Search, Tag, X } from 'lucide-react';
import { WISH_CATEGORIES, type WishSortOption } from '../types/wish';

interface FilterToolbarProps {
  query: string;
  category: string;
  sort: WishSortOption;
  hasActiveFilters: boolean;
  onQueryChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onSortChange: (value: WishSortOption) => void;
  onClearFilters: () => void;
}

export function FilterToolbar({
  query,
  category,
  sort,
  hasActiveFilters,
  onQueryChange,
  onCategoryChange,
  onSortChange,
  onClearFilters,
}: FilterToolbarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-stone-200/80 bg-white/90 p-3 shadow-xs sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Buscar por regalo, persona o detalle..."
          aria-label="Buscar regalos"
          className="w-full rounded-xl border border-stone-200 bg-stone-50/70 py-2.5 pr-9 pl-10 text-sm text-stone-900 placeholder:text-stone-400 focus:border-red-600 focus:bg-white focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange('')}
            aria-label="Limpiar búsqueda"
            className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-full p-1 text-stone-400 hover:bg-stone-200/60 hover:text-stone-700"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap">
        <div className="relative flex-1 sm:w-44 sm:flex-none">
          <Tag className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <select
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
            aria-label="Filtrar por categoría"
            className="w-full cursor-pointer appearance-none rounded-xl border border-stone-200 bg-stone-50/70 py-2.5 pr-8 pl-9 text-sm font-medium text-stone-700 focus:border-red-600 focus:bg-white focus:outline-none"
          >
            <option value="all">Todas las categorías</option>
            {WISH_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="relative flex-1 sm:w-44 sm:flex-none">
          <ArrowUpDown className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value as WishSortOption)}
            aria-label="Ordenar regalos"
            className="w-full cursor-pointer appearance-none rounded-xl border border-stone-200 bg-stone-50/70 py-2.5 pr-8 pl-9 text-sm font-medium text-stone-700 focus:border-red-600 focus:bg-white focus:outline-none"
          >
            <option value="newest">Más recientes</option>
            <option value="person">Por persona (A–Z)</option>
            <option value="title">Por regalo (A–Z)</option>
          </select>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-xs font-semibold text-stone-600 transition hover:bg-stone-100"
          >
            <X className="h-3.5 w-3.5" />
            Limpiar
          </button>
        )}
      </div>
    </div>
  );
}
