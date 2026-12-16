import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { useProgress } from '../contexts/ProgressContext';
import { useFavorites } from '../contexts/FavoritesContext';
import { useAchievements } from '../contexts/AchievementsContext';
import { useCompare } from '../contexts/CompareContext';
import { useI18n } from '../contexts/I18nContext';
import { useAllGames } from '../hooks/useGames';
import { formatDate, formatDuration, formatNumber } from '../services/format';
import { COMPARE_MAX } from '../services/compareService';
import { loadDuelRecords, type DuelRecordView } from '../services/duelRecords';
import { loadWorkshopRecords, type WorkshopRecordView } from '../services/workshopRecords';
import {
  computeProfileSummary,
  loadPinnedGames,
  isPinned,
  recentForProfile,
  togglePinnedGame,
} from '../services/playerProfile';
import type { Game, GameProgress } from '../types';
import {
  WEEKLY_EVENT,
  aggregateWeek,
  buildWeeklyBarModel,
  loadWeeklyState,
  startOfWeek,
  type WeeklyDaysState,
} from '../services/weeklyActivity';

const StatCard = ({
  icon,
  label,
  value,
  hint,
  color,
}: {
  icon: string;
  label: string;
  value: string;
  hint?: string;
  color: string;
}) => (
  <div className="rounded-xl border border-dark-border bg-dark-card p-4">
    <i className={`${icon} ${color} mb-2 text-xl`} aria-hidden="true"></i>
    <p className="text-2xl font-bold text-white">{value}</p>
    <p className="text-sm text-gray-400">{label}</p>
    {hint && <p className="mt-0.5 text-[11px] text-gray-400">{hint}</p>}
  </div>
);

const RecentCard = ({
  progress,
  game,
  pinned,
  onTogglePin,
}: {
  progress: GameProgress;
  game?: Game;
  pinned: boolean;
  onTogglePin: (gameId: string) => void;
}) => {
  const { t, locale } = useI18n();
  return (
  <article className="card flex gap-3 p-3">
    <Link
      to={`/game/${progress.gameId}`}
      className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-dark-bg focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
      aria-label={t('profile.openAria', { title: game?.title ?? progress.gameId })}
    >
      {game && (
        <img
          src={game.image}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover"
          onError={(event) => {
            (event.target as HTMLImageElement).style.display = 'none';
          }}
        />
      )}
      <i className="fas fa-gamepad absolute inset-0 m-auto text-neon-blue/40" aria-hidden="true"></i>
    </Link>
    <div className="min-w-0 flex-1">
      <div className="flex items-start justify-between gap-2">
        <Link to={`/game/${progress.gameId}`} className="min-w-0 truncate font-semibold text-white hover:text-neon-blue focus:outline-none focus-visible:underline">
          {game?.title ?? progress.gameId}
        </Link>
        <button
          type="button"
          onClick={() => onTogglePin(progress.gameId)}
          aria-pressed={pinned}
          aria-label={pinned ? t('profile.unpinAria', { title: game?.title ?? progress.gameId }) : t('profile.pinAria', { title: game?.title ?? progress.gameId })}
          className={`min-h-[36px] min-w-[36px] rounded-full border text-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-yellow ${
            pinned
              ? 'border-neon-yellow/50 bg-neon-yellow/10 text-neon-yellow'
              : 'border-dark-border text-gray-400 hover:text-neon-yellow'
          }`}
        >
          <i className={`fas ${pinned ? 'fa-thumbtack' : 'fa-thumbtack'} text-xs`} aria-hidden="true"></i>
        </button>
      </div>
      <p className="mt-1 text-xs text-gray-400">
        {t('profile.playCount', { count: progress.playCount })} · {formatDuration(progress.totalPlayDurationMs)}
      </p>
      <p className="mt-0.5 text-[11px] text-gray-400">{t('profile.lastPlayed', { date: formatDate(progress.lastPlayedAt, locale) })}</p>
      {progress.highScore !== null && (
        <p className="mt-1 inline-flex items-center gap-1 rounded-full border border-neon-green/30 bg-neon-green/10 px-2 py-0.5 text-[10px] text-neon-green">
          <i className="fas fa-trophy" aria-hidden="true"></i>
          {t('profile.bestScore', { score: formatNumber(progress.highScore) })}
        </p>
      )}
    </div>
  </article>
  );
};

const MiniGameCard = ({ game }: { game: Game }) => (
  <Link
    to={`/game/${game.id}`}
    className="group flex items-center gap-3 rounded-xl border border-dark-border bg-dark-card p-2.5 transition-colors hover:border-neon-pink/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
  >
    <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg bg-dark-bg">
      <img
        src={game.image}
        alt=""
        loading="lazy"
        className="h-full w-full object-cover"
        onError={(event) => {
          (event.target as HTMLImageElement).style.display = 'none';
        }}
      />
      <i className="fas fa-gamepad absolute inset-0 m-auto text-neon-blue/30" aria-hidden="true"></i>
    </div>
    <div className="min-w-0">
      <p className="truncate text-sm font-semibold text-white group-hover:text-neon-pink">{game.title}</p>
      <p className="truncate text-[11px] text-gray-400">
        {Array.isArray(game.category) ? game.category[0] : game.category}
      </p>
    </div>
  </Link>
);

const DuelRow = ({ record }: { record: DuelRecordView }) => {
  const { t } = useI18n();
  return (
  <li className="flex items-center justify-between gap-3 rounded-lg border border-dark-border bg-dark-bg/40 px-3 py-2">
    <div className="min-w-0">
      <p className="truncate text-sm text-gray-200">{record.title}</p>
      <p className="text-[11px] text-gray-400">
        {record.matches > 0 ? t('profile.matchesCount', { count: record.matches }) : t('profile.noMatchesYet')}
      </p>
    </div>
    <div className="flex flex-shrink-0 items-center gap-2 text-sm">
      <span className="text-neon-green">{record.sideAWins}</span>
      <span className="text-gray-400">:</span>
      <span className="text-neon-pink">{record.sideBWins}</span>
    </div>
  </li>
  );
};

const WorkshopRow = ({ record }: { record: WorkshopRecordView }) => {
  const { t } = useI18n();
  return (
  <li className="flex items-center justify-between gap-3 rounded-lg border border-dark-border bg-dark-bg/40 px-3 py-2">
    <div className="min-w-0">
      <p className="truncate text-sm text-gray-200">{record.title}</p>
      <p className="text-[11px] text-gray-400">
        {record.bestScore !== null ? t('profile.bestValue', { value: formatNumber(record.bestScore) }) : t('profile.noBestScore')}
      </p>
    </div>
    <div className="flex flex-shrink-0 items-center gap-3 text-[11px]">
      <span className="inline-flex items-center gap-1 text-neon-blue">
        <i className="fas fa-circle-check" aria-hidden="true"></i>
        {record.completedCount}
      </span>
      <span className="inline-flex items-center gap-1 text-neon-yellow">
        <i className="fas fa-calendar-check" aria-hidden="true"></i>
        {record.dailyDays}
      </span>
    </div>
  </li>
  );
};

// Entry card for the tools that used to sit in the top bar (weekly report,
// game compare). Each links to its full page.
const ToolCard = ({
  id,
  to,
  icon,
  color,
  title,
  desc,
  action,
  children,
}: {
  id: string;
  to: string;
  icon: string;
  color: string;
  title: string;
  desc: string;
  action: string;
  children?: React.ReactNode;
}) => (
  <section className="card flex flex-col p-5" aria-labelledby={id}>
    <div className="flex items-start gap-3">
      <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg border border-dark-border bg-dark-bg">
        <i className={`fas ${icon} ${color}`} aria-hidden="true"></i>
      </span>
      <div className="min-w-0 flex-1">
        <h2 id={id} className="text-lg font-bold text-white">{title}</h2>
        <p className="mt-0.5 text-sm text-gray-400">{desc}</p>
      </div>
    </div>
    {children}
    <Link
      to={to}
      className="mt-4 inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-dark-border bg-dark-bg/60 px-3 text-sm text-gray-200 transition-colors hover:border-white/30 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
    >
      {action}
      <i className="fas fa-arrow-right text-xs" aria-hidden="true"></i>
    </Link>
  </section>
);

const ProfilePage = () => {
  const { t, locale } = useI18n();
  const { totalStats, getRecent } = useProgress();
  const { favorites } = useFavorites();
  const { unlockedCount, totalCount, definitions, unlocked } = useAchievements();
  const { selectedIds: compareIds } = useCompare();
  const { games } = useAllGames();
  const [duelRecords, setDuelRecords] = useState<DuelRecordView[]>(() => loadDuelRecords());
  const [workshopRecords, setWorkshopRecords] = useState<WorkshopRecordView[]>(() => loadWorkshopRecords());
  const [pinned, setPinned] = useState<string[]>(() => loadPinnedGames());
  const [weekly, setWeekly] = useState<WeeklyDaysState>(() => loadWeeklyState());

  const refresh = useCallback(() => {
    setDuelRecords(loadDuelRecords());
    setWorkshopRecords(loadWorkshopRecords());
    setPinned(loadPinnedGames());
    setWeekly(loadWeeklyState());
  }, []);

  useEffect(() => {
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener('focus', refresh);
    window.addEventListener(WEEKLY_EVENT, refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('focus', refresh);
      window.removeEventListener(WEEKLY_EVENT, refresh);
    };
  }, [refresh]);

  const gameMap = useMemo(() => new Map(games.map((game) => [game.id, game])), [games]);
  const recent = useMemo(() => recentForProfile(getRecent(24), 6), [getRecent]);
  // "Now" only matters for picking the week; recompute when the data or locale changes.
  const thisWeek = useMemo(
    () => aggregateWeek(weekly, startOfWeek(new Date()), locale),
    [weekly, locale],
  );
  const weekBars = useMemo(() => buildWeeklyBarModel(thisWeek, 28), [thisWeek]);
  const favoriteGames = useMemo(
    () => favorites.map((id) => gameMap.get(id)).filter((game): game is Game => Boolean(game)).slice(0, 6),
    [favorites, gameMap],
  );
  const pinnedGames = useMemo(
    () => pinned.map((id) => gameMap.get(id)).filter((game): game is Game => Boolean(game)),
    [pinned, gameMap],
  );
  const recentUnlocks = useMemo(
    () =>
      definitions
        .filter((definition) => Boolean(unlocked[definition.id]))
        .sort((a, b) => (unlocked[b.id]?.unlockedAt ?? 0) - (unlocked[a.id]?.unlockedAt ?? 0))
        .slice(0, 4),
    [definitions, unlocked],
  );

  const summary = useMemo(
    () =>
      computeProfileSummary({
        totalStats,
        favoritesCount: favorites.length,
        unlockedCount,
        totalAchievements: totalCount,
        duelRecords,
        workshopRecords,
      }),
    [totalStats, favorites.length, unlockedCount, totalCount, duelRecords, workshopRecords],
  );

  const handleTogglePin = (gameId: string) => {
    setPinned(togglePinnedGame(gameId));
  };

  return (
    <div className="animate-fade-in">
      <SEO
        title={t('profile.seoTitle')}
        description={t('profile.seoDesc')}
        url="https://games.misitebo.win/profile"
      />

      <section className="relative overflow-hidden rounded-2xl border border-neon-blue/25 bg-gradient-to-br from-dark-card via-dark-bg to-neon-purple/10 px-5 py-8 sm:px-9 sm:py-10 mb-8">
        <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-neon-blue/10 blur-3xl" aria-hidden="true"></div>
        <div className="relative">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-neon-blue/40 bg-neon-blue/10 px-3 py-1 text-xs font-semibold tracking-wider text-neon-blue">
              <i className="fas fa-user-astronaut" aria-hidden="true"></i>
              {t('profile.eyebrow')}
            </span>
            <span className="rounded-full border border-dark-border bg-dark-bg/60 px-3 py-1 text-xs text-gray-400">
              {t('profile.localOnly')}
            </span>
          </div>
          <h1 className="mb-3 text-3xl font-bold text-white sm:text-4xl">{t('profile.title')}</h1>
          <p className="max-w-2xl text-sm leading-relaxed text-gray-300 sm:text-base">
            {t('profile.desc')}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link to="/browse" className="btn btn-primary inline-flex items-center">
              <i className="fas fa-compass mr-2" aria-hidden="true"></i>
              {t('profile.findGame')}
            </Link>
            <Link to="/favorites" className="btn btn-secondary inline-flex items-center">
              <i className="fas fa-heart mr-2" aria-hidden="true"></i>
              {t('profile.myFavorites')}
            </Link>
            <Link to="/achievements" className="btn btn-secondary inline-flex items-center border-neon-yellow/50 text-neon-yellow">
              <i className="fas fa-trophy mr-2" aria-hidden="true"></i>
              {t('profile.achievements')}
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="profile-stats" className="mb-8">
        <h2 id="profile-stats" className="sr-only">{t('profile.statsTitle')}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <StatCard icon="fas fa-play" label={t('profile.totalPlays')} value={formatNumber(summary.totalPlays)} color="text-neon-green" />
          <StatCard icon="fas fa-gamepad" label={t('profile.gamesPlayed')} value={formatNumber(summary.distinctGamesPlayed)} color="text-neon-blue" />
          <StatCard icon="fas fa-clock" label={t('profile.timePlayed')} value={formatDuration(summary.totalPlayDurationMs)} color="text-neon-purple" />
          <StatCard icon="fas fa-heart" label={t('profile.favorites')} value={formatNumber(summary.favoritesCount)} color="text-neon-pink" />
          <StatCard icon="fas fa-medal" label={t('profile.achievementsLabel')} value={`${summary.achievementUnlocked}/${summary.achievementTotal}`} hint={t('profile.percentComplete', { percent: summary.achievementPercent })} color="text-neon-yellow" />
          <StatCard icon="fas fa-bolt" label={t('profile.duelMatches')} value={formatNumber(summary.duelMatches)} hint={t('profile.duelActive', { active: summary.duelActiveGames })} color="text-neon-green" />
        </div>
      </section>

      <section aria-labelledby="profile-tools" className="mb-8">
        <h2 id="profile-tools" className="sr-only">{t('profile.toolsTitle')}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <ToolCard
            id="profile-tool-weekly"
            to="/weekly"
            icon="fa-chart-column"
            color="text-neon-green"
            title={t('profile.weeklyToolTitle')}
            desc={t('profile.weeklyToolDesc')}
            action={t('profile.weeklyOpen')}
          >
            <p className="mt-4 text-sm text-gray-300">
              {t('profile.weeklySummary', {
                plays: formatNumber(thisWeek.totalPlays),
                duration: formatDuration(thisWeek.totalDurationMs),
                days: thisWeek.activeDays,
              })}
            </p>
            <div className="mt-3 flex h-8 items-end gap-1.5" aria-hidden="true">
              {weekBars.map((bar) => (
                <div
                  key={bar.date}
                  className={`flex-1 rounded-t-sm ${bar.durationMs > 0 ? 'bg-gradient-to-t from-neon-blue to-neon-purple' : 'bg-dark-border'}`}
                  style={{ height: bar.durationMs > 0 ? bar.height : 4 }}
                ></div>
              ))}
            </div>
          </ToolCard>
          <ToolCard
            id="profile-tool-compare"
            to="/compare"
            icon="fa-scale-balanced"
            color="text-neon-purple"
            title={t('profile.compareToolTitle')}
            desc={t('profile.compareToolDesc')}
            action={t('profile.compareOpen')}
          >
            <p className="mt-4 text-sm text-gray-300">
              {compareIds.length > 0
                ? t('profile.compareSelected', { count: compareIds.length, max: COMPARE_MAX })
                : t('profile.compareNone')}
            </p>
          </ToolCard>
        </div>
      </section>

      {pinnedGames.length > 0 && (
        <section className="mb-8" aria-labelledby="profile-pinned">
          <div className="mb-3 flex items-end justify-between gap-3">
            <h2 id="profile-pinned" className="flex items-center gap-2 text-xl font-bold text-white">
              <i className="fas fa-thumbtack text-neon-yellow" aria-hidden="true"></i>
              {t('profile.pinned')}
            </h2>
            <span className="text-xs text-gray-400">{pinnedGames.length}/6</span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {pinnedGames.map((game) => <MiniGameCard key={game.id} game={game} />)}
          </div>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="profile-recent" className="lg:col-span-2">
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <h2 id="profile-recent" className="flex items-center gap-2 text-xl font-bold text-white">
                <i className="fas fa-history text-neon-blue" aria-hidden="true"></i>
                {t('profile.recentActivity')}
              </h2>
              <p className="text-xs text-gray-400">{t('profile.pinHint')}</p>
            </div>
            <Link to="/" className="text-sm text-neon-blue hover:underline">{t('profile.allGames')}</Link>
          </div>
          {recent.length === 0 ? (
            <div className="rounded-xl border border-dark-border bg-dark-card p-5 text-sm text-gray-400">
              {t('profile.noRecent')}{' '}
              <Link to="/" className="text-neon-blue hover:underline">{t('profile.startPlaying')}</Link>.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {recent.map((entry) => (
                <RecentCard
                  key={entry.gameId}
                  progress={entry}
                  game={gameMap.get(entry.gameId)}
                  pinned={isPinned(entry.gameId, pinned)}
                  onTogglePin={handleTogglePin}
                />
              ))}
            </div>
          )}
        </section>

        <section aria-labelledby="profile-favorites">
          <div className="mb-3 flex items-end justify-between gap-3">
            <h2 id="profile-favorites" className="flex items-center gap-2 text-xl font-bold text-white">
              <i className="fas fa-heart text-neon-pink" aria-hidden="true"></i>
              {t('profile.favorites')}
            </h2>
            <Link to="/favorites" className="text-sm text-neon-pink hover:underline">{t('profile.viewAll')}</Link>
          </div>
          {favoriteGames.length === 0 ? (
            <div className="rounded-xl border border-dark-border bg-dark-card p-5 text-sm text-gray-400">
              {t('profile.noFavorites')}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5">
              {favoriteGames.map((game) => <MiniGameCard key={game.id} game={game} />)}
            </div>
          )}
        </section>

        <section aria-labelledby="profile-achievements">
          <div className="mb-3 flex items-end justify-between gap-3">
            <h2 id="profile-achievements" className="flex items-center gap-2 text-xl font-bold text-white">
              <i className="fas fa-trophy text-neon-yellow" aria-hidden="true"></i>
              {t('profile.achievements')}
            </h2>
            <Link to="/achievements" className="text-sm text-neon-yellow hover:underline">{t('profile.viewAll')}</Link>
          </div>
          <div className="rounded-xl border border-dark-border bg-dark-card p-4">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-gray-300">{t('profile.unlockedOf', { unlocked: summary.achievementUnlocked, total: summary.achievementTotal })}</span>
              <span className="font-semibold text-neon-yellow">{summary.achievementPercent}%</span>
            </div>
            <div
              className="h-3 overflow-hidden rounded-full border border-dark-border bg-dark-bg"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={summary.achievementPercent}
              aria-label={t('profile.achievementCompletion')}
            >
              <div className="h-full bg-gradient-to-r from-neon-yellow to-neon-pink" style={{ width: `${summary.achievementPercent}%` }}></div>
            </div>
            {recentUnlocks.length > 0 ? (
              <ul className="mt-3 space-y-1.5">
                {recentUnlocks.map((definition) => (
                  <li key={definition.id} className="flex items-center gap-2 text-sm text-gray-300">
                    <span aria-hidden="true">{definition.icon}</span>
                    <span className="truncate">{definition.title}</span>
                    <span className="ml-auto flex-shrink-0 text-[10px] text-gray-400">
                      {formatDate(unlocked[definition.id]?.unlockedAt ?? 0, locale)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-gray-400">{t('profile.noUnlocks')}</p>
            )}
          </div>
        </section>

        <section aria-labelledby="profile-duels">
          <div className="mb-3 flex items-end justify-between gap-3">
            <h2 id="profile-duels" className="flex items-center gap-2 text-xl font-bold text-white">
              <i className="fas fa-bolt text-neon-green" aria-hidden="true"></i>
              {t('profile.duelArena')}
            </h2>
            <Link to="/duels/records" className="text-sm text-neon-green hover:underline">{t('profile.recordsCenter')}</Link>
          </div>
          <div className="rounded-xl border border-dark-border bg-dark-card p-4">
            <div className="mb-3 grid grid-cols-3 gap-2 text-center">
              <div>
                <p className="text-xl font-bold text-white">{summary.duelMatches}</p>
                <p className="text-[11px] text-gray-400">{t('profile.matchesLabel')}</p>
              </div>
              <div>
                <p className="text-xl font-bold text-neon-green">{summary.duelSideAWins}</p>
                <p className="text-[11px] text-gray-400">{t('profile.sideAWins')}</p>
              </div>
              <div>
                <p className="text-xl font-bold text-neon-pink">{summary.duelSideBWins}</p>
                <p className="text-[11px] text-gray-400">{t('profile.sideBWins')}</p>
              </div>
            </div>
            <ul className="space-y-1.5">
              {duelRecords.map((record) => <DuelRow key={record.gameId} record={record} />)}
            </ul>
            <div className="mt-3 flex gap-2">
              <Link to="/duels" className="flex-1 rounded-lg border border-neon-green/40 bg-neon-green/10 px-3 py-2 text-center text-sm text-neon-green hover:bg-neon-green/20">
                {t('profile.playDuel')}
              </Link>
              <Link to="/duels/records" className="flex-1 rounded-lg border border-dark-border bg-dark-bg/60 px-3 py-2 text-center text-sm text-gray-300 hover:border-white/30 hover:text-white">
                {t('profile.fullRecords')}
              </Link>
            </div>
          </div>
        </section>

        <section aria-labelledby="profile-workshops">
          <div className="mb-3 flex items-end justify-between gap-3">
            <h2 id="profile-workshops" className="flex items-center gap-2 text-xl font-bold text-white">
              <i className="fas fa-hammer text-neon-blue" aria-hidden="true"></i>
              {t('profile.workshops')}
            </h2>
            <Link to="/workshops" className="text-sm text-neon-blue hover:underline">{t('profile.openZone')}</Link>
          </div>
          <div className="rounded-xl border border-dark-border bg-dark-card p-4">
            <div className="mb-3 grid grid-cols-3 gap-2 text-center">
              <div>
                <p className="text-xl font-bold text-white">{summary.workshopActiveGames}/8</p>
                <p className="text-[11px] text-gray-400">{t('profile.withRecords')}</p>
              </div>
              <div>
                <p className="text-xl font-bold text-neon-blue">{summary.workshopCompletedTotal}</p>
                <p className="text-[11px] text-gray-400">{t('profile.completed')}</p>
              </div>
              <div>
                <p className="text-xl font-bold text-neon-yellow">{summary.workshopTopBest === null ? '—' : formatNumber(summary.workshopTopBest)}</p>
                <p className="text-[11px] text-gray-400">{t('profile.topBest')}</p>
              </div>
            </div>
            <ul className="max-h-64 space-y-1.5 overflow-y-auto pr-1">
              {workshopRecords.map((record) => <WorkshopRow key={record.gameId} record={record} />)}
            </ul>
            <div className="mt-3 flex gap-2">
              <Link to="/workshops" className="flex-1 rounded-lg border border-neon-blue/40 bg-neon-blue/10 px-3 py-2 text-center text-sm text-neon-blue hover:bg-neon-blue/20">
                {t('profile.buildSomething')}
              </Link>
              <Link to="/game/cratecraft-workshop" className="flex-1 rounded-lg border border-dark-border bg-dark-bg/60 px-3 py-2 text-center text-sm text-gray-300 hover:border-white/30 hover:text-white">
                {t('profile.playCratecraft')}
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ProfilePage;
