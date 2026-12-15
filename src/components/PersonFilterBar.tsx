import { Plus, Users, X } from 'lucide-react';
import type { PersonSummary } from '../types/wish';
import { getAvatarColors, getInitials } from '../utils/format';

interface PersonFilterBarProps {
  people: PersonSummary[];
  totalWishes: number;
  selectedPersonKey: string | null;
  isConfigured: boolean;
  onSelectPerson: (personKey: string | null) => void;
  onOpenNewWish: () => void;
}

export function PersonFilterBar({
  people,
  totalWishes,
  selectedPersonKey,
  isConfigured,
  onSelectPerson,
  onOpenNewWish,
}: PersonFilterBarProps) {
  return (
    <section aria-label="Cartas por persona" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-base font-semibold text-stone-800">
          <Users className="h-4 w-4 text-red-700" />
          <span>¿De quién quieres ver la carta?</span>
        </div>

        <div className="flex items-center gap-3">
          {selectedPersonKey && (
            <button
              type="button"
              onClick={() => onSelectPerson(null)}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-red-700 hover:text-red-800"
            >
              <X className="h-3.5 w-3.5" />
              Ver todos
            </button>
          )}

          <button
            type="button"
            onClick={onOpenNewWish}
            disabled={!isConfigured}
            className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-red-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            Pedir un regalo
          </button>
        </div>
      </div>

      <div className="scrollbar-thin flex items-center gap-2.5 overflow-x-auto pb-1.5">
        <button
          type="button"
          onClick={() => onSelectPerson(null)}
          className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
            selectedPersonKey === null
              ? 'border-red-700 bg-red-700 text-white shadow-sm'
              : 'border-stone-200 bg-white text-stone-700 hover:border-red-200 hover:bg-red-50/60'
          }`}
        >
          <span>Todos</span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs ${
              selectedPersonKey === null
                ? 'bg-white/20 text-white'
                : 'bg-stone-100 text-stone-600'
            }`}
          >
            {totalWishes}
          </span>
        </button>

        {people.map((person) => {
          const isSelected = selectedPersonKey === person.personKey;
          const colors = getAvatarColors(person.personKey);

          return (
            <button
              key={person.personKey}
              type="button"
              onClick={() =>
                onSelectPerson(isSelected ? null : person.personKey)
              }
              className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border py-1.5 pr-3.5 pl-1.5 text-sm font-semibold transition ${
                isSelected
                  ? 'border-emerald-800 bg-emerald-900 text-white shadow-sm'
                  : 'border-stone-200 bg-white text-stone-700 hover:border-emerald-200 hover:bg-emerald-50/50'
              }`}
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ring-1 ${
                  isSelected
                    ? 'bg-white/20 text-white ring-white/30'
                    : `${colors.bg} ${colors.text} ${colors.ring}`
                }`}
              >
                {getInitials(person.personName)}
              </span>
              <span>{person.personName}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  isSelected
                    ? 'bg-white/20 text-white'
                    : 'bg-stone-100 text-stone-600'
                }`}
              >
                {person.count}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
