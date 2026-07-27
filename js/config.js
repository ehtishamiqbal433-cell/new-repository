// Fill these in from your Supabase project: Settings -> API
const SUPABASE_URL = 'https://oyvpwtvgefcdpsebcxre.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im95dnB3dHZnZWZjZHBzZWJjeHJlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE5MDA1NjAsImV4cCI6MjA5NzQ3NjU2MH0.EF1bhpxAf1iDr3qrdak6xNETxV2TXyzK9Owfopknu-8';

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Helper: record an activity entry for the current user (owner-only to read later)
async function logActivity(action, details = {}) {
  const { data: userData } = await supabaseClient.auth.getUser();
  if (!userData?.user) return;
  await supabaseClient.from('activity_log').insert({
    user_id: userData.user.id,
    action,
    details
  });
}

// Helper: fetch the logged-in user's profile row (role/status/etc.)
async function getMyProfile() {
  const { data: userData } = await supabaseClient.auth.getUser();
  if (!userData?.user) return null;
  const { data, error } = await supabaseClient
    .from('profiles')
    .select('*')
    .eq('id', userData.user.id)
    .single();
  if (error) return null;
  return data;
}