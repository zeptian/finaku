import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AddTransactionModal from '@/components/transactions/add-transaction-model'
import { ArrowUpRight, ArrowDownLeft, Calendar } from 'lucide-react'

const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(amount)
}

export default async function TransactionsPage() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    // Ambil data transaksi, data akun, dan kategori secara paralel
    const [txResult, accountsResult, categoriesResult] = await Promise.all([
        supabase
            .from('transactions')
            .select('id, amount, type, description, transaction_date, accounts(name), categories(name)')
            .eq('user_id', user.id)
            .order('transaction_date', { ascending: false }),
        supabase.from('accounts').select('id, name').eq('user_id', user.id),
        supabase.from('categories').select('id, name, type').eq('user_id', user.id)
    ])

    const transactions = txResult.data || []
    const accounts = accountsResult.data || []
    const categories = categoriesResult.data || []

    return (
        <div className="space-y-6 w-full">

            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Riwayat Transaksi</h1>
                    <p className="text-sm text-gray-500 mt-0.5">Semua catatan arus kas masuk dan keluar milikmu.</p>
                </div>


                <AddTransactionModal accounts={accounts} categories={categories} />
            </div>


            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden w-full">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50/70 border-b border-gray-200">
                                <th className="px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Aktivitas</th>
                                <th className="px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Dompet</th>
                                <th className="px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Kategori</th>
                                <th className="px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Tanggal</th>
                                <th className="px-6 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Nominal</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {transactions.length > 0 ? (
                                transactions.map((tx: any) => (
                                    <tr key={tx.id} className="hover:bg-gray-50/40 transition">

                                        <td className="px-6 py-4 flex items-center space-x-3">
                                            <div className={`p-2 rounded-xl ${tx.type === 'income' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                                {tx.type === 'income' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                                            </div>
                                            <span className="text-sm font-medium text-gray-900">
                                                {tx.description || 'Tanpa Catatan'}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {tx.accounts?.name || '-'}
                                        </td>

                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                                {tx.categories?.name || 'Umum'}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4 text-sm text-gray-400 flex-row items-center">
                                            <Calendar className="w-3.5 h-3.5 mr-1 inline text-gray-400" />
                                            {new Date(tx.transaction_date).toLocaleDateString('id-ID', {
                                                day: 'numeric',
                                                month: 'short',
                                                year: 'numeric'
                                            })}
                                        </td>

                                        <td className={`px-6 py-4 text-sm font-semibold text-right ${tx.type === 'income' ? 'text-emerald-600' : 'text-gray-900'}`}>
                                            {tx.type === 'income' ? '+' : '-'} {formatRupiah(Number(tx.amount))}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="py-12 text-center text-sm text-gray-400">
                                        Belum ada riwayat keuangan yang tercatat dalam akun ini.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div >
        </div >
    )
}