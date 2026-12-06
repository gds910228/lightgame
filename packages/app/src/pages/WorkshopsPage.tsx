import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import GameCard from '../components/GameCard'
import SEO from '../components/SEO'
import { getGamesByCategory } from '../services/gameService'
import { Game } from '../types'

const WorkshopsPage = () => {
  const [games, setGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const loadWorkshops = async () => {
      setLoading(true)
      setError(null)
      try {
        const workshopGames = await getGamesByCategory('Workshop')
        if (active) setGames(workshopGames)
      } catch (err) {
        console.error('Error loading Workshop games:', err)
        if (active) setError('Failed to load the Workshop collection. Please try again.')
      } finally {
        if (active) setLoading(false)
      }
    }
    void loadWorkshops()
    return () => { active = false }
  }, [])

  return (
    <div className="animate-fade-in overflow-x-hidden">
      <SEO
        title="Creation Workshops - Build, Play and Share | LightGame"
        description="Create levels, test them with built-in solvers and physics, play daily UTC challenges, and share your creations as portable codes."
        url="https://games.misitebo.win/workshops"
      />

      <section className="relative overflow-hidden rounded-2xl border border-neon-blue/30 bg-gradient-to-br from-dark-card via-dark-bg to-neon-purple/10 px-6 py-10 sm:px-10 sm:py-14 mb-10">
        <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-neon-blue/10 blur-3xl pointer-events-none"></div>
        <div className="absolute -left-16 -bottom-20 h-56 w-56 rounded-full bg-neon-pink/10 blur-3xl pointer-events-none"></div>
        <div className="relative max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-neon-green/40 bg-neon-green/10 px-3 py-1 text-xs font-semibold tracking-widest text-neon-green mb-5">
            <i className="fas fa-hammer"></i>
            CREATION WORKSHOPS
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold leading-snug text-white mb-5">
            Build it. Prove it.<br />
            <span className="text-neon-blue neon-text">Play it your way.</span>
          </h1>
          <p className="max-w-2xl text-base sm:text-lg text-gray-300 mb-7">
            Design platforms, machines, pinball tables and logic puzzles. Every Workshop includes an editor,
            local save slots, portable LGW1 share codes and built-in solvability checks.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="#workshop-grid" className="btn btn-primary">
              <i className="fas fa-tools mr-2"></i>EXPLORE WORKSHOPS
            </a>
            <Link to="/?category=Workshop" className="btn btn-secondary">
              <i className="fas fa-filter mr-2"></i>FILTER ALL GAMES
            </Link>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10" aria-label="Workshop features">
        <div className="rounded-xl border border-dark-border bg-dark-card p-5">
          <i className="fas fa-pencil-ruler text-neon-blue text-xl mb-3"></i>
          <h2 className="font-bold text-white mb-2">Create and iterate</h2>
          <p className="text-sm text-gray-400">Paint, place, drag, tune, undo and test without leaving the game.</p>
        </div>
        <div className="rounded-xl border border-dark-border bg-dark-card p-5">
          <i className="fas fa-check-double text-neon-green text-xl mb-3"></i>
          <h2 className="font-bold text-white mb-2">Verified playable</h2>
          <p className="text-sm text-gray-400">Official content is checked by real solvers, reachability or production physics.</p>
        </div>
        <div className="rounded-xl border border-dark-border bg-dark-card p-5">
          <i className="fas fa-calendar-check text-neon-yellow text-xl mb-3"></i>
          <h2 className="font-bold text-white mb-2">Return every day</h2>
          <p className="text-sm text-gray-400">Deterministic UTC daily challenges and local streak calendars need no account.</p>
        </div>
      </section>

      <div className="flex items-end justify-between gap-4 mb-7" id="workshop-grid">
        <div>
          <p className="text-xs font-semibold tracking-widest text-neon-blue mb-1">THE COLLECTION</p>
          <h2 className="text-2xl md:text-3xl font-bold text-white">Choose your Workshop</h2>
        </div>
        {!loading && !error && <span className="text-sm text-gray-400">{games.length} games</span>}
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64" aria-label="Loading Workshops">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-neon-blue"></div>
        </div>
      ) : error ? (
        <div className="bg-red-900/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg">{error}</div>
      ) : games.length === 0 ? (
        <div className="bg-yellow-900/20 border border-yellow-500/30 text-yellow-400 px-4 py-3 rounded-lg">
          No Workshop games are available yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {games.map((game, index) => (
            <div
              key={game.id}
              className="opacity-0 animate-fade-in"
              style={{ animationDelay: `${Math.min(index, 8) * 70}ms`, animationFillMode: 'forwards' }}
            >
              <GameCard game={game} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default WorkshopsPage
