import { Check, Share2, Users, X } from 'lucide-react';
import { useState } from 'react';
import type { PersonSummary } from '../types/wish';
import { getAvatarColors, getInitials } from '../utils/format';

interface PersonFilterBarProps {
  people: PersonSummary[];
  totalWishes: number;
  selectedPersonKey: string | null;
  onSelectPerson: (personKey: string | null) => void;
  onCopiedLink: () => void;
}

export function PersonFilterBar({
  people,
  totalWishes,
  selectedPersonKey,
  onSelectPerson,
  onCopiedLink,
}: PersonFilterBarProps) {
  const [copied, setCopied] = useState(false);

  const selectedPerson = selectedPersonKey
    ? people.find((person) => person.personKey === selectedPersonKey) ?? null
    : null;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      onCopiedLink();
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onCopiedLink();
    }
  };

  return (
    <section aria-label="Cartas por persona" className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-stone-700">
          <Users className="h-4 w-4 text-red-700" />
          <span>¿De quién quieres ver la carta?</span>
        </div>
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

      {selectedPerson && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm">
          <div className="text-emerald-950">
            Viendo la carta de <strong>{selectedPerson.personName}</strong> ·{' '}
            <span className="text-emerald-800">
              {selectedPerson.count}{' '}
              {selectedPerson.count === 1 ? 'regalo pedido' : 'regalos pedidos'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-100/70"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" />
                Link copiado
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" />
                Copiar link de esta carta
              </>
            )}
          </button>
        </div>
      )}
    </section>
  );
}
