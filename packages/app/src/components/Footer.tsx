import { Link } from 'react-router-dom'
import { useState } from 'react'
import Modal from './Modal'
import FeedbackForm from './FeedbackForm'
import { useAllGames } from '../hooks/useGames'
import { useI18n } from '../contexts/I18nContext'

const Footer = () => {
  const { t } = useI18n()
  const currentYear = new Date().getFullYear()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const { games } = useAllGames()
  
  const openFeedbackModal = () => setIsModalOpen(true)
  const closeFeedbackModal = () => setIsModalOpen(false)
  
  return (
    <footer className="bg-dark-card py-8 border-t border-dark-border">
      <div className="container-custom">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-4 md:mb-0">
            <Link to="/" className="flex items-center group">
              <div className="relative w-10 h-10">
                <div className="absolute inset-0 bg-gradient-to-br from-neon-blue to-neon-purple rounded-lg rotate-45"></div>
                <div className="absolute inset-1 bg-dark-card rounded-md flex items-center justify-center">
                  <i className="fa-solid fa-gamepad text-neon-blue text-sm"></i>
                </div>
              </div>
              <span className="text-xl font-bold ml-2 text-white group-hover:text-neon-blue transition-colors">LightGame</span>
            </Link>
            <p className="text-gray-400 mt-2 text-sm">
              {t('footer.tagline')}
            </p>
          </div>

          <div className="flex flex-col items-center md:items-end">
            <div className="flex gap-4 mb-3">
              <a href="https://github.com/gds910228" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-neon-blue transition-colors text-xl" aria-label={t('a11y.github')}>
                <i className="fa-brands fa-github"></i>
              </a>
              <a href="https://x.com/ArcherRealAI" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-neon-blue transition-colors text-xl" aria-label={t('a11y.xTwitter')}>
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </a>
              <button
                onClick={openFeedbackModal}
                className="text-gray-400 hover:text-neon-blue transition-colors flex items-center text-xl"
                aria-label={t('footer.submitFeedbackAria')}
              >
                <i className="fa-solid fa-comment-dots mr-1"></i>
                <span className="text-sm">{t('footer.feedback')}</span>
              </button>
            </div>
            <p className="text-gray-400 text-sm mb-2">
              {t('footer.rights', { year: currentYear })}
            </p>
            <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs">
              <Link to="/duels" className="text-gray-400 hover:text-neon-green transition-colors">
                {t('nav.duelArena')}
              </Link>
              <span className="text-gray-700" aria-hidden="true">|</span>
              <Link to="/duels/records" className="text-gray-400 hover:text-neon-green transition-colors">
                {t('nav.duelRecords')}
              </Link>
              <span className="text-gray-700" aria-hidden="true">|</span>
              <Link to="/achievements" className="text-gray-400 hover:text-neon-yellow transition-colors">
                {t('nav.achievements')}
              </Link>
              <span className="text-gray-700" aria-hidden="true">|</span>
              <Link to="/profile" className="text-gray-400 hover:text-neon-blue transition-colors">
                {t('nav.profile')}
              </Link>
              <span className="text-gray-700" aria-hidden="true">|</span>
              <Link to="/settings" className="text-gray-400 hover:text-neon-blue transition-colors">
                {t('nav.settings')}
              </Link>
              <span className="text-gray-700" aria-hidden="true">|</span>
              <Link to="/compare" className="text-gray-400 hover:text-neon-blue transition-colors">
                {t('nav.compare')}
              </Link>
              <span className="text-gray-700" aria-hidden="true">|</span>
              <Link to="/weekly" className="text-gray-400 hover:text-neon-blue transition-colors">
                {t('nav.weeklyReport')}
              </Link>
              <span className="text-gray-700" aria-hidden="true">|</span>
              <Link to="/privacy-policy" className="text-gray-400 hover:text-neon-blue transition-colors">
                {t('nav.privacy')}
              </Link>
              <span className="text-gray-700" aria-hidden="true">|</span>
              <Link to="/terms-of-service" className="text-gray-400 hover:text-neon-blue transition-colors">
                {t('nav.terms')}
              </Link>
              <span className="text-gray-700" aria-hidden="true">|</span>
              <Link to="/contact" className="text-gray-400 hover:text-neon-blue transition-colors">
                {t('nav.contact')}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 反馈模态窗口 */}
      <Modal isOpen={isModalOpen} onClose={closeFeedbackModal}>
        <FeedbackForm games={games || []} onClose={closeFeedbackModal} />
      </Modal>
    </footer>
  )
}

export default Footer 