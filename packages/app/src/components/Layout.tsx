import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import MobileBottomNav from './MobileBottomNav'
import BackToTop from './BackToTop'
import PerformanceIcon from './icons/PerformanceIcon'
import PerformanceDashboard from './PerformanceDashboard'
import { useI18n } from '../contexts/I18nContext'

const Layout = () => {
  const { t } = useI18n()
  const [isDashboardOpen, setIsDashboardOpen] = useState(false)

  return (
    <div className="flex flex-col min-h-screen pb-16 sm:pb-0">
      <a href="#main-content" className="skip-link">
        {t('a11y.skipToContent')}
      </a>
      <Header />
      <main id="main-content" tabIndex={-1} className="flex-grow w-full min-w-0 container-custom py-4 sm:py-8 focus:outline-none">
        <Outlet />
      </main>
      <Footer />

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav />

      {/* Back to Top Button */}
      <BackToTop />

      {/* Performance Dashboard Button - Adjusted for mobile */}
      <button
        onClick={() => setIsDashboardOpen(true)}
        className="fixed bottom-20 sm:bottom-5 right-5 bg-gradient-to-br from-neon-blue to-neon-purple text-white p-3 rounded-full shadow-lg hover:shadow-neon-blue transition-all duration-300 z-50 hover:scale-110"
        aria-label={t('a11y.openPerformance')}
      >
        <PerformanceIcon />
      </button>

      <PerformanceDashboard
        isOpen={isDashboardOpen}
        onClose={() => setIsDashboardOpen(false)}
      />
    </div>
  )
}

export default Layout
