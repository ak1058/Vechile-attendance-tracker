import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import SplashScreen from './components/SplashScreen'
import Dashboard from './components/Dashboard'
import MarkAttendance from './pages/MarkAttendance'
import StatsPage from './pages/StatsPage'
import DownloadPage from './pages/DownloadPage'
import './App.css'

function App() {
  const [showSplash, setShowSplash] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false)
    }, 2500)

    return () => clearTimeout(timer)
  }, [])

  if (showSplash) {
    return <SplashScreen />
  }

  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-gray-100">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/mark-attendance" element={<MarkAttendance />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route path="/download" element={<DownloadPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App