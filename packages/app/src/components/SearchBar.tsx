import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { isSearchHotkey } from '../services/domUtils'
import { useI18n } from '../contexts/I18nContext'

interface SearchBarProps {
  onSearch: (query: string) => void
  compact?: boolean // For mobile: show button only
}

const readQuery = (search: string): string => {
  const params = new URLSearchParams(search)
  return (params.get('q') ?? params.get('search') ?? '').trim()
}

const SearchBar = ({ onSearch, compact = false }: SearchBarProps) => {
  const { t } = useI18n()
  const location = useLocation()
  const [searchTerm, setSearchTerm] = useState('')
  const [isExpanded, setIsExpanded] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const pendingFocusRef = useRef(false)

  // Extract search query from URL when component mounts or URL changes
  useEffect(() => {
    const query = readQuery(location.search)
    if (query) {
      setSearchTerm(query)
    }
  }, [location.search])

  // Global "/" hotkey: focus the header search without hijacking typing.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isSearchHotkey(event)) return
      event.preventDefault()
      pendingFocusRef.current = true
      if (compact) setIsExpanded(true)
      else inputRef.current?.focus()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [compact])

  // Compact mode mounts the input only after expanding, so focus after render.
  useEffect(() => {
    if (compact && isExpanded && pendingFocusRef.current) {
      inputRef.current?.focus()
      pendingFocusRef.current = false
    }
  }, [compact, isExpanded])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSearch(searchTerm)
    if (compact) {
      setIsExpanded(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setSearchTerm('')
      e.currentTarget.blur()
      if (compact) setIsExpanded(false)
    }
  }

  // Compact mode for mobile: shows search icon button
  if (compact) {
    if (isExpanded) {
      return (
        <form onSubmit={handleSubmit} role="search" className="relative">
          <label htmlFor="mobile-header-search" className="sr-only">
            {t('search.searchGamesAria')}
          </label>
          <input
            id="mobile-header-search"
            ref={inputRef}
            type="search"
            placeholder={t('search.searchGamesAria')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleKeyDown}
            autoComplete="off"
            className="w-48 sm:w-64 pl-10 pr-10 py-2 rounded-full border-2 border-neon-blue bg-dark-bg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-neon-blue/50 focus:shadow-neon-blue"
          />
          <button
            type="submit"
            className="absolute left-0 top-0 h-full px-3 flex items-center text-neon-blue hover:text-neon-purple transition-colors"
            aria-label={t('search.button')}
          >
            <i className="fas fa-search" aria-hidden="true"></i>
          </button>
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-0 top-0 h-full px-3 flex items-center text-gray-400 hover:text-gray-300 transition-colors"
              aria-label={t('search.clearAria')}
            >
              <i className="fas fa-times" aria-hidden="true"></i>
            </button>
          )}
        </form>
      )
    }

    return (
      <button
        onClick={() => setIsExpanded(true)}
        className="p-2 rounded-full hover:bg-dark-card transition-colors"
        aria-label={t('search.button')}
        data-search-toggle
      >
        <i className="fas fa-search text-gray-300 text-lg" aria-hidden="true"></i>
      </button>
    )
  }

  // Full search bar (desktop) — flexes between 152px and 240px so the nav
  // links beside it never overflow the header container.
  return (
    <form onSubmit={handleSubmit} role="search" className="relative w-full min-w-[9.5rem] max-w-[15rem] flex-1">
      <label htmlFor="desktop-header-search" className="sr-only">
        {t('search.searchGamesAria')}
      </label>
      <input
        id="desktop-header-search"
        ref={inputRef}
        type="search"
        placeholder={t('search.searchGamesAria')}
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        onKeyDown={handleKeyDown}
        autoComplete="off"
        className="w-full pl-10 pr-4 py-2 text-sm rounded-full border border-dark-border bg-dark-card text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-neon-blue/50 focus:border-neon-blue transition-all"
      />
      <button
        type="submit"
        className="absolute left-0 top-0 h-full px-3 flex items-center text-gray-400 hover:text-neon-blue transition-colors"
        aria-label={t('search.button')}
      >
        <i className="fas fa-search" aria-hidden="true"></i>
      </button>
    </form>
  )
}

export default SearchBar
