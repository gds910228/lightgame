import { useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useFavorites } from '../contexts/FavoritesContext'
import CategoryFilter from './CategoryFilter'
import { FOCUSABLE_SELECTOR } from '../services/accessibility'
import { useI18n } from '../contexts/I18nContext'

interface MobileMenuProps {
  isOpen: boolean
  onClose: () => void
}

const MobileMenu = ({ isOpen, onClose }: MobileMenuProps) => {
  const { t } = useI18n()
  const location = useLocation()
  const navigate = useNavigate()
  const { getFavoritesCount } = useFavorites()
  const favoritesCount = getFavoritesCount()
  const panelRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  // Focus management + Escape + focus trap while the drawer is open.
  useEffect(() => {
    if (!isOpen) return
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
    closeButtonRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab' || !panelRef.current) return
      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((element) => element.offsetParent !== null)
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      previouslyFocused?.focus()
    }
  }, [isOpen, onClose])

  // Handle backdrop click
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  // Handle category click
  const handleCategoryClick = (category: string) => {
    const params = new URLSearchParams(location.search)

    if (category === 'All') {
      params.delete('category')
    } else {
      params.set('category', category)
    }

    navigate(`/?${params.toString()}`)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 md:hidden"
      onClick={handleBackdropClick}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-fade-in"></div>

      {/* Menu Panel */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={t('a11y.mobileMenu')}
        className="absolute right-0 top-0 bottom-0 w-80 max-w-[85vw] bg-dark-card shadow-2xl border-l border-dark-border overflow-y-auto"
      >
        {/* Header */}
        <div className="sticky top-0 bg-dark-card border-b border-dark-border px-4 py-4 flex items-center justify-between z-10">
          <h2 className="text-lg font-bold text-white">{t('nav.menu')}</h2>
          <button
            ref={closeButtonRef}
            onClick={onClose}
            className="p-2 -mr-2 rounded-lg hover:bg-dark-border transition-colors"
            aria-label={t('nav.closeMenu')}
          >
            <i className="fas fa-times text-xl text-gray-400"></i>
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-6">
          {/* Categories Section */}
          <div>
            <h3 className="text-sm font-semibold text-gray-400 mb-3 flex items-center">
              <i className="fas fa-th-large mr-2"></i>
              {t('nav.gameCategories')}
            </h3>
            <div className="space-y-2">
              <CategoryFilter onItemClick={handleCategoryClick} />
            </div>
          </div>

          {/* Navigation Links */}
          <div>
            <h3 className="text-sm font-semibold text-gray-400 mb-3 flex items-center">
              <i className="fas fa-compass mr-2"></i>
              {t('nav.quickLinks')}
            </h3>
            <nav className="space-y-1" aria-label={t('nav.quickLinks')}>
              <Link
                to="/"
                onClick={onClose}
                className="flex items-center px-4 py-3 rounded-lg hover:bg-dark-border transition-colors"
              >
                <i className="fas fa-home text-neon-blue w-6"></i>
                <span className="ml-3 font-medium text-gray-300">{t('nav.home')}</span>
              </Link>
              <Link
                to="/search"
                onClick={onClose}
                className="flex items-center px-4 py-3 rounded-lg hover:bg-dark-border transition-colors"
              >
                <i className="fas fa-search text-neon-blue w-6"></i>
                <span className="ml-3 font-medium text-gray-300">{t('nav.searchGames')}</span>
              </Link>
              <Link
                to="/browse"
                onClick={onClose}
                className="flex items-center px-4 py-3 rounded-lg hover:bg-dark-border transition-colors"
              >
                <i className="fas fa-compass text-neon-purple w-6"></i>
                <span className="ml-3 font-medium text-gray-300">{t('nav.browse')}</span>
              </Link>
              <Link
                to="/recommend"
                onClick={onClose}
                className="flex items-center px-4 py-3 rounded-lg hover:bg-dark-border transition-colors"
              >
                <i className="fas fa-wand-magic-sparkles text-neon-purple w-6"></i>
                <span className="ml-3 font-medium text-gray-300">{t('nav.forYou')}</span>
              </Link>
              <Link
                to="/compare"
                onClick={onClose}
                className="flex items-center px-4 py-3 rounded-lg hover:bg-dark-border transition-colors"
              >
                <i className="fas fa-scale-balanced text-neon-purple w-6"></i>
                <span className="ml-3 font-medium text-gray-300">{t('nav.compareGames')}</span>
              </Link>
              <Link
                to="/weekly"
                onClick={onClose}
                className="flex items-center px-4 py-3 rounded-lg hover:bg-dark-border transition-colors"
              >
                <i className="fas fa-chart-column text-neon-green w-6"></i>
                <span className="ml-3 font-medium text-gray-300">{t('nav.weeklyReport')}</span>
              </Link>
              <Link
                to="/profile"
                onClick={onClose}
                className="flex items-center px-4 py-3 rounded-lg hover:bg-dark-border transition-colors"
              >
                <i className="fas fa-user-astronaut text-neon-blue w-6"></i>
                <span className="ml-3 font-medium text-gray-300">{t('nav.playerHub')}</span>
              </Link>
              <Link
                to="/settings"
                onClick={onClose}
                className="flex items-center px-4 py-3 rounded-lg hover:bg-dark-border transition-colors"
              >
                <i className="fas fa-gear text-gray-400 w-6"></i>
                <span className="ml-3 font-medium text-gray-300">{t('nav.settings')}</span>
              </Link>
              <Link
                to="/workshops"
                onClick={onClose}
                className="flex items-center px-4 py-3 rounded-lg hover:bg-dark-border transition-colors"
              >
                <i className="fas fa-hammer text-neon-blue w-6"></i>
                <span className="ml-3 font-medium text-gray-300">{t('nav.creationWorkshops')}</span>
              </Link>
              <Link
                to="/stories"
                onClick={onClose}
                className="flex items-center px-4 py-3 rounded-lg hover:bg-dark-border transition-colors"
              >
                <i className="fas fa-book-open text-neon-yellow w-6"></i>
                <span className="ml-3 font-medium text-gray-300">{t('nav.stories')}</span>
              </Link>
              <Link
                to="/favorites"
                onClick={onClose}
                className="flex items-center px-4 py-3 rounded-lg hover:bg-dark-border transition-colors"
              >
                <i className="fas fa-heart text-neon-pink w-6"></i>
                <span className="ml-3 font-medium text-gray-300">{t('nav.myFavorites')}</span>
                {favoritesCount > 0 && (
                  <span className="ml-auto bg-neon-pink/20 text-neon-pink border border-neon-pink/30 text-xs font-medium px-2 py-1 rounded-full">
                    {favoritesCount}
                  </span>
                )}
              </Link>
              <Link
                to="/duels"
                onClick={onClose}
                className="flex items-center px-4 py-3 rounded-lg hover:bg-dark-border transition-colors"
              >
                <i className="fas fa-bolt text-neon-green w-6"></i>
                <span className="ml-3 font-medium text-gray-300">{t('nav.duelArena')}</span>
              </Link>
              <Link
                to="/duels/records"
                onClick={onClose}
                className="flex items-center px-4 py-3 rounded-lg hover:bg-dark-border transition-colors"
              >
                <i className="fas fa-chart-simple text-neon-green w-6"></i>
                <span className="ml-3 font-medium text-gray-300">{t('nav.duelRecords')}</span>
              </Link>
              <Link
                to="/achievements"
                onClick={onClose}
                className="flex items-center px-4 py-3 rounded-lg hover:bg-dark-border transition-colors"
              >
                <i className="fas fa-trophy text-neon-yellow w-6"></i>
                <span className="ml-3 font-medium text-gray-300">{t('nav.achievements')}</span>
              </Link>
            </nav>
          </div>

          {/* Info Section */}
          <div>
            <h3 className="text-sm font-semibold text-gray-400 mb-3 flex items-center">
              <i className="fas fa-info-circle mr-2"></i>
              {t('nav.information')}
            </h3>
            <nav className="space-y-1" aria-label={t('nav.information')}>
              <Link
                to="/about"
                onClick={onClose}
                className="flex items-center px-4 py-3 rounded-lg hover:bg-dark-border transition-colors"
              >
                <i className="fas fa-info-circle text-neon-blue w-6"></i>
                <span className="ml-3 font-medium text-gray-300">{t('nav.about')}</span>
              </Link>
              <Link
                to="/privacy-policy"
                onClick={onClose}
                className="flex items-center px-4 py-3 rounded-lg hover:bg-dark-border transition-colors"
              >
                <i className="fas fa-shield-alt text-neon-green w-6"></i>
                <span className="ml-3 font-medium text-gray-300">{t('nav.privacy')}</span>
              </Link>
              <Link
                to="/terms-of-service"
                onClick={onClose}
                className="flex items-center px-4 py-3 rounded-lg hover:bg-dark-border transition-colors"
              >
                <i className="fas fa-file-contract text-neon-yellow w-6"></i>
                <span className="ml-3 font-medium text-gray-300">{t('nav.terms')}</span>
              </Link>
              <Link
                to="/contact"
                onClick={onClose}
                className="flex items-center px-4 py-3 rounded-lg hover:bg-dark-border transition-colors"
              >
                <i className="fas fa-envelope text-neon-purple w-6"></i>
                <span className="ml-3 font-medium text-gray-300">{t('nav.contact')}</span>
              </Link>
            </nav>
          </div>

          {/* Footer Info */}
          <div className="pt-4 border-t border-dark-border">
            <p className="text-xs text-gray-400 text-center">
              <i className="fas fa-gamepad text-neon-blue mr-1"></i>
              LightGame - {t('header.tagline')}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MobileMenu
