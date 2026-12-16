import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { useAllGames } from '../hooks/useGames';
import { useProgress } from '../contexts/ProgressContext';
import { useFavorites } from '../contexts/FavoritesContext';
import { useReviews } from '../contexts/ReviewsContext';
import { useI18n } from '../contexts/I18nContext';
import type { TranslationKey } from '../i18n';
import {
  clearDismissed,
  dismissRecommendation,
  loadDismissed,
  recommendGames,
  type Recommendation,
} from '../services/recommendationEngine';

const RecommendationCard = ({
  recommendation,
  onDismiss,
}: {
  recommendation: Recommendation;
  onDismiss: (gameId: string) => void;
}) => {
  const { t } = useI18n();
  const { game, kind } = recommendation;
  const { getSummary } = useReviews();
  const reasons = recommendation.reasonCodes.length > 0
    ? recommendation.reasonCodes.map((reason) =>
      t(`recommend.${reason.code}` as TranslationKey, reason.params),
    )
    : recommendation.reasons;
  const summary = getSummary(game.id);

  return (
    <article className="card flex h-full flex-col">
      <div className="relative h-32 overflow-hidden bg-dark-bg">
        <img
          src={game.image}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover opacity-80"
          onError={(event) => {
            (event.target as HTMLImageElement).style.display = 'none';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-card via-transparent to-transparent" aria-hidden="true"></div>
        <span
          className={`absolute left-3 top-3 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${
            kind === 'replay'
              ? 'border-neon-green/50 bg-neon-green/15 text-neon-green'
              : 'border-neon-blue/50 bg-neon-blue/15 text-neon-blue'
          }`}
        >
          {kind === 'replay' ? t('recommend.welcomeBack') : t('recommend.newPick')}
        </span>
        {summary.count > 0 && (
          <span className="absolute right-3 top-3 rounded-full border border-neon-yellow/40 bg-dark-bg/90 px-2 py-1 text-[10px] font-semibold text-neon-yellow">
            ★ {summary.average?.toFixed(1)} ({summary.count})
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-lg font-bold text-white">
          <Link to={`/game/${game.id}`} className="hover:text-neon-blue focus:outline-none focus-visible:underline">
            {game.title}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-gray-400">{game.description}</p>
        <ul className="mt-3 space-y-1.5">
          {reasons.map((reason) => (
            <li key={reason} className="flex items-start gap-2 text-xs text-gray-300">
              <i className="fas fa-circle-check mt-0.5 text-[10px] text-neon-green" aria-hidden="true"></i>
              <span>{reason}</span>
            </li>
          ))}
        </ul>
        <div className="mt-auto flex items-center gap-2 pt-4">
          <Link to={`/game/${game.id}`} className="flex-1 rounded-lg border border-neon-blue/40 bg-neon-blue/10 px-3 py-2 text-center text-sm text-neon-blue hover:bg-neon-blue/20">
            {t('common.play')}
          </Link>
          <button
            type="button"
            onClick={() => onDismiss(game.id)}
            className="rounded-lg border border-dark-border px-3 py-2 text-xs text-gray-400 hover:border-red-400/40 hover:text-red-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
            aria-label={t('recommend.notInterestedAria', { title: game.title })}
          >
            {t('recommend.notInterested')}
          </button>
        </div>
      </div>
    </article>
  );
};

const RecommendPage = () => {
  const { t } = useI18n();
  const { games, loading, error } = useAllGames();
  const { progress } = useProgress();
  const { favorites } = useFavorites();
  const { state: reviewsState } = useReviews();
  const [dismissed, setDismissed] = useState<string[]>(() => loadDismissed());

  const result = useMemo(
    () => recommendGames({
      games,
      progress,
      favoriteIds: favorites,
      reviews: reviewsState,
      dismissedIds: dismissed,
    }),
    [games, progress, favorites, reviewsState, dismissed],
  );

  const handleDismiss = (gameId: string) => {
    setDismissed(dismissRecommendation(gameId));
  };

  const handleClearDismissed = () => {
    clearDismissed();
    setDismissed([]);
  };

  return (
    <div className="animate-fade-in">
      <SEO
        title={t('recommend.seoTitle')}
        description={t('recommend.seoDesc')}
        url="https://games.misitebo.win/recommend"
      />

      <section className="relative overflow-hidden rounded-2xl border border-neon-purple/30 bg-gradient-to-br from-dark-card via-dark-bg to-neon-blue/10 px-5 py-8 sm:px-9 sm:py-10 mb-8">
        <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-neon-purple/15 blur-3xl" aria-hidden="true"></div>
        <div className="relative">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-neon-purple">{t('recommend.eyebrow')}</p>
          <h1 className="mb-3 text-3xl font-bold text-white sm:text-4xl">{t('recommend.title')}</h1>
          <p className="max-w-2xl text-sm leading-relaxed text-gray-300 sm:text-base">
            {t('recommend.desc')}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-dark-border bg-dark-bg/60 px-3 py-1.5 text-xs text-gray-400">
              {loading ? t('common.loading') : t('recommend.picks', { count: result.recommendations.length })}
            </span>
            {result.coldStart ? (
              <span className="rounded-full border border-neon-yellow/40 bg-neon-yellow/10 px-3 py-1.5 text-xs text-neon-yellow">
                {t('recommend.coldStart')}
              </span>
            ) : (
              <>
                {result.signals.categories.slice(0, 3).map((signal) => (
                  <span key={signal.label} className="rounded-full border border-neon-blue/40 bg-neon-blue/10 px-3 py-1.5 text-xs text-neon-blue">
                    {signal.label}
                  </span>
                ))}
                {result.signals.tags.slice(0, 2).map((signal) => (
                  <span key={signal.label} className="rounded-full border border-neon-pink/40 bg-neon-pink/10 px-3 py-1.5 text-xs text-neon-pink">
                    #{signal.label}
                  </span>
                ))}
              </>
            )}
            {dismissed.length > 0 && (
              <button
                type="button"
                onClick={handleClearDismissed}
                className="min-h-[32px] rounded-full border border-dark-border px-3 py-1 text-xs text-gray-400 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
              >
                {t('recommend.restoreDismissed', { count: dismissed.length })}
              </button>
            )}
          </div>
        </div>
      </section>

      {loading ? (
        <div className="flex h-56 items-center justify-center" role="status" aria-label={t('recommend.loading')}>
          <div className="h-12 w-12 animate-spin rounded-full border-t-2 border-b-2 border-neon-purple"></div>
        </div>
      ) : error ? (
        <div className="rounded-lg border border-red-500/30 bg-red-900/20 px-4 py-3 text-red-300" role="alert">{error}</div>
      ) : result.recommendations.length === 0 ? (        <div className="rounded-xl border border-yellow-500/30 bg-yellow-900/10 p-6 text-center">
          <p className="mb-2 text-lg font-semibold text-yellow-200">{t('recommend.noPicksTitle')}</p>
          <p className="mb-4 text-sm text-gray-400">
            {t('recommend.noPicksDesc')}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {dismissed.length > 0 && (
              <button type="button" onClick={handleClearDismissed} className="btn btn-secondary inline-flex items-center">
                <i className="fas fa-rotate-left mr-2" aria-hidden="true"></i>
                {t('common.restore')}
              </button>
            )}
            <Link to="/browse" className="btn btn-primary inline-flex items-center">
              <i className="fas fa-compass mr-2" aria-hidden="true"></i>
              {t('recommend.browse')}
            </Link>
          </div>
        </div>
      ) : (
        <>
        <h2 className="sr-only">{t('recommend.listAria')}</h2>
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-label={t('recommend.listAria')}>
          {result.recommendations.map((recommendation) => (
            <li key={recommendation.game.id}>
              <RecommendationCard recommendation={recommendation} onDismiss={handleDismiss} />
            </li>
          ))}
        </ul>
        </>
      )}

      <section className="mt-10 rounded-xl border border-dark-border bg-dark-card p-5" aria-labelledby="recommendation-rules-heading">
        <h2 id="recommendation-rules-heading" className="mb-3 flex items-center gap-2 text-lg font-bold text-white">
          <i className="fas fa-scale-balanced text-neon-blue" aria-hidden="true"></i>
          {t('recommend.howTitle')}
        </h2>
        <ul className="grid gap-3 text-sm text-gray-400 sm:grid-cols-2">
          <li><b className="text-gray-200">{t('recommend.howCategory')}</b> — {t('recommend.howCategoryDesc')}</li>
          <li><b className="text-gray-200">{t('recommend.howTag')}</b> — {t('recommend.howTagDesc')}</li>
          <li><b className="text-gray-200">{t('recommend.howRating')}</b> — {t('recommend.howRatingDesc')}</li>
          <li><b className="text-gray-200">{t('recommend.howDiscovery')}</b> — {t('recommend.howDiscoveryDesc')}</li>
        </ul>
        <p className="mt-3 text-xs text-gray-400">{t('recommend.recomputed')}</p>
      </section>
    </div>
  );
};

export default RecommendPage;
