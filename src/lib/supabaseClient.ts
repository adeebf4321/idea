/**
 * Supabase client for client-side authentication.
 *
 * Uses VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY environment variables
 * so that Vite exposes them to the browser bundle.
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    'Supabase auth client: VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is missing. ' +
    'Authentication will not work until these are set in .env.local.'
  );
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder-project.supabase.co', 
  supabaseAnonKey || 'placeholder-anon-key'
);
