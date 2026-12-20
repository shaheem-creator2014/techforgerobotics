// Connection to your Supabase project (database + file storage).
// The two values come from Vercel → Settings → Environment Variables:
//   VITE_SUPABASE_URL
//   VITE_SUPABASE_ANON_KEY
// If they are missing, `supabase` is null and the website still works
// with only the built-in content from src/config/site.ts.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Public values (safe to be in the website code — security rules protect the data).
// Vercel environment variables, if set, take priority.
const DEFAULT_SUPABASE_URL = "https://uhniylhsqisalsxpkzfc.supabase.co";
const DEFAULT_SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVobml5bGhzcWlzYWxzeHBremZjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI4OTIwOTgsImV4cCI6MjEwODQ2ODA5OH0.bEoJHFJ3JSmYdcXAJWrgYIbR_aQtwpHF7jXHkQX_enU";

const supabaseUrl =
  (import.meta.env["VITE_SUPABASE_URL"] as string | undefined) || DEFAULT_SUPABASE_URL;
const supabaseAnonKey =
  (import.meta.env["VITE_SUPABASE_ANON_KEY"] as string | undefined) || DEFAULT_SUPABASE_ANON_KEY;

export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

export const MEDIA_BUCKET = "media";
