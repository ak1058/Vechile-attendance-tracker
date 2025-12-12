import { supabase } from '../lib/supabaseClient'
import { VehicleService } from './vehicleService'

export const AttendanceService = {
  // Mark attendance for a vehicle
  markAttendance: async (vehicleNumber, status, date = null) => {
    try {
      const attendanceDate = date || new Date().toISOString().split('T')[0]
      
      // First get vehicle id
      const { data: vehicle, error: vehicleError } = await supabase
        .from('vehicles')
        .select('id')
        .eq('vehicle_number', vehicleNumber)
        .single()
      
      if (vehicleError) {
        // If vehicle doesn't exist, create it first
        if (vehicleError.code === 'PGRST116') {
          // Add vehicle first
          const newVehicle = await VehicleService.addVehicle(vehicleNumber)
          
          // Then mark attendance
          const { data, error } = await supabase
            .from('attendance')
            .upsert({
              vehicle_id: newVehicle.id,
              date: attendanceDate,
              status: status,
              marked_at: new Date().toISOString()
            }, {
              onConflict: 'vehicle_id,date',
              ignoreDuplicates: false
            })
            .select()
          
          if (error) throw error
          return data[0]
        }
        throw vehicleError
      }
      
      // Insert or update attendance
      const { data, error } = await supabase
        .from('attendance')
        .upsert({
          vehicle_id: vehicle.id,
          date: attendanceDate,
          status: status,
          marked_at: new Date().toISOString()
        }, {
          onConflict: 'vehicle_id,date',
          ignoreDuplicates: false
        })
        .select()
      
      if (error) throw error
      
      console.log(`Attendance marked: ${vehicleNumber} - ${status} on ${attendanceDate}`)
      return data[0]
      
    } catch (error) {
      console.error('Error marking attendance:', error)
      throw error
    }
  },

  // Get today's attendance
  getTodayAttendance: async () => {
    try {
      const today = new Date().toISOString().split('T')[0]
      
      const { data, error } = await supabase
        .from('attendance')
        .select(`
          status,
          vehicles (vehicle_number)
        `)
        .eq('date', today)
        .order('marked_at', { ascending: false })
      
      if (error) throw error
      
      // Transform data
      const result = { present: [], absent: [] }
      data.forEach(record => {
        if (record.vehicles && record.vehicles.vehicle_number) {
          result[record.status].push(record.vehicles.vehicle_number)
        }
      })
      
      return result
      
    } catch (error) {
      console.error('Error getting today\'s attendance:', error)
      return { present: [], absent: [] }
    }
  },

  // Get attendance by specific date
  getAttendanceByDate: async (date) => {
    try {
      const attendanceDate = date || new Date().toISOString().split('T')[0]
      
      const { data, error } = await supabase
        .from('attendance')
        .select(`
          status,
          vehicles (vehicle_number)
        `)
        .eq('date', attendanceDate)
        .order('marked_at', { ascending: false })
      
      if (error) throw error
      
      const result = { present: [], absent: [] }
      data.forEach(record => {
        if (record.vehicles && record.vehicles.vehicle_number) {
          result[record.status].push(record.vehicles.vehicle_number)
        }
      })
      
      return result
      
    } catch (error) {
      console.error('Error getting attendance by date:', error)
      return { present: [], absent: [] }
    }
  },

  // Get attendance by date range
  // Get attendance for date range (already exists, but make sure it returns correct format)
getAttendanceByDateRange: async (startDate, endDate) => {
  const { data, error } = await supabase
    .from('attendance')
    .select(`
      date,
      status,
      vehicles (vehicle_number)
    `)
    .gte('date', startDate)
    .lte('date', endDate)
  
  if (error) throw error
  
  // Group by date
  const attendanceByDate = {}
  data.forEach(record => {
    const date = record.date
    if (!attendanceByDate[date]) {
      attendanceByDate[date] = {}
    }
    if (record.vehicles && record.vehicles.vehicle_number) {
      attendanceByDate[date][record.vehicles.vehicle_number] = record.status
    }
  })
  
  return attendanceByDate
},

  // Get attendance summary (for charts)
  getAttendanceSummary: async (startDate, endDate) => {
    try {
      const attendance = await AttendanceService.getAttendanceByDateRange(startDate, endDate)
      const vehicles = await VehicleService.getAllVehicles()
      const totalVehicles = vehicles.length
      
      const dates = Object.keys(attendance).sort()
      const summary = dates.map(date => {
        const presentCount = attendance[date].present.length
        const absentCount = attendance[date].absent.length
        
        return {
          date,
          displayDate: new Date(date).toLocaleDateString('en-IN', { 
            day: 'numeric', 
            month: 'short' 
          }),
          present: presentCount,
          absent: absentCount,
          total: totalVehicles,
          percentage: totalVehicles > 0 ? Math.round((presentCount / totalVehicles) * 100) : 0
        }
      })
      
      return summary
      
    } catch (error) {
      console.error('Error getting attendance summary:', error)
      return []
    }
  },

  // Get vehicle's attendance history
  getVehicleAttendanceHistory: async (vehicleNumber, limit = 30) => {
    try {
      // First get vehicle id
      const { data: vehicle, error: vehicleError } = await supabase
        .from('vehicles')
        .select('id')
        .eq('vehicle_number', vehicleNumber)
        .single()
      
      if (vehicleError) throw vehicleError
      
      // Get attendance history
      const { data, error } = await supabase
        .from('attendance')
        .select('date, status, marked_at')
        .eq('vehicle_id', vehicle.id)
        .order('date', { ascending: false })
        .limit(limit)
      
      if (error) throw error
      
      return data
      
    } catch (error) {
      console.error('Error getting vehicle attendance history:', error)
      return []
    }
  },

  // Check if attendance is marked for a vehicle on specific date
  checkAttendance: async (vehicleNumber, date = null) => {
    try {
      const attendanceDate = date || new Date().toISOString().split('T')[0]
      
      const { data, error } = await supabase
        .from('attendance')
        .select(`
          status,
          vehicles!inner(vehicle_number)
        `)
        .eq('vehicles.vehicle_number', vehicleNumber)
        .eq('date', attendanceDate)
        .single()
      
      if (error) {
        if (error.code === 'PGRST116') {
          return null // No attendance marked
        }
        throw error
      }
      
      return data.status
      
    } catch (error) {
      console.error('Error checking attendance:', error)
      return null
    }
  },

  // Delete attendance record
  deleteAttendance: async (vehicleNumber, date) => {
    try {
      // First get vehicle id
      const { data: vehicle, error: vehicleError } = await supabase
        .from('vehicles')
        .select('id')
        .eq('vehicle_number', vehicleNumber)
        .single()
      
      if (vehicleError) throw vehicleError
      
      // Delete attendance
      const { error } = await supabase
        .from('attendance')
        .delete()
        .eq('vehicle_id', vehicle.id)
        .eq('date', date)
      
      if (error) throw error
      
      console.log(`Attendance deleted: ${vehicleNumber} on ${date}`)
      return true
      
    } catch (error) {
      console.error('Error deleting attendance:', error)
      throw error
    }
  },

  // Bulk mark attendance (for multiple vehicles)
  bulkMarkAttendance: async (vehicleNumbers, status, date = null) => {
    try {
      const attendanceDate = date || new Date().toISOString().split('T')[0]
      const results = []
      
      // Get all vehicle ids
      const { data: vehicles, error: vehiclesError } = await supabase
        .from('vehicles')
        .select('id, vehicle_number')
        .in('vehicle_number', vehicleNumbers)
      
      if (vehiclesError) throw vehiclesError
      
      // Prepare attendance records
      const attendanceRecords = vehicles.map(vehicle => ({
        vehicle_id: vehicle.id,
        date: attendanceDate,
        status: status,
        marked_at: new Date().toISOString()
      }))
      
      // Bulk insert
      const { data, error } = await supabase
        .from('attendance')
        .upsert(attendanceRecords, {
          onConflict: 'vehicle_id,date',
          ignoreDuplicates: false
        })
        .select()
      
      if (error) throw error
      
      console.log(`Bulk attendance marked: ${vehicleNumbers.length} vehicles as ${status} on ${attendanceDate}`)
      return data
      
    } catch (error) {
      console.error('Error in bulk marking attendance:', error)
      throw error
    }
  },

  // Get attendance statistics
  getAttendanceStats: async (startDate, endDate) => {
    try {
      const summary = await AttendanceService.getAttendanceSummary(startDate, endDate)
      
      if (summary.length === 0) {
        return {
          totalDays: 0,
          avgAttendance: 0,
          bestDay: { date: '', count: 0 },
          worstDay: { date: '', count: 0 }
        }
      }
      
      let totalPresent = 0
      let bestDay = { date: '', count: 0 }
      let worstDay = { date: '', count: summary[0]?.total || 0 }
      
      summary.forEach(day => {
        totalPresent += day.present
        
        if (day.present > bestDay.count) {
          bestDay = { 
            date: day.displayDate, 
            count: day.present,
            fullDate: day.date
          }
        }
        
        if (day.present < worstDay.count) {
          worstDay = { 
            date: day.displayDate, 
            count: day.present,
            fullDate: day.date
          }
        }
      })
      
      const totalVehicles = summary[0]?.total || 0
      const avgAttendance = summary.length > 0 
        ? Math.round((totalPresent / (summary.length * totalVehicles)) * 100) 
        : 0
      
      return {
        totalDays: summary.length,
        avgAttendance,
        bestDay,
        worstDay,
        totalRecords: totalPresent
      }
      
    } catch (error) {
      console.error('Error getting attendance stats:', error)
      return {
        totalDays: 0,
        avgAttendance: 0,
        bestDay: { date: '', count: 0 },
        worstDay: { date: '', count: 0 }
      }
    }
  },

  // Export attendance data as JSON
  exportAttendanceData: async (startDate, endDate) => {
    try {
      const attendance = await AttendanceService.getAttendanceByDateRange(startDate, endDate)
      const vehicles = await VehicleService.getAllVehicles()
      
      return {
        exportDate: new Date().toISOString(),
        dateRange: { startDate, endDate },
        totalVehicles: vehicles.length,
        vehicles: vehicles,
        attendance: attendance
      }
      
    } catch (error) {
      console.error('Error exporting attendance data:', error)
      throw error
    }
  }
}