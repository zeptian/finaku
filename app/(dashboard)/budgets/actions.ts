'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createBudget(formData: FormData) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Sesi berakhir, silakan login kembali.' }

    const category_id = formData.get('category_id')?.toString()
    const amount = Number(formData.get('amount') || 0)
    const period_type = formData.get('period_type')?.toString()
    const start_date = formData.get('start_date')?.toString()

    if (!category_id || !amount || !period_type || !start_date) {
        return { error: 'Semua kolom harus diisi dengan benar.' }
    }

    const { error } = await supabase.from('budgets').insert({
        user_id: user.id,
        category_id,
        amount,
        period_type,
        start_date,
    })

    if (error) return { error: error.message }

    revalidatePath('/budgets')
    return { success: true }
}