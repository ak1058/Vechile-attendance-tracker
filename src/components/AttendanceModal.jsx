import { useState } from 'react'
import { AttendanceService } from '../services/attendanceService'

const AttendanceModal = ({ vehicleNumber, date, currentStatus, onClose, onMarked }) => {
  const [loading, setLoading] = useState(false)
  const [selectedStatus, setSelectedStatus] = useState(currentStatus)

  const handleStatusSelect = async (status) => {
    if (loading) return
    
    setLoading(true)
    setSelectedStatus(status)
    
    try {
      // Save to Supabase
      await AttendanceService.markAttendance(vehicleNumber, status, date)
      
      // Call parent callback
      if (onMarked) {
        onMarked(vehicleNumber, status)
      }
      
      // Close after delay
      setTimeout(() => {
        onClose()
      }, 800)
    } catch (error) {
      console.error('Error saving attendance:', error)
      alert('Failed to save attendance. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl w-full max-w-sm p-6 animate-scale-up">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-20 h-20 mx-auto mb-4 flex items-center justify-center">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
              currentStatus === 'present' ? 'bg-green-100' :
              currentStatus === 'absent' ? 'bg-red-100' : 'bg-blue-100'
            }`}>
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
          </div>
          
          <h2 className="text-xl font-bold text-gray-800">Mark Attendance</h2>
          <p className="text-gray-600 mt-2 text-lg font-mono">{vehicleNumber}</p>
          
          {currentStatus !== 'pending' && (
            <div className={`inline-flex items-center mt-2 px-3 py-1 rounded-full text-sm font-medium ${
              currentStatus === 'present' 
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
            }`}>
              {currentStatus === 'present' ? '✓ Currently Present' : '✗ Currently Absent'}
            </div>
          )}
        </div>

        {/* Status Options */}
        <div className="space-y-3 mb-6">
          <button
            onClick={() => handleStatusSelect('present')}
            disabled={loading && selectedStatus !== 'present'}
            className={`w-full py-4 rounded-xl font-semibold text-lg transition-all flex items-center justify-center ${
              selectedStatus === 'present'
                ? 'bg-green-500 text-white shadow-lg'
                : 'bg-green-100 text-green-700 hover:bg-green-200'
            } ${loading && selectedStatus !== 'present' ? 'opacity-50' : ''}`}
          >
            <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
            {loading && selectedStatus === 'present' ? 'Saving...' : 'Mark as Present'}
          </button>

          <button
            onClick={() => handleStatusSelect('absent')}
            disabled={loading && selectedStatus !== 'absent'}
            className={`w-full py-4 rounded-xl font-semibold text-lg transition-all flex items-center justify-center ${
              selectedStatus === 'absent'
                ? 'bg-red-500 text-white shadow-lg'
                : 'bg-red-100 text-red-700 hover:bg-red-200'
            } ${loading && selectedStatus !== 'absent' ? 'opacity-50' : ''}`}
          >
            <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
            {loading && selectedStatus === 'absent' ? 'Saving...' : 'Mark as Absent'}
          </button>
        </div>

        {/* Info */}
        <div className="text-center text-sm text-gray-500 mb-6">
          <p>Date: {new Date(date).toLocaleDateString('en-IN')}</p>
        </div>

        {/* Cancel Button */}
        <button
          onClick={onClose}
          disabled={loading}
          className="w-full py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-colors disabled:opacity-50"
        >
          Cancel
        </button>

        {/* Loading Indicator */}
        {loading && (
          <div className="text-center mt-4">
            <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <p className="text-sm text-gray-500 mt-2">Saving to database...</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default AttendanceModal