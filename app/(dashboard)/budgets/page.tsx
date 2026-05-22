import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Wallet, AlertCircle } from 'lucide-react'
import { format, startOfMonth } from 'date-fns'
import { id as localeID } from 'date-fns/locale'
import AddBudgetModal from './add-budget-modal'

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
        return <p className="text-red-500 p-6">Gagal memuat data anggaran.</p>
    }

    // 2. Ambil pengeluaran bulan ini untuk kalkulasi "terpakai"
    const firstDayOfMonth = format(startOfMonth(new Date()), 'yyyy-MM-dd')

    const { data: transactions } = await supabase
        .from('transactions')
        .select('category_id, amount')
        .eq('user_id', user.id)
        .eq('type', 'expense')
        .gte('transaction_date', firstDayOfMonth)

    // 3. Ambil kategori pengeluaran untuk dropdown di modal
    const { data: categories } = await supabase
        .from('categories')
        .select('id, name, icon')
        .eq('user_id', user.id)
        .eq('type', 'expense')
        .order('name')

    // Helper untuk menghitung total terpakai per kategori
    const getSpentAmount = (categoryId: string) => {
        return transactions
            ?.filter((t) => t.category_id === categoryId)
            .reduce((sum, t) => sum + Number(t.amount), 0) || 0
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Anggaran</h1>
                    <p className="text-sm text-gray-500">
                        Batas pengeluaran Anda di {format(new Date(), 'MMMM yyyy', { locale: localeID })}
                    </p>
                </div>
                <AddBudgetModal categories={categories || []} />
            </div>

            {budgets && budgets.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {budgets.map((budget) => {
                        const spent = getSpentAmount(budget.category_id)
                        const limit = Number(budget.amount)
                        const percentage = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0
                        const isOverBudget = spent > limit

                        return (
                            <div key={budget.id} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl text-xl leading-none shadow-sm">
                                            {budget.categories?.icon || '💰'}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-gray-900">{budget.categories?.name}</h3>
                                            <p className="text-xs text-gray-400 capitalize">{budget.period_type}</p>
                                        </div>
                                    </div>
                                    {isOverBudget && (
                                        <div className="p-1 bg-rose-50 rounded-full">
                                            <AlertCircle className="w-5 h-5 text-rose-500" />
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-3">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">Terpakai</span>
                                        <span className="font-semibold text-gray-900">
                                            {formatRupiah(spent)} <span className="text-gray-300 font-normal">/</span> {formatRupiah(limit)}
                                        </span>
                                    </div>

                                    <div className="w-full bg-gray-100 rounded-full h-2">
                                        <div
                                            className={`h-full rounded-full transition-all duration-700 ${isOverBudget ? 'bg-rose-500' : 'bg-indigo-600'
                                                }`}
                                            style={{ width: `${percentage}%` }}
                                        />
                                    </div>

                                    <div className="pt-1">
                                        <p className={`text-xs font-medium px-2 py-1 rounded-md inline-block ${isOverBudget ? 'bg-rose-50 text-rose-600' : 'bg-gray-50 text-gray-600'
                                            }`}>
                                            {isOverBudget
                                                ? `Melebihi batas ${formatRupiah(spent - limit)}`
                                                : `Sisa saldo ${formatRupiah(limit - spent)}`
                                            }
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                    <Wallet className="w-12 h-12 text-gray-300 mb-4" />
                    <p className="text-gray-500 font-medium">Belum ada anggaran yang diatur.</p>
                    <p className="text-sm text-gray-400">Buat anggaran untuk mengontrol pengeluaranmu.</p>
                </div>
            )}
        </div>
    )
}
