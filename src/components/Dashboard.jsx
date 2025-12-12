import { useState, useEffect } from 'react'
import { VehicleService } from '../services/vehicleService'
import { AttendanceService } from '../services/attendanceService'
import { Link } from 'react-router-dom'

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalVehicles: 0,
    todayPresent: 0,
    todayAbsent: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      // Get total vehicles
      const vehicles = await VehicleService.getAllVehicles()
      
      // Get today's attendance
      const todayAttendance = await AttendanceService.getTodayAttendance()
      
      setStats({
        totalVehicles: vehicles.length,
        todayPresent: todayAttendance.present.length,
        todayAbsent: todayAttendance.absent.length
      })
    } catch (error) {
      console.error('Error loading stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const dashboardCards = [
    {
      id: 1,
      title: 'Mark Attendance',
      description: 'Take today\'s attendance for all vehicles',
      icon: '📝',
      color: 'bg-gradient-to-br from-blue-500 to-blue-600',
      textColor: 'text-white',
      link: '/mark-attendance'
    },
    
    {
      id: 2,
      title: 'Download PDF',
      description: 'Export attendance as PDF report',
      icon: '📄',
      color: 'bg-gradient-to-br from-purple-500 to-purple-600',
      textColor: 'text-white',
      link: '/download'
    }
  ]

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-4">
      {/* Header */}
      <header className="mb-8 mt-4">
        <div className="flex items-center justify-between">
          <div>
     

            <p className="text-gray-900 text-2xl">
                Namaskar 🙏{" "}
                <span className="text-blue-800 font-bold text-2xl">
                    Joshi Shaaab!!
                </span>
                </p>

            </div>

          
        </div>
        
      </header>
      <div className="text-center mb-8">
            <div className="text-sm text-gray-500">Today</div>
            <div className="text-lg font-semibold text-gray-800">
              {new Date().toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
              })}
            </div>
          </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="text-2xl font-bold text-blue-600">{stats.totalVehicles}</div>
          <div className="text-sm text-gray-500">Total Vehicles</div>
        </div>
        
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="text-2xl font-bold text-green-600">{stats.todayPresent}</div>
          <div className="text-sm text-gray-500">Present Today</div>
        </div>
        
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="text-2xl font-bold text-red-600">{stats.todayAbsent}</div>
          <div className="text-sm text-gray-500">Absent Today</div>
        </div>
      </div>

      {/* Main Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {dashboardCards.map((card) => (
          <Link
            key={card.id}
            to={card.link}
            className={`${card.color} ${card.textColor} rounded-2xl p-6 shadow-lg transform transition-transform hover:scale-[1.02] active:scale-[0.98]`}
          >
            <div className="flex flex-col h-full">
              <div className="text-4xl mb-4">{card.icon}</div>
              <h3 className="text-xl font-bold mb-2">{card.title}</h3>
              <p className="opacity-90 text-sm mb-4">{card.description}</p>
              <div className="mt-auto flex items-center justify-between">
                <span className="text-sm opacity-80">Tap to open →</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      

      {/* Footer Info */}
      <div className="text-center text-gray-500 text-sm">
        <p>Total Attendance Records: {stats.todayPresent + stats.todayAbsent} / {stats.totalVehicles}</p>
        <p className="mt-1">Last updated: Just now</p>
      </div>
    </div>
  )
}

export default Dashboard