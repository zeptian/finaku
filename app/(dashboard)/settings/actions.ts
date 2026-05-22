'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateProfile(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Sesi berakhir, silakan login kembali.' }

    const fullName = formData.get('full_name') as string
    const currency = formData.get('currency') as string
    const avatarUrl = formData.get('avatar_url') as string

    // Update tabel public.profiles
    const { error: profileError } = await supabase
        .from('profiles')
        .upsert({
            id: user.id,
            full_name: fullName,
            currency: currency
        })

    if (profileError) return { error: profileError.message }

    // Update metadata auth untuk foto profil
    if (avatarUrl) {
        await supabase.auth.updateUser({
            data: { avatar_url: avatarUrl }
        })
    }

    revalidatePath('/settings')
    return { success: 'Profil berhasil diperbarui' }
}

export async function updateSecurity(formData: FormData) {
    const supabase = await createClient()
    const email = formData.get('email') as string
    const password = formData.get('password') as string

    const updates: { email?: string; password?: string } = {}
    if (email) updates.email = email
    if (password) updates.password = password

    const { error } = await supabase.auth.updateUser(updates)
    if (error) return { error: error.message }

    revalidatePath('/settings')
    return { success: 'Keamanan berhasil diperbarui' }
}

export async function createAccount(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Sesi berakhir, silakan login kembali.' }

    const name = formData.get('name') as string
    const type = formData.get('type') as string
    const balance = Number(formData.get('balance') || 0)
    const color = formData.get('color') as string

    const { error } = await supabase.from('accounts').insert({
        user_id: user.id,
        name,
        type,
        balance,
        color
    })

    if (error) return { error: error.message }

    revalidatePath('/settings')
    revalidatePath('/dashboard')
    return { success: 'Rekening berhasil ditambahkan' }
}

export async function createCategory(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Sesi berakhir, silakan login kembali.' }

    const name = formData.get('name') as string
    const type = formData.get('type') as string
    const icon = formData.get('icon') as string

    const { error } = await supabase.from('categories').insert({
        user_id: user.id,
        name,
        type,
        icon
    })

    if (error) return { error: error.message }

    revalidatePath('/settings')
    return { success: 'Kategori berhasil ditambahkan' }
}