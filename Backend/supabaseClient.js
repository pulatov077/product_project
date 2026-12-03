// Supabase client helper (ready for migration from MongoDB)
// Install dependency when switching to Supabase: npm install @supabase/supabase-js

let supabaseClient = null;

function getSupabaseClient() {
    if (supabaseClient) return supabaseClient;

    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !key) {
        throw new Error('SUPABASE_URL va SUPABASE_SERVICE_ROLE_KEY .env faylida sozlanmagan');
    }

    const { createClient } = require('@supabase/supabase-js');
    supabaseClient = createClient(url, key, {
        auth: {
            autoRefreshToken: false,
            persistSession: false
        }
    });

    return supabaseClient;
}

module.exports = { getSupabaseClient };
