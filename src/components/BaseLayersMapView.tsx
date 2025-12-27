import React, { useEffect, useMemo } from 'react'
import L from 'leaflet'
import { MapContainer, TileLayer, Marker, Popup, LayersControl, useMap } from 'react-leaflet'

// Ensure Leaflet default marker icons load correctly in bundlers
// If you already fixed this elsewhere globally, you can remove this block.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
;(delete (L.Icon.Default.prototype as any)._getIconUrl)
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
})

export type LatLngTuple = [number, number]

export interface MapMarker {
  id?: string | number
  position: LatLngTuple
  popup?: React.ReactNode
}

export interface BaseLayersMapViewProps {
  markers: MapMarker[]
  height?: string | number
  className?: string
  defaultCenter?: LatLngTuple
  defaultZoom?: number
}

const FitToMarkers: React.FC<{ positions: LatLngTuple[]; fallbackCenter: LatLngTuple; fallbackZoom: number }>
= ({ positions, fallbackCenter, fallbackZoom }) => {
  const map = useMap()

  useEffect(() => {
    if (positions.length === 0) {
      map.setView(fallbackCenter, fallbackZoom)
      return
    }
    const bounds = L.latLngBounds(positions.map(([lat, lng]) => L.latLng(lat, lng)))
    // Add a small padding for aesthetics
    map.fitBounds(bounds, { padding: [20, 20] })
  }, [map, positions, fallbackCenter, fallbackZoom])

  return null
}

export const BaseLayersMapView: React.FC<BaseLayersMapViewProps> = ({
  markers,
  height = '400px',
  className = '',
  defaultCenter = [20.5937, 78.9629], // India approx center
  defaultZoom = 5,
}) => {
  const positions = useMemo(() => markers.map(m => m.position), [markers])

  return (
    <div className={className} style={{ height, width: '100%' }}>
      <MapContainer
        center={defaultCenter}
        zoom={defaultZoom}
        style={{ height: '100%', width: '100%' }}
      >
        {/* Automatically adjust view to include all markers */}
        <FitToMarkers positions={positions} fallbackCenter={defaultCenter} fallbackZoom={defaultZoom} />

        {/* Base layers toggle control (L.control.layers) via LayersControl */}
        <LayersControl position="topright">
          <LayersControl.BaseLayer checked name="Street (OpenStreetMap)">
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
          </LayersControl.BaseLayer>

          <LayersControl.BaseLayer name="Satellite (Esri World Imagery)">
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              attribution="Tiles &copy; Esri — Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community"
            />
          </LayersControl.BaseLayer>
        </LayersControl>

        {/* Render markers */}
        {markers.map((m, idx) => (
          <Marker key={m.id ?? idx} position={m.position}>
            {m.popup && <Popup>{m.popup}</Popup>}
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}

export default BaseLayersMapView
