import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import { AttendanceService } from '../services/attendanceService'
import { VehicleService } from '../services/vehicleService'
import { PDFService } from '../services/pdfService'

const DownloadPage = () => {
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [vehicles, setVehicles] = useState([])
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [message, setMessage] = useState({ type: '', text: '' })

  useEffect(() => {
    loadVehicles()
  }, [])

  const loadVehicles = async () => {
    try {
      setLoading(true)
      const vehicleList = await VehicleService.getAllVehicles()
      setVehicles(vehicleList)
    } catch (error) {
      console.error('Error loading vehicles:', error)
      setMessage({ type: 'error', text: 'Failed to load vehicles data' })
    } finally {
      setLoading(false)
    }
  }

  const generatePDF = async () => {
    if (generating) return
    
    try {
      setGenerating(true)
      setMessage({ type: '', text: '' })
      
      // Single day report
      const attendance = await AttendanceService.getAttendanceByDate(selectedDate)
      
      // Generate PDF
      const pdfBlob = await PDFService.generateAttendancePDF(
        attendance,
        selectedDate,
        vehicles
      )
      
      const filename = `${selectedDate}_attendance.pdf`
      
      // Download the PDF
      PDFService.downloadPDF(pdfBlob, filename)
      
      setMessage({ 
        type: 'success', 
        text: `PDF downloaded successfully: ${filename}` 
      })
      
    } catch (error) {
      console.error('Error generating PDF:', error)
      setMessage({ 
        type: 'error', 
        text: 'Failed to generate PDF. Please try again.' 
      })
    } finally {
      setGenerating(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-4">
      {/* Header */}
      <div className="mb-8">
        <Link 
          to="/" 
          className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-4"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Dashboard
        </Link>
        
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800">Download Attendance Report</h1>
          <p className="text-gray-600">Generate daily PDF reports</p>
        </div>
      </div>

      {/* Message Alert */}
      {message.text && (
        <div className={`max-w-md mx-auto mb-6 p-4 rounded-xl ${
          message.type === 'success' ? 'bg-green-50 border border-green-200 text-green-700' :
          message.type === 'error' ? 'bg-red-50 border border-red-200 text-red-700' :
          'bg-blue-50 border border-blue-200 text-blue-700'
        }`}>
          {message.text}
        </div>
      )}

      <div className="max-w-md mx-auto">
        {/* Report Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Daily Attendance Report</h3>
          
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full p-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              max={format(new Date(), 'yyyy-MM-dd')}
            />
          </div>

          {/* Generate Button */}
          <button
            onClick={generatePDF}
            disabled={generating}
            className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-lg"
          >
            {generating ? (
              <>
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-2"></div>
                Generating PDF...
              </>
            ) : (
              <>
                <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download PDF Report
              </>
            )}
          </button>
        </div>

        {/* File Information */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">File Information</h3>
          
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">File Name:</span>
              <span className="font-mono text-sm bg-white px-3 py-1 rounded border">
                {selectedDate}_attendance.pdf
              </span>
            </div>
            
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">Report Type:</span>
              <span className="font-medium">Daily Attendance Report</span>
            </div>
            
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">Total Vehicles:</span>
              <span className="text-xl font-bold text-blue-600">{vehicles.length}</span>
            </div>
            
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">Selected Date:</span>
              <span className="font-medium">
                {new Date(selectedDate).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-6 text-center text-sm text-gray-500">
          <p>PDF will download automatically after generation</p>
          <p className="mt-1">Check your downloads folder</p>
        </div>
      </div>
    </div>
  )
}

export default DownloadPage