import React, { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Card, CardContent } from '../../components/Card'

interface Dataset {
  datasetID: string
  title: string
  institution: string
  summary: string
  minLongitude: string
  maxLongitude: string
  minLatitude: string
  maxLatitude: string
}

interface SSTRecord {
  time: string
  sst: string
}

export const INCOISPage: React.FC = () => {
  useTranslation()

  // Real-time dataset list
  const [datasets, setDatasets] = useState<Dataset[]>([])
  const DATA_URL = 'https://erddap.incois.gov.in/erddap/tabledap/allDatasets.csv'

  // Real-time SST data
  const [sstRecords, setSstRecords] = useState<SSTRecord[]>([])
  const SST_URL = 'https://erddap.incois.gov.in/erddap/tabledap/noaa_oisst_v2_avhrr_by_time.csv?time,sst[2025-01-01T00:00:00Z][0.0][0.0:360.0][0.0:180.0]'

  useEffect(() => {
    // Fetch INCOIS datasets
    fetch(DATA_URL)
      .then(res => res.text())
      .then(csv => {
        const lines = csv.trim().split('\n')
        if (lines.length < 2) return
        const headers = lines[0].split(',')
        const records = lines.slice(1).map(line => {
          const cols = line.split(',')
          return headers.reduce((obj: any, key, idx) => {
            obj[key] = cols[idx]
            return obj
          }, {})
        })
        setDatasets(records as Dataset[])
      })
      .catch(err => console.error('Failed to load INCOIS datasets:', err))

    // Fetch daily Sea Surface Temperature record(s)
    fetch(SST_URL)
      .then(res => res.text())
      .then(csv => {
        const lines = csv.trim().split('\n')
        if (lines.length < 2) return
        const headers = lines[0].split(',')
        const records = lines.slice(1, 11).map(line => {
          const cols = line.split(',')
          const obj: any = {}
          headers.forEach((key, idx) => {
            obj[key] = cols[idx]
          })
          return obj as SSTRecord
        })
        setSstRecords(records)
      })
      .catch(err => console.error('Failed to load SST data:', err))
  }, [])

  return (
    <div className="min-h-screen bg-primary-foam py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* About INCOIS */}
        <h1 className="text-4xl font-bold text-white mb-6 text-center">
          About INCOIS
        </h1>
        <Card className="mb-10">
          <CardContent className="p-6">
            <p className="text-gray-700 mb-4">
              The Indian National Centre for Ocean Information Services (INCOIS) is an autonomous organization under the
              Ministry of Earth Sciences (MoES), Government of India. It provides timely ocean information and advisory
              services to fishermen, coastal communities, maritime sectors, disaster management authorities, and the research community.
            </p>
            <ul className="list-disc pl-6 text-gray-700 space-y-1 mb-4">
              <li>Indian Tsunami Early Warning Centre (ITEWC) for the Indian Ocean region</li>
              <li>Ocean State Forecasts for safe navigation and coastal operations</li>
              <li>Potential Fishing Zone (PFZ) advisories using satellite and ocean model data</li>
              <li>High wave, swell surge, storm surge and coastal inundation advisories</li>
              <li>Search and Rescue (SAR) support via drift and trajectory models</li>
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm text-gray-600">Headquarters: Hyderabad, India</div>
              <a
                href="https://incois.gov.in/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center px-4 py-2 rounded-lg bg-primary-ocean text-white hover:bg-primary-steel transition-colors"
                title="Visit official INCOIS website"
              >
                Visit Official Website
              </a>
            </div>
          </CardContent>
        </Card>

        {/* Datasets */}
        <h1 className="text-4xl font-bold text-primary-navy mb-6 text-center">
          INCOIS Real-Time Datasets
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {datasets.map((d, idx) => (
            <Card key={idx} className="h-full">
              <CardContent className="p-4">
                <h2 className="text-lg font-semibold text-primary-navy mb-2">{d.title}</h2>
                <p className="text-sm text-gray-600 mb-2">ID: {d.datasetID}</p>
                <p className="text-sm text-gray-600 mb-1">Institution: {d.institution}</p>
                <p className="text-sm text-gray-600 mb-1">Lat: {d.minLatitude} to {d.maxLatitude}</p>
                <p className="text-sm text-gray-600 mb-4">Lon: {d.minLongitude} to {d.maxLongitude}</p>
                <p className="text-sm text-gray-500 line-clamp-3">{d.summary}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* SST */}
        <h1 className="text-3xl font-bold text-primary-navy mb-4 text-center">
          Daily Sea Surface Temperature (NOAA OISST)
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sstRecords.map((r, idx) => (
            <Card key={idx} className="h-full">
              <CardContent className="p-4">
                <p className="text-sm text-gray-600">Time: {r.time}</p>
                <p className="text-sm text-gray-600">SST: {r.sst} °C</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

export default INCOISPage
