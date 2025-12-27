import React, { useEffect, useRef } from 'react'
import { useMap } from 'react-leaflet'
import L from 'leaflet'

interface Props {
  visible?: boolean
  opacity?: number
}

declare global {
  interface Window {
    __leaflet_velocity_promise?: Promise<void>
  }
}

const loadLeafletVelocity = (): Promise<void> => {
  if ((L as any).velocityLayer) return Promise.resolve()
  if (window.__leaflet_velocity_promise) return window.__leaflet_velocity_promise
  window.__leaflet_velocity_promise = new Promise<void>((resolve, reject) => {
    ;(window as any).L = L
    const script = document.createElement('script')
    script.src = 'https://unpkg.com/leaflet-velocity/dist/leaflet-velocity.min.js'
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Failed to load leaflet-velocity plugin'))
    document.head.appendChild(script)
  })
  return window.__leaflet_velocity_promise
}

export const WindVelocityLayer: React.FC<Props> = ({ visible = true, opacity = 0.9 }) => {
  const map = useMap()
  const layerRef = useRef<any>(null)

  useEffect(() => {
    let cancelled = false
    const addLayer = async () => {
      try {
        await loadLeafletVelocity()
        if (cancelled) return
        const res = await fetch('https://raw.githubusercontent.com/danwild/leaflet-velocity/master/demo/wind-global.json')
        if (!res.ok) throw new Error('Failed to load wind data')
        const data = await res.json()
        if (cancelled) return
        const layer = (L as any).velocityLayer({
          data,
          maxVelocity: 15,
          velocityScale: 0.005,
          particleMultiplier: 1 / 150,
          lineWidth: 2,
          opacity,
          colorScale: ['#0b60ff', '#17cbea', '#21df5a', '#f4e409', '#ff8c00', '#ff2d00']
        })
        layerRef.current = layer
        if (visible) {
          layer.addTo(map)
        }
      } catch {}
    }
    addLayer()
    return () => {
      cancelled = true
      if (layerRef.current) {
        try { map.removeLayer(layerRef.current) } catch {}
        layerRef.current = null
      }
    }
  }, [map, opacity])

  useEffect(() => {
    const layer = layerRef.current
    if (!layer) return
    if (visible) {
      if (!map.hasLayer(layer)) layer.addTo(map)
    } else {
      if (map.hasLayer(layer)) map.removeLayer(layer)
    }
  }, [map, visible])

  return null
}

export default WindVelocityLayer
