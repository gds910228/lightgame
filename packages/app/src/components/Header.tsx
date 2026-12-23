import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import SearchBar from './SearchBar'
import CategoryFilter from './CategoryFilter'
import MobileMenu from './MobileMenu'
import { useFavorites } from '../contexts/FavoritesContext'
import { useAchievements } from '../contexts/AchievementsContext'
import { buildSearchHref } from '../services/searchService'
import { useI18n } from '../contexts/I18nContext'

interface TopNavLinkProps {
  to: string
  icon: string
  color: string
  label: string
  title: string
  // Labeled links show their text from xl up; the rest stay icon-only at every
  // width so the row always fits the 1280px container (labels + badges for all
  // nine entries need ~1430px and pushed Settings off-screen).
  labeled?: boolean
  badge?: number
  badgeClass?: string
  active: boolean
}

const TopNavLink = ({ to, icon, color, label, title, labeled = false, badge, badgeClass = '', active }: TopNavLinkProps) => (
  <Link
    to={to}
    aria-label={badge ? `${label} (${badge})` : label}
    aria-current={active ? 'page' : undefined}
    title={title}
    className="group inline-flex h-10 flex-shrink-0 items-center gap-1.5 rounded-lg border border-dark-border bg-dark-card px-3 transition-colors hover:border-white/30 hover:bg-dark-border focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue aria-[current=page]:border-neon-blue/70 aria-[current=page]:bg-neon-blue/10"
  >
    <i className={`fas ${icon} ${color} group-hover:animate-pulse`} aria-hidden="true"></i>
    {labeled && <span className="hidden font-medium text-gray-300 xl:inline">{label}</span>}
    {badge ? (
      <span
        aria-hidden="true"
        className={`min-w-[20px] rounded-full px-1 text-center text-xs font-bold leading-5 ${badgeClass}`}
      >
        {badge}
      </span>
    ) : null}
  </Link>
)

const NavDivider = () => (
  <span className="hidden h-6 w-px flex-shrink-0 bg-dark-border xl:block" aria-hidden="true"></span>
)

const Header = () => {
  const { t } = useI18n()
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const isHomePage = location.pathname === '/'
  const { getFavoritesCount } = useFavorites()
  const favoritesCount = getFavoritesCount()
  const { unlockedCount } = useAchievements()

  // Handle scroll effect for header
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }

    window.addEventListener('scroll', handleScroll)
    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  // Handle search submit — the dedicated /search page owns result rendering.
  const handleSearch = (query: string) => {
    navigate(buildSearchHref(query))
  }

  return (
    <>
      <header
        className={`sticky top-0 z-10 bg-dark-bg/95 backdrop-blur-md transition-all duration-300 border-b ${
          isScrolled ? 'border-neon-blue/30 shadow-lg shadow-neon-blue/10' : 'border-transparent'
        }`}
      >
        {/* Mobile Header */}
        <div className="md:hidden container-custom py-3">
          <div className="flex items-center justify-between gap-2">
            {/* Logo */}
            <Link to="/" className="flex items-center group flex-shrink-0" aria-label={t('nav.lightgameHome')}>
              <div className="relative w-10 h-10" aria-hidden="true">
                <div className="absolute inset-0 bg-gradient-to-br from-neon-blue to-neon-purple rounded-lg rotate-45"></div>
                <div className="absolute inset-1 bg-dark-bg rounded-md flex items-center justify-center">
                  <i className="fas fa-gamepad text-neon-blue text-base"></i>
                </div>
              </div>
            </Link>

            {/* Search button */}
            <SearchBar onSearch={handleSearch} compact />

            {/* Achievements */}
            <button
              onClick={() => navigate('/achievements')}
              className="relative p-2 rounded-lg hover:bg-dark-card flex-shrink-0 transition-colors"
              title={t('nav.viewAchievements')}
              aria-label={t('nav.viewAchievements')}
              aria-current={location.pathname === '/achievements' ? 'page' : undefined}
            >
              <i className="fas fa-trophy text-neon-yellow text-lg"></i>
              {unlockedCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-neon-yellow text-black text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {unlockedCount}
                </span>
              )}
            </button>

            {/* Favorites */}
            <button
              onClick={() => navigate('/favorites')}
              className="relative p-2 rounded-lg hover:bg-dark-card flex-shrink-0 transition-colors"
              title={t('nav.viewFavorites')}
              aria-label={t('nav.viewFavorites')}
              aria-current={location.pathname === '/favorites' ? 'page' : undefined}
            >
              <i className="fas fa-heart text-neon-pink text-lg"></i>
              {favoritesCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-neon-pink text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {favoritesCount}
                </span>
              )}
            </button>

            {/* Menu button */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 rounded-lg hover:bg-dark-card flex-shrink-0 transition-colors"
              aria-label={t('nav.openMenu')}
              aria-haspopup="dialog"
              aria-expanded={isMobileMenuOpen}
            >
              <i className="fas fa-bars text-xl text-gray-300"></i>
            </button>
          </div>
        </div>

        {/* Desktop Header */}
        <div className="hidden md:block container-custom py-4">
          <div className="flex items-center gap-4">
            {/* Logo — wordmark appears from lg up; at md the icon alone keeps
                the nav row inside the 768px container. */}
            <Link to="/" className="flex items-center group flex-shrink-0" aria-label={t('nav.lightgameHome')}>
              <div className="relative w-12 h-12" aria-hidden="true">
                <div className="absolute inset-0 bg-gradient-to-br from-neon-blue to-neon-purple rounded-lg rotate-45 transition-transform group-hover:rotate-90 group-hover:scale-110"></div>
                <div className="absolute inset-1.5 bg-dark-bg rounded-md flex items-center justify-center">
                  <i className="fas fa-gamepad text-neon-blue text-xl"></i>
                </div>
              </div>
              <div className="ml-3 hidden lg:block">
                <span className="block font-heading text-2xl font-bold text-white">
                  <span className="text-neon-blue">LIGHT</span>
                  <span className="text-neon-pink">GAME</span>
                </span>
                <div className="text-xs text-gray-400 -mt-1">{t('header.tagline')}</div>
              </div>
            </Link>

            {/* Three groups: Discover (search, browse, for you) · Zones
                (workshops, duels, achievements) · Me (favorites, hub, settings).
                The weekly report and game compare live inside the Player Hub. */}
            <nav aria-label={t('nav.primary')} className="flex min-w-0 flex-1 items-center justify-end gap-1.5">
              <SearchBar onSearch={handleSearch} />
              <TopNavLink
                to="/browse"
                icon="fa-compass"
                color="text-neon-purple"
                label={t('nav.browse')}
                title={t('nav.browseByFilters')}
                labeled
                active={location.pathname === '/browse'}
              />
              <TopNavLink
                to="/recommend"
                icon="fa-wand-magic-sparkles"
                color="text-neon-purple"
                label={t('nav.forYou')}
                title={t('nav.forYouRecommendations')}
                labeled
                active={location.pathname === '/recommend'}
              />
              <NavDivider />
              <TopNavLink
                to="/workshops"
                icon="fa-hammer"
                color="text-neon-blue"
                label={t('nav.workshops')}
                title={t('nav.workshopsTitle')}
                labeled
                active={location.pathname === '/workshops'}
              />
              <TopNavLink
                to="/stories"
                icon="fa-book-open"
                color="text-neon-yellow"
                label={t('nav.stories')}
                title={t('nav.storiesTitle')}
                labeled
                active={location.pathname === '/stories'}
              />
              <TopNavLink
                to="/duels"
                icon="fa-bolt"
                color="text-neon-green"
                label={t('nav.duels')}
                title={t('nav.duelsTitle')}
                labeled
                active={location.pathname === '/duels' || location.pathname.startsWith('/duels/')}
              />
              <TopNavLink
                to="/achievements"
                icon="fa-trophy"
                color="text-neon-yellow"
                label={t('nav.viewAchievements')}
                title={t('nav.viewAchievements')}
                badge={unlockedCount}
                badgeClass="bg-neon-yellow text-black"
                active={location.pathname === '/achievements'}
              />
              <NavDivider />
              <TopNavLink
                to="/favorites"
                icon="fa-heart"
                color="text-neon-pink"
                label={t('nav.viewFavorites')}
                title={t('nav.viewFavorites')}
                badge={favoritesCount}
                badgeClass="bg-neon-pink text-white"
                active={location.pathname === '/favorites'}
              />
              <TopNavLink
                to="/profile"
                icon="fa-user-astronaut"
                color="text-neon-blue"
                label={t('nav.profile')}
                title={t('nav.profileTitle')}
                active={location.pathname === '/profile'}
              />
              <TopNavLink
                to="/settings"
                icon="fa-gear"
                color="text-gray-400"
                label={t('nav.settings')}
                title={t('nav.settingsTitle')}
                active={location.pathname === '/settings'}
              />
            </nav>
          </div>

          {/* Desktop: Category filter below header (only on home page) - auto wrap */}
          {isHomePage && (
            <div className="hidden md:block mt-4">
              <CategoryFilter />
            </div>
          )}
        </div>

        {/* Mobile: Category filter below header (only on home page) - horizontal scroll */}
        {isHomePage && (
          <div className="md:hidden border-t border-dark-border">
            <div className="container-custom py-3">
              <CategoryFilter />
            </div>
          </div>
        )}
      </header>

      {/* Mobile Menu Drawer */}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
    </>
  )
}

export default Header 