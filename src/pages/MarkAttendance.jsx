import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { VehicleService } from '../services/vehicleService'
import { AttendanceService } from '../services/attendanceService'
import AttendanceModal from '../components/AttendanceModal'

const MarkAttendance = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [vehicles, setVehicles] = useState([])
  const [filteredVehicles, setFilteredVehicles] = useState([])
  const [selectedVehicle, setSelectedVehicle] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const [todayAttendance, setTodayAttendance] = useState({ present: [], absent: [] })
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])

  // Load vehicles and today's attendance
  useEffect(() => {
    loadData()
  }, [selectedDate])

  const loadData = async () => {
    try {
      setLoading(true)
      const [allVehicles, attendance] = await Promise.all([
        VehicleService.getAllVehicles(),
        AttendanceService.getAttendanceByDate(selectedDate)
      ])
      
      setVehicles(allVehicles)
      setFilteredVehicles(allVehicles)
      setTodayAttendance(attendance)
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  // Filter vehicles based on search
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredVehicles(vehicles)
    } else {
      const filtered = vehicles.filter(vehicle =>
        vehicle.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredVehicles(filtered)
    }
  }, [searchTerm, vehicles])

  // Handle vehicle click
  const handleVehicleClick = (vehicle) => {
    setSelectedVehicle(vehicle)
    setShowModal(true)
  }

  // Handle attendance marked
  const handleAttendanceMarked = (vehicleNumber, status) => {
    // Update local state immediately
    const newPresent = [...todayAttendance.present]
    const newAbsent = [...todayAttendance.absent]
    
    // Remove from both arrays
    const presentIndex = newPresent.indexOf(vehicleNumber)
    const absentIndex = newAbsent.indexOf(vehicleNumber)
    
    if (presentIndex > -1) newPresent.splice(presentIndex, 1)
    if (absentIndex > -1) newAbsent.splice(absentIndex, 1)
    
    // Add to correct array
    if (status === 'present') {
      newPresent.push(vehicleNumber)
    } else {
      newAbsent.push(vehicleNumber)
    }
    
    setTodayAttendance({
      present: newPresent,
      absent: newAbsent
    })
    
    // Refresh data
    loadData()
  }

  // Get vehicle status
  const getVehicleStatus = (vehicleNumber) => {
    if (todayAttendance.present.includes(vehicleNumber)) return 'present'
    if (todayAttendance.absent.includes(vehicleNumber)) return 'absent'
    return 'pending'
  }

  // Date formatting for display
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  // Date navigation
  const navigateDate = (direction) => {
    const date = new Date(selectedDate)
    date.setDate(date.getDate() + direction)
    setSelectedDate(date.toISOString().split('T')[0])
  }

  // Summary stats
  const totalMarked = todayAttendance.present.length + todayAttendance.absent.length
  const percentage = vehicles.length > 0 ? Math.round((totalMarked / vehicles.length) * 100) : 0

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading vehicles...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-4 pb-20">
      {/* Header */}
      <div className="mb-6">
        <Link 
          to="/" 
          className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-4"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Dashboard
        </Link>
        
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Mark Attendance</h1>
            <p className="text-gray-600">Tap on vehicles to mark as present/absent</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500">Total Vehicles</div>
            <div className="text-xl font-bold text-gray-800">{vehicles.length}</div>
          </div>
        </div>
      </div>

      {/* Date Selector */}
      <div className="bg-white rounded-xl p-4 mb-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => navigateDate(-1)}
            className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          
          <div className="text-center">
            <div className="text-lg font-semibold text-gray-800">{formatDate(selectedDate)}</div>
            <div className="text-sm text-gray-500">
              {selectedDate === new Date().toISOString().split('T')[0] ? '(Today)' : ''}
            </div>
          </div>
          
          <button
            onClick={() => navigateDate(1)}
            className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200"
            disabled={selectedDate === new Date().toISOString().split('T')[0]}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mb-2">
          <div className="flex justify-between text-sm text-gray-600 mb-1">
            <span>Attendance Progress</span>
            <span>{percentage}% ({totalMarked}/{vehicles.length})</span>
          </div>
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-blue-500 to-green-500 transition-all duration-300"
              style={{ width: `${percentage}%` }}
            ></div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4 mt-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{todayAttendance.present.length}</div>
            <div className="text-sm text-gray-500">Present</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">{todayAttendance.absent.length}</div>
            <div className="text-sm text-gray-500">Absent</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{vehicles.length - totalMarked}</div>
            <div className="text-sm text-gray-500">Pending</div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <input
            type="text"
            placeholder="Search vehicle number (MH12AB1234)..."
            className="w-full p-4 pl-12 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Vehicle Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mb-8">
        {filteredVehicles.map((vehicle, index) => {
          const status = getVehicleStatus(vehicle)
          
          return (
            <div
              key={index}
              onClick={() => handleVehicleClick(vehicle)}
              className={`bg-white rounded-xl p-4 border-2 shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer ${
                status === 'present' 
                  ? 'border-green-200 bg-green-50' 
                  : status === 'absent'
                  ? 'border-red-200 bg-red-50'
                  : 'border-gray-200'
              }`}
            >
              <div className="text-center">
                {/* Status Icon */}
                <div className="flex justify-center mb-2">
                  {status === 'present' ? (
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  ) : status === 'absent' ? (
                    <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </div>
                  ) : (
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  )}
                </div>
                
                {/* Vehicle Number */}
                <div className="font-semibold text-gray-800 text-sm break-all">
                  {vehicle}
                </div>
                
                {/* Status Badge */}
                <div className={`text-xs mt-2 px-2 py-1 rounded-full font-medium ${
                  status === 'present'
                    ? 'text-green-700 bg-green-100'
                    : status === 'absent'
                    ? 'text-red-700 bg-red-100'
                    : 'text-blue-700 bg-blue-100'
                }`}>
                  {status === 'present' ? 'Present' : status === 'absent' ? 'Absent' : 'Pending'}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* No Results */}
      {filteredVehicles.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-gray-500">No vehicles found</p>
          <p className="text-gray-400 text-sm">Try a different search term</p>
        </div>
      )}

      {/* Summary Footer */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4">
        <div className="flex justify-between items-center max-w-4xl mx-auto">
          <div className="text-sm text-gray-600">
            Showing {filteredVehicles.length} of {vehicles.length} vehicles
          </div>
          <button
            onClick={loadData}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>
      </div>

      {/* Attendance Modal */}
      {showModal && (
        <AttendanceModal
          vehicleNumber={selectedVehicle}
          date={selectedDate}
          currentStatus={getVehicleStatus(selectedVehicle)}
          onClose={() => setShowModal(false)}
          onMarked={handleAttendanceMarked}
        />
      )}
    </div>
  )
}

export default MarkAttendance