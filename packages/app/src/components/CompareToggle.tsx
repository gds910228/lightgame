import { useCompare } from '../contexts/CompareContext';
import { useI18n } from '../contexts/I18nContext';
import { COMPARE_MAX } from '../services/compareService';

interface CompareToggleProps {
  gameId: string;
  gameTitle: string;
  showLabel?: boolean;
  className?: string;
}

const CompareToggle = ({ gameId, gameTitle, showLabel = false, className = '' }: CompareToggleProps) => {
  const { t } = useI18n();
  const { isSelected, canAdd, toggle } = useCompare();
  const selected = isSelected(gameId);
  const disabled = !selected && !canAdd;
  const label = selected
    ? t('compare.removeAria', { title: gameTitle })
    : disabled
      ? t('compare.fullAria', { max: COMPARE_MAX })
      : t('compare.addAria', { title: gameTitle });

  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (!disabled) toggle(gameId);
      }}
      aria-pressed={selected}
      aria-label={label}
      title={label}
      className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border px-2 text-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-purple disabled:cursor-not-allowed ${
        selected
          ? 'border-neon-purple/60 bg-neon-purple/15 text-neon-purple'
          : disabled
            ? 'cursor-not-allowed border-dark-border bg-dark-bg/40 text-gray-500 opacity-50'
            : 'border-dark-border bg-dark-bg/60 text-gray-300 hover:border-neon-purple/50 hover:text-white'
      } ${className}`}
    >
      <i className="fas fa-scale-balanced" aria-hidden="true"></i>
      {showLabel && <span>{selected ? t('compare.selected') : t('compare.compare')}</span>}
    </button>
  );
};

export default CompareToggle;
