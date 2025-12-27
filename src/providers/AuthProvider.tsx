import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { UserRole } from '../utils/roles'
import { login as apiLogin } from '../utils/auth'

export type AuthUser = {
  id: string
  name: string
  email: string
  phone: string
  role: UserRole
  region?: string
}

interface AuthContextValue {
  user: AuthUser | null
  token: string | null
  isAuthenticated: boolean
  // Login using backend/local fallback; stores token + role
  login: (identifier: string, password: string, selectedRole?: UserRole) => Promise<{ ok: true } | { ok: false; error: string }>
  // Manually set the session if you already have user+token
  setSession: (user: AuthUser, token?: string) => void
  logout: () => void
  getDashboardPath: () => string
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const TOKEN_KEY = 'oceaneye-token'
const KEY_ID = 'oceaneye-user-id'
const KEY_ROLE = 'oceaneye-user-role'
const KEY_NAME = 'oceaneye-user-name'
const KEY_EMAIL = 'oceaneye-user-email'
const KEY_PHONE = 'oceaneye-user-phone'
const KEY_REGION = 'oceaneye-user-region'

function readUserFromStorage(): AuthUser | null {
  try {
    const id = localStorage.getItem(KEY_ID)
    const role = localStorage.getItem(KEY_ROLE) as UserRole | null
    const name = localStorage.getItem(KEY_NAME) || ''
    const email = localStorage.getItem(KEY_EMAIL) || ''
    const phone = localStorage.getItem(KEY_PHONE) || ''
    const region = localStorage.getItem(KEY_REGION) || ''
    if (!id || !role) return null
    return { id, role, name, email, phone, region }
  } catch {
    return null
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() => readUserFromStorage())
  const [token, setToken] = useState<string | null>(() => {
    try { return localStorage.getItem(TOKEN_KEY) } catch { return null }
  })

  const isAuthenticated = !!(user && token)

  const setSession = useCallback((u: AuthUser, t?: string) => {
    setUser(u)
    const tt = t ?? token ?? ''
    setToken(tt)
    try {
      localStorage.setItem(KEY_ID, u.id)
      localStorage.setItem(KEY_ROLE, u.role)
      localStorage.setItem(KEY_NAME, u.name || '')
      localStorage.setItem(KEY_EMAIL, u.email || '')
      localStorage.setItem(KEY_PHONE, u.phone || '')
      if (tt) localStorage.setItem(TOKEN_KEY, tt)
      if (u.region) localStorage.setItem(KEY_REGION, u.region)
    } catch {}
  }, [token])

  const logout = useCallback(() => {
    setUser(null)
    setToken(null)
    try {
      localStorage.removeItem(KEY_ID)
      localStorage.removeItem(KEY_ROLE)
      localStorage.removeItem(KEY_NAME)
      localStorage.removeItem(KEY_EMAIL)
      localStorage.removeItem(KEY_PHONE)
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(KEY_REGION)
    } catch {}
  }, [])

  const login = useCallback(async (identifier: string, password: string, selectedRole?: UserRole) => {
    const res = await apiLogin(identifier, password) as any // apiLogin may return token from backend; we honor it if present
    if (!res || !res.ok) {
      return { ok: false as const, error: res?.error || 'Login failed' }
    }
    const user = res.user as { id: string; name: string; email: string; phone: string; role: UserRole; region?: string }
    const roleToUse: UserRole = (user.role || selectedRole) as UserRole
    const authUser: AuthUser = { ...user, role: roleToUse }
    // Prefer server token if provided; otherwise create a local session token for offline fallback
    const serverToken: string | undefined = (res.token as string | undefined)
    const fallbackToken = serverToken ?? `local-${Math.random().toString(36).slice(2)}-${Date.now().toString(36)}`
    setSession(authUser, fallbackToken)
    return { ok: true as const }
  }, [setSession])

  // Keep state in sync if another tab modifies storage
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (!e.key || [TOKEN_KEY, KEY_ID, KEY_ROLE, KEY_NAME, KEY_EMAIL, KEY_PHONE].includes(e.key)) {
        const u = readUserFromStorage()
        const t = localStorage.getItem(TOKEN_KEY)
        setUser(u)
        setToken(t)
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const getDashboardPath = useCallback(() => {
    return user?.role ? `/dashboard/${user.role}` : '/login'
  }, [user?.role])

  const value = useMemo<AuthContextValue>(() => ({
    user,
    token,
    isAuthenticated,
    login,
    setSession,
    logout,
    getDashboardPath
  }), [user, token, isAuthenticated, login, setSession, logout, getDashboardPath])

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
