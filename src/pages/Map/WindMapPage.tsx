import React, { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Minimal sample wind data in the format expected by Leaflet-Velocity
// 6x6 grid over a bbox covering part of India
const windData: any = {
  data: [
    {
      header: {
        parameterCategory: 2,
        parameterCategoryName: 'Momentum',
        parameterNumber: 2,
        parameterNumberName: 'eastward_wind',
        parameterUnit: 'm.s-1',
        refTime: '2023-01-01 00:00:00',
        la1: 30, // north latitude start
        lo1: 70, // west longitude start
        la2: 15, // south latitude end
        lo2: 85, // east longitude end
        nx: 6,
        ny: 6,
        dx: 3,
        dy: 3,
        gridDefinitionTemplate: 0
      },
      // 6 x 6 = 36 values
      data: [
        2, 2, 3, 3, 4, 4,
        2, 2, 3, 3, 4, 4,
        2, 2, 3, 3, 4, 4,
        3, 3, 4, 4, 5, 5,
        3, 3, 4, 4, 5, 5,
        4, 4, 5, 5, 6, 6
      ]
    },
    {
      header: {
        parameterCategory: 2,
        parameterCategoryName: 'Momentum',
        parameterNumber: 3,
        parameterNumberName: 'northward_wind',
        parameterUnit: 'm.s-1',
        refTime: '2023-01-01 00:00:00',
        la1: 30,
        lo1: 70,
        la2: 15,
        lo2: 85,
        nx: 6,
        ny: 6,
        dx: 3,
        dy: 3,
        gridDefinitionTemplate: 0
      },
      data: [
        0.5, 0.3, 0.2, 0.1, -0.1, -0.2,
        0.6, 0.4, 0.3, 0.1, -0.1, -0.3,
        0.6, 0.5, 0.3, 0.2, 0, -0.2,
        0.7, 0.5, 0.4, 0.2, 0, -0.2,
        0.8, 0.6, 0.5, 0.3, 0.1, -0.1,
        1.0, 0.8, 0.6, 0.4, 0.2, 0
      ]
    }
  ]
}

const WindMapPage: React.FC = () => {
  const mapElRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)

  useEffect(() => {
    let destroyed = false
    const init = async () => {
      // Load leaflet-velocity dynamically (side-effect import registers L.velocityLayer)
      // @ts-ignore - no types available
      await import('leaflet-velocity')

      if (!mapElRef.current || destroyed) return

      // Base layers
      const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      })
      const esri = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
        }
      )

      const map = L.map(mapElRef.current, {
        center: [20.5937, 78.9629],
        zoom: 5,
        layers: [osm],
        zoomControl: true
      })
      mapRef.current = map

      // Wind velocity overlay
      const velocityLayer = (L as any).velocityLayer({
        data: windData,
        maxVelocity: 10,
        velocityScale: 0.005, // Particle velocity scale
        colorScale: ['#00ffff', '#00bfff', '#0099ff', '#0066ff', '#0044ff'],
        lineWidth: 2,
        displayValues: true,
        displayOptions: {
          position: 'bottomleft',
          emptyString: 'No wind data'
        }
      })

      // Layer control
      L.control.layers(
        {
          'OpenStreetMap': osm,
          'Esri World Imagery': esri
        },
        {
          'Wind': velocityLayer
        },
        { collapsed: false }
      ).addTo(map)

      // Add overlay by default
      velocityLayer.addTo(map)
    }

    init()

    return () => {
      destroyed = true
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
  }, [])

  return (
    <div className="w-screen h-screen">
      <div ref={mapElRef} style={{ width: '100vw', height: '100vh' }} />
    </div>
  )
}

export default WindMapPage
