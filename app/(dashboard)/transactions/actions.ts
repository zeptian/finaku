'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createTransaction(formData: FormData) {
    const supabase = await createClient()

    // 1. Ambil data user yang sedang aktif
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('User tidak terautentikasi')

    const amount = Number(formData.get('amount'))
    const type = formData.get('type') as 'income' | 'expense'
    const account_id = formData.get('account_id') as string
    const category_id = formData.get('category_id') as string
    const description = formData.get('description') as string
    const transaction_date = formData.get('transaction_date') as string

    // 2. Simpan transaksi baru ke database
    const { error: txError } = await supabase.from('transactions').insert({
        user_id: user.id,
        account_id,
        category_id: category_id || null,
        amount,
        type,
        description,
        transaction_date: transaction_date ? new Date(transaction_date).toISOString() : new Date().toISOString(),
    })

    if (txError) throw new Error(txError.message)

    // 3. Update Saldo Akun/Dompet secara otomatis
    // Jika pemasukan -> saldo bertambah. Jika pengeluaran -> saldo berkurang.
    const balanceAdjustment = type === 'income' ? amount : -amount

    const { error: accError } = await supabase.rpc('increment_account_balance', {
        acc_id: account_id,
        adjustment: balanceAdjustment
    })

    // Catatan: Jika rpc() di atas error, pastikan kamu sudah menjalankan fungsi SQL Increment di bagian bawah artikel ini.

    revalidatePath('/dashboard')
    revalidatePath('/transactions')
}