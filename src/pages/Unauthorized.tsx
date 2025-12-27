import React from 'react'
import { Link } from 'react-router-dom'

const Unauthorized: React.FC = () => {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center p-8 rounded-2xl bg-white/70 backdrop-blur border border-white/40 shadow">
        <h1 className="text-3xl font-bold text-primary-navy mb-2">Unauthorized</h1>
        <p className="text-gray-700 mb-6">You do not have permission to view this page.</p>
        <div className="flex items-center justify-center gap-3">
          <Link to="/" className="btn-primary">Go Home</Link>
          <Link to="/login" className="px-4 py-2 rounded-full text-sm font-medium transition-colors text-white bg-primary-navy hover:bg-primary-steel">Login</Link>
        </div>
      </div>
    </div>
  )
}

export default Unauthorized
