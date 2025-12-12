import { createClient } from '@supabase/supabase-js'

// Your actual credentials
const supabaseUrl = 'https://sgqqbypghuuwjvlmrztw.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNncXFieXBnaHV1d2p2bG1yenR3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU1MzIzMTksImV4cCI6MjA4MTEwODMxOX0.39Mp_EWZX2qF6YJihyX-Fs7lChDmenJPyj4aAxkKhrM'


export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Test with actual table
export const testDatabase = async () => {
  try {
    const { data, error } = await supabase
      .from('vehicles')
      .select('count')
      .limit(1)
    
    if (error) throw error
    
    return { 
      success: true, 
      message: `Database connected!` 
    }
  } catch (error) {
    return { 
      success: false, 
      error: error.message 
    }
  }
}