import React from 'react'

// Simple Instagram Reels embed wall. Public reels only.
// To customize: replace the defaultReels array with valid public reel URLs
// or pass a reelUrls prop with your own URLs.
// Note: Embeds depend on Instagram availability and CORS. Public posts are required.

export interface InstagramReelsEmbedProps {
  reelUrls?: string[]
}

const defaultReels: string[] = [
  'https://www.instagram.com/reel/DFYNS6Ct7hI/?igsh=cmVhZXVkcTVodnY2',
  'https://www.instagram.com/reel/DMvUKTnhYGB/?igsh=cW5hN3QzajBrYXZu',
  'https://www.instagram.com/reel/Cl85Ib8j_lA/?igsh=NWZ5MjdyZTlwdHM3'
]

const getEmbed = (url: string): { src: string; provider: 'instagram' | 'youtube' | 'twitter' | 'unknown'; id?: string; url?: string } => {
  try {
    const u = new URL(url)
    const host = u.hostname.toLowerCase()
    const pathParts = u.pathname.split('/').filter(Boolean)

    // Instagram reel/post embed
    if (host.includes('instagram.com')) {
      const type = pathParts[0] // reel | p | tv
      const id = pathParts[1]
      if ((type === 'reel' || type === 'p' || type === 'tv') && id) {
        return { src: `https://www.instagram.com/${type}/${id}/embed`, provider: 'instagram', url }
      }
    }

    // YouTube (youtu.be short)
    if (host === 'youtu.be') {
      const id = pathParts[0]
      if (id) return { src: `https://www.youtube.com/embed/${id}`, provider: 'youtube', url }
    }

    // YouTube (watch or shorts)
    if (host.includes('youtube.com')) {
      if (u.pathname.startsWith('/watch')) {
        const id = u.searchParams.get('v')
        if (id) return { src: `https://www.youtube.com/embed/${id}`, provider: 'youtube', url }
      }
      if (u.pathname.startsWith('/shorts/')) {
        const id = pathParts[1]
        if (id) return { src: `https://www.youtube.com/embed/${id}`, provider: 'youtube', url }
      }
    }

    // X (Twitter) status
    if (host.includes('x.com') || host.includes('twitter.com')) {
      const statusIdx = pathParts.findIndex(p => p === 'status')
      const id = statusIdx >= 0 ? pathParts[statusIdx + 1] : undefined
      if (id) return { src: '', provider: 'twitter', id, url }
    }
  } catch {}
  return { src: '', provider: 'unknown', url }
}

const TwitterEmbed: React.FC<{ tweetId: string }> = ({ tweetId }) => {
  const ref = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    let isMounted = true
    const loadTwitter = () => new Promise<void>((resolve) => {
      const w = window as any
      if (w.twttr && w.twttr.widgets) return resolve()
      const scriptId = 'twitter-wjs'
      if (document.getElementById(scriptId)) return resolve()
      const s = document.createElement('script')
      s.id = scriptId
      s.async = true
      s.src = 'https://platform.twitter.com/widgets.js'
      s.onload = () => resolve()
      document.body.appendChild(s)
    })

    loadTwitter().then(() => {
      if (!isMounted || !ref.current) return
      const w = window as any
      if (w.twttr && w.twttr.widgets) {
        w.twttr.widgets.createTweet(tweetId, ref.current, {
          align: 'center',
          conversation: 'none'
        })
      }
    })
    return () => {
      isMounted = false
      if (ref.current) ref.current.innerHTML = ''
    }
  }, [tweetId])
  return <div ref={ref} />
}

const InstagramReelsEmbed: React.FC<InstagramReelsEmbedProps> = ({ reelUrls }) => {
  const urls = (reelUrls && reelUrls.length > 0 ? reelUrls : defaultReels).filter(Boolean)

  if (!urls.length) {
    return (
      <div className="text-sm text-gray-600">
        No reels configured. Provide public Instagram reel links to display embeds.
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {urls.map((url) => {
        const info = getEmbed(url)
        const aspect = info.provider === 'youtube' ? 'aspect-video' : 'aspect-[9/16]'
        const title = info.provider === 'youtube' ? 'YouTube Video' : 'Instagram Reel'
        return (
          <div key={url} className="rounded-xl overflow-hidden border border-gray-200 bg-white">
            {info.provider === 'twitter' && info.id ? (
              <div className="p-2">
                <TwitterEmbed tweetId={info.id} />
              </div>
            ) : info.src ? (
              <iframe
                src={info.src}
                title={title}
                className={`w-full ${aspect}`}
                frameBorder={0}
                scrolling="no"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                loading="lazy"
              />
            ) : (
              <div className="p-4 text-sm text-gray-600">
                Unable to embed this link. <a className="text-primary-ocean underline" href={url} target="_blank" rel="noopener noreferrer">Open directly</a>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

export default InstagramReelsEmbed
