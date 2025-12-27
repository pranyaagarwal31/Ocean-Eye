import React, { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Card, CardContent } from '../../components/Card'
import { Button } from '../../components/Button'
import { Badge } from '../../components/Badge'
import { WeatherChart } from '../../components/Chart'
import { useLocation } from '../../providers/LocationProvider'
import { Modal } from '../../components/Modal'
import { useReports } from '../../providers/ReportsProvider'

export const WeatherPage: React.FC = () => {
  const { t } = useTranslation()
  const { coords, locateOnce } = useLocation()
  const { submitReport } = useReports()

  const [weather, setWeather] = useState<any>(null)
  const [forecast, setForecast] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [locationQuery, setLocationQuery] = useState('')
  const [useMyLocationRequested, setUseMyLocationRequested] = useState(false)
  const [alerts, setAlerts] = useState<any[]>([])
  const [marine, setMarine] = useState({
    nearOcean: false,
    waveHeight: null as number | null,
    waveDirectionDeg: null as number | null,
    seaTemperature: null as number | null,
    currentSpeed: null as number | null,
    visibilityKm: null as number | null,
    tideHigh: null as string | null,
    tideLow: null as string | null,
    seaLevel: null as number | null,
  })
  const [marineLoading, setMarineLoading] = useState(false)

  const [showReportModal, setShowReportModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [reportData, setReportData] = useState({
    type: '',
    description: '',
    location: '',
    photo: null as File | null,
    video: null as File | null,
    comments: ''
  })

  const mockCurrentWeather = {
    location: 'Chennai, Tamil Nadu',
    temperature: 32,
    condition: 'Partly Cloudy',
    humidity: 68,
    windSpeed: 15,
    windDirection: 'SW',
    pressure: 1013,
    visibility: 10,
    uvIndex: 7,
    feelsLike: 36,
    icon: '⛅'
  }

  const mockForecast = [
    { day: 'Today', high: 32, low: 26, condition: 'Partly Cloudy', icon: '⛅', rain: 20 },
    { day: 'Tomorrow', high: 30, low: 25, condition: 'Thunderstorms', icon: '⛈️', rain: 80 },
    { day: 'Wednesday', high: 28, low: 24, condition: 'Heavy Rain', icon: '🌧️', rain: 90 },
    { day: 'Thursday', high: 29, low: 25, condition: 'Light Rain', icon: '🌦️', rain: 60 },
    { day: 'Friday', high: 31, low: 26, condition: 'Sunny', icon: '☀️', rain: 10 },
    { day: 'Saturday', high: 33, low: 27, condition: 'Partly Cloudy', icon: '⛅', rain: 30 },
    { day: 'Sunday', high: 34, low: 28, condition: 'Sunny', icon: '☀️', rain: 5 }
  ]

  
  
  // Helpers for geocoding and weather fetching
  const degToCompass = (deg: number) => {
    const dirs = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW']
    return dirs[Math.round(deg / 22.5) % 16]
  }

  const getWeatherIconAndCondition = (code: number) => {
    if (code === 0) return { icon: '☀️', condition: 'Sunny' }
    if ([1, 2].includes(code)) return { icon: '⛅', condition: 'Partly Cloudy' }
    if (code === 3) return { icon: '☁️', condition: 'Cloudy' }
    if ([45, 48].includes(code)) return { icon: '🌫️', condition: 'Fog' }
    if ([51, 53, 55, 56, 57].includes(code)) return { icon: '🌦️', condition: 'Drizzle' }
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { icon: '🌧️', condition: 'Rain' }
    if ([71, 73, 75, 77, 85, 86].includes(code)) return { icon: '❄️', condition: 'Snow' }
    if ([95, 96, 99].includes(code)) return { icon: '⛈️', condition: 'Thunderstorm' }
    return { icon: '🌡️', condition: 'Weather' }
  }

  const fetchWeather = async (lat: number, lng: number, label?: string) => {
    setLoading(true)
    setError(null)
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,pressure_msl,visibility,uv_index&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=auto`
      const res = await fetch(url)
      if (!res.ok) throw new Error('Failed to fetch weather')
      const data = await res.json()
      const c = data.current || {}
      const { icon, condition } = getWeatherIconAndCondition(Number(c.weather_code ?? 0))

      const currentWeather = {
        location: label || `${lat.toFixed(2)}, ${lng.toFixed(2)}`,
        temperature: Math.round(c.temperature_2m ?? mockCurrentWeather.temperature),
        condition,
        humidity: Math.round(c.relative_humidity_2m ?? mockCurrentWeather.humidity),
        windSpeed: Math.round(c.wind_speed_10m ?? mockCurrentWeather.windSpeed),
        windDirection: Number.isFinite(c.wind_direction_10m) ? degToCompass(Number(c.wind_direction_10m)) : mockCurrentWeather.windDirection,
        pressure: Math.round(c.pressure_msl ?? mockCurrentWeather.pressure),
        visibility: Math.round(((c.visibility ?? (mockCurrentWeather.visibility * 1000)) as number) / 1000),
        uvIndex: Math.round(c.uv_index ?? mockCurrentWeather.uvIndex),
        feelsLike: Math.round(c.apparent_temperature ?? mockCurrentWeather.feelsLike),
        icon
      }

      const daily = data.daily || {}
      const times: string[] = daily.time || []
      const highs: number[] = daily.temperature_2m_max || []
      const lows: number[] = daily.temperature_2m_min || []
      const codes: number[] = daily.weather_code || []
      const rain: number[] = daily.precipitation_probability_max || []

      const days = times.slice(0, 7).map((iso, idx) => {
        const date = new Date(iso)
        const labelDay = idx === 0 ? 'Today' : idx === 1 ? 'Tomorrow' : date.toLocaleDateString(undefined, { weekday: 'long' })
        const meta = getWeatherIconAndCondition(Number(codes[idx] ?? 0))
        return {
          day: labelDay,
          high: Math.round(highs[idx] ?? mockForecast[idx]?.high ?? 0),
          low: Math.round(lows[idx] ?? mockForecast[idx]?.low ?? 0),
          condition: meta.condition,
          icon: meta.icon,
          rain: Math.round(rain[idx] ?? mockForecast[idx]?.rain ?? 0)
        }
      })

      setWeather(currentWeather)
      setForecast(days)
      await Promise.allSettled([fetchAlertsForLocation(lat, lng), fetchMarineForLocation(lat, lng)])
    } catch (e: any) {
      setError(e?.message || 'Failed to fetch weather data')
      // Fallback to mock data to keep UI functional
      setWeather({ ...mockCurrentWeather, location: label || `${lat.toFixed(2)}, ${lng.toFixed(2)}` })
      setForecast(mockForecast)
      await Promise.allSettled([fetchAlertsForLocation(lat, lng), fetchMarineForLocation(lat, lng)])
    } finally {
      setLoading(false)
    }
  }

  const geocodeLocation = async (query: string): Promise<{ lat: number; lng: number; label: string }> => {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`
    const res = await fetch(url, { headers: { 'Accept-Language': 'en' } })
    if (!res.ok) throw new Error('Geocoding failed')
    const results = await res.json()
    if (!results || results.length === 0) throw new Error('Location not found')
    const first = results[0]
    return { lat: parseFloat(first.lat), lng: parseFloat(first.lon), label: first.display_name }
  }

  const fetchAlertsForLocation = async (lat: number, lng: number) => {
    try {
      const res = await fetch(`https://api.open-meteo.com/v1/warnings?latitude=${lat}&longitude=${lng}&timezone=auto`)
      if (!res.ok) { setAlerts([]); return }
      const data = await res.json()
      const items = (data?.warnings || data?.alerts || [])
      const mapped = items.map((w: any) => ({
        type: (String(w.severity || w.response || 'info').toLowerCase().includes('sever') ? 'danger' : String(w.severity || 'info').toLowerCase().includes('moderate') ? 'warning' : 'info'),
        title: w.event || w.headline || 'Weather Alert',
        message: w.description || w.headline || '',
        validUntil: w.expires || w.effective || ''
      }))
      setAlerts(mapped)
    } catch {
      setAlerts([])
    }
  }

  const fetchMarineForLocation = async (lat: number, lng: number) => {
    setMarineLoading(true)
    try {
      const url = `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lng}&hourly=wave_height,wave_direction,sea_surface_temperature,wind_wave_period,wave_period,visibility&timezone=auto`
      const res = await fetch(url)
      if (!res.ok) throw new Error('Marine fetch failed')
      const data = await res.json()
      const hourly = data?.hourly || {}
      const times: string[] = hourly.time || []
      const now = new Date()
      let idx = 0
      if (times.length) {
        const diffs = times.map((t: string, i: number) => ({ i, d: Math.abs(new Date(t).getTime() - now.getTime()) }))
        diffs.sort((a, b) => a.d - b.d)
        idx = diffs[0].i
      }
      const val = (arr: any[], def: number | null = null) => (Array.isArray(arr) && arr[idx] != null ? Number(arr[idx]) : def)
      const waveHeight = val(hourly.wave_height, null)
      const waveDirectionDeg = val(hourly.wave_direction, null)
      const seaTemperature = val(hourly.sea_surface_temperature, null)
      const currentSpeed = val((hourly.current_speed || []), null)
      const visibilityKm = val(hourly.visibility, null)
      const nearOcean = Number.isFinite(waveHeight as number) || Number.isFinite(seaTemperature as number)
      setMarine(m => ({
        ...m,
        nearOcean: !!nearOcean,
        waveHeight: waveHeight ?? null,
        waveDirectionDeg: waveDirectionDeg ?? null,
        seaTemperature: seaTemperature ?? null,
        currentSpeed: currentSpeed ?? null,
        visibilityKm: visibilityKm ?? null,
        tideHigh: null,
        tideLow: null,
        seaLevel: null,
      }))
    } catch {
      setMarine(m => ({ ...m, nearOcean: false }))
    } finally {
      setMarineLoading(false)
    }
  }

  useEffect(() => {
    // Wait for user action (search or use my location) before fetching
  }, [])

  useEffect(() => {
    if (useMyLocationRequested && coords) {
      fetchWeather(coords.lat, coords.lng, `${coords.lat.toFixed(2)}, ${coords.lng.toFixed(2)}`)
      setUseMyLocationRequested(false)
    }
  }, [useMyLocationRequested, coords])

  const fetchWeatherForLocation = async () => {
    if (!coords) {
      setUseMyLocationRequested(true)
      locateOnce()
      return
    }
    await fetchWeather(coords.lat, coords.lng, `${coords.lat.toFixed(2)}, ${coords.lng.toFixed(2)}`)
  }

  const handleSearchByQuery = async () => {
    if (!locationQuery.trim()) {
      setError('Please enter a location')
      return
    }
    setError(null)
    try {
      const { lat, lng, label } = await geocodeLocation(locationQuery.trim())
      await fetchWeather(lat, lng, label)
    } catch (e: any) {
      setError(e?.message || 'Unable to find that location')
    }
  }

  const getAlertVariant = (type: string) => {
    switch (type) {
      case 'warning': return 'warning'
      case 'danger': return 'danger'
      case 'info': return 'info'
      default: return 'default'
    }
  }

  const getConditionColor = (condition: string) => {
    if (condition.includes('Rain') || condition.includes('Storm')) return 'text-blue-600'
    if (condition.includes('Sunny')) return 'text-yellow-500'
    if (condition.includes('Cloud')) return 'text-gray-500'
    return 'text-gray-700'
  }

  const fileToDataUrl = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = reject
    reader.readAsDataURL(file)
  })

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) setReportData(prev => ({ ...prev, photo: file }))
  }

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) setReportData(prev => ({ ...prev, video: file }))
  }

  const handleUseCurrentLocation = async () => {
    if (!coords) await locateOnce()
    if (coords) {
      setReportData(prev => ({ ...prev, location: `${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)}` }))
    } else {
      alert('Could not get current location.')
    }
  }

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    let photoDataUrl: string | undefined
    if (reportData.photo) photoDataUrl = await fileToDataUrl(reportData.photo)
    let videoDataUrl: string | undefined
    if (reportData.video) {
      try { videoDataUrl = await fileToDataUrl(reportData.video) } catch {}
    }
    submitReport({
      type: reportData.type,
      description: reportData.description,
      location: reportData.location,
      photoDataUrl,
      videoDataUrl,
      commentsText: reportData.comments,
      reporterName: localStorage.getItem('oceaneye-user-name') || 'User',
      lat: coords?.lat,
      lng: coords?.lng,
    })
    alert('Incident report submitted successfully!')
    setShowReportModal(false)
    setReportData({ type: '', description: '', location: '', photo: null, video: null, comments: '' })
    setSubmitting(false)
  }

  return (
    <div className="min-h-screen bg-primary-foam py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Weather & Ocean Conditions
          </h1>
          <p className="text-xl text-white max-w-3xl mx-auto mb-8">
            Stay informed with real-time weather updates and ocean conditions for coastal safety.
          </p>
          <div className="mt-2 max-w-2xl mx-auto flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <input
              type="text"
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              className="flex-1 px-4 py-3 rounded-full border border-white/50 bg-white/80 text-slate-800 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-ocean"
              placeholder="Enter city, address, or coordinates"
            />
            <Button
              variant="secondary"
              onClick={handleSearchByQuery}
              loading={loading}
              icon="🔎"
              className="whitespace-nowrap"
            >
              Search
            </Button>
            <Button
              variant="primary"
              onClick={fetchWeatherForLocation}
              loading={loading}
              icon="📍"
              className="whitespace-nowrap"
            >
              Use My Location
            </Button>
          </div>
        </motion.div>

        {/* Ask for location prompt */}
        {!loading && !weather && (
          <div className="mb-16">
            <Card>
              <CardContent className="p-6 text-center">
                <h2 className="text-2xl font-bold text-primary-navy mb-2">Enter a location to view weather</h2>
                <p className="text-gray-600">Use the search above or allow access to your current location.</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Weather Alerts */}
        {alerts.length > 0 && weather && (
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mb-16"
          >
            <h2 className="text-2xl font-bold text-primary-navy mb-6">Active Alerts</h2>
            <div className="space-y-4">
              {alerts.map((alert, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 + index * 0.1 }}
                >
                  <Card className={`border-l-4 ${
                    alert.type === 'warning' ? 'border-l-warning' : 
                    alert.type === 'danger' ? 'border-l-danger' : 'border-l-primary-ocean'
                  }`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center space-x-2 mb-2">
                            <Badge variant={getAlertVariant(alert.type)} size="sm">
                              {alert.type.toUpperCase()}
                            </Badge>
                            <h3 className="font-semibold text-primary-navy">{alert.title}</h3>
                          </div>
                          <p className="text-gray-700 mb-2">{alert.message}</p>
                          <p className="text-sm text-gray-500">Valid until: {alert.validUntil}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.section>
        )}

        {(loading || weather) && (<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Current Weather */}
          <div className="lg:col-span-2 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-2xl font-bold text-primary-navy mb-6">Current Conditions</h2>
                  {loading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin w-8 h-8 border-4 border-primary-ocean border-t-transparent rounded-full mx-auto mb-4"></div>
                      <p className="text-gray-600">Loading weather data...</p>
                    </div>
                  ) : error ? (
                    <div className="text-center py-8">
                      <p className="text-red-600 mb-4">{error}</p>
                      <Button variant="outline" onClick={fetchWeatherForLocation}>
                        Try Again
                      </Button>
                    </div>
                  ) : weather ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="text-center">
                        <div className="text-6xl mb-4">{weather.icon}</div>
                        <div className="text-4xl font-bold text-primary-navy mb-2">
                          {weather.temperature}°C
                        </div>
                        <div className={`text-lg ${getConditionColor(weather.condition)} mb-2`}>
                          {weather.condition}
                        </div>
                        <div className="text-sm text-gray-600">
                          Feels like {weather.feelsLike}°C
                        </div>
                        <div className="text-sm text-gray-600 mt-2">
                          📍 {weather.location}
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Humidity</span>
                          <span className="font-semibold">{weather.humidity}%</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Wind</span>
                          <span className="font-semibold">{weather.windSpeed} km/h {weather.windDirection}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Pressure</span>
                          <span className="font-semibold">{weather.pressure} hPa</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Visibility</span>
                          <span className="font-semibold">{weather.visibility} km</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">UV Index</span>
                          <Badge variant={weather.uvIndex > 6 ? 'warning' : 'success'} size="sm">
                            {weather.uvIndex}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            </motion.div>

            {/* 7-Day Forecast */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-2xl font-bold text-primary-navy mb-6">7-Day Forecast</h2>
                  <div className="space-y-4">
                    {forecast.map((day, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="text-2xl">{day.icon}</div>
                          <div>
                            <div className="font-semibold text-primary-navy">{day.day}</div>
                            <div className={`text-sm ${getConditionColor(day.condition)}`}>
                              {day.condition}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-4">
                          <div className="text-sm text-gray-600">
                            💧 {day.rain}%
                          </div>
                          <div className="text-right">
                            <div className="font-semibold">{day.high}°</div>
                            <div className="text-sm text-gray-600">{day.low}°</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Weather Chart */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <WeatherChart />
            </motion.div>
          </div>

          {/* Ocean Conditions */}
          <div className="space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-xl font-semibold text-primary-navy mb-4">
                    Marine & Tides
                  </h2>
                  {marineLoading ? (
                    <div className="text-center py-6">
                      <div className="animate-spin w-6 h-6 border-4 border-primary-ocean border-t-transparent rounded-full mx-auto mb-3"></div>
                      <p className="text-gray-600">Loading marine data...</p>
                    </div>
                  ) : marine.nearOcean ? (
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Wave Height</span>
                        <span className="font-semibold">{marine.waveHeight != null ? `${marine.waveHeight} m` : '—'}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Wave Direction</span>
                        <span className="font-semibold">
                          {marine.waveDirectionDeg != null ? `${degToCompass(marine.waveDirectionDeg)} (${Math.round(marine.waveDirectionDeg)}°)` : '—'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Sea Temperature</span>
                        <span className="font-semibold">{marine.seaTemperature != null ? `${Math.round(marine.seaTemperature)}°C` : '—'}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Current Speed</span>
                        <span className="font-semibold">{marine.currentSpeed != null ? `${marine.currentSpeed} m/s` : '—'}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Visibility</span>
                        <span className="font-semibold">{marine.visibilityKm != null ? `${marine.visibilityKm} km` : '—'}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Sea Level</span>
                        <span className="font-semibold">{marine.seaLevel != null ? `${marine.seaLevel} m` : '—'}</span>
                      </div>
                      <div className="space-y-3 pt-2">
                        <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                          <div className="flex items-center space-x-2">
                            <span className="text-2xl">🌊</span>
                            <span className="font-semibold text-blue-700">High Tide</span>
                          </div>
                          <span className="font-mono text-blue-700">{marine.tideHigh ?? '—'}</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center space-x-2">
                            <span className="text-2xl">🏖️</span>
                            <span className="font-semibold text-gray-700">Low Tide</span>
                          </div>
                          <span className="font-mono text-gray-700">{marine.tideLow ?? '—'}</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-6 text-gray-600">
                      No nearby oceans available
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Safety Recommendations */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-xl font-semibold text-primary-navy mb-4">
                    Safety Recommendations
                  </h2>
                  <div className="space-y-3">
                    <div className="flex items-start space-x-2">
                      <span className="text-green-500 mt-1">✅</span>
                      <span className="text-sm text-gray-700">Beach activities are safe during low tide</span>
                    </div>
                    <div className="flex items-start space-x-2">
                      <span className="text-yellow-500 mt-1">⚠️</span>
                      <span className="text-sm text-gray-700">Moderate wave conditions - exercise caution</span>
                    </div>
                    <div className="flex items-start space-x-2">
                      <span className="text-red-500 mt-1">❌</span>
                      <span className="text-sm text-gray-700">Avoid deep water activities due to high waves</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

                      </div>
        </div>
        )}

        {/* Incident Report Modal (from Weather Quick Actions) */}
        <Modal
          isOpen={showReportModal}
          onClose={() => setShowReportModal(false)}
          title={t('citizen.report.title')}
          size="md"
        >
          <form onSubmit={handleReportSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('citizen.report.type')}
              </label>
              <select
                value={reportData.type}
                onChange={(e) => setReportData(prev => ({ ...prev, type: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-ocean focus:border-transparent"
                required
              >
                <option value="">Select incident type</option>
                <option value="tsunamis">Tsunamis</option>
                <option value="storm-surges">Storm Surges</option>
                <option value="high-waves">High Waves</option>
                <option value="swell-surges">Swell Surges</option>
                <option value="coastal-currents">Coastal Currents</option>
                <option value="others">Others</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('citizen.report.description')}
              </label>
              <textarea
                value={reportData.description}
                onChange={(e) => setReportData(prev => ({ ...prev, description: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-ocean focus:border-transparent"
                rows={3}
                placeholder="Describe the incident in detail..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('citizen.report.location')}
              </label>
              <input
                type="text"
                value={reportData.location}
                onChange={(e) => setReportData(prev => ({ ...prev, location: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-ocean focus:border-transparent"
                placeholder="Enter the location of the incident"
                required
              />
              <div className="mt-2 text-right">
                <Button size="sm" variant="outline" type="button" onClick={handleUseCurrentLocation}>
                  Use Current Location
                </Button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('citizen.report.photo')}
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-ocean focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Video Upload
              </label>
              <input
                type="file"
                accept="video/*"
                onChange={handleVideoUpload}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-ocean focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Comments
              </label>
              <textarea
                value={reportData.comments}
                onChange={(e) => setReportData(prev => ({ ...prev, comments: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-ocean focus:border-transparent"
                rows={2}
                placeholder="Add any additional comments..."
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowReportModal(false)}
                disabled={submitting}
              >
                {t('common.actions.cancel')}
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : t('common.actions.submit')}
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </div>
  )
}

export default WeatherPage
