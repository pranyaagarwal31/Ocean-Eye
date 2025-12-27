import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { isValidRole } from '../utils/roles'
import { useAuth } from '../providers/AuthProvider'

// Simple inline SVG icons to avoid extra dependencies
const IconHome = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
    <path d="M11.47 3.84a.75.75 0 0 1 1.06 0l8.69 8.69a.75.75 0 1 1-1.06 1.06l-.9-.9v6.56a1.75 1.75 0 0 1-1.75 1.75h-3.5a.75.75 0 0 1-.75-.75v-4.5a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v4.5a.75.75 0 0 1-.75.75h-3.5A1.75 1.75 0 0 1 4.74 19.7v-6.56l-.9.9a.75.75 0 0 1-1.06-1.06l8.69-8.69Z"/>
  </svg>
)

const IconInfo = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
    <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm-.75 6a.75.75 0 1 1 1.5 0 .75.75 0 0 1-1.5 0ZM9 10.5a.75.75 0 0 1 .75-.75h.75v6h-.75A.75.75 0 0 1 9 15V10.5Zm3 0a.75.75 0 0 1 .75-.75H15a.75.75 0 0 1 0 1.5h-.75v5.25h.75a.75.75 0 0 1 0 1.5h-2.25a.75.75 0 0 1-.75-.75V10.5Z" clipRule="evenodd"/>
  </svg>
)

const IconShield = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
    <path d="M11.48 2.1a1.5 1.5 0 0 1 1.04 0l6.6 2.64c.5.2.83.68.83 1.22v4.69c0 4.52-2.93 8.61-7.26 10.1a1.5 1.5 0 0 1-1.02 0C7.34 19.26 4.41 15.18 4.41 10.65V5.96c0-.54.33-1.02.83-1.22l6.24-2.53Z"/>
  </svg>
)

const IconGrid = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
    <path d="M10 3H5a2 2 0 0 0-2 2v5h7V3Zm2 0v7h7V5a2 2 0 0 0-2-2h-5Zm7 9h-7v9h5a2 2 0 0 0 2-2v-7Zm-9 9v-9H3v7a2 2 0 0 0 2 2h5Z"/>
  </svg>
)

const IconHelp = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
    <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm.25 15.5a1.25 1.25 0 1 1-1.25-1.25 1.25 1.25 0 0 1 1.25 1.25ZM11 7.75a2.25 2.25 0 1 1 2.25 2.25.75.75 0 0 0-.75.75v.5a.75.75 0 0 1-1.5 0v-.5A2.25 2.25 0 0 1 11 7.75Z"/>
  </svg>
)

const IconSocial = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
    <path d="M17 10a4 4 0 1 0-6.33 3.24A7.002 7.002 0 0 0 5 20.25a.75.75 0 0 0 1.5 0A5.5 5.5 0 0 1 12 14.75a5.5 5.5 0 0 1 5.5 5.5.75.75 0 0 0 1.5 0 7.002 7.002 0 0 0-5.67-6.99A4 4 0 0 0 17 10Z"/>
  </svg>
)

const IconDashboard = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
    <path d="M3 4.75A1.75 1.75 0 0 1 4.75 3h5.5A1.75 1.75 0 0 1 12 4.75v5.5A1.75 1.75 0 0 1 10.25 12h-5.5A1.75 1.75 0 0 1 3 10.25v-5.5Zm9 0A1.75 1.75 0 0 1 13.75 3h5.5A1.75 1.75 0 0 1 21 4.75v3.5A1.75 1.75 0 0 1 19.25 10h-5.5A1.75 1.75 0 0 1 12 8.25v-3.5ZM3 13.75A1.75 1.75 0 0 1 4.75 12h3.5A1.75 1.75 0 0 1 10 13.75v5.5A1.75 1.75 0 0 1 8.25 21h-3.5A1.75 1.75 0 0 1 3 19.25v-5.5Zm9 0A1.75 1.75 0 0 1 13.75 12h5.5A1.75 1.75 0 0 1 21 13.75v5.5A1.75 1.75 0 0 1 19.25 21h-5.5A1.75 1.75 0 0 1 12 19.25v-5.5Z"/>
  </svg>
)

const IconLogout = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
    <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75h.75a.75.75 0 0 1 0 1.5h-.75a8.25 8.25 0 1 0 0 16.5h.75a.75.75 0 0 1 0 1.5h-.75C6.615 21.75 2.25 17.385 2.25 12Zm13.03-4.28a.75.75 0 0 1 1.06 0l3.75 3.75a.75.75 0 0 1 0 1.06l-3.75 3.75a.75.75 0 1 1-1.06-1.06l2.47-2.47H10.5a.75.75 0 0 1 0-1.5h7.25l-2.47-2.47a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
  </svg>
)

export const Sidebar: React.FC = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { logout } = useAuth()

  const storedRole = localStorage.getItem('oceaneye-user-role')
  const userRole = storedRole && isValidRole(storedRole) ? storedRole : null
  const dashboardPath = userRole ? `/dashboard/${userRole}` : '/login'

  const navItems: { path: string; label: string; icon: React.ReactNode }[] = [
    { path: '/', label: t('nav.home'), icon: <IconHome /> },
    { path: '/incois', label: t('nav.incois'), icon: <IconInfo /> },
    { path: '/precautions', label: t('nav.precautions'), icon: <IconShield /> },
    { path: '/local-ngos', label: t('nav.local_ngos'), icon: <IconGrid /> },
    { path: '/evacuation-support', label: t('nav.evacuation'), icon: <IconHelp /> },
    { path: '/social', label: t('nav.social'), icon: <IconSocial /> },
    { path: dashboardPath, label: t('nav.dashboard'), icon: <IconDashboard /> },
  ]

  return (
    <aside className="w-64 bg-primary-navy/95 text-white h-full flex-shrink-0 border-r border-white/10 backdrop-blur-md">
      <div className="h-full flex flex-col">
        {/* Brand */}
        <div className="h-16 flex items-center gap-3 px-4 border-b border-white/10">
          <div className="w-9 h-9 rounded-lg overflow-hidden bg-white/80 border border-white/40 flex items-center justify-center">
            <img src="/logo.png" alt="Sagar Drishti logo" className="w-full h-full object-contain" />
          </div>
          <span className="text-lg font-semibold tracking-wide">Sagar Drishti</span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-md transition-colors select-none ` +
                (isActive
                  ? 'bg-white/15 text-white shadow-sm'
                  : 'text-white/85 hover:text-white hover:bg-white/10')
              }
              end
            >
              <span className="opacity-90">{item.icon}</span>
              <span className="text-sm font-medium">{item.label}</span>
            </NavLink>
          ))}
          <button
            type="button"
            onClick={() => { logout(); navigate('/login'); }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-md transition-colors select-none text-white/85 hover:text-white hover:bg-white/10"
            title={t('nav.logout')}
          >
            <span className="opacity-90"><IconLogout /></span>
            <span className="text-sm font-medium">{t('nav.logout')}</span>
          </button>
        </nav>

        {/* Footer area in sidebar (optional) */}
        <div className="p-3 text-xs text-white/60 border-t border-white/10">
          <span>v1.0</span>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
