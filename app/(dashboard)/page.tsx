import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Plus, Wallet, AlertCircle } from 'lucide-react'
import { format, startOfMonth as dfnsStartOfMonth } from 'date-fns'
import { id } from 'date-fns/locale'

const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(amount)
}

export default async function BudgetsPage() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    // 1. Ambil data budget beserta kategorinya
    const { data: budgets, error: budgetsError } = await supabase
        .from('budgets')
        .select('*, categories(name, icon)')
        .eq('user_id', user.id)

    if (budgetsError) {
        console.error('Error fetching budgets:', budgetsError)
        return <p className="text-red-500">Error loading budgets: {budgetsError.message}</p>
    }

    // 2. Ambil total pengeluaran per kategori bulan ini
    // Menggunakan date-fns untuk mendapatkan awal bulan dan format sebagai string YYYY-MM-DD
    const startOfMonth = format(dfnsStartOfMonth(new Date()), 'yyyy-MM-dd');

    const { data: expenses, error: expensesError } = await supabase
        .from('transactions')
        .select('category_id, amount')
        .eq('user_id', user.id) // Penting: Filter berdasarkan user_id
        .eq('type', 'expense')
        .gte('transaction_date', startOfMonth)

    if (expensesError) {
        console.error('Error fetching expenses:', expensesError)
        return <p className="text-red-500">Error loading expenses: {expensesError.message}</p>
    }

    // Helper untuk menghitung total pengeluaran per kategori
    const getSpentAmount = (categoryId: string) => {
        return expenses
            ?.filter((t) => t.category_id === categoryId)
            .reduce((sum, t) => sum + Number(t.amount), 0) || 0
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Anggaran</h1>
                    <p className="text-sm text-gray-500">
                        Pantau batas pengeluaran Anda di bulan {format(new Date(), 'MMMM yyyy', { locale: id })}
                    </p>
                </div>
                <button className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors text-sm font-medium">
                    <Plus className="w-4 h-4" />
                    Tambah Anggaran
                </button>
            </div>

            {budgets && budgets.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {budgets.map((budget) => {
                        const spent = getSpentAmount(budget.category_id)
                        const budgetAmount = Number(budget.amount) // Pastikan amount adalah number
                        const percentage = Math.min((spent / budgetAmount) * 100, 100)
                        const isOverBudget = spent > budgetAmount

                        return (
                            <div key={budget.id} className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-gray-50 rounded-lg text-xl">
                                            {/* Asumsi categories.icon menyimpan string emoji atau nama icon */}
                                            {budget.categories?.icon || '💰'} {/* Handle potential null categories */}
                                        </div>
                                        <h3 className="font-semibold text-gray-900">{budget.categories?.name}</h3>
                                    </div>
                                    {isOverBudget && <AlertCircle className="w-5 h-5 text-red-500" />}
                                </div>

                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm text-gray-600">
                                        <span>Terpakai</span>
                                        <span className="font-medium text-gray-900">
                                            {formatRupiah(spent)} / {formatRupiah(budgetAmount)}
                                        </span>
                                    </div>

                                    {/* Progress Bar */}
                                    <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all duration-500 ${isOverBudget ? 'bg-red-500' : 'bg-blue-600'}`}
                                            style={{ width: `${percentage}%` }}
                                        />
                                    </div>

                                    <div className="flex justify-between items-center pt-2">
                                        <p className={`text-xs font-medium ${isOverBudget ? 'text-red-500' : 'text-gray-500'}`}>
                                            {isOverBudget
                                                ? `Melebihi ${formatRupiah(spent - budgetAmount)}`
                                                : `Sisa ${formatRupiah(budgetAmount - spent)}`
                                            }
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-20 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                    <Wallet className="w-12 h-12 text-gray-300 mb-4" />
                    <p className="text-gray-500">Belum ada anggaran yang diatur.</p>
                </div>
            )}
        </div>
    )
}