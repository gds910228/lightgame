import { useState } from 'react';
import { useReviews } from '../contexts/ReviewsContext';
import { useI18n } from '../contexts/I18nContext';
import { formatDate } from '../services/format';
import { REVIEW_TEXT_MAX, type GameReview, type StarRating } from '../services/reviewStorage';
import type { Game } from '../types';
import RatingStars from './RatingStars';

const GameReviewsSection = ({ game }: { game: Game }) => {
  const { t, locale } = useI18n();
  const { addReview, updateReview, deleteReview, getSummary, getReviews } = useReviews();
  const summary = getSummary(game.id);
  const reviews = getReviews(game.id);
  const distribution = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((review) => review.rating === star).length,
  }));

  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState('');

  const translateError = (message: string): string => {
    if (message === 'Choose a star rating from 1 to 5.') return t('reviews.errorRating');
    if (message.startsWith('Reviews are limited to')) return t('reviews.errorLength', { max: REVIEW_TEXT_MAX });
    if (message === 'A game is required.') return t('reviews.errorGame');
    if (message === 'Review not found.') return t('reviews.errorNotFound');
    return message;
  };

  const announce = (message: string) => {
    setStatus(message);
    window.setTimeout(() => setStatus(''), 3000);
  };

  const resetForm = () => {
    setRating(0);
    setText('');
    setEditingId(null);
    setError(null);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const result = editingId
      ? updateReview(editingId, rating, text)
      : addReview(game.id, rating, text);
    if (result.error) {
      setError(translateError(result.error));
      return;
    }
    resetForm();
    announce(editingId ? t('reviews.updated') : t('reviews.posted'));
  };

  const startEdit = (review: GameReview) => {
    setEditingId(review.id);
    setRating(review.rating);
    setText(review.text);
    setError(null);
    document.getElementById('review-form-heading')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleDelete = (review: GameReview) => {
    deleteReview(review.id);
    if (editingId === review.id) resetForm();
    announce(t('reviews.deleted'));
  };

  return (
    <section className="mt-10" aria-labelledby="reviews-heading">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h2 id="reviews-heading" className="flex items-center gap-2 text-2xl font-bold text-white">
            <i className="fas fa-comments text-neon-pink" aria-hidden="true"></i>
            {t('reviews.heading')}
          </h2>
          <p className="text-sm text-gray-400">{t('reviews.storedNote')}</p>
        </div>
        <span className="text-sm text-gray-400" role="status" aria-live="polite">
          {t('reviews.count', { count: summary.count })}
        </span>
      </div>

      <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
        <div className="rounded-xl border border-dark-border bg-dark-card p-5">
          <div className="flex items-end gap-3">
            <p className="text-4xl font-bold text-white">{summary.average === null ? '—' : summary.average.toFixed(1)}</p>
            <div className="pb-1">
              <RatingStars rating={summary.average ?? 0} size="md" />
              <p className="mt-1 text-xs text-gray-400">{t('reviews.basedOn', { count: summary.count })}</p>
            </div>
          </div>
          <div className="mt-4 space-y-2">
            {distribution.map(({ star, count }) => {
              const percent = summary.count > 0 ? Math.round((count / summary.count) * 100) : 0;
              return (
                <div key={star} className="flex items-center gap-2 text-xs text-gray-400">
                  <span className="w-8 flex-shrink-0">{star}★</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-dark-bg">
                    <div className="h-full rounded-full bg-gradient-to-r from-neon-yellow to-neon-pink" style={{ width: `${percent}%` }}></div>
                  </div>
                  <span className="w-6 flex-shrink-0 text-right">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="rounded-xl border border-dark-border bg-dark-card p-5" aria-labelledby="review-form-heading">
          <h3 id="review-form-heading" className="mb-3 flex items-center gap-2 font-bold text-white">
            <i className="fas fa-pen-to-square text-neon-blue" aria-hidden="true"></i>
            {editingId ? t('reviews.editTitle') : t('reviews.writeTitle')}
          </h3>
          <fieldset>
            <legend className="mb-1 text-sm text-gray-300">{t('reviews.yourRating')}</legend>
            <RatingStars rating={rating} size="lg" onChange={(value: StarRating) => setRating(value)} label={t('reviews.chooseRating')} />
          </fieldset>
          <div className="mt-3">
            <label htmlFor="review-text" className="mb-1 block text-sm text-gray-300">
              {t('reviews.yourComment')} <span className="text-gray-400">{t('reviews.optional')}</span>
            </label>
            <textarea
              id="review-text"
              value={text}
              onChange={(event) => setText(event.target.value)}
              maxLength={REVIEW_TEXT_MAX}
              rows={4}
              placeholder={t('reviews.placeholder')}
              className="w-full resize-y rounded-lg border border-dark-border bg-dark-bg px-3 py-2 text-sm text-white placeholder-gray-500 focus:border-neon-blue focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue/60"
            />
            <div className="mt-1 flex items-center justify-between text-[11px] text-gray-400">
              <span>{t('reviews.chars', { current: text.length, max: REVIEW_TEXT_MAX })}</span>
              <span>{t('reviews.ratingOnlyHint')}</span>
            </div>
          </div>
          {error && (
            <p className="mt-2 rounded-lg border border-red-500/30 bg-red-900/20 px-3 py-2 text-sm text-red-300" role="alert">
              {error}
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="submit" className="btn btn-primary inline-flex items-center text-sm">
              <i className="fas fa-paper-plane mr-2" aria-hidden="true"></i>
              {editingId ? t('reviews.saveChanges') : t('reviews.post')}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="inline-flex min-h-[44px] items-center rounded-lg border border-dark-border px-3 text-sm text-gray-300 hover:text-white">
                {t('reviews.cancel')}
              </button>
            )}
            {status && <span className="text-sm text-neon-green" role="status" aria-live="polite">{status}</span>}
          </div>
        </form>
      </div>

      <div className="mt-6">
        <h3 className="mb-3 text-lg font-bold text-white">{t('reviews.yourReviews')}</h3>
        {reviews.length === 0 ? (
          <div className="rounded-xl border border-dark-border bg-dark-card p-5 text-sm text-gray-400">
            No reviews yet. Be the first to rate {game.title}.
          </div>
        ) : (
          <ul className="space-y-3">
            {reviews.map((review) => (
              <li key={review.id} className="rounded-xl border border-dark-border bg-dark-card p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <RatingStars rating={review.rating} size="sm" />
                      <span className="text-xs text-gray-400">{t('reviews.you')}</span>
                    </div>
                    <p className="mt-1 text-[11px] text-gray-400">
                      {review.updatedAt > review.createdAt
                        ? t('reviews.editedOn', { date: formatDate(review.updatedAt, locale) })
                        : formatDate(review.createdAt, locale)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => startEdit(review)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-dark-border px-2 text-xs text-neon-blue hover:border-neon-blue/50"
                      aria-label={t('reviews.editAria')}
                    >
                      <i className="fas fa-pen" aria-hidden="true"></i>
                      {t('common.edit')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(review)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-dark-border px-2 text-xs text-gray-400 hover:border-red-400/50 hover:text-red-300"
                      aria-label={t('reviews.deleteAria')}
                    >
                      <i className="fas fa-trash" aria-hidden="true"></i>
                      {t('common.delete')}
                    </button>
                  </div>
                </div>
                {review.text ? (
                  <p className="mt-3 whitespace-pre-line break-words text-sm text-gray-300">{review.text}</p>
                ) : (
                  <p className="mt-3 text-sm italic text-gray-400">{t('reviews.ratingOnly')}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};

export default GameReviewsSection;
