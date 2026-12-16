import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SEO from '../components/SEO';
import SearchHighlight from '../components/SearchHighlight';
import FavoriteButton from '../components/FavoriteButton'
import CompareToggle from '../components/CompareToggle';
import { useI18n } from '../contexts/I18nContext';
import { useAllGames } from '../hooks/useGames';
import {
  addRecentSearch,
  clearRecentSearches,
  getSearchSuggestions,
  loadRecentSearches,
  readSearchQuery,
  searchGameCatalog,
  type SearchSuggestion,
} from '../services/searchService';

const splitCategories = (category: string | string[]): string[] => {
  const raw = Array.isArray(category) ? category : [category];
  return raw.flatMap((entry) => entry.split(',').map((part) => part.trim()).filter(Boolean));
};

const SuggestionChip = ({
  item,
  onPick,
  query,
}: {
  item: SearchSuggestion;
  onPick: (label: string) => void;
  query: string;
}) => (
  <button
    type="button"
    onClick={() => onPick(item.label)}
    className="group inline-flex min-h-[44px] items-center gap-2 rounded-full border border-dark-border bg-dark-card px-3 py-2 text-sm text-gray-300 transition-colors hover:border-neon-blue/60 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
  >
    <i
      className={`fas ${
        item.type === 'tag' ? 'fa-tag' : item.type === 'category' ? 'fa-layer-group' : 'fa-gamepad'
      } text-[10px] text-neon-blue`}
      aria-hidden="true"
    ></i>
    <SearchHighlight text={item.label} query={query} />
    <span className="text-[10px] text-gray-400 group-hover:text-gray-400">{item.count}</span>
  </button>
);

const SearchPage = () => {
  const { t } = useI18n();
  const { games, loading, error } = useAllGames();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = readSearchQuery(searchParams.toString());
  const [term, setTerm] = useState(query);
  const [recent, setRecent] = useState<string[]>(() => loadRecentSearches());

  useEffect(() => {
    setTerm(query);
  }, [query]);

  const hits = useMemo(() => searchGameCatalog(games, query), [games, query]);
  const suggestions = useMemo(
    () => (query && hits.length === 0 ? getSearchSuggestions(games, query, 8) : []),
    [games, query, hits.length],
  );
  const popularTerms = useMemo(
    () => (query ? [] : getSearchSuggestions(games, '', 10).filter((item) => item.type !== 'title')),
    [games, query],
  );

  const applyQuery = (value: string) => {
    const trimmed = value.trim();
    setTerm(trimmed);
    if (trimmed) {
      setSearchParams({ q: trimmed });
      setRecent(addRecentSearch(trimmed));
    } else {
      setSearchParams({});
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    applyQuery(term);
  };

  return (
    <div className="animate-fade-in">
      <SEO
        title={query ? t('search.seoTitleQuery', { query }) : t('search.seoTitle')}
        description={t('search.seoDesc')}
        url="https://games.misitebo.win/search"
      />

      <section className="relative overflow-hidden rounded-2xl border border-neon-blue/25 bg-gradient-to-br from-dark-card via-dark-bg to-neon-purple/10 px-5 py-8 sm:px-9 sm:py-10 mb-8">
        <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-neon-blue/10 blur-3xl" aria-hidden="true"></div>
        <div className="relative">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-neon-blue">{t('search.eyebrow')}</p>
          <h1 className="mb-3 text-3xl font-bold text-white sm:text-4xl">{t('search.title')}</h1>
          <p className="mb-6 max-w-2xl text-sm leading-relaxed text-gray-300 sm:text-base">
            {t('search.desc', { key: '/' })}
          </p>

          <form onSubmit={handleSubmit} role="search" className="flex flex-col gap-3 sm:flex-row">
            <label htmlFor="global-search-input" className="sr-only">
              {t('search.searchGamesAria')}
            </label>
            <div className="relative flex-1">
              <i className="fas fa-search pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true"></i>
              <input
                id="global-search-input"
                type="search"
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                placeholder={t('search.placeholder')}
                autoComplete="off"
                className="w-full rounded-xl border border-dark-border bg-dark-bg py-3 pl-11 pr-4 text-white placeholder-gray-500 focus:border-neon-blue focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue/60"
              />
            </div>
            <button type="submit" className="btn btn-primary inline-flex items-center justify-center">
              <i className="fas fa-search mr-2" aria-hidden="true"></i>
              {t('search.button')}
            </button>
          </form>

          {recent.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-gray-400">
              <span className="text-xs uppercase tracking-wider text-gray-400">{t('search.recent')}</span>
              {recent.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => applyQuery(item)}
                  className="inline-flex min-h-[36px] items-center rounded-full border border-dark-border bg-dark-card px-3 py-1 text-xs text-gray-300 hover:border-neon-blue/50 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
                >
                  {item}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  clearRecentSearches();
                  setRecent([]);
                }}
                className="ml-1 inline-flex min-h-[36px] items-center px-2 text-xs text-gray-400 underline-offset-2 hover:text-gray-300 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
              >
                {t('search.clearRecent')}
              </button>
            </div>
          )}
        </div>
      </section>

      <div className="mb-4 flex items-end justify-between gap-4">
        <h2 className="text-xl font-bold text-white sm:text-2xl">
          {query ? t('search.resultsFor', { query }) : t('search.catalog')}
        </h2>
        <span className="text-sm text-gray-400" role="status" aria-live="polite">
          {query && !loading ? t('search.resultCount', { count: hits.length }) : t('search.catalogCount', { count: games.length })}
        </span>
      </div>

      {loading ? (
        <div className="flex h-56 items-center justify-center" role="status" aria-label={t('search.loadingAria')}>
          <div className="h-12 w-12 animate-spin rounded-full border-t-2 border-b-2 border-neon-blue"></div>
        </div>
      ) : error ? (
        <div className="rounded-lg border border-red-500/30 bg-red-900/20 px-4 py-3 text-red-300" role="alert">
          {error}
        </div>
      ) : !query ? (
        <div className="grid gap-4 md:grid-cols-2">
          <section className="rounded-xl border border-dark-border bg-dark-card p-5" aria-labelledby="popular-searches-heading">
            <h3 id="popular-searches-heading" className="mb-3 flex items-center gap-2 font-bold text-white">
              <i className="fas fa-fire text-neon-pink" aria-hidden="true"></i>
              {t('search.popularTitle')}
            </h3>
            <div className="flex flex-wrap gap-2">
              {popularTerms.map((item) => (
                <SuggestionChip key={item.label} item={item} onPick={applyQuery} query="" />
              ))}
            </div>
          </section>
          <section className="rounded-xl border border-dark-border bg-dark-card p-5" aria-labelledby="search-tips-heading">
            <h3 id="search-tips-heading" className="mb-3 flex items-center gap-2 font-bold text-white">
              <i className="fas fa-lightbulb text-neon-yellow" aria-hidden="true"></i>
              {t('search.tipsTitle')}
            </h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>{t('search.tip1')}</li>
              <li>{t('search.tip2')}</li>
              <li>
                {t('search.tip3Before')}{' '}
                <Link to="/browse" className="text-neon-blue hover:underline">{t('nav.browse')}</Link>{' '}
                {t('search.tip3After')}
              </li>
            </ul>
          </section>
        </div>
      ) : hits.length === 0 ? (
        <div className="rounded-xl border border-yellow-500/30 bg-yellow-900/10 p-5">
          <p className="mb-2 text-lg font-semibold text-yellow-200">{t('search.noResultsTitle', { query })}</p>
          <p className="mb-4 text-sm text-gray-400">{t('search.noResultsDesc')}</p>
          {suggestions.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-2">
              {suggestions.map((item) => (
                <SuggestionChip key={`${item.type}-${item.label}`} item={item} onPick={applyQuery} query={query} />
              ))}
            </div>
          )}
          <Link to="/browse" className="btn btn-secondary inline-flex items-center">
            <i className="fas fa-compass mr-2" aria-hidden="true"></i>
            {t('search.browseAll')}
          </Link>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label={t('search.resultsAria')}>
          {hits.map(({ game, matchedFields }) => (
            <li key={game.id}>
              <article className="card group flex h-full gap-3 p-3">
                <Link
                  to={`/game/${game.id}`}
                  className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-dark-bg focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
                  aria-label={t('search.openGame', { title: game.title })}
                >
                  <img
                    src={game.image}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(event) => {
                      (event.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                  <i className="fas fa-gamepad absolute inset-0 m-auto h-6 text-neon-blue/40" aria-hidden="true"></i>
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="min-w-0 text-base font-bold text-white group-hover:text-neon-blue">
                      <Link to={`/game/${game.id}`} className="focus:outline-none focus-visible:underline">
                        <SearchHighlight text={game.title} query={query} />
                      </Link>
                    </h3>
                    <div className="flex items-center gap-1">
                      <CompareToggle gameId={game.id} gameTitle={game.title} />
                      <FavoriteButton gameId={game.id} size="small" />
                    </div>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-gray-400">
                    <SearchHighlight text={game.description} query={query} />
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {splitCategories(game.category).map((category) => (
                      <span
                        key={category}
                        className={`rounded-full border px-2 py-0.5 text-[10px] ${
                          matchedFields.includes('category')
                            ? 'border-neon-blue/50 bg-neon-blue/10 text-neon-blue'
                            : 'border-dark-border bg-dark-bg/60 text-gray-400'
                        }`}
                      >
                        <SearchHighlight text={category} query={query} />
                      </span>
                    ))}
                    {game.tags.slice(0, 4).map((tag) => (
                      <span
                        key={tag}
                        className={`rounded-full border px-2 py-0.5 text-[10px] ${
                          matchedFields.includes('tag')
                            ? 'border-neon-pink/50 bg-neon-pink/10 text-neon-pink'
                            : 'border-dark-border bg-dark-bg/60 text-gray-400'
                        }`}
                      >
                        <SearchHighlight text={tag} query={query} />
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default SearchPage;
