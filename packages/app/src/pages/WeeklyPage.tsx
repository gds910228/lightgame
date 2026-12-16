import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { useAllGames } from '../hooks/useGames';
import { useProgress } from '../contexts/ProgressContext';
import { useI18n } from '../contexts/I18nContext';
import { formatDate, formatDuration, formatNumber } from '../services/format';
import {
  WEEKLY_EVENT,
  addDays,
  aggregateWeek,
  buildTopGameModel,
  buildWeeklyBarModel,
  getTrackingDays,
  getWeekDelta,
  getWeekOptions,
  loadWeeklyState,
  startOfWeek,
  weekLabel,
} from '../services/weeklyActivity';
import { buildExportFilename, exportSvgAsPng } from '../services/imageExport';

const W = 720;
const H = 260;
const PAD_L = 52;
const PAD_R = 18;
const PAD_T = 52;
const PAD_B = 44;
const CHART_W = W - PAD_L - PAD_R;
const CHART_H = H - PAD_T - PAD_B;

const formatAxis = (ms: number): string => {
  if (!Number.isFinite(ms) || ms <= 0) return '0';
  if (ms < 60000) return `${Math.round(ms / 1000)}s`;
  if (ms < 3600000) return `${Math.round(ms / 60000)}m`;
  return `${(ms / 3600000).toFixed(1)}h`;
};

const WeeklyPage = () => {
  const { t, locale } = useI18n();
  const { games } = useAllGames();
  const { totalStats } = useProgress();
  const [state, setState] = useState(() => loadWeeklyState());
  const [now, setNow] = useState(() => Date.now());
  const [weekOffset, setWeekOffset] = useState(0);
  const [status, setStatus] = useState('');
  const chartRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const refresh = () => {
      setState(loadWeeklyState());
      setNow(Date.now());
    };
    window.addEventListener(WEEKLY_EVENT, refresh);
    window.addEventListener('storage', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      window.removeEventListener(WEEKLY_EVENT, refresh);
      window.removeEventListener('storage', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  const options = useMemo(() => getWeekOptions(now, 12, locale), [now, locale]);
  const minOffset = options[0]?.offset ?? 0;
  const currentWeekStart = useMemo(() => startOfWeek(new Date(now)), [now]);
  const weekStart = useMemo(() => addDays(currentWeekStart, weekOffset * 7), [currentWeekStart, weekOffset]);
  const report = useMemo(() => aggregateWeek(state, weekStart, locale), [state, weekStart, locale]);
  const previousReport = useMemo(
    () => aggregateWeek(state, addDays(weekStart, -7), locale),
    [state, weekStart, locale],
  );
  const delta = useMemo(() => getWeekDelta(report, previousReport), [report, previousReport]);
  const bars = useMemo(() => buildWeeklyBarModel(report, CHART_H), [report]);
  const topGames = useMemo(() => buildTopGameModel(report, 5), [report]);
  const gameMap = useMemo(() => new Map(games.map((game) => [game.id, game])), [games]);
  const maxDuration = Math.max(...bars.map((bar) => bar.durationMs), 1);
  const slot = CHART_W / 7;
  const barWidth = Math.min(52, slot * 0.56);

  const deltaText = delta.durationPercent === null
    ? report.totalDurationMs > 0 ? t('weekly.deltaNew') : t('weekly.deltaEmpty')
    : delta.durationPercent === 0 ? t('weekly.deltaNone') : t('weekly.deltaChange', { percent: `${delta.durationPercent > 0 ? '+' : ''}${delta.durationPercent}` });
  const deltaColor = delta.durationPercent === null
    ? 'text-neon-blue'
    : delta.durationPercent > 0 ? 'text-neon-green' : delta.durationPercent < 0 ? 'text-neon-pink' : 'text-gray-400';

  const handleExport = async () => {
    const filename = buildExportFilename(`lightgame-weekly-${report.weekStart}`, Date.now());
    const ok = await exportSvgAsPng(chartRef.current, filename);
    setStatus(ok ? t('weekly.exported') : t('weekly.exportFallback'));
    window.setTimeout(() => setStatus(''), 4000);
  };

  const mapOffsetToValue = (offset: number) => Math.max(minOffset, Math.min(0, offset));

  return (
    <div className="animate-fade-in">
      <SEO
        title={t('weekly.seoTitle')}
        description={t('weekly.seoDesc')}
        url="https://games.misitebo.win/weekly"
      />

      <section className="relative overflow-hidden rounded-2xl border border-neon-blue/25 bg-gradient-to-br from-dark-card via-dark-bg to-neon-green/5 px-5 py-8 sm:px-9 sm:py-10 mb-8">
        <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-neon-blue/10 blur-3xl" aria-hidden="true"></div>
        <div className="relative">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-neon-blue">{t('weekly.eyebrow')}</p>
          <h1 className="mb-3 text-3xl font-bold text-white sm:text-4xl">{t('weekly.title')}</h1>
          <p className="max-w-2xl text-sm leading-relaxed text-gray-300 sm:text-base">
            {t('weekly.desc')}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-dark-border bg-dark-bg/60 px-3 py-1.5 text-xs text-gray-400">
              {t('weekly.allTime', { plays: formatNumber(totalStats.totalPlays), duration: formatDuration(totalStats.totalPlayDurationMs) })}
            </span>
            <span className="rounded-full border border-dark-border bg-dark-bg/60 px-3 py-1.5 text-xs text-gray-400">
              {t('weekly.tracking', { count: getTrackingDays(state) })}
            </span>
            {state.startedAt > 0 && (
              <span className="rounded-full border border-dark-border bg-dark-bg/60 px-3 py-1.5 text-xs text-gray-400">
                {t('weekly.since', { date: formatDate(state.startedAt, locale) })}
              </span>
            )}
          </div>
        </div>
      </section>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-white sm:text-2xl">{weekLabel(weekStart, locale)}</h2>
            {weekOffset === 0 && (
              <span className="rounded-full border border-neon-green/40 bg-neon-green/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-neon-green">{t('weekly.thisWeek')}</span>
            )}
          </div>
          <p className={`text-sm ${deltaColor}`} role="status" aria-live="polite">{deltaText}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setWeekOffset(mapOffsetToValue(weekOffset - 1))}
            disabled={weekOffset <= minOffset}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-dark-border bg-dark-card px-3 text-sm text-gray-300 hover:border-neon-blue/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
            aria-label={t('weekly.previousWeek')}
          >
            <i className="fas fa-chevron-left text-xs" aria-hidden="true"></i>
            {t('weekly.prev')}
          </button>
          <label htmlFor="week-select" className="sr-only">{t('weekly.selectedWeek')}</label>
          <select
            id="week-select"
            value={weekOffset}
            onChange={(event) => setWeekOffset(Number(event.target.value))}
            className="min-h-[40px] max-w-[240px] rounded-lg border border-dark-border bg-dark-card px-3 text-sm text-white focus:border-neon-blue focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
          >
            {options.map((option) => (
              <option key={option.startKey} value={option.offset}>{option.label}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setWeekOffset(mapOffsetToValue(weekOffset + 1))}
            disabled={weekOffset >= 0}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-dark-border bg-dark-card px-3 text-sm text-gray-300 hover:border-neon-blue/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
            aria-label={t('weekly.nextWeek')}
          >
            {t('weekly.next')}
            <i className="fas fa-chevron-right text-xs" aria-hidden="true"></i>
          </button>
          <button
            type="button"
            onClick={() => void handleExport()}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-neon-green/40 bg-neon-green/10 px-3 text-sm text-neon-green hover:bg-neon-green/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-green"
          >
            <i className="fas fa-download" aria-hidden="true"></i>
            {t('weekly.exportButton')}
          </button>
        </div>
      </div>

      {status && (
        <p className="mb-4 rounded-lg border border-neon-green/30 bg-neon-green/10 px-4 py-2 text-sm text-neon-green" role="status" aria-live="polite">{status}</p>
      )}

      {report.totalPlays === 0 && report.totalDurationMs === 0 && (
        <div className="mb-5 rounded-xl border border-yellow-500/30 bg-yellow-900/10 px-4 py-3 text-sm text-gray-300">
          {t('weekly.empty')} <Link to="/browse" className="text-neon-blue hover:underline">{t('weekly.findGame')}</Link>.
        </div>
      )}

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 mb-6" aria-label={t('weekly.summaryAria')}>
        <div className="rounded-xl border border-dark-border bg-dark-card p-4">
          <p className="text-2xl font-bold text-white">{formatDuration(report.totalDurationMs)}</p>
          <p className="text-xs text-gray-400">{t('weekly.playTime')}</p>
        </div>
        <div className="rounded-xl border border-dark-border bg-dark-card p-4">
          <p className="text-2xl font-bold text-neon-blue">{formatNumber(report.totalPlays)}</p>
          <p className="text-xs text-gray-400">{t('weekly.plays')}</p>
        </div>
        <div className="rounded-xl border border-dark-border bg-dark-card p-4">
          <p className="text-2xl font-bold text-neon-green">{report.activeDays}<span className="text-sm text-gray-500">/7</span></p>
          <p className="text-xs text-gray-400">{t('weekly.activeDays')}</p>
        </div>
        <div className="rounded-xl border border-dark-border bg-dark-card p-4">
          <p className="text-2xl font-bold text-neon-yellow">{delta.playsDelta > 0 ? '+' : ''}{delta.playsDelta}</p>
          <p className="text-xs text-gray-400">{t('weekly.playsVsLast')}</p>
        </div>
      </section>

      <section className="rounded-xl border border-dark-border bg-dark-card p-4 sm:p-5 mb-6" aria-labelledby="weekly-chart-heading">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 id="weekly-chart-heading" className="text-lg font-bold text-white">{t('weekly.chartTitle')}</h2>
            <p className="text-xs text-gray-500">{t('weekly.chartDesc')}</p>
          </div>
          <span className="text-xs text-gray-500">{t('weekly.chartSvg')}</span>
        </div>
        <svg
          ref={chartRef}
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full"
          role="img"
          aria-labelledby="weekly-chart-title weekly-chart-desc"
          preserveAspectRatio="xMidYMid meet"
        >
          <title id="weekly-chart-title">{t('weekly.chartAriaTitle', { week: report.label })}</title>
          <desc id="weekly-chart-desc">
            {t('weekly.chartAriaDesc', {
              days: report.days.map((day) => `${day.label} ${formatAxis(day.durationMs)}`).join(', '),
              total: formatDuration(report.totalDurationMs),
            })}
          </desc>
          <defs>
            <linearGradient id="weeklyBarGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00f3ff" />
              <stop offset="100%" stopColor="#bf00ff" />
            </linearGradient>
          </defs>
          <rect x={0} y={0} width={W} height={H} rx={14} fill="#0a0e27" />
          <text x={PAD_L} y={26} fill="#ffffff" fontSize={15} fontWeight={700} fontFamily="Space Grotesk, sans-serif">
            {t('weekly.chartTitle')}
          </text>
          <text x={PAD_L} y={42} fill="#9ca3af" fontSize={10} fontFamily="Space Grotesk, sans-serif">
            {report.label}
          </text>

          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = PAD_T + CHART_H - ratio * CHART_H;
            return (
              <g key={ratio}>
                <line x1={PAD_L} x2={W - PAD_R} y1={y} y2={y} stroke="#1e2442" strokeWidth={1} />
                <text x={PAD_L - 8} y={y + 3} textAnchor="end" fill="#6b7280" fontSize={9} fontFamily="Space Grotesk, sans-serif">
                  {formatAxis(Math.round(maxDuration * ratio))}
                </text>
              </g>
            );
          })}

          {bars.map((bar, index) => {
            const center = PAD_L + slot * index + slot / 2;
            const height = bar.durationMs > 0 ? Math.max(3, Math.round((bar.durationMs / maxDuration) * CHART_H)) : 0;
            const y = PAD_T + CHART_H - height;
            return (
              <g key={bar.date}>
                {height > 0 && (
                  <>
                    <rect x={center - barWidth / 2} y={y} width={barWidth} height={height} rx={5} fill="url(#weeklyBarGradient)" />
                    <text x={center} y={y - 6} textAnchor="middle" fill="#e5e7eb" fontSize={9} fontFamily="Space Grotesk, sans-serif">
                      {formatAxis(bar.durationMs)}
                    </text>
                  </>
                )}
                <text x={center} y={PAD_T + CHART_H + 17} textAnchor="middle" fill="#e5e7eb" fontSize={10} fontWeight={600} fontFamily="Space Grotesk, sans-serif">
                  {bar.label}
                </text>
                <text x={center} y={PAD_T + CHART_H + 31} textAnchor="middle" fill="#6b7280" fontSize={9} fontFamily="Space Grotesk, sans-serif">
                  {bar.date.slice(5).replace('-', '/')}
                </text>
              </g>
            );
          })}
        </svg>
      </section>

      <section className="rounded-xl border border-dark-border bg-dark-card p-4 sm:p-5" aria-labelledby="weekly-top-games">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 id="weekly-top-games" className="text-lg font-bold text-white">{t('weekly.topTitle')}</h2>
            <p className="text-xs text-gray-500">{t('weekly.topDesc')}</p>
          </div>
          <span className="text-xs text-gray-500">{t('weekly.topCount', { count: topGames.length })}</span>
        </div>
        {topGames.length === 0 ? (
          <p className="text-sm text-gray-400">{t('weekly.noTop')}</p>
        ) : (
          <ol className="space-y-3">
            {topGames.map((entry, index) => {
              const game = gameMap.get(entry.gameId);
              return (
                <li key={entry.gameId}>
                  <div className="mb-1 flex items-center justify-between gap-2 text-sm">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="w-5 flex-shrink-0 text-xs text-gray-500">{index + 1}.</span>
                      <Link to={`/game/${entry.gameId}`} className="truncate text-gray-200 hover:text-neon-blue">
                        {game?.title ?? entry.gameId}
                      </Link>
                    </span>
                    <span className="flex-shrink-0 text-xs text-gray-400">
                      {formatDuration(entry.durationMs)} · {t('weekly.playCount', { count: entry.plays })}
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-dark-bg" aria-hidden="true">
                    <div className="h-full rounded-full bg-gradient-to-r from-neon-blue via-neon-purple to-neon-pink" style={{ width: `${entry.percent}%` }}></div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
};

export default WeeklyPage;
