import { Link, useLocation } from 'react-router-dom'
import { useFavorites } from '../contexts/FavoritesContext'
import { useI18n } from '../contexts/I18nContext'
import type { TranslationKey } from '../i18n'

interface NavItem {
  path: string
  icon: string
  labelKey: TranslationKey
}

const MobileBottomNav = () => {
  const { t } = useI18n()
  const location = useLocation()
  const { getFavoritesCount } = useFavorites()
  const favoritesCount = getFavoritesCount()

  const navItems: NavItem[] = [
    { path: '/', icon: 'fa-home', labelKey: 'nav.home' },
    { path: '/workshops', icon: 'fa-hammer', labelKey: 'nav.create' },
    { path: '/duels', icon: 'fa-bolt', labelKey: 'nav.duels' },
    { path: '/favorites', icon: 'fa-heart', labelKey: 'nav.favorites' },
    { path: '#', icon: 'fa-search', labelKey: 'nav.search' }, // Search button triggers Header's search
    { path: '/profile', icon: 'fa-user-astronaut', labelKey: 'nav.player' },
  ]

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/' && !location.search.includes('favorites')
    }
    if (path === '/favorites') {
      return location.pathname === '/favorites'
    }
    if (path === '/duels') {
      return location.pathname.startsWith('/duels')
    }
    return location.pathname === path
  }

  const handleSearchClick = () => {
    // Find and click the compact search button in Header
    const searchButton = document.querySelector('button[data-search-toggle]') as HTMLButtonElement
    if (searchButton) {
      searchButton.click()
      // Focus on the input after a short delay to allow the search to expand
      setTimeout(() => {
        const searchInput = document.querySelector('input#mobile-header-search') as HTMLInputElement
        if (searchInput) {
          searchInput.focus()
        }
      }, 100)
    }
  }

  return (
    <nav className="sm:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40" aria-label={t('nav.mobilePrimary')}>
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => {
          const active = isActive(item.path)
          const badge = item.icon === 'fa-heart' && favoritesCount > 0 ? favoritesCount : 0

          // Special handling for search button
          if (item.icon === 'fa-search') {
            return (
              <button
                key={item.path}
                onClick={handleSearchClick}
                className={`
                  flex flex-1 min-w-0 flex-col items-center justify-center
                  py-2 px-1 rounded-lg
                  transition-all duration-200
                  text-gray-500 hover:text-gray-700
                `}
                style={{ minHeight: '56px' }}
                aria-label={t('nav.searchGames')}
              >
                <i className={`fas ${item.icon} text-lg mb-1`}></i>
                <span className="text-[10px] font-medium leading-tight truncate max-w-full">{t(item.labelKey)}</span>
              </button>
            )
          }

          return (
            <Link
              key={item.path}
              to={item.path}
              aria-current={active ? 'page' : undefined}
              className={`
                flex flex-1 min-w-0 flex-col items-center justify-center
                py-2 px-1 rounded-lg
                transition-all duration-200
                ${active
                  ? 'text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
                }
              `}
              style={{ minHeight: '56px' }}
            >
              <div className="relative">
                <i className={`fas ${item.icon} text-lg mb-1`}></i>
                {badge > 0 && (
                  <span className="absolute -top-1 -right-2 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">
                    {badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-medium leading-tight truncate max-w-full">{t(item.labelKey)}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

export default MobileBottomNav
