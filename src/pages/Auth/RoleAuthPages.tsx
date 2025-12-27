import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { useAuth } from '../../providers/AuthProvider'
import { signup as apiSignup, login as apiLogin, isOfficialEmail, loginOfficialByEmail, generateRandomPassword, updateUserNameByEmail } from '../../utils/auth'

const SectionShell: React.FC<{ title: string; subtitle?: string; children: React.ReactNode }> = ({ title, subtitle, children }) => (
  <div className="relative min-h-screen flex items-center justify-center p-4">
    <img src="/meow.png" alt="Ocean background" className="absolute inset-0 -z-20 w-full h-full object-cover" />
    <div className="absolute inset-0 -z-10 bg-primary-navy/20" />
    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="w-full max-w-md">
      <Card className="p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 ocean-gradient rounded-2xl flex items-center justify-center mx-auto mb-4"><span className="text-white font-bold text-2xl">🌊</span></div>
          <h1 className="text-3xl font-bold text-primary-navy mb-2">{title}</h1>
          {subtitle && <p className="text-gray-600">{subtitle}</p>}
        </div>
        {children}
      </Card>
    </motion.div>
  </div>
)

// Citizen Login: email + password
export const CitizenLoginPage: React.FC = () => {
  const { login, getDashboardPath } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const res = await login(email, password, 'citizen')
      if (!(res as any).ok) { setError((res as any).error || 'Login failed'); return }
      if ((name || '').trim()) { try { updateUserNameByEmail(email, name.trim()) } catch {} }
      navigate(getDashboardPath())
    } catch { setError('Login failed') } finally { setLoading(false) }
  }

  return (
    <SectionShell title="Citizen Login" subtitle="Access alerts, shelters and reports">
      <form onSubmit={onSubmit} className="space-y-6">
        {error && <div className="bg-danger/10 border border-danger/20 text-danger px-4 py-3 rounded-lg">{error}</div>}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Full Name (optional)</label>
          <input type="text" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-ocean" value={name} onChange={(e)=>setName(e.target.value)} placeholder="Your name" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
          <input type="email" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-ocean" required value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="name@example.com" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
          <input type="password" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-ocean" required value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="••••••••" />
        </div>
        <Button type="submit" variant="primary" size="lg" loading={loading} fullWidth className="text-lg py-4 !bg-primary-navy hover:!bg-primary-steel">Login</Button>
        <div className="text-center text-sm text-gray-600">No account? <a href="/auth/citizen/signup" className="text-primary-ocean font-medium">Sign up</a></div>
      </form>
    </SectionShell>
  )
}

// Citizen Signup: name + email + password
export const CitizenSignupPage: React.FC = () => {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setError('')
    try {
      const res = await apiSignup({ name, email, phone: '', password, role: 'citizen' })
      if (!res.ok) { setError(res.error); return }
      const loginRes = await login(email, password, 'citizen')
      if (!(loginRes as any).ok) { setError((loginRes as any).error || 'Auto-login failed'); return }
      navigate('/dashboard/citizen')
    } catch { setError('Signup failed') } finally { setLoading(false) }
  }

  return (
    <SectionShell title="Citizen Sign Up" subtitle="Create your account">
      <form onSubmit={onSubmit} className="space-y-6">
        {error && <div className="bg-danger/10 border border-danger/20 text-danger px-4 py-3 rounded-lg">{error}</div>}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
          <input type="text" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-ocean" required value={name} onChange={(e)=>setName(e.target.value)} placeholder="Your name" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
          <input type="email" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-ocean" required value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="name@example.com" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
          <input type="password" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-ocean" required minLength={6} value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="Min 6 characters" />
        </div>
        <Button type="submit" variant="primary" size="lg" loading={loading} fullWidth className="text-lg py-4 !bg-primary-navy hover:!bg-primary-steel">Create Account</Button>
        <div className="text-center text-sm text-gray-600">Already have an account? <a href="/auth/citizen/login" className="text-primary-ocean font-medium">Login</a></div>
      </form>
    </SectionShell>
  )
}

// Official Login: official email only (verified domain)
export const OfficialLoginPage: React.FC = () => {
  const { setSession, getDashboardPath } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setError('')
    try {
      if (!isOfficialEmail(email)) { setError('Please use an official email (e.g., .gov, .nic.in)'); return }
      const res = await loginOfficialByEmail(email)
      if (!res.ok) { setError(res.error); return }
      const finalName = (name || '').trim() || res.user.name
      if ((name || '').trim()) { try { updateUserNameByEmail(email, finalName) } catch {} }
      setSession({ id: res.user.id, name: finalName, email: res.user.email, phone: res.user.phone, role: 'official', region: res.user.region }, res.token)
      navigate(getDashboardPath())
    } catch { setError('Login failed') } finally { setLoading(false) }
  }

  return (
    <SectionShell title="Official Login" subtitle="Sign in with your verified official email">
      <form onSubmit={onSubmit} className="space-y-6">
        {error && <div className="bg-danger/10 border border-danger/20 text-danger px-4 py-3 rounded-lg">{error}</div>}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Full Name (optional)</label>
          <input type="text" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-ocean" value={name} onChange={(e)=>setName(e.target.value)} placeholder="Your name" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Official Email</label>
          <input type="email" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-ocean" required value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="name@agency.gov.in" />
        </div>
        <Button type="submit" variant="primary" size="lg" loading={loading} fullWidth className="text-lg py-4 !bg-primary-navy hover:!bg-primary-steel">Login</Button>
        <div className="text-center text-sm text-gray-600">No official account? <a href="/auth/official/signup" className="text-primary-ocean font-medium">Request access</a></div>
      </form>
    </SectionShell>
  )
}

// Official Signup: name + location + official email (no password required)
export const OfficialSignupPage: React.FC = () => {
  const { setSession } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [region, setRegion] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [suggestions, setSuggestions] = useState<any[]>([])
  const [loadingSuggestions, setLoadingSuggestions] = useState(false)
  const [usingLocation, setUsingLocation] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const suggestionsController = React.useRef<AbortController | null>(null)

  useEffect(() => {
    if (!region || region.trim().length < 2) { setSuggestions([]); setShowSuggestions(false); return }
    setLoadingSuggestions(true)
    setShowSuggestions(true)
    if (suggestionsController.current) suggestionsController.current.abort()
    const controller = new AbortController()
    suggestionsController.current = controller
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          q: region,
          format: 'json',
          addressdetails: '1',
          limit: '5'
        })
        const resp = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
          signal: controller.signal,
          headers: { 'Accept': 'application/json' }
        })
        if (!resp.ok) throw new Error('Failed to fetch suggestions')
        const data = await resp.json()
        setSuggestions(data || [])
      } catch (e: any) {
        if (e?.name !== 'AbortError') {
          // ignore errors for suggestions
        }
      } finally {
        setLoadingSuggestions(false)
      }
    }, 300)
    return () => { clearTimeout(timer); controller.abort() }
  }, [region])

  const formatAddress = (addr: any) => {
    const city = addr?.city || addr?.town || addr?.village || addr?.hamlet
    const state = addr?.state || addr?.region
    const country = addr?.country
    return [city, state, country].filter(Boolean).join(', ')
  }

  const useCurrentLocation = () => {
    if (!navigator.geolocation) { setError('Geolocation is not supported by your browser'); return }
    setUsingLocation(true); setError('')
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const { latitude, longitude } = pos.coords
        const params = new URLSearchParams({
          lat: String(latitude),
          lon: String(longitude),
          format: 'json',
          addressdetails: '1'
        })
        const resp = await fetch(`https://nominatim.openstreetmap.org/reverse?${params.toString()}`, {
          headers: { 'Accept': 'application/json' }
        })
        if (!resp.ok) throw new Error('Failed to reverse geocode')
        const data = await resp.json()
        const value = data?.display_name || formatAddress(data?.address || {})
        setRegion(value || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`)
        setSuggestions([])
        setShowSuggestions(false)
      } catch (e) {
        setError('Failed to detect location')
      } finally {
        setUsingLocation(false)
      }
    }, (err) => {
      setUsingLocation(false)
      if (err.code === err.PERMISSION_DENIED) setError('Location permission denied')
      else setError('Unable to get current location')
    }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 })
  }

  const onSelectSuggestion = (s: any) => {
    const value = s?.display_name || ''
    setRegion(value)
    setShowSuggestions(false)
    setSuggestions([])
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setError('')
    try {
      if (!isOfficialEmail(email)) { setError('Please use an official email (e.g., .gov, .nic.in)'); return }
      const tempPassword = generateRandomPassword(12)
      const res = await apiSignup({ name, email, phone: '', password: tempPassword, role: 'official', region })
      if (!res.ok) { setError(res.error); return }
      // Immediately log in using email-only flow
      const loginRes = await loginOfficialByEmail(email)
      if (!loginRes.ok) { setError(loginRes.error); return }
      setSession({ id: loginRes.user.id, name: loginRes.user.name, email: loginRes.user.email, phone: loginRes.user.phone, role: 'official', region: loginRes.user.region }, loginRes.token)
      navigate('/dashboard/official')
    } catch { setError('Signup failed') } finally { setLoading(false) }
  }

  return (
    <SectionShell title="Official Access Request" subtitle="We verify official email domains for access">
      <form onSubmit={onSubmit} className="space-y-6">
        {error && <div className="bg-danger/10 border border-danger/20 text-danger px-4 py-3 rounded-lg">{error}</div>}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
          <input type="text" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-ocean" required value={name} onChange={(e)=>setName(e.target.value)} placeholder="Your name" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
          <div className="flex gap-2">
            <input
              type="text"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-ocean"
              required
              value={region}
              onChange={(e)=>setRegion(e.target.value)}
              onFocus={()=>{ if ((region || '').trim().length >= 2) setShowSuggestions(true) }}
              placeholder="City / Region"
              autoComplete="off"
              aria-autocomplete="list"
            />
            <button
              type="button"
              onClick={useCurrentLocation}
              className="px-3 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              disabled={usingLocation}
            >
              {usingLocation ? 'Detecting…' : 'Use current'}
            </button>
          </div>
          {showSuggestions && (loadingSuggestions || suggestions.length > 0) && (
            <div className="mt-2 max-h-56 overflow-auto border border-gray-200 rounded-lg bg-white shadow">
              {loadingSuggestions && <div className="px-4 py-2 text-sm text-gray-500">Searching…</div>}
              {!loadingSuggestions && suggestions.map((s, idx) => (
                <button key={idx} type="button" onClick={()=>onSelectSuggestion(s)} className="w-full text-left px-4 py-2 hover:bg-gray-50">
                  {s.display_name}
                </button>
              ))}
              {!loadingSuggestions && suggestions.length === 0 && (region || '').trim().length >= 2 && (
                <div className="px-4 py-2 text-sm text-gray-500">No matches</div>
              )}
            </div>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Official Email</label>
          <input type="email" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-ocean" required value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="name@agency.gov.in" />
        </div>
        <Button type="submit" variant="primary" size="lg" loading={loading} fullWidth className="text-lg py-4 !bg-primary-navy hover:!bg-primary-steel">Request Access</Button>
        <div className="text-center text-sm text-gray-600">Already registered? <a href="/auth/official/login" className="text-primary-ocean font-medium">Login</a></div>
      </form>
    </SectionShell>
  )
}

// Analyst Login: email + password
export const AnalystLoginPage: React.FC = () => {
  const { login, getDashboardPath } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setError('')
    try {
      const res = await login(email, password, 'analyst')
      if (!(res as any).ok) { setError((res as any).error || 'Login failed'); return }
      if ((name || '').trim()) { try { updateUserNameByEmail(email, name.trim()) } catch {} }
      navigate(getDashboardPath())
    } catch { setError('Login failed') } finally { setLoading(false) }
  }

  return (
    <SectionShell title="Analyst Login" subtitle="Sign in with your official analyst account">
      <form onSubmit={onSubmit} className="space-y-6">
        {error && <div className="bg-danger/10 border border-danger/20 text-danger px-4 py-3 rounded-lg">{error}</div>}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Full Name (optional)</label>
          <input type="text" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-ocean" value={name} onChange={(e)=>setName(e.target.value)} placeholder="Your name" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Official Email</label>
          <input type="email" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-ocean" required value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="name@agency.gov.in" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
          <input type="password" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-ocean" required value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="••••••••" />
        </div>
        <Button type="submit" variant="primary" size="lg" loading={loading} fullWidth className="text-lg py-4 !bg-primary-navy hover:!bg-primary-steel">Login</Button>
        <div className="text-center text-sm text-gray-600">No account? <a href="/auth/analyst/signup" className="text-primary-ocean font-medium">Sign up</a></div>
      </form>
    </SectionShell>
  )
}

// Analyst Signup: name + location + official email + password
export const AnalystSignupPage: React.FC = () => {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [region, setRegion] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setError('')
    try {
      if (!isOfficialEmail(email)) { setError('Please use an official email (e.g., .gov, .nic.in)'); return }
      const res = await apiSignup({ name, email, phone: '', password, role: 'analyst', region })
      if (!res.ok) { setError(res.error); return }
      const loginRes = await login(email, password, 'analyst')
      if (!(loginRes as any).ok) { setError((loginRes as any).error || 'Auto-login failed'); return }
      navigate('/dashboard/analyst')
    } catch { setError('Signup failed') } finally { setLoading(false) }
  }

  return (
    <SectionShell title="Analyst Sign Up" subtitle="Request analyst access">
      <form onSubmit={onSubmit} className="space-y-6">
        {error && <div className="bg-danger/10 border border-danger/20 text-danger px-4 py-3 rounded-lg">{error}</div>}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
          <input type="text" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-ocean" required value={name} onChange={(e)=>setName(e.target.value)} placeholder="Your name" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
          <input type="text" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-ocean" required value={region} onChange={(e)=>setRegion(e.target.value)} placeholder="City / Region" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Official Email</label>
          <input type="email" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-ocean" required value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="name@agency.gov.in" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
          <input type="password" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-ocean" required minLength={6} value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="Min 6 characters" />
        </div>
        <Button type="submit" variant="primary" size="lg" loading={loading} fullWidth className="text-lg py-4 !bg-primary-navy hover:!bg-primary-steel">Create Account</Button>
        <div className="text-center text-sm text-gray-600">Already have an account? <a href="/auth/analyst/login" className="text-primary-ocean font-medium">Login</a></div>
      </form>
    </SectionShell>
  )
}
