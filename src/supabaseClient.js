import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://jgeflnhohrcnxuxalthg.supabase.co'
const supabaseAnonKey = 'sb_publishable_GqkiZA9j7Y678FQXbSpyTw_bBF4lYeU'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)