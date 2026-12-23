import { Routes, Route } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import SearchPage from './pages/SearchPage'
import BrowsePage from './pages/BrowsePage'
import ProfilePage from './pages/ProfilePage'
import FavoritesPage from './pages/FavoritesPage'
import RecommendPage from './pages/RecommendPage'
import ComparePage from './pages/ComparePage'
import WeeklyPage from './pages/WeeklyPage'
import SettingsPage from './pages/SettingsPage'
import WorkshopsPage from './pages/WorkshopsPage'
import StoriesPage from './pages/StoriesPage'
import GameDetailPage from './pages/GameDetailPage'
import AchievementsPage from './pages/AchievementsPage'
import DuelsPage from './pages/DuelsPage'
import DuelRecordsPage from './pages/DuelRecordsPage'
import AboutPage from './pages/AboutPage'
import PrivacyPolicy from './pages/PrivacyPolicy'
import TermsOfService from './pages/TermsOfService'
import ContactUs from './pages/ContactUs'
import NotFoundPage from './pages/NotFoundPage'
import { FavoritesProvider } from './contexts/FavoritesContext'
import { ReviewsProvider } from './contexts/ReviewsContext'
import { CompareProvider } from './contexts/CompareContext'
import { SettingsProvider } from './contexts/SettingsContext'
import { I18nProvider } from './contexts/I18nContext'
import { PerformanceProvider } from './contexts/PerformanceContext'
import { ProgressProvider } from './contexts/ProgressContext'
import { AchievementsProvider } from './contexts/AchievementsContext'
import AchievementUnlockToast from './components/AchievementUnlockToast'
import ScrollToTop from './components/ScrollToTop'
import CompareBar from './components/CompareBar'

function App() {
  return (
    <HelmetProvider>
      <SettingsProvider>
      <I18nProvider>
      <PerformanceProvider>
        <ProgressProvider>
          <FavoritesProvider>
            <AchievementsProvider>
              <ReviewsProvider>
                <CompareProvider>
                <ScrollToTop />
                <Routes>
                <Route path="/" element={<Layout />}>
                  <Route index element={<HomePage />} />
                  <Route path="search" element={<SearchPage />} />
                  <Route path="browse" element={<BrowsePage />} />
                  <Route path="profile" element={<ProfilePage />} />
                  <Route path="favorites" element={<FavoritesPage />} />
                  <Route path="recommend" element={<RecommendPage />} />
                  <Route path="compare" element={<ComparePage />} />
                  <Route path="weekly" element={<WeeklyPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                  <Route path="workshops" element={<WorkshopsPage />} />
                  <Route path="stories" element={<StoriesPage />} />
                  <Route path="game/:gameId" element={<GameDetailPage />} />
                  <Route path="duels" element={<DuelsPage />} />
                  <Route path="duels/records" element={<DuelRecordsPage />} />
                  <Route path="achievements" element={<AchievementsPage />} />
                  <Route path="about" element={<AboutPage />} />
                  <Route path="privacy-policy" element={<PrivacyPolicy />} />
                  <Route path="terms-of-service" element={<TermsOfService />} />
                  <Route path="contact" element={<ContactUs />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Routes>
              <CompareBar />
              <AchievementUnlockToast />
                </CompareProvider>
              </ReviewsProvider>
            </AchievementsProvider>
          </FavoritesProvider>
        </ProgressProvider>
      </PerformanceProvider>
      </I18nProvider>
      </SettingsProvider>
    </HelmetProvider>
  )
}

export default App
