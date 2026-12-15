import { Gift, Plus, Radio, Sparkles, Users } from 'lucide-react';

interface HeaderProps {
  totalWishes: number;
  totalPeople: number;
  isConnected: boolean;
  isLoading: boolean;
  isConfigured: boolean;
  onOpenNewWish: () => void;
}

export function Header({
  totalWishes,
  totalPeople,
  isConnected,
  isLoading,
  isConfigured,
  onOpenNewWish,
}: HeaderProps) {
  return (
    <header className="relative overflow-hidden border-b border-amber-200/70 bg-gradient-to-br from-[#8B1A1A] via-[#991B1B] to-[#14532D] text-white shadow-sm">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 25%, #FDE68A 0, transparent 22%), radial-gradient(circle at 82% 30%, #FEF3C7 0, transparent 20%), radial-gradient(circle at 55% 85%, #BBF7D0 0, transparent 25%)',
        }}
      />

      <div className="relative mx-auto flex max-w-6xl flex-col gap-6 px-4 py-7 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:py-9">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/30 bg-white/10 px-3 py-1 text-xs font-medium text-amber-100 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              Navidad compartida
            </span>

            {isConfigured && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold backdrop-blur-sm ${
                  isConnected
                    ? 'border border-emerald-300/40 bg-emerald-950/45 text-emerald-100'
                    : 'border border-amber-300/40 bg-amber-950/40 text-amber-100'
                }`}
              >
                <span className="relative flex h-2 w-2">
                  {isConnected && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  )}
                  <span
                    className={`relative inline-flex h-2 w-2 rounded-full ${
                      isConnected ? 'bg-emerald-400' : 'bg-amber-300'
                    }`}
                  />
                </span>
                <Radio className="h-3 w-3" />
                {isLoading ? 'Conectando...' : isConnected ? 'En vivo' : 'Reconectando...'}
              </span>
            )}
          </div>

          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Cartas de Navidad
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-red-100/90 sm:text-base">
              Sube los regalos que deseas con tu foto o link de referencia y mira al instante qué ha
              pedido cada persona, sin recargar la página.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1 text-sm text-amber-50">
            <div className="inline-flex items-center gap-2 rounded-xl bg-black/15 px-3 py-1.5 backdrop-blur-sm">
              <Gift className="h-4 w-4 text-amber-300" />
              <span>
                <strong className="font-semibold text-white">{totalWishes}</strong>{' '}
                {totalWishes === 1 ? 'regalo pedido' : 'regalos pedidos'}
              </span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl bg-black/15 px-3 py-1.5 backdrop-blur-sm">
              <Users className="h-4 w-4 text-emerald-300" />
              <span>
                <strong className="font-semibold text-white">{totalPeople}</strong>{' '}
                {totalPeople === 1 ? 'persona participando' : 'personas participando'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={onOpenNewWish}
            disabled={!isConfigured}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-amber-300 px-5 py-3.5 text-sm font-bold text-stone-950 shadow-lg shadow-black/20 transition hover:bg-amber-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            <Plus className="h-5 w-5" />
            Pedir un regalo
          </button>
        </div>
      </div>
    </header>
  );
}
