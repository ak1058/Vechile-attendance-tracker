import { supabase } from '../lib/supabaseClient'

export const VehicleService = {
  // Get all vehicles
  getAllVehicles: async () => {
    const { data, error } = await supabase
      .from('vehicles')
      .select('*')
      .order('vehicle_number')
    
    if (error) {
      console.error('Error fetching vehicles:', error)
      throw error
    }
    
    return data.map(v => v.vehicle_number)
  },

  // Search vehicles
  searchVehicles: async (searchTerm) => {
    const { data, error } = await supabase
      .from('vehicles')
      .select('vehicle_number')
      .ilike('vehicle_number', `%${searchTerm}%`)
      .order('vehicle_number')
      .limit(50)
    
    if (error) {
      console.error('Error searching vehicles:', error)
      throw error
    }
    
    return data.map(v => v.vehicle_number)
  },

  // Add new vehicle
  addVehicle: async (vehicleNumber) => {
    const { data, error } = await supabase
      .from('vehicles')
      .insert([{ vehicle_number: vehicleNumber }])
      .select()
    
    if (error) {
      console.error('Error adding vehicle:', error)
      throw error
    }
    
    return data[0]
  }
}