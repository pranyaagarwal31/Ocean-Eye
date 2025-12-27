import React, { useMemo, useState, useEffect } from 'react'
import { Button } from '../../components/Button'

const templates = [
  {
    id: 'all',
    label: 'All Hazards (India)',
    q: 'India (tsunami OR "storm surge" OR "high waves" OR cyclone OR "coastal flooding")',
  },
  { id: 'tsunami', label: 'Tsunami (India)', q: 'India tsunami' },
  { id: 'waves', label: 'High Waves (India)', q: 'India "high waves" OR "rough sea"' },
  { id: 'cyclone', label: 'Cyclone/Storm Surge', q: 'India cyclone OR "storm surge"' },
]



const newsUrl = (q: string) => `https://news.google.com/search?q=${encodeURIComponent(q)}&hl=en-IN&gl=IN&ceid=IN%3Aen`


const tweetUrls: string[] = [
  'https://x.com/GlobalBreaking4/status/1951037928576274670?t=5wgkkfMh59AOEnw2A4jqig&s=08',
  'https://x.com/cliQIndiaMedia/status/1774988133081166027?t=YFPvyV85qY7BnLZjvdX79A&s=08',
  'https://x.com/CycloneAnalyser/status/1970261415132045516?t=Fsc_6vqDL2-0XxkrH4cSGg&s=08'
]

const getTweetIdFromUrl = (url: string): string => {
  try {
    const u = new URL(url)
    const parts = u.pathname.split('/').filter(Boolean)
    const idx = parts.findIndex(p => p === 'status')
    return idx >= 0 ? (parts[idx + 1] || '') : ''
  } catch {
    return ''
  }
}

const TwitterEmbed: React.FC<{ tweetId: string }> = ({ tweetId }) => {
  const ref = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    let mounted = true
    const ensureScript = () =>
      new Promise<void>((resolve) => {
        const w = window as any
        if (w.twttr && w.twttr.widgets) return resolve()
        const id = 'twitter-wjs'
        if (document.getElementById(id)) return resolve()
        const s = document.createElement('script')
        s.id = id
        s.async = true
        s.src = 'https://platform.twitter.com/widgets.js'
        s.onload = () => resolve()
        document.body.appendChild(s)
      })
    ensureScript().then(() => {
      if (!mounted || !ref.current) return
      const w = window as any
      if (w.twttr && w.twttr.widgets) {
        w.twttr.widgets.createTweet(tweetId, ref.current, { align: 'center', conversation: 'none' })
      }
    })
    return () => { mounted = false; if (ref.current) ref.current.innerHTML = '' }
  }, [tweetId])
  return <div ref={ref} />
}

export const HeadlinesPanel: React.FC = () => {
  const [id, setId] = useState('all')
  const q = useMemo(() => templates.find(t => t.id === id)?.q || templates[0].q, [id])
  
  // Load custom tweet URLs from public/tweets.json if present
  const [tweetList, setTweetList] = useState<string[]>([])
  useEffect(() => {
    fetch('/tweets.json', { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then((arr: string[]) => { if (Array.isArray(arr)) setTweetList(arr.filter(Boolean)) })
      .catch(() => {})
  }, [])

  const activeTweetUrls = tweetList.length > 0 ? tweetList : tweetUrls

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {templates.map((t) => (
          <Button key={t.id} variant={t.id === id ? 'primary' : 'outline'} onClick={() => setId(t.id)}>
            {t.label}
          </Button>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <Button variant="outline" onClick={() => window.open(newsUrl(q), '_blank', 'noopener,noreferrer')}>Open Google News</Button>
        <Button variant="outline" onClick={() => window.open('https://mausam.imd.gov.in', '_blank', 'noopener,noreferrer')}>Open IMD Mausam</Button>
        <Button variant="outline" onClick={() => window.open('https://incois.gov.in', '_blank', 'noopener,noreferrer')}>Open INCOIS</Button>
      </div>

      <div className="text-xs text-gray-500">These open authoritative news and portals with relevant filters for Indian ocean hazards.</div>

      {/* Trending Headlines (Tweets embedded) */}
      <div className="mt-4">
        <div className="mb-2 text-sm font-semibold text-primary-navy">Trending Headlines</div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeTweetUrls
            .filter(u => /^(https?:\/\/)?(x\.com|twitter\.com)\//i.test(u))
            .map((u) => {
              const id = getTweetIdFromUrl(u)
              return (
                <div key={u} className="rounded-lg border border-gray-200 bg-white p-2">
                  {id ? <TwitterEmbed tweetId={id} /> : <div className="text-sm text-gray-600 break-all">{u}</div>}
                </div>
              )
            })}
        </div>
      </div>

          </div>
  )
}

export default HeadlinesPanel
