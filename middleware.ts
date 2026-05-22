import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export async function middleware(request: NextRequest) {
    return await updateSession(request)
}

export const config = {
    matcher: [
        /*
         * Cocokkan semua rute request kecuali rute statis berikut:
         * - _next/static (file statis)
         * - _next/image (optimasi gambar)
         * - favicon.ico (ikon favorit)
         * - semua file dengan ekstensi (e.g., .svg, .png, .jpg)
         */
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
}