import { useState, useEffect } from 'react'
import { supabase, testDatabase } from '../lib/supabaseClient'
import { VehicleService } from '../services/vehicleService'

const TestSupabase = () => {
  const [status, setStatus] = useState('Testing...')
  const [vehicleCount, setVehicleCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const testAll = async () => {
      try {
        // Test connection
        const connResult = await testDatabase()
        
        if (connResult.success) {
          setStatus('✅ Database connected!')
          
          // Get vehicle count
          const vehicles = await VehicleService.getAllVehicles()
          setVehicleCount(vehicles.length)
          
          setStatus(`✅ Database connected! Found ${vehicles.length} vehicles`)
        } else {
          setStatus(`❌ Error: ${connResult.error}`)
        }
      } catch (error) {
        setStatus(`❌ Error: ${error.message}`)
      } finally {
        setLoading(false)
      }
    }

    testAll()
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            {loading ? (
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-green-600"></div>
            ) : (
              <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
              </svg>
            )}
          </div>
          
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Setup Status</h2>
          
          <div className={`p-4 rounded-lg mb-4 ${loading ? 'bg-blue-50' : status.includes('✅') ? 'bg-green-50' : 'bg-red-50'}`}>
            <p className={loading ? 'text-blue-700' : status.includes('✅') ? 'text-green-700' : 'text-red-700'}>
              {status}
            </p>
          </div>
          
          {vehicleCount > 0 && (
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-blue-700 font-medium">
                📊 {vehicleCount} vehicles loaded
              </p>
              <p className="text-blue-600 text-sm mt-1">
                Ready for attendance tracking!
              </p>
            </div>
          )}
        </div>
        
        <div className="space-y-4">
          <h3 className="font-bold text-gray-700">Next Steps:</h3>
          <ol className="list-decimal pl-5 text-gray-600 space-y-2">
            <li className={vehicleCount > 0 ? 'text-green-600 font-medium' : ''}>
              {vehicleCount > 0 ? '✅ Vehicles inserted' : 'Insert vehicle data in Supabase'}
            </li>
            <li>Build main dashboard</li>
            <li>Implement attendance marking</li>
            <li>Add search functionality</li>
            <li>Create reports view</li>
          </ol>
        </div>
        
        {vehicleCount === 0 && (
          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-yellow-700 text-sm">
              ⚠️ No vehicles found. Insert your vehicle list in Supabase SQL Editor.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default TestSupabase