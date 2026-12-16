import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SEO from '../components/SEO';
import RatingStars from '../components/RatingStars';
import { useAllGames } from '../hooks/useGames';
import { useProgress } from '../contexts/ProgressContext';
import { useFavorites } from '../contexts/FavoritesContext';
import { useReviews } from '../contexts/ReviewsContext';
import { useCompare } from '../contexts/CompareContext';
import { useI18n } from '../contexts/I18nContext';
import { formatDate, formatDuration, formatNumber } from '../services/format';
import type { PlayerMode } from '../services/gameTaxonomy';
import { loadDuelRecords, type DuelRecordView } from '../services/duelRecords';
import { loadWorkshopRecords, type WorkshopRecordView } from '../services/workshopRecords';
import {
  buildCompareHref,
  buildComparison,
  clearRecentComparisons,
  getCompareHighlights,
  isComparisonReady,
  loadRecentComparisons,
  parseCompareIds,
  saveRecentComparison,
  serializeCompareIds,
  type CompareColumn,
  type RecentComparison,
} from '../services/compareService';
import type { Game } from '../types';

const Cell = ({ children }: { children: React.ReactNode }) => (
  <td className="border-t border-dark-border px-3 py-3 align-top text-sm text-gray-300">{children}</td>
);

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <tr>
    <th scope="row" className="border-t border-dark-border px-3 py-3 text-left align-top text-xs font-semibold uppercase tracking-wider text-gray-400">
      {label}
    </th>
    {children}
  </tr>
);

const ComparePage = () => {
  const { t, locale } = useI18n();
  const { games, loading, error } = useAllGames();
  const { progress } = useProgress();
  const { lists, activeListId } = useFavorites();
  const { state: reviewsState } = useReviews();
  const { selectedIds, setSelection } = useCompare();
  const [searchParams, setSearchParams] = useSearchParams();
  const [duelRecords, setDuelRecords] = useState<DuelRecordView[]>(() => loadDuelRecords());
  const [workshopRecords, setWorkshopRecords] = useState<WorkshopRecordView[]>(() => loadWorkshopRecords());
  const [recent, setRecent] = useState<RecentComparison[]>(() => loadRecentComparisons());
  const [status, setStatus] = useState('');

  const urlIds = useMemo(() => parseCompareIds(searchParams.toString()), [searchParams]);
  const ids = urlIds.length > 0 ? urlIds : selectedIds;
  const idsKey = ids.join(',');

  useEffect(() => {
    const refresh = () => {
      setDuelRecords(loadDuelRecords());
      setWorkshopRecords(loadWorkshopRecords());
      setRecent(loadRecentComparisons());
    };
    window.addEventListener('storage', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  useEffect(() => {
    if (urlIds.length > 0 && urlIds.join(',') !== selectedIds.join(',')) {
      setSelection(urlIds);
    }
  }, [urlIds, selectedIds, setSelection]);

  useEffect(() => {
    if (urlIds.length === 0 && selectedIds.length > 0) {
      setSearchParams({ games: serializeCompareIds(selectedIds) }, { replace: true });
    }
  }, [urlIds.length, selectedIds, setSearchParams]);

  useEffect(() => {
    const currentIds = idsKey ? idsKey.split(',') : [];
    if (isComparisonReady(currentIds)) {
      setRecent(saveRecentComparison(currentIds));
    }
  }, [idsKey]);

  const gameMap = useMemo(() => new Map(games.map((game) => [game.id, game])), [games]);
  const selectedGames = useMemo(
    () => ids.map((id) => gameMap.get(id)).filter((game): game is Game => Boolean(game)),
    [ids, gameMap],
  );

  const columns = useMemo<CompareColumn[]>(
    () => buildComparison(selectedGames, {
      progress,
      favorites: { version: 1, activeListId, lists },
      reviews: reviewsState,
      duelRecords,
      workshopRecords,
    }),
    [selectedGames, progress, activeListId, lists, reviewsState, duelRecords, workshopRecords],
  );

  const highlights = useMemo(() => getCompareHighlights(columns), [columns]);
  const ready = isComparisonReady(selectedGames.map((game) => game.id));
  const titleById = useMemo(() => new Map(games.map((game) => [game.id, game.title])), [games]);
  const playerLabel = (mode: PlayerMode) =>
    t(mode === 'single' ? 'players.single' : mode === 'two-player' ? 'players.two-player' : 'players.multiplayer');

  const removeGame = (gameId: string) => {
    const next = ids.filter((id) => id !== gameId);
    setSelection(next);
    setSearchParams(next.length ? { games: serializeCompareIds(next) } : {}, { replace: true });
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setStatus(t('compare.copied'));
    } catch {
      setStatus(t('compare.copyFailed'));
    }
    window.setTimeout(() => setStatus(''), 3500);
  };

  const recentLink = (comparison: RecentComparison) =>
    buildCompareHref(comparison.gameIds);

  return (
    <div className="animate-fade-in">
      <SEO
        title={t('compare.seoTitle')}
        description={t('compare.seoDesc')}
        url="https://games.misitebo.win/compare"
      />

      <section className="relative overflow-hidden rounded-2xl border border-neon-purple/30 bg-gradient-to-br from-dark-card via-dark-bg to-neon-blue/10 px-5 py-8 sm:px-9 sm:py-10 mb-8">
        <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-neon-purple/15 blur-3xl" aria-hidden="true"></div>
        <div className="relative">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-neon-purple">{t('compare.eyebrow')}</p>
          <h1 className="mb-3 text-3xl font-bold text-white sm:text-4xl">{t('compare.title')}</h1>
          <p className="max-w-2xl text-sm leading-relaxed text-gray-300 sm:text-base">
            {t('compare.desc')}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link to="/search" className="btn btn-primary inline-flex items-center text-sm">
              <i className="fas fa-search mr-2" aria-hidden="true"></i>
              {t('compare.searchGames')}
            </Link>
            <Link to="/browse" className="btn btn-secondary inline-flex items-center text-sm">
              <i className="fas fa-compass mr-2" aria-hidden="true"></i>
              {t('compare.browseCatalog')}
            </Link>
            {ready && (
              <button type="button" onClick={share} className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-neon-blue/40 bg-neon-blue/10 px-3 text-sm text-neon-blue hover:bg-neon-blue/20">
                <i className="fas fa-link" aria-hidden="true"></i>
                {t('compare.shareComparison')}
              </button>
            )}
          </div>
          {status && (
            <p className="mt-3 text-sm text-neon-green" role="status" aria-live="polite">{status}</p>
          )}
        </div>
      </section>

      {loading ? (
        <div className="flex h-56 items-center justify-center" role="status" aria-label={t('compare.loading')}>
          <div className="h-12 w-12 animate-spin rounded-full border-t-2 border-b-2 border-neon-purple"></div>
        </div>
      ) : error ? (
        <div className="rounded-lg border border-red-500/30 bg-red-900/20 px-4 py-3 text-red-300" role="alert">{error}</div>
      ) : !ready ? (
        <div className="rounded-xl border border-yellow-500/30 bg-yellow-900/10 p-6">
          <h2 className="mb-2 text-lg font-semibold text-yellow-200">{t('compare.noGamesTitle')}</h2>
          <p className="mb-4 text-sm text-gray-400">
            {selectedGames.length === 0
              ? t('compare.noGamesNone')
              : t('compare.noGamesOne', { count: selectedGames.length })}
          </p>
          {selectedGames.length > 0 && (
            <ul className="mb-4 flex flex-wrap gap-2">
              {selectedGames.map((game) => (
                <li key={game.id} className="inline-flex items-center gap-2 rounded-full border border-neon-purple/40 bg-neon-purple/10 px-3 py-1.5 text-sm text-gray-200">
                  {game.title}
                  <button type="button" onClick={() => removeGame(game.id)} aria-label={t('compare.removeAria', { title: game.title })} className="text-gray-400 hover:text-red-300">
                    <i className="fas fa-times text-xs" aria-hidden="true"></i>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-2">
            <Link to="/search" className="btn btn-primary inline-flex items-center">
              <i className="fas fa-search mr-2" aria-hidden="true"></i>
              {t('compare.findGames')}
            </Link>
            <Link to="/browse" className="btn btn-secondary inline-flex items-center">
              <i className="fas fa-compass mr-2" aria-hidden="true"></i>
              {t('compare.browse')}
            </Link>
          </div>
        </div>
      ) : (
        <section aria-labelledby="compare-table-heading">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="compare-table-heading" className="text-2xl font-bold text-white">{t('compare.heading')}</h2>
              <p className="text-sm text-gray-400" role="status" aria-live="polite">
                {t('compare.updated', { count: columns.length })}
              </p>
            </div>
            <p className="text-xs text-gray-500 sm:hidden">{t('compare.swipe')}</p>
          </div>

          {(highlights.sharedCategories.length > 0 || highlights.sharedTags.length > 0) && (
            <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-dark-border bg-dark-card p-3">
              <span className="text-xs uppercase tracking-wider text-gray-400">{t('compare.shared')}</span>
              {highlights.sharedCategories.map((label) => (
                <span key={`c-${label}`} className="rounded-full border border-neon-blue/40 bg-neon-blue/10 px-2.5 py-0.5 text-xs text-neon-blue">{label}</span>
              ))}
              {highlights.sharedTags.map((label) => (
                <span key={`t-${label}`} className="rounded-full border border-neon-pink/40 bg-neon-pink/10 px-2.5 py-0.5 text-xs text-neon-pink">#{label}</span>
              ))}
            </div>
          )}

          <div className="overflow-x-auto rounded-xl border border-dark-border bg-dark-card">
            <table className="w-full min-w-[760px] border-collapse">
              <caption className="sr-only">
                Side-by-side comparison of {columns.map((column) => column.game.title).join(', ')}
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="w-32 px-3 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                    {t('compare.attribute')}
                  </th>
                  {columns.map((column) => (
                    <th key={column.game.id} scope="col" className="min-w-[220px] px-3 py-4 text-left align-top">
                      <div className="flex items-start gap-3">
                        <Link
                          to={`/game/${column.game.id}`}
                          className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-dark-bg focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
                          aria-label={t('compare.openAria', { title: column.game.title })}
                        >
                          <img
                            src={column.game.image}
                            alt=""
                            loading="lazy"
                            className="h-full w-full object-cover"
                            onError={(event) => {
                              (event.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                          <i className="fas fa-gamepad absolute inset-0 m-auto text-neon-blue/30" aria-hidden="true"></i>
                        </Link>
                        <div className="min-w-0">
                          <Link to={`/game/${column.game.id}`} className="block truncate font-bold text-white hover:text-neon-blue">
                            {column.game.title}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeGame(column.game.id)}
                            className="mt-1 inline-flex items-center gap-1 text-[11px] text-gray-400 hover:text-red-300"
                            aria-label={t('compare.removeAria', { title: column.game.title })}
                          >
                            <i className="fas fa-times text-[10px]" aria-hidden="true"></i>
                            {t('compare.remove')}
                          </button>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <Row label={t('compare.category')}>
                  {columns.map((column) => (
                    <Cell key={column.game.id}>
                      <div className="flex flex-wrap gap-1">
                        {column.categories.map((category) => (
                          <span key={category} className={`rounded-full border px-2 py-0.5 text-[11px] ${highlights.sharedCategories.includes(category) ? 'border-neon-blue/40 bg-neon-blue/10 text-neon-blue' : 'border-dark-border bg-dark-bg/60 text-gray-300'}`}>
                            {category}
                          </span>
                        ))}
                      </div>
                    </Cell>
                  ))}
                </Row>
                <Row label={t('compare.rating')}>
                  {columns.map((column) => (
                    <Cell key={column.game.id}>
                      <div className="flex items-center gap-2">
                        <RatingStars rating={column.rating.average ?? 0} size="sm" />
                        <span className="font-semibold text-neon-yellow">{column.rating.average === null ? '—' : column.rating.average.toFixed(1)}</span>
                        <span className="text-xs text-gray-400">({column.rating.count})</span>
                        {highlights.bestRatingIds.includes(column.game.id) && (
                          <span className="rounded-full border border-neon-yellow/40 bg-neon-yellow/10 px-2 py-0.5 text-[10px] text-neon-yellow">{t('compare.bestRated')}</span>
                        )}
                      </div>
                      {column.yourRating !== null && <p className="mt-1 text-[11px] text-gray-400">{t('compare.youRated', { rating: column.yourRating })}</p>}
                    </Cell>
                  ))}
                </Row>
                <Row label={t('compare.favorites')}>
                  {columns.map((column) => (
                    <Cell key={column.game.id}>
                      {column.favorite ? (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 text-neon-pink"><i className="fas fa-heart" aria-hidden="true"></i> {t('compare.saved')}</span>
                          {column.favoriteLists.map((name) => (
                            <span key={name} className="rounded-full border border-neon-pink/30 bg-neon-pink/10 px-2 py-0.5 text-[10px] text-neon-pink">{name}</span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-500">{t('compare.notFavorited')}</span>
                      )}
                    </Cell>
                  ))}
                </Row>
                <Row label={t('compare.players')}>
                  {columns.map((column) => (
                    <Cell key={column.game.id}>
                      <div className="flex flex-wrap gap-1">
                        {column.playerModes.map((mode) => (
                          <span key={mode} className="rounded-full border border-dark-border bg-dark-bg/60 px-2 py-0.5 text-[11px] text-gray-300">{playerLabel(mode)}</span>
                        ))}
                      </div>
                    </Cell>
                  ))}
                </Row>
                <Row label={t('compare.tags')}>
                  {columns.map((column) => (
                    <Cell key={column.game.id}>
                      <div className="flex flex-wrap gap-1">
                        {column.tags.length === 0 ? <span className="text-gray-500">{t('compare.noTags')}</span> : column.tags.map((tag) => (
                          <span key={tag} className={`rounded-full border px-2 py-0.5 text-[10px] ${highlights.sharedTags.includes(tag) ? 'border-neon-pink/40 bg-neon-pink/10 text-neon-pink' : 'border-dark-border bg-dark-bg/60 text-gray-400'}`}>
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </Cell>
                  ))}
                </Row>
                <Row label={t('compare.progress')}>
                  {columns.map((column) => (
                    <Cell key={column.game.id}>
                      {column.progress ? (
                        <div className="space-y-0.5">
                          <p className={highlights.mostPlayedIds.includes(column.game.id) ? 'font-semibold text-neon-green' : 'text-gray-200'}>
                            {t('compare.plays', { count: column.progress.playCount })}
                            {highlights.mostPlayedIds.includes(column.game.id) && <span className="ml-1 text-[10px]">{t('compare.mostPlayed')}</span>}
                          </p>
                          <p>{formatDuration(column.progress.totalPlayDurationMs)}</p>
                          <p>{t('compare.best', { value: column.progress.highScore === null ? '—' : formatNumber(column.progress.highScore) })}</p>
                          <p className="text-xs text-gray-500">{t('compare.last', { date: formatDate(column.progress.lastPlayedAt, locale) })}</p>
                        </div>
                      ) : (
                        <span className="text-gray-500">{t('compare.notPlayed')}</span>
                      )}
                    </Cell>
                  ))}
                </Row>
                <Row label={t('compare.duelRecord')}>
                  {columns.map((column) => (
                    <Cell key={column.game.id}>
                      {column.duel ? (
                        <div className="space-y-0.5">
                          <p>{t('compare.matches', { count: column.duel.matches })}</p>
                          <p className="text-xs"><span className="text-neon-green">{column.duel.sideAName} {column.duel.sideAWins}</span> · <span className="text-neon-pink">{column.duel.sideBName} {column.duel.sideBWins}</span></p>
                          {column.duel.metricLabel && <p className="text-xs text-gray-500">{column.duel.metricLabel}: {column.duel.metricValue}</p>}
                        </div>
                      ) : <span className="text-gray-500">{t('compare.notDuel')}</span>}
                    </Cell>
                  ))}
                </Row>
                <Row label={t('compare.workshopRecord')}>
                  {columns.map((column) => (
                    <Cell key={column.game.id}>
                      {column.workshop ? (
                        <div className="space-y-0.5">
                          <p>{t('compare.bestScore', { value: column.workshop.bestScore === null ? '—' : formatNumber(column.workshop.bestScore) })}</p>
                          <p className="text-xs text-gray-400">{t('compare.completedDaily', { completed: column.workshop.completedCount, daily: column.workshop.dailyDays })}</p>
                        </div>
                      ) : <span className="text-gray-500">{t('compare.notWorkshop')}</span>}
                    </Cell>
                  ))}
                </Row>
                <Row label={t('compare.controls')}>
                  {columns.map((column) => (
                    <Cell key={column.game.id}><p className="text-xs leading-relaxed text-gray-400">{column.game.controls}</p></Cell>
                  ))}
                </Row>
                <Row label={t('compare.description')}>
                  {columns.map((column) => (
                    <Cell key={column.game.id}><p className="text-xs leading-relaxed text-gray-400">{column.game.description}</p></Cell>
                  ))}
                </Row>
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="mt-8" aria-labelledby="recent-comparisons-heading">
        <div className="mb-3 flex items-end justify-between gap-3">
          <h2 id="recent-comparisons-heading" className="text-xl font-bold text-white">{t('compare.recentTitle')}</h2>
          {recent.length > 0 && (
            <button
              type="button"
              onClick={() => {
                clearRecentComparisons();
                setRecent([]);
              }}
              className="min-h-[36px] rounded-lg border border-dark-border px-2 text-xs text-gray-400 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
            >
              {t('compare.clearHistory')}
            </button>
          )}
        </div>
        {recent.length === 0 ? (
          <p className="rounded-xl border border-dark-border bg-dark-card p-4 text-sm text-gray-400">
            {t('compare.recentEmpty')}
          </p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {recent.map((comparison) => (
              <li key={comparison.id} className="min-w-0 max-w-full">
                <Link
                  to={recentLink(comparison)}
                  className="inline-flex min-w-0 max-w-full items-center gap-2 rounded-full border border-dark-border bg-dark-card px-3 py-2 text-xs text-gray-300 hover:border-neon-purple/50 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
                >
                  <i className="fas fa-scale-balanced text-neon-purple" aria-hidden="true"></i>
                  <span className="min-w-0 truncate">
                    {comparison.gameIds.map((id) => titleById.get(id) ?? id).join(' vs ')}
                  </span>
                  <span className="flex-shrink-0 text-[10px] text-gray-500">{formatDate(comparison.createdAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default ComparePage;
