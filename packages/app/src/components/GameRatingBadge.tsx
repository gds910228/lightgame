import { useReviews } from '../contexts/ReviewsContext';
import RatingStars from './RatingStars';
import { useI18n } from '../contexts/I18nContext';

const GameRatingBadge = ({ gameId }: { gameId: string }) => {
  const { t } = useI18n();
  const { getSummary } = useReviews();
  const summary = getSummary(gameId);

  if (summary.count === 0) {
    return (
      <p className="mt-1 flex items-center gap-1 text-[11px] text-gray-400">
        <i className="far fa-star text-neon-yellow/50" aria-hidden="true"></i>
        {t('rating.noRatings')}
      </p>
    );
  }

  return (
    <p
      className="mt-1 flex items-center gap-1.5 text-[11px] text-gray-300"
      aria-label={t('rating.ratedAria', { rating: summary.average ?? 0, count: summary.count })}
    >
      <RatingStars rating={summary.average ?? 0} size="sm" />
      <span className="font-semibold text-neon-yellow">{summary.average?.toFixed(1)}</span>
      <span className="text-gray-400">({summary.count})</span>
    </p>
  );
};

export default GameRatingBadge;
