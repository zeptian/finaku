'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export async function login(formData: FormData) {
    const supabase = await createClient()

    const email = formData.get('email') as string
    const password = formData.get('password') as string

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
    })

    if (error) {
        return redirect(`/login?error=${encodeURIComponent(error.message)}`)
    }

    revalidatePath('/', 'layout')
    redirect('/dashboard')
}

export async function signup(formData: FormData) {
    const supabase = await createClient()

    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const fullName = formData.get('fullName') as string

    const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            // Data ini akan otomatis masuk ke public.profiles via Trigger SQL yang kita buat
            data: {
                full_name: fullName,
            },
        },
    })

    if (error) {
        return redirect(`/register?error=${encodeURIComponent(error.message)}`)
    }

    // Sukses mendaftar (bisa diarahkan ke info cek email atau langsung masuk tergantung setelan Supabase)
    return redirect('/login?message=Registrasi berhasil! Silakan cek email Anda atau langsung login.')
}

export async function logout() {
    const supabase = await createClient()

    const { error } = await supabase.auth.signOut()

    if (!error) {
        revalidatePath('/', 'layout')
        redirect('/login')
    }
}