import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "").trim();
const supabaseServiceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || "").trim();

if (!supabaseUrl || !supabaseServiceKey || !supabaseUrl.startsWith('http')) {
  console.warn("Supabase credentials missing or invalid in server environment. API will use mock data.");
}

export const supabase = (supabaseUrl && supabaseUrl.startsWith('http') && supabaseServiceKey) 
  ? createClient(supabaseUrl, supabaseServiceKey) 
  : null;
