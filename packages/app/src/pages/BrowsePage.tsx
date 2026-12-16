import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SEO from '../components/SEO';
import GameCard from '../components/GameCard';
import { useI18n } from '../contexts/I18nContext';
import { useAllGames } from '../hooks/useGames';
import { useReviews } from '../contexts/ReviewsContext';
import {
  applyBrowseFilters,
  buildBrowseFacets,
  deleteSavedFilter,
  getActiveFilterCount,
  loadSavedFilters,
  parseBrowseState,
  saveBrowseFilter,
  serializeBrowseState,
  toggleBrowseValue,
  type BrowseState,
  type BrowseSort,
  type SavedBrowseFilter,
} from '../services/browseFilters';
import type { PlayerMode } from '../services/gameTaxonomy';

const SORT_OPTIONS: Array<{ value: BrowseSort; labelKey: 'browse.sortRelevance' | 'browse.sortTitle' | 'browse.sortCategory' | 'browse.sortRating' }> = [
  { value: 'relevance', labelKey: 'browse.sortRelevance' },
  { value: 'title', labelKey: 'browse.sortTitle' },
  { value: 'category', labelKey: 'browse.sortCategory' },
  { value: 'rating', labelKey: 'browse.sortRating' },
];

const Chip = ({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean;
  label: string;
  count?: number;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue ${
      active
        ? 'border-neon-blue bg-neon-blue/15 text-neon-blue'
        : 'border-dark-border bg-dark-bg/60 text-gray-300 hover:border-neon-blue/50 hover:text-white'
    }`}
  >
    <span>{label}</span>
    {typeof count === 'number' && <span className="text-[10px] text-gray-400">{count}</span>}
  </button>
);

const BrowsePage = () => {
  const { t } = useI18n();
  const { games, loading, error } = useAllGames();
  const { getAllSummaries } = useReviews();
  const [searchParams, setSearchParams] = useSearchParams();
  const state = useMemo(() => parseBrowseState(searchParams.toString()), [searchParams]);
  const [queryInput, setQueryInput] = useState(state.query);
  const [showAllTags, setShowAllTags] = useState(false);
  const [saved, setSaved] = useState<SavedBrowseFilter[]>(() => loadSavedFilters());
  const [saveName, setSaveName] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    setQueryInput(state.query);
  }, [state.query]);

  const facets = useMemo(() => buildBrowseFacets(games), [games]);
  const ratings = getAllSummaries();
  const results = useMemo(() => applyBrowseFilters(games, state, ratings), [games, state, ratings]);
  const activeCount = getActiveFilterCount(state);
  const visibleTags = showAllTags ? facets.tags : facets.tags.slice(0, 18);
  const playerLabel = (mode: PlayerMode) =>
    t(mode === 'single' ? 'players.single' : mode === 'two-player' ? 'players.two-player' : 'players.multiplayer');

  const updateState = (patch: Partial<BrowseState>, replace = true) => {
    const next = { ...state, ...patch };
    const params = new URLSearchParams(serializeBrowseState(next));
    setSearchParams(params, { replace });
  };

  const submitQuery = (event: React.FormEvent) => {
    event.preventDefault();
    updateState({ query: queryInput.trim() }, false);
  };

  const clearAll = () => {
    setQueryInput('');
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const share = async () => {
    const query = serializeBrowseState(state);
    const url = `${window.location.origin}/browse${query ? `?${query}` : ''}`;
    try {
      await navigator.clipboard.writeText(url);
      setStatus(t('browse.shareCopied'));
    } catch {
      setStatus(t('browse.copyFailed'));
    }
    window.setTimeout(() => setStatus(''), 3500);
  };

  const handleSaveFilter = (event: React.FormEvent) => {
    event.preventDefault();
    if (activeCount === 0) {
      setStatus(t('browse.needFilter'));
      return;
    }
    setSaved(saveBrowseFilter(saveName, serializeBrowseState(state)));
    setSaveName('');
    setStatus(t('browse.filterSaved'));
    window.setTimeout(() => setStatus(''), 3500);
  };

  const applySaved = (filter: SavedBrowseFilter) => {
    setSearchParams(new URLSearchParams(filter.query), { replace: true });
    setStatus(t('browse.filterApplied', { name: filter.name }));
    window.setTimeout(() => setStatus(''), 3000);
  };

  return (
    <div className="animate-fade-in">
      <SEO
        title={t('browse.seoTitle')}
        description={t('browse.seoDesc')}
        url="https://games.misitebo.win/browse"
      />

      <section className="relative overflow-hidden rounded-2xl border border-neon-blue/25 bg-gradient-to-br from-dark-card via-dark-bg to-neon-blue/5 px-5 py-8 sm:px-9 sm:py-10 mb-8">
        <div className="absolute -right-20 -top-16 h-52 w-52 rounded-full bg-neon-blue/10 blur-3xl" aria-hidden="true"></div>
        <div className="relative">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-neon-blue">{t('browse.eyebrow')}</p>
          <h1 className="mb-3 text-3xl font-bold text-white sm:text-4xl">{t('browse.title')}</h1>
          <p className="max-w-2xl text-sm leading-relaxed text-gray-300 sm:text-base">
            {t('browse.desc')}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-gray-400">
            <span className="inline-flex items-center gap-2 rounded-full border border-dark-border bg-dark-bg/60 px-3 py-1.5">
              <i className="fas fa-layer-group text-neon-blue" aria-hidden="true"></i>
              {t('browse.gamesCount', { count: games.length })}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-dark-border bg-dark-bg/60 px-3 py-1.5">
              <i className="fas fa-tags text-neon-pink" aria-hidden="true"></i>
              {t('browse.tagsCount', { count: facets.tags.length })}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-dark-border bg-dark-bg/60 px-3 py-1.5">
              <i className="fas fa-users text-neon-green" aria-hidden="true"></i>
              {t('browse.playerModesCount', { count: 3 })}
            </span>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        {/* lg+: the whole panel sticks and scrolls on its own, so Tags and
            Saved filters never hide below the fold while the results scroll. */}
        <aside
          id="browse-filters"
          className="filter-scroll order-2 space-y-4 scroll-mt-24 lg:order-1 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7.5rem)] lg:self-start lg:overflow-y-auto lg:pr-2"
          aria-label={t('browse.filtersAria')}
        >
          <a href="#browse-results-heading" className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-dark-border bg-dark-card px-3 text-sm text-neon-blue lg:hidden">
            <i className="fas fa-arrow-up" aria-hidden="true"></i>
            {t('browse.backToResults')}
          </a>
          <form onSubmit={submitQuery} role="search" className="rounded-xl border border-dark-border bg-dark-card p-4">
            <label htmlFor="browse-query" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-400">
              {t('browse.keyword')}
            </label>
            <div className="flex gap-2">
              <input
                id="browse-query"
                type="search"
                value={queryInput}
                onChange={(event) => setQueryInput(event.target.value)}
                placeholder={t('browse.keywordPlaceholder')}
                className="min-w-0 flex-1 rounded-lg border border-dark-border bg-dark-bg px-3 py-2 text-sm text-white placeholder-gray-500 focus:border-neon-blue focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue/60"
              />
              <button type="submit" className="rounded-lg border border-neon-blue/40 bg-neon-blue/10 px-3 text-neon-blue hover:bg-neon-blue/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue" aria-label={t('browse.applyKeyword')}>
                <i className="fas fa-arrow-right" aria-hidden="true"></i>
              </button>
            </div>
          </form>

          <section className="rounded-xl border border-dark-border bg-dark-card p-4" aria-labelledby="browse-categories">
            <h2 id="browse-categories" className="mb-3 flex items-center justify-between text-sm font-bold text-white">
              <span>{t('browse.categoryZone')}</span>
              <span className="text-xs font-normal text-gray-400">{t('browse.selectedCount', { count: state.categories.length })}</span>
            </h2>
            <div className="space-y-1">
              {facets.categories.map((facet) => {
                const active = state.categories.some((value) => value.toLowerCase() === facet.value.toLowerCase());
                return (
                  <button
                    key={facet.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateState({ categories: toggleBrowseValue(state.categories, facet.value) })}
                    className={`flex min-h-[36px] w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue ${
                      active ? 'bg-neon-blue/15 text-neon-blue' : 'text-gray-300 hover:bg-dark-border/60 hover:text-white'
                    }`}
                  >
                    <span className="truncate">{facet.label}</span>
                    <span className="flex-shrink-0 text-[10px] text-gray-400">{facet.count}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl border border-dark-border bg-dark-card p-4" aria-labelledby="browse-players">
            <h2 id="browse-players" className="mb-3 text-sm font-bold text-white">
              {t('browse.players')}
            </h2>
            <div className="flex flex-wrap gap-2">
              {(['single', 'two-player', 'multiplayer'] as PlayerMode[]).map((mode) => {
                const facet = facets.players.find((item) => item.value === mode);
                return (
                  <Chip
                    key={mode}
                    active={state.players.includes(mode)}
                    label={playerLabel(mode)}
                    count={facet?.count}
                    onClick={() => updateState({ players: toggleBrowseValue(state.players, mode) })}
                  />
                );
              })}
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-gray-400">
              {t('browse.playersNote')}
            </p>
          </section>

          <section className="rounded-xl border border-dark-border bg-dark-card p-4" aria-labelledby="browse-tags">
            <h2 id="browse-tags" className="mb-3 flex items-center justify-between text-sm font-bold text-white">
              <span>{t('browse.tags')}</span>
              <span className="text-xs font-normal text-gray-400">{t('browse.selectedCount', { count: state.tags.length })}</span>
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {visibleTags.map((facet) => (
                <Chip
                  key={facet.value}
                  active={state.tags.some((value) => value.toLowerCase() === facet.value.toLowerCase())}
                  label={facet.label}
                  count={facet.count}
                  onClick={() => updateState({ tags: toggleBrowseValue(state.tags, facet.value) })}
                />
              ))}
            </div>
            {facets.tags.length > 18 && (
              <button
                type="button"
                onClick={() => setShowAllTags((value) => !value)}
                className="mt-3 min-h-[36px] text-xs text-neon-blue hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
                aria-expanded={showAllTags}
              >
                {showAllTags ? t('browse.showFewerTags') : t('browse.showAllTags', { count: facets.tags.length })}
              </button>
            )}
          </section>

          <section className="rounded-xl border border-dark-border bg-dark-card p-4" aria-labelledby="browse-saved">
            <h2 id="browse-saved" className="mb-3 text-sm font-bold text-white">{t('browse.savedFilters')}</h2>
            <form onSubmit={handleSaveFilter} className="flex gap-2">
              <label htmlFor="saved-filter-name" className="sr-only">{t('browse.filterNameLabel')}</label>
              <input
                id="saved-filter-name"
                value={saveName}
                onChange={(event) => setSaveName(event.target.value)}
                placeholder={t('browse.saveNamePlaceholder')}
                maxLength={40}
                className="min-w-0 flex-1 rounded-lg border border-dark-border bg-dark-bg px-3 py-2 text-sm text-white placeholder-gray-500 focus:border-neon-blue focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue/60"
              />
              <button type="submit" className="rounded-lg border border-neon-green/40 bg-neon-green/10 px-3 text-neon-green hover:bg-neon-green/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-green" aria-label={t('browse.saveFilterAria')}>
                <i className="fas fa-bookmark" aria-hidden="true"></i>
              </button>
            </form>
            {saved.length === 0 ? (
              <p className="mt-2 text-[11px] text-gray-400">{t('browse.savedHint')}</p>
            ) : (
              <ul className="mt-3 space-y-1.5">
                {saved.map((filter) => (
                  <li key={filter.id} className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => applySaved(filter)}
                      className="min-w-0 flex-1 truncate rounded-lg px-2 py-1.5 text-left text-sm text-gray-300 hover:bg-dark-border/60 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
                    >
                      <i className="fas fa-filter mr-1.5 text-[10px] text-neon-blue" aria-hidden="true"></i>
                      {filter.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSaved(deleteSavedFilter(filter.id))}
                      className="min-h-[32px] rounded-lg px-2 text-gray-400 hover:text-red-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                      aria-label={t('browse.deleteFilterAria', { name: filter.name })}
                    >
                      <i className="fas fa-times text-xs" aria-hidden="true"></i>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>

        <section aria-labelledby="browse-results-heading" className="order-1 scroll-mt-24 lg:order-2">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="browse-results-heading" className="text-xl font-bold text-white sm:text-2xl">
                {activeCount > 0 ? t('browse.resultsFiltered') : t('browse.resultsAll')}
              </h2>
              <p className="text-sm text-gray-400" role="status" aria-live="polite">
                {loading ? t('common.loading') : t('browse.resultsCount', { shown: results.length, total: games.length })}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="#browse-filters"
                className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-neon-purple/40 bg-neon-purple/10 px-3 text-sm text-neon-purple lg:hidden"
              >
                <i className="fas fa-sliders" aria-hidden="true"></i>
                {activeCount > 0 ? t('browse.filtersCount', { count: activeCount }) : t('browse.filters')}
              </a>
              <label htmlFor="browse-sort" className="text-xs text-gray-400">{t('browse.sort')}</label>
              <select
                id="browse-sort"
                value={state.sort}
                onChange={(event) => updateState({ sort: event.target.value as BrowseSort })}
                className="min-h-[38px] rounded-lg border border-dark-border bg-dark-card px-3 text-sm text-white focus:border-neon-blue focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue/60"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{t(option.labelKey)}</option>
                ))}
              </select>
              <Link
                to="/compare"
                className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-neon-purple/40 bg-neon-purple/10 px-3 text-sm text-neon-purple hover:bg-neon-purple/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-purple"
              >
                <i className="fas fa-scale-balanced" aria-hidden="true"></i>
                {t('nav.compare')}
              </Link>
              <button
                type="button"
                onClick={share}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-neon-blue/40 bg-neon-blue/10 px-3 text-sm text-neon-blue hover:bg-neon-blue/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
              >
                <i className="fas fa-link" aria-hidden="true"></i>
                {t('browse.shareView')}
              </button>
              {activeCount > 0 && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-dark-border bg-dark-card px-3 text-sm text-gray-300 hover:border-white/30 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
                >
                  <i className="fas fa-rotate-left" aria-hidden="true"></i>
                  {t('common.clearAll')}
                </button>
              )}
            </div>
          </div>

          {activeCount > 0 && (
            <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-dark-border bg-dark-card/60 p-3">
              <span className="text-xs uppercase tracking-wider text-gray-400">{t('browse.active')}</span>
              {state.query && (
                <Chip active label={`“${state.query}”`} onClick={() => { setQueryInput(''); updateState({ query: '' }); }} />
              )}
              {state.categories.map((value) => (
                <Chip key={`c-${value}`} active label={value} onClick={() => updateState({ categories: toggleBrowseValue(state.categories, value) })} />
              ))}
              {state.tags.map((value) => (
                <Chip key={`t-${value}`} active label={`#${value}`} onClick={() => updateState({ tags: toggleBrowseValue(state.tags, value) })} />
              ))}
              {state.players.map((value) => (
                <Chip key={`p-${value}`} active label={playerLabel(value)} onClick={() => updateState({ players: toggleBrowseValue(state.players, value) })} />
              ))}
            </div>
          )}

          {status && (
            <div className="mb-4 rounded-lg border border-neon-green/30 bg-neon-green/10 px-4 py-2 text-sm text-neon-green" role="status" aria-live="polite">
              {status}
            </div>
          )}

          {loading ? (
            <div className="flex h-56 items-center justify-center" role="status" aria-label={t('common.loading')}>
              <div className="h-12 w-12 animate-spin rounded-full border-t-2 border-b-2 border-neon-blue"></div>
            </div>
          ) : error ? (
            <div className="rounded-lg border border-red-500/30 bg-red-900/20 px-4 py-3 text-red-300" role="alert">{error}</div>
          ) : results.length === 0 ? (
            <div className="rounded-xl border border-yellow-500/30 bg-yellow-900/10 p-5">
              <p className="mb-2 text-lg font-semibold text-yellow-200">{t('browse.noResultsTitle')}</p>
              <p className="mb-4 text-sm text-gray-400">{t('browse.noResultsDesc')}</p>
              <button type="button" onClick={clearAll} className="btn btn-secondary inline-flex items-center">
                <i className="fas fa-rotate-left mr-2" aria-hidden="true"></i>
                {t('browse.resetFilters')}
              </button>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-label={activeCount > 0 ? t('browse.resultsFiltered') : t('browse.resultsAll')}>
              {results.map((game) => (
                <li key={game.id}>
                  <GameCard game={game} />
                </li>
              ))}
            </ul>
          )}

          <div className="mt-8 text-center text-sm text-gray-400">
            {t('browse.lookingFor')} <Link to="/search" className="text-neon-blue hover:underline">{t('browse.useGlobalSearch')}</Link>.
          </div>
        </section>
      </div>
    </div>
  );
};

export default BrowsePage;
