import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { useFavorites } from '../contexts/FavoritesContext';
import { useI18n } from '../contexts/I18nContext';
import { useAllGames } from '../hooks/useGames';
import type { Game } from '../types';

const FavoriteGameRow = ({
  game,
  index,
  total,
  lists,
  activeListId,
  onMove,
  onRemove,
  onReorder,
}: {
  game: Game;
  index: number;
  total: number;
  lists: Array<{ id: string; name: string }>;
  activeListId: string;
  onMove: (gameId: string, listId: string) => void;
  onRemove: (gameId: string) => void;
  onReorder: (from: number, to: number) => void;
}) => {
  const { t } = useI18n();
  return (
  <div className="rounded-xl border border-dark-border bg-dark-card p-3">
    <div className="flex items-start gap-3">
      <Link
        to={`/game/${game.id}`}
        className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-dark-bg focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
        aria-label={t('common.openAria', { title: game.title })}
      >
        <img
          src={game.image}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover"
          onError={(event) => {
            (event.target as HTMLImageElement).style.display = 'none';
          }}
        />
        <i className="fas fa-gamepad absolute inset-0 m-auto text-neon-blue/30" aria-hidden="true"></i>
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/game/${game.id}`} className="min-w-0 truncate font-semibold text-white hover:text-neon-pink focus:outline-none focus-visible:underline">
            {game.title}
          </Link>
          <button
            type="button"
            onClick={() => onRemove(game.id)}
            className="min-h-[36px] rounded-lg px-2 text-gray-400 hover:text-red-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
            aria-label={t('favorites.removeAria', { title: game.title })}
          >
            <i className="fas fa-times" aria-hidden="true"></i>
          </button>
        </div>
        <p className="truncate text-xs text-gray-400">
          {Array.isArray(game.category) ? game.category.join(', ') : game.category}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor={`move-${game.id}`}>{t('favorites.moveToLabel')}</label>
          <select
            id={`move-${game.id}`}
            value={activeListId}
            onChange={(event) => onMove(game.id, event.target.value)}
            className="min-h-[36px] rounded-lg border border-dark-border bg-dark-bg px-2 text-xs text-gray-300 focus:border-neon-blue focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue/60"
          >
            {lists.map((list) => (
              <option key={list.id} value={list.id}>{list.name}</option>
            ))}
          </select>
          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              onClick={() => onReorder(index, index - 1)}
              disabled={index === 0}
              className="min-h-[36px] min-w-[36px] rounded-lg border border-dark-border text-gray-400 disabled:opacity-30 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
              aria-label={t('favorites.moveGameUpAria', { title: game.title })}
            >
              <i className="fas fa-arrow-up text-xs" aria-hidden="true"></i>
            </button>
            <button
              type="button"
              onClick={() => onReorder(index, index + 1)}
              disabled={index === total - 1}
              className="min-h-[36px] min-w-[36px] rounded-lg border border-dark-border text-gray-400 disabled:opacity-30 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
              aria-label={t('favorites.moveGameDownAria', { title: game.title })}
            >
              <i className="fas fa-arrow-down text-xs" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
  );
};

const FavoritesPage = () => {
  const { t } = useI18n();
  const {
    favorites,
    lists,
    activeList,
    activeListId,
    createList,
    renameList,
    deleteList,
    reorderLists,
    setActiveList,
    moveGameToList,
    removeGameFromList,
    reorderGames,
  } = useFavorites();
  const { games, loading, error } = useAllGames();
  const [newListName, setNewListName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [dragListIndex, setDragListIndex] = useState<number | null>(null);
  const [dragGameIndex, setDragGameIndex] = useState<number | null>(null);
  const [status, setStatus] = useState('');

  const gameMap = useMemo(() => new Map(games.map((game) => [game.id, game])), [games]);
  const activeGames = useMemo(
    () => activeList.gameIds.map((id) => gameMap.get(id)).filter((game): game is Game => Boolean(game)),
    [activeList.gameIds, gameMap],
  );

  const announce = (message: string) => {
    setStatus(message);
    window.setTimeout(() => setStatus(''), 3000);
  };

  const handleCreate = (event: React.FormEvent) => {
    event.preventDefault();
    const requestedName = newListName.trim() || 'Untitled list';
    createList(newListName);
    setNewListName('');
    announce(t('favorites.created', { name: requestedName }));
  };

  const startRename = (listId: string, currentName: string) => {
    setEditingId(listId);
    setDraftName(currentName);
  };

  const submitRename = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingId) return;
    renameList(editingId, draftName);
    setEditingId(null);
    announce(t('favorites.renamed'));
  };

  const handleDelete = (listId: string) => {
    const target = lists.find((list) => list.id === listId);
    if (!target) return;
    if (deleteList(listId)) {
      announce(t('favorites.deleted', { name: target.name }));
    } else {
      announce(t('favorites.deleteBlocked'));
    }
  };

  return (
    <div className="animate-fade-in">
      <SEO
        title={t('favorites.seoTitle')}
        description={t('favorites.seoDesc')}
        url="https://games.misitebo.win/favorites"
      />

      <section className="relative overflow-hidden rounded-2xl border border-neon-pink/25 bg-gradient-to-br from-dark-card via-dark-bg to-neon-pink/5 px-5 py-8 sm:px-9 sm:py-10 mb-8">
        <div className="absolute -right-20 -top-16 h-52 w-52 rounded-full bg-neon-pink/10 blur-3xl" aria-hidden="true"></div>
        <div className="relative">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-neon-pink">{t('favorites.eyebrow')}</p>
          <h1 className="mb-3 text-3xl font-bold text-white sm:text-4xl">{t('favorites.title')}</h1>
          <p className="max-w-2xl text-sm leading-relaxed text-gray-300 sm:text-base">
            {t('favorites.desc')}
          </p>
          <div className="mt-5 flex flex-wrap gap-3 text-xs text-gray-400">
            <span className="inline-flex items-center gap-2 rounded-full border border-dark-border bg-dark-bg/60 px-3 py-1.5">
              <i className="fas fa-heart text-neon-pink" aria-hidden="true"></i>
              {t('favorites.favoriteGames', { count: favorites.length })}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-dark-border bg-dark-bg/60 px-3 py-1.5">
              <i className="fas fa-folder-tree text-neon-blue" aria-hidden="true"></i>
              {t('favorites.collections', { count: lists.length })}
            </span>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="space-y-4" aria-label={t('favorites.collectionsAria')}>
          <form onSubmit={handleCreate} className="rounded-xl border border-dark-border bg-dark-card p-4">
            <label htmlFor="new-collection-name" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-400">
              {t('favorites.newCollection')}
            </label>
            <div className="flex gap-2">
              <input
                id="new-collection-name"
                value={newListName}
                onChange={(event) => setNewListName(event.target.value)}
                maxLength={40}
                placeholder={t('favorites.namePlaceholder')}
                className="min-w-0 flex-1 rounded-lg border border-dark-border bg-dark-bg px-3 py-2 text-sm text-white placeholder-gray-500 focus:border-neon-pink focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-pink/60"
              />
              <button type="submit" className="rounded-lg border border-neon-pink/40 bg-neon-pink/10 px-3 text-neon-pink hover:bg-neon-pink/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-pink" aria-label={t('favorites.createAria')}>
                <i className="fas fa-plus" aria-hidden="true"></i>
              </button>
            </div>
          </form>

          <ul className="space-y-2">
            {lists.map((list, index) => {
              const active = list.id === activeListId;
              const isDefault = list.id === 'default';
              return (
                <li
                  key={list.id}
                  draggable
                  onDragStart={(event) => {
                    setDragListIndex(index);
                    event.dataTransfer.effectAllowed = 'move';
                  }}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault();
                    if (dragListIndex !== null) reorderLists(dragListIndex, index);
                    setDragListIndex(null);
                  }}
                  className={`rounded-xl border p-3 transition-colors ${
                    active ? 'border-neon-pink/50 bg-neon-pink/10' : 'border-dark-border bg-dark-card'
                  }`}
                >
                  {editingId === list.id ? (
                    <form onSubmit={submitRename} className="flex gap-1.5">
                      <label htmlFor={`rename-${list.id}`} className="sr-only">{t('favorites.collectionNameLabel')}</label>
                      <input
                        id={`rename-${list.id}`}
                        autoFocus
                        value={draftName}
                        onChange={(event) => setDraftName(event.target.value)}
                        maxLength={40}
                        className="min-w-0 flex-1 rounded-lg border border-dark-border bg-dark-bg px-2 py-1.5 text-sm text-white focus:border-neon-pink focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-pink/60"
                      />
                      <button type="submit" className="min-h-[32px] rounded-lg border border-neon-green/40 px-2 text-neon-green" aria-label={t('favorites.saveNameAria')}>
                        <i className="fas fa-check text-xs" aria-hidden="true"></i>
                      </button>
                      <button type="button" onClick={() => setEditingId(null)} className="min-h-[32px] rounded-lg border border-dark-border px-2 text-gray-400" aria-label={t('favorites.cancelRenameAria')}>
                        <i className="fas fa-times text-xs" aria-hidden="true"></i>
                      </button>
                    </form>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <i className="fas fa-grip-vertical cursor-grab text-gray-400" aria-hidden="true"></i>
                      <button
                        type="button"
                        onClick={() => setActiveList(list.id)}
                        aria-current={active ? 'true' : undefined}
                        className="min-w-0 flex-1 truncate text-left text-sm font-medium text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
                      >
                        {list.name}
                        {isDefault && <span className="ml-1 text-[10px] text-gray-400">{t('favorites.default')}</span>}
                      </button>
                      <span className="text-[10px] text-gray-400">{list.gameIds.length}</span>
                      <div className="flex items-center">
                        <button
                          type="button"
                          onClick={() => reorderLists(index, index - 1)}
                          disabled={index === 0}
                          className="min-h-[30px] min-w-[28px] rounded text-gray-400 disabled:opacity-30 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
                          aria-label={t('favorites.moveUpAria', { name: list.name })}
                        >
                          <i className="fas fa-chevron-up text-[10px]" aria-hidden="true"></i>
                        </button>
                        <button
                          type="button"
                          onClick={() => reorderLists(index, index + 1)}
                          disabled={index === lists.length - 1}
                          className="min-h-[30px] min-w-[28px] rounded text-gray-400 disabled:opacity-30 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
                          aria-label={t('favorites.moveDownAria', { name: list.name })}
                        >
                          <i className="fas fa-chevron-down text-[10px]" aria-hidden="true"></i>
                        </button>
                        <button
                          type="button"
                          onClick={() => startRename(list.id, list.name)}
                          className="min-h-[30px] min-w-[28px] rounded text-gray-400 hover:text-neon-blue focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
                          aria-label={t('favorites.renameAria', { name: list.name })}
                        >
                          <i className="fas fa-pen text-[10px]" aria-hidden="true"></i>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(list.id)}
                          className="min-h-[30px] min-w-[28px] rounded text-gray-400 hover:text-red-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                          aria-label={t('favorites.deleteAria', { name: list.name })}
                          title={isDefault ? t('favorites.deleteDefaultTitle') : t('favorites.deleteTitle')}
                        >
                          <i className="fas fa-trash text-[10px]" aria-hidden="true"></i>
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="text-[11px] leading-relaxed text-gray-400">
            {t('favorites.hint')}
          </p>
        </aside>

        <section aria-labelledby="active-collection-heading">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-neon-pink">{t('favorites.activeCollection')}</p>
              <h2 id="active-collection-heading" className="text-2xl font-bold text-white">{activeList.name}</h2>
              <p className="text-sm text-gray-400" role="status" aria-live="polite">
                {loading ? t('common.loading') : t('favorites.countOf', { shown: activeGames.length, total: favorites.length })}
              </p>
            </div>
            <Link to="/browse" className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-neon-blue/40 bg-neon-blue/10 px-3 text-sm text-neon-blue hover:bg-neon-blue/20">
              <i className="fas fa-plus" aria-hidden="true"></i>
              {t('favorites.addGames')}
            </Link>
          </div>

          {status && (
            <div className="mb-4 rounded-lg border border-neon-green/30 bg-neon-green/10 px-4 py-2 text-sm text-neon-green" role="status" aria-live="polite">
              {status}
            </div>
          )}

          {loading ? (
            <div className="flex h-56 items-center justify-center" role="status" aria-label={t('favorites.loading')}>
              <div className="h-12 w-12 animate-spin rounded-full border-t-2 border-b-2 border-neon-pink"></div>
            </div>
          ) : error ? (
            <div className="rounded-lg border border-red-500/30 bg-red-900/20 px-4 py-3 text-red-300" role="alert">{error}</div>
          ) : activeGames.length === 0 ? (
            <div className="rounded-xl border border-dark-border bg-dark-card p-6 text-center">
              <i className="fas fa-heart-crack mb-3 text-3xl text-gray-400" aria-hidden="true"></i>
              <p className="mb-1 font-semibold text-white">{t('favorites.emptyTitle')}</p>
              <p className="mb-4 text-sm text-gray-400">{t('favorites.emptyDesc')}</p>
              <Link to="/browse" className="btn btn-primary inline-flex items-center">
                <i className="fas fa-compass mr-2" aria-hidden="true"></i>
                {t('favorites.browseGames')}
              </Link>
            </div>
          ) : (
            <ul className="space-y-2.5" aria-label={t('favorites.gamesIn', { name: activeList.name })}>
              {activeGames.map((game, index) => (
                <li
                  key={game.id}
                  draggable
                  onDragStart={(event) => {
                    setDragGameIndex(index);
                    event.dataTransfer.effectAllowed = 'move';
                  }}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault();
                    if (dragGameIndex !== null) reorderGames(activeListId, dragGameIndex, index);
                    setDragGameIndex(null);
                  }}
                >
                  <FavoriteGameRow
                    game={game}
                    index={index}
                    total={activeGames.length}
                    lists={lists}
                    activeListId={activeListId}
                    onMove={(gameId, listId) => {
                      moveGameToList(gameId, listId);
                      const target = lists.find((list) => list.id === listId);
                      announce(t('favorites.moved', { name: target?.name ?? t('favorites.untitled') }));
                    }}
                    onRemove={(gameId) => {
                      removeGameFromList(gameId, activeListId);
                      announce(t('favorites.removed'));
                    }}
                    onReorder={(from, to) => reorderGames(activeListId, from, to)}
                  />
                </li>
              ))}
            </ul>
          )}

          <p className="mt-6 text-center text-sm text-gray-400">
            {t('favorites.oldView')} <Link to="/?favorites=true" className="text-neon-pink hover:underline">{t('favorites.flatView')}</Link>.
          </p>
        </section>
      </div>
    </div>
  );
};

export default FavoritesPage;
