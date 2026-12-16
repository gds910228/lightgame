import type { StarRating } from '../services/reviewStorage';
import { useI18n } from '../contexts/I18nContext';

interface RatingStarsProps {
  rating: number;
  size?: 'sm' | 'md' | 'lg';
  onChange?: (rating: StarRating) => void;
  label?: string;
}

const SIZE_CLASS: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'text-[11px]',
  md: 'text-sm',
  lg: 'text-xl',
};

const RatingStars = ({ rating, size = 'md', onChange, label }: RatingStarsProps) => {
  const { t } = useI18n();
  const stars = [1, 2, 3, 4, 5] as const;
  const sizeClass = SIZE_CLASS[size];

  if (onChange) {
    return (
      <div className={`flex items-center gap-1 ${sizeClass}`} role="group" aria-label={label ?? t('reviews.starRating')}>
        {stars.map((star) => {
          const active = star <= rating;
          return (
            <button
              key={star}
              type="button"
              onClick={() => onChange(star)}
              aria-label={t('reviews.rateStars', { count: star })}
              aria-pressed={rating === star}
              className={`min-h-[36px] min-w-[36px] rounded transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-yellow ${
                active ? 'text-neon-yellow' : 'text-gray-400 hover:text-neon-yellow/70'
              }`}
            >
              <i className={`${active ? 'fas' : 'far'} fa-star`} aria-hidden="true"></i>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-0.5 ${sizeClass} text-neon-yellow`}
      role="img"
      aria-label={t('reviews.outOfFive', { rating: rating.toFixed(1) })}
    >
      {stars.map((star) => {
        const solid = rating >= star - 0.25;
        const half = !solid && rating >= star - 0.75;
        return (
          <i
            key={star}
            className={`${solid ? 'fas' : half ? 'fas fa-star-half-stroke' : 'far'} fa-star`}
            aria-hidden="true"
          ></i>
        );
      })}
    </span>
  );
};

export default RatingStars;
