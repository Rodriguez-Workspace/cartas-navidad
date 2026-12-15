import { useCallback, useEffect, useMemo, useState } from 'react';
import { FilterToolbar } from './components/FilterToolbar';
import { Header } from './components/Header';
import { PersonFilterBar } from './components/PersonFilterBar';
import { SetupBanner } from './components/SetupBanner';
import { ToastContainer, type ToastItem } from './components/Toast';
import { WishDetailModal } from './components/WishDetailModal';
import { WishFormModal } from './components/WishFormModal';
import { WishGrid } from './components/WishGrid';
import { ensureAnonymousAuth, isFirebaseConfigured } from './lib/firebase';
import {
  createWish,
  deleteWish,
  subscribeToWishes,
  updateWish,
} from './services/wishes';
import type { Wish, WishFormInput, WishSortOption } from './types/wish';
import {
  derivePeopleSummaries,
  filterAndSortWishes,
  normalizePersonKey,
} from './utils/validation';

function readInitialPersonParam(): string | null {
  const raw = new URLSearchParams(window.location.search).get('persona');
  if (!raw) return null;
  const normalized = normalizePersonKey(raw);
  return normalized || null;
}

export function App() {
  const [currentUid, setCurrentUid] = useState<string | null>(null);
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [isLoading, setIsLoading] = useState(isFirebaseConfigured);
  const [isConnected, setIsConnected] = useState(false);

  const [selectedPersonKey, setSelectedPersonKey] = useState<string | null>(readInitialPersonParam);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState<WishSortOption>('newest');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingWish, setEditingWish] = useState<Wish | null>(null);
  const [selectedWishId, setSelectedWishId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((type: ToastItem['type'], message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setSelectedPersonKey(readInitialPersonParam());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleSelectPerson = useCallback((personKey: string | null) => {
    setSelectedPersonKey(personKey);
    const url = new URL(window.location.href);
    if (personKey) {
      url.searchParams.set('persona', personKey);
    } else {
      url.searchParams.delete('persona');
    }
    window.history.replaceState({}, '', url.toString());
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      return;
    }

    let unsubscribe: (() => void) | null = null;
    let cancelled = false;

    ensureAnonymousAuth()
      .then((uid) => {
        if (cancelled) return;
        setCurrentUid(uid);

        unsubscribe = subscribeToWishes(
          (nextWishes, meta) => {
            setWishes(nextWishes);
            setIsLoading(false);
            setIsConnected(!meta.fromCache);

            if (meta.addedFromOthers.length > 0) {
              const latest = meta.addedFromOthers[0];
              pushToast(
                'info',
                `${latest.personName} agregó "${latest.title}" a su carta.`,
              );
            }
          },
          (error) => {
            console.error('Error en suscripción en tiempo real:', error);
            setIsLoading(false);
            setIsConnected(false);
            pushToast('error', 'No pudimos conectar en tiempo real con Firebase.');
          },
          uid,
        );
      })
      .catch((error) => {
        console.error('Error iniciando sesión anónima:', error);
        if (!cancelled) {
          setIsLoading(false);
          setIsConnected(false);
          pushToast('error', 'No se pudo iniciar la sesión en Firebase.');
        }
      });

    return () => {
      cancelled = true;
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [pushToast]);

  const people = useMemo(() => derivePeopleSummaries(wishes), [wishes]);

  const visibleWishes = useMemo(
    () =>
      filterAndSortWishes(wishes, {
        personKey: selectedPersonKey,
        query,
        category,
        sort,
      }),
    [wishes, selectedPersonKey, query, category, sort],
  );

  const selectedWish = useMemo(
    () => (selectedWishId ? wishes.find((w) => w.id === selectedWishId) ?? null : null),
    [wishes, selectedWishId],
  );

  useEffect(() => {
    if (selectedWishId && !isLoading && !selectedWish) {
      setSelectedWishId(null);
      pushToast('info', 'Ese regalo fue eliminado de la lista.');
    }
  }, [selectedWishId, selectedWish, isLoading, pushToast]);

  const selectedPersonSummary = useMemo(
    () => people.find((p) => p.personKey === selectedPersonKey) ?? null,
    [people, selectedPersonKey],
  );

  const hasActiveFilters = Boolean(selectedPersonKey || query.trim() || category !== 'all');

  const clearFilters = () => {
    handleSelectPerson(null);
    setQuery('');
    setCategory('all');
    setSort('newest');
  };

  const handleOpenNewWish = () => {
    setEditingWish(null);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (payload: {
    input: WishFormInput;
    photoFile: File | null;
    removePhoto: boolean;
    onUploadProgress: (pct: number) => void;
  }) => {
    const uid = currentUid ?? (await ensureAnonymousAuth());

    if (editingWish) {
      await updateWish(editingWish, payload.input, uid, {
        photoFile: payload.photoFile,
        removePhoto: payload.removePhoto,
        onUploadProgress: payload.onUploadProgress,
      });
      pushToast('success', 'Regalo actualizado correctamente.');
    } else {
      await createWish(
        payload.input,
        uid,
        payload.photoFile,
        payload.onUploadProgress,
      );
      pushToast('success', '¡Regalo subido a tu carta de Navidad!');
    }
  };

  const handleDeleteWish = async (wish: Wish) => {
    try {
      await deleteWish(wish);
      pushToast('success', 'Regalo eliminado.');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'No se pudo eliminar el regalo.';
      pushToast('error', message);
      throw error;
    }
  };

  return (
    <div className="min-h-screen pb-16">
      <Header
        totalWishes={wishes.length}
        totalPeople={people.length}
        isConnected={isConnected}
        isLoading={isLoading}
        isConfigured={isFirebaseConfigured}
        onOpenNewWish={handleOpenNewWish}
      />

      <main className="mx-auto max-w-6xl space-y-6 px-4 pt-6 sm:px-6 sm:pt-8">
        {!isFirebaseConfigured ? (
          <SetupBanner />
        ) : (
          <>
            <PersonFilterBar
              people={people}
              totalWishes={wishes.length}
              selectedPersonKey={selectedPersonKey}
              onSelectPerson={handleSelectPerson}
              onCopiedLink={() => pushToast('success', 'Enlace de la carta copiado.')}
            />

            <FilterToolbar
              query={query}
              category={category}
              sort={sort}
              hasActiveFilters={hasActiveFilters}
              onQueryChange={setQuery}
              onCategoryChange={setCategory}
              onSortChange={setSort}
              onClearFilters={clearFilters}
            />

            <WishGrid
              wishes={visibleWishes}
              totalUnfilteredCount={wishes.length}
              isLoading={isLoading}
              currentUid={currentUid}
              onSelectWish={(id) => setSelectedWishId(id)}
              onSelectPerson={handleSelectPerson}
              onOpenNewWish={handleOpenNewWish}
              onClearFilters={clearFilters}
            />
          </>
        )}
      </main>

      <WishFormModal
        isOpen={isFormOpen}
        editingWish={editingWish}
        people={people}
        defaultPersonName={selectedPersonSummary?.personName ?? ''}
        onClose={() => {
          setIsFormOpen(false);
          setEditingWish(null);
        }}
        onSubmit={handleFormSubmit}
      />

      <WishDetailModal
        wish={selectedWish}
        isOwner={Boolean(selectedWish && currentUid && selectedWish.createdByUid === currentUid)}
        onClose={() => setSelectedWishId(null)}
        onEdit={(wish) => {
          setSelectedWishId(null);
          setEditingWish(wish);
          setIsFormOpen(true);
        }}
        onDelete={handleDeleteWish}
        onSelectPerson={handleSelectPerson}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
