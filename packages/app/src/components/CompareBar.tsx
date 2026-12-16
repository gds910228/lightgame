import { Link, useLocation } from 'react-router-dom';
import { useCompare } from '../contexts/CompareContext';
import { useAllGames } from '../hooks/useGames';
import { buildCompareHref, COMPARE_MAX, COMPARE_MIN } from '../services/compareService';
import { useI18n } from '../contexts/I18nContext';

const CompareBar = () => {
  const { t } = useI18n();
  const { selectedIds, remove, clear } = useCompare();
  const { games } = useAllGames();
  const location = useLocation();

  if (location.pathname === '/compare' || selectedIds.length === 0) return null;

  const titleById = new Map(games.map((game) => [game.id, game.title]));
  const ready = selectedIds.length >= COMPARE_MIN && selectedIds.length <= COMPARE_MAX;

  return (
    <div
      className="fixed bottom-32 left-1/2 z-40 w-[min(92vw,620px)] -translate-x-1/2 rounded-xl border border-neon-purple/40 bg-dark-card/95 p-3 shadow-2xl shadow-black/50 backdrop-blur-md sm:bottom-6"
      role="region"
      aria-label={t('compare.tray')}
      aria-live="polite"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neon-purple">
          <i className="fas fa-scale-balanced" aria-hidden="true"></i>
          {t('compare.trayCount', { count: selectedIds.length, max: COMPARE_MAX })}
        </span>
        <div className="flex min-w-0 flex-1 flex-wrap gap-1.5">
          {selectedIds.map((id) => (
            <span key={id} className="inline-flex max-w-[180px] items-center gap-1 rounded-full border border-dark-border bg-dark-bg/70 px-2 py-1 text-[11px] text-gray-300">
              <span className="truncate">{titleById.get(id) ?? id}</span>
              <button
                type="button"
                onClick={() => remove(id)}
                className="rounded-full p-0.5 text-gray-500 hover:text-red-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                aria-label={t('compare.removeAria', { title: titleById.get(id) ?? id })}
              >
                <i className="fas fa-times" aria-hidden="true"></i>
              </button>
            </span>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={clear}
            className="min-h-[36px] rounded-lg border border-dark-border px-2 text-xs text-gray-400 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
          >
            {t('common.clear')}
          </button>
          {ready ? (
            <Link
              to={buildCompareHref(selectedIds)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-neon-purple/50 bg-neon-purple/15 px-3 text-xs font-semibold text-neon-purple hover:bg-neon-purple/25"
            >
              {t('compare.compareNow')}
              <i className="fas fa-arrow-right text-[10px]" aria-hidden="true"></i>
            </Link>
          ) : (
            <span className="text-[11px] text-gray-500">{t('compare.selectOneMore')}</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default CompareBar;
