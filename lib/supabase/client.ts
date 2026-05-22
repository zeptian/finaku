import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
    // Membuat client yang berjalan di browser memanfaatkan variabel lingkungan publik
    return createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
}