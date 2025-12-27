import { Routes, Route, useLocation } from 'react-router-dom'
import { ThemeProvider } from './providers/ThemeProvider'
import { I18nProvider } from './providers/I18nProvider'
import { NotificationProvider } from './providers/NotificationProvider'
import { LocationProvider } from './providers/LocationProvider'
import { RoleGuard } from './app/guards/RoleGuard'
import { ReportsProvider } from './providers/ReportsProvider'
import { AuthProvider } from './providers/AuthProvider'
import { Sidebar } from './components/Sidebar'
import { motion } from 'framer-motion'
import { ErrorBoundary } from './components/ErrorBoundary'

import LandingPage from './pages/Landing/LandingPage'
import LoginPage from './pages/Auth/LoginPage'
import { CitizenLoginPage, CitizenSignupPage, OfficialLoginPage, OfficialSignupPage, AnalystLoginPage, AnalystSignupPage } from './pages/Auth/RoleAuthPages'
import PrecautionsPage from './pages/Info/PrecautionsPage'
import LocalNGOsPage from './pages/Info/LocalNGOsPage'
import EvacuationSupportPage from './pages/Info/EvacuationSupportPage'
import INCOISPage from './pages/Info/INCOISPage'
import SocialMediaPage from './pages/Info/SocialMediaPage'
import WeatherPage from './pages/Info/WeatherPage'
import CitizenDashboard from './pages/Dashboard/Citizen/CitizenDashboard'
import OfficialDashboard from './pages/Dashboard/Official/OfficialDashboard'
import AnalystDashboard from './pages/Dashboard/Analyst/AnalystDashboard'
import { useEffect, useState } from 'react'
import WindMapPage from './pages/Map/WindMapPage'
import VolunteerPage from './pages/Info/VolunteerPage'

const PageTransition: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 20, filter: 'blur(8px)' }}
    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
    exit={{ opacity: 0, y: -10, filter: 'blur(6px)' }}
    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
  >
    {children}
  </motion.div>
)

function App() {
  const location = useLocation()
  const isLanding = location.pathname === '/'
            const [isFullscreen, setIsFullscreen] = useState<boolean>(!!document.fullscreenElement)
  useEffect(() => {
    const onChange = () => setIsFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])
  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen()
      } else {
        await document.exitFullscreen()
      }
    } catch (e) {}
  }
  const showcase = false
  const fullscreenUI = showcase || isFullscreen
  return (
    <ThemeProvider>
      <I18nProvider>
        <NotificationProvider>
          <LocationProvider>
            <ReportsProvider>
              <AuthProvider>
              <div className="app-root flex flex-col w-screen h-screen relative z-[1] on-ocean overflow-hidden">
{/* Fullscreen background image */}
<img src="/meow.png" alt="Background Meow" className="absolute inset-0 -z-20 w-full h-full object-cover" />
<div className="absolute inset-0 -z-10 bg-primary-navy/20" />
              <div
                aria-hidden
                className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
              >
                <div
                  className="absolute -top-32 -left-32 h-[60vmax] w-[60vmax] rounded-full blur-3xl"
                  style={{ background: 'radial-gradient(closest-side, rgba(0, 122, 255, 0.12), transparent)' }}
                />
                <div
                  className="absolute -bottom-32 -right-32 h-[50vmax] w-[50vmax] rounded-full blur-3xl"
                  style={{ background: 'radial-gradient(closest-side, rgba(0, 200, 180, 0.10), transparent)' }}
                />
              </div>
              {!showcase && (
                <button
                  onClick={toggleFullscreen}
                  className="fixed top-4 right-4 z-40 px-3 py-2 rounded-full bg-white/80 hover:bg-white text-slate-800 shadow-lg backdrop-blur border border-white/60 transition"
                  aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                  title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                >
                  {isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
                </button>
              )}
              <div className="flex h-full min-h-0">
                {!isLanding && !fullscreenUI && <Sidebar />}
                <div className="flex-1 flex flex-col min-h-0">
                  <main className={`flex-1 relative min-h-0 ${fullscreenUI ? 'overflow-hidden' : 'overflow-y-auto'}`}>
                    <ErrorBoundary>
                      <Routes location={location} key={location.pathname}>
                      {/* Public routes */}
                      <Route path="/" element={<PageTransition><LandingPage /></PageTransition>} />
                      <Route path="/login" element={<PageTransition><LoginPage /></PageTransition>} />
                      <Route path="/auth/citizen/login" element={<PageTransition><CitizenLoginPage /></PageTransition>} />
                      <Route path="/auth/citizen/signup" element={<PageTransition><CitizenSignupPage /></PageTransition>} />
                      <Route path="/auth/official/login" element={<PageTransition><OfficialLoginPage /></PageTransition>} />
                      <Route path="/auth/official/signup" element={<PageTransition><OfficialSignupPage /></PageTransition>} />
                      <Route path="/auth/analyst/login" element={<PageTransition><AnalystLoginPage /></PageTransition>} />
                      <Route path="/auth/analyst/signup" element={<PageTransition><AnalystSignupPage /></PageTransition>} />
                      <Route path="/precautions" element={<PageTransition><PrecautionsPage /></PageTransition>} />
                      <Route path="/local-ngos" element={<PageTransition><LocalNGOsPage /></PageTransition>} />
                      <Route path="/evacuation-support" element={<PageTransition><EvacuationSupportPage /></PageTransition>} />
                      <Route path="/incois" element={<PageTransition><INCOISPage /></PageTransition>} />
                      <Route path="/social" element={<PageTransition><SocialMediaPage /></PageTransition>} />
                      <Route path="/volunteer" element={<PageTransition><VolunteerPage /></PageTransition>} />
                      <Route path="/weather" element={<PageTransition><WeatherPage /></PageTransition>} />
                      <Route path="/map/wind" element={<PageTransition><WindMapPage /></PageTransition>} />
                      
                      {/* Protected routes with role guards */}
                      <Route 
                        path="/dashboard/citizen" 
                        element={
                          <RoleGuard allowedRoles={['citizen']}>
                            <PageTransition><CitizenDashboard /></PageTransition>
                          </RoleGuard>
                        } 
                      />
                      <Route 
                        path="/dashboard/official" 
                        element={
                          <RoleGuard allowedRoles={['official']}>
                            <PageTransition><OfficialDashboard /></PageTransition>
                          </RoleGuard>
                        } 
                      />
                      <Route 
                        path="/dashboard/analyst" 
                        element={
                          <RoleGuard allowedRoles={['analyst']}>
                            <PageTransition><AnalystDashboard /></PageTransition>
                          </RoleGuard>
                        } 
                      />
                      
                      {/* Unauthorized route */}
                      <Route path="/unauthorized" element={<PageTransition><div className="flex items-center justify-center min-h-[60vh]"><div className="text-center p-8 rounded-2xl bg-white/70 backdrop-blur border border-white/40 shadow"><h1 className="text-3xl font-bold text-primary-navy mb-2">Unauthorized</h1><p className="text-gray-700 mb-6">You do not have permission to view this page.</p><div className="flex items-center justify-center gap-3"><a href="/" className="btn-primary">Go Home</a><a href="/login" className="px-4 py-2 rounded-full text-sm font-medium transition-colors text-white bg-primary-navy hover:bg-primary-steel">Login</a></div></div></div></PageTransition>} />

                      {/* Fallback route */}
                      <Route path="*" element={
                        <div className="flex items-center justify-center min-h-screen">
                          <div className="text-center">
                            <h1 className="text-4xl font-bold text-primary-navy mb-4">404</h1>
                            <p className="text-gray-600 mb-8">Page not found</p>
                            <a href="/" className="btn-primary">Go Home</a>
                          </div>
                        </div>
                      } />
                    </Routes>
                    </ErrorBoundary>
                  </main>
                                  </div>
              </div>
          </div>
              </AuthProvider>
            </ReportsProvider>
          </LocationProvider>
        </NotificationProvider>
      </I18nProvider>
    </ThemeProvider>
  )
}

export default App
