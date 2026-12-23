import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../components/SEO'
import { getGamesByCategory } from '../services/gameService'
import { getStoryGameProgress, summarizeStoryProgressFromStorage, TOTAL_STORY_ENDINGS } from '../services/storyProgress'
import type { Game } from '../types'
import { useI18n } from '../contexts/I18nContext'

const StoriesPage = () => {
  const { t } = useI18n()
  const [games, setGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshTick, setRefreshTick] = useState(0)

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const storyGames = await getGamesByCategory('Story')
        if (active) setGames(storyGames)
      } catch (err) {
        console.error('Error loading Story games:', err)
        if (active) setError('Failed to load Story Arcade games. Please try again.')
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => { active = false }
  }, [])

  useEffect(() => {
    const onStorage = () => setRefreshTick((value) => value + 1)
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const refresh = useCallback(() => setRefreshTick((value) => value + 1), [])

  const progressByGame = useMemo(() => {
    void refreshTick
    const map = new Map<string, ReturnType<typeof getStoryGameProgress>>()
    for (const game of games) map.set(game.id, getStoryGameProgress(game))
    return map
  }, [games, refreshTick])

  const overall = useMemo(() => {
    void refreshTick
    return summarizeStoryProgressFromStorage()
  }, [refreshTick])

  const totalCollected = overall.totalCollected
  const totalEndings = Math.max(TOTAL_STORY_ENDINGS, overall.totalEndings)
  const overallPercent = totalEndings > 0 ? Math.round((totalCollected / totalEndings) * 100) : 0

  return (
    <div className="animate-fade-in overflow-x-hidden">
      <SEO
        title="Story Arcade - Interactive Stories & Ending Galleries | LightGame"
        description="Browse every LightGame Story Arcade title: branching narratives, ending collection progress, branch graphs, daily challenges and author notes."
        url="https://games.misitebo.win/stories"
      />

      <section className="relative overflow-hidden rounded-2xl border border-neon-purple/30 bg-gradient-to-br from-dark-card via-dark-bg to-neon-yellow/10 px-6 py-10 sm:px-10 sm:py-14 mb-10">
        <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-neon-purple/10 blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-20 h-56 w-56 rounded-full bg-neon-yellow/10 blur-3xl pointer-events-none" />
        <div className="relative max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-neon-yellow/40 bg-neon-yellow/10 px-3 py-1 text-xs font-semibold tracking-widest text-neon-yellow mb-5">
            <i className="fas fa-book-open" />
            STORY ARCADE
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold leading-snug text-white mb-4">
            {t('stories.title')}
            <br />
            <span className="text-neon-yellow neon-text">{t('stories.subtitle')}</span>
          </h1>
          <p className="max-w-2xl text-base sm:text-lg text-gray-300 mb-4">{t('stories.desc')}</p>
          <div className="flex flex-wrap gap-3 mb-6">
            <Link to="/?category=Story" className="btn btn-primary">
              <i className="fas fa-filter mr-2" />
              {t('stories.games')} · {games.length || 10}
            </Link>
            <button type="button" onClick={refresh} className="btn btn-secondary">
              <i className="fas fa-rotate mr-2" />
              {t('stories.refresh')}
            </button>
          </div>
          <div className="rounded-xl border border-dark-border bg-dark-card/80 p-4 max-w-xl">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-gray-300 font-semibold">{t('stories.overall')}</span>
              <span className="text-neon-yellow font-bold">
                {totalCollected} / {totalEndings} · {overallPercent}%
              </span>
            </div>
            <div className="h-3 bg-dark-bg rounded-full overflow-hidden border border-dark-border">
              <div
                className="h-full bg-gradient-to-r from-neon-yellow to-neon-pink transition-all duration-500"
                style={{ width: `${overallPercent}%` }}
              />
            </div>
            <p className="text-xs text-gray-400 mt-2">
              {t('stories.collected')} {overall.clearedGames} / {games.length || 10} · {t('stories.completion')} {overall.completedGames}
            </p>
          </div>
        </div>
      </section>

      {!loading && !error && games.length > 0 && (
        <section
          aria-labelledby="site-collection-rate"
          data-testid="site-collection-summary"
          className="mb-10 rounded-2xl border border-neon-yellow/30 bg-dark-card/90 p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
            <div>
              <p className="text-xs font-semibold tracking-widest text-neon-purple mb-1">SITE COLLECTION RATE</p>
              <h2 id="site-collection-rate" className="text-xl sm:text-2xl font-bold text-white">
                {t('stories.siteRateTitle')}
              </h2>
              <p className="mt-1 text-sm text-gray-400">{t('stories.siteRateDesc')}</p>
            </div>
            <div className="text-right">
              <div className="text-2xl sm:text-3xl font-bold text-neon-yellow">
                {totalCollected} / {totalEndings} · {overallPercent}%
              </div>
              <div className="text-xs text-gray-400">{t('stories.totalProgress')}</div>
            </div>
          </div>
          <div
            className="h-3.5 bg-dark-bg rounded-full overflow-hidden border border-dark-border mb-5"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={overallPercent}
            aria-label={t('stories.siteRateTitle')}
          >
            <div
              className="h-full bg-gradient-to-r from-neon-yellow via-neon-pink to-neon-purple transition-all duration-500"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-gray-400 mb-3">
            <span>{t('stories.perGameProgress')}</span>
            <span>{t('stories.gamesCompleted', { c: overall.completedGames, t: games.length || 10 })}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {games.map((game) => {
              const progress = progressByGame.get(game.id) || getStoryGameProgress(game)
              return (
                <Link
                  key={`rate-${game.id}`}
                  to={`/game/${game.id}`}
                  className="rounded-xl border border-dark-border bg-dark-bg/60 p-3 hover:border-neon-yellow/50 transition-colors"
                  data-testid={`site-rate-${game.id}`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-semibold text-gray-200 truncate">{game.title}</span>
                    <span className="text-xs font-bold text-neon-yellow shrink-0">{progress.percent}%</span>
                  </div>
                  <div className="h-2 bg-dark-card rounded-full overflow-hidden border border-dark-border">
                    <div
                      className="h-full bg-gradient-to-r from-neon-yellow to-neon-pink"
                      style={{ width: `${progress.percent}%` }}
                    />
                  </div>
                  <div className="mt-1.5 text-[11px] text-gray-400">
                    {progress.collected} / {progress.total} {t('stories.endings')}
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      <div className="flex items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold tracking-widest text-neon-yellow mb-1">THE COLLECTION</p>
          <h2 className="text-2xl md:text-3xl font-bold text-white">{t('stories.games')}</h2>
        </div>
        {!loading && !error && (
          <span className="text-sm text-gray-400">
            {games.length} {t('stories.games')}
          </span>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64" aria-label={t('stories.loading')}>
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-neon-yellow" />
        </div>
      ) : error ? (
        <div className="bg-red-900/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg">{error}</div>
      ) : games.length === 0 ? (
        <div className="bg-yellow-900/20 border border-yellow-500/30 text-yellow-400 px-4 py-3 rounded-lg">
          {t('stories.empty')}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {games.map((game) => {
            const progress = progressByGame.get(game.id) || getStoryGameProgress(game)
            return (
              <article
                key={game.id}
                className="rounded-2xl border border-dark-border bg-dark-card overflow-hidden flex flex-col hover:border-neon-yellow/50 transition-colors"
              >
                <Link to={`/game/${game.id}`} className="block relative aspect-video overflow-hidden bg-dark-bg">
                  <img
                    src={game.image}
                    alt={game.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full border border-neon-yellow/40 bg-dark-bg/80 px-2.5 py-1 text-xs font-semibold text-neon-yellow">
                    {progress.collected} / {progress.total} {t('stories.endings')}
                  </span>
                </Link>
                <div className="p-4 flex flex-col gap-3 flex-1">
                  <div>
                    <h3 className="text-lg font-bold text-white leading-snug">{game.title}</h3>
                    <p className="mt-1 text-sm text-gray-400 line-clamp-2">{game.description}</p>
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-gray-400">{t('stories.completion')}</span>
                      <span className="font-semibold text-neon-yellow">{progress.percent}%</span>
                    </div>
                    <div className="h-2.5 bg-dark-bg rounded-full overflow-hidden border border-dark-border">
                      <div
                        className="h-full bg-gradient-to-r from-neon-yellow to-neon-pink"
                        style={{ width: `${progress.percent}%` }}
                      />
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1" aria-label={`${game.title} gallery`}>
                      {Array.from({ length: progress.total }).map((_, index) => (
                        <span
                          key={index}
                          title={progress.unlockedIds[index] || '？？？'}
                          className={`inline-block h-2.5 w-2.5 rounded-full ${
                            index < progress.collected ? 'bg-neon-yellow' : 'bg-dark-border'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-1">
                    <span className="text-xs text-gray-500">
                      {progress.completed ? '✓ 100%' : `${t('stories.collected')} ${progress.collected}`}
                    </span>
                    <Link
                      to={`/game/${game.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-neon-yellow/40 px-3 py-1.5 text-sm text-neon-yellow hover:bg-neon-yellow/10"
                    >
                      {t('stories.play')}
                      <i className="fas fa-arrow-right text-xs" />
                    </Link>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default StoriesPage
