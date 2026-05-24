import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import {
    Wallet,
    ArrowUpRight,
    ArrowDownLeft,
    ArrowRight,
    Plus,
    Calendar
} from 'lucide-react'
import { BalanceProvider } from '@/components/balance-context'
import MaskedAmount from '@/components/masked-amount'
import BalanceToggle from '@/components/balance-toggle'
import AddTransactionModal from '@/components/transactions/add-transaction-model'
import MonthlyChart from '@/components/dashboard/monthly-chart'

const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(amount)
}

export default async function DashboardPage() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    // Ambil Data dari Supabase (Parallel Requests)
    const [profileResult, accountsResult, categoriesResult, recentTxResult, monthlyTxResult, chartResult] = await Promise.all([
        supabase.from('profiles').select('full_name').eq('id', user.id).single(),
        supabase.from('accounts').select('id, name, type, color, balance').eq('user_id', user.id).order('name'),
        supabase.from('categories').select('id, name, type').eq('user_id', user.id).order('name'),
        supabase.from('transactions').select('id, amount, type, description, transaction_date, accounts(name), categories(name, icon)').eq('user_id', user.id).order('transaction_date', { ascending: false }).limit(5),
        supabase.from('transactions').select('amount, type').eq('user_id', user.id).gte('transaction_date', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString()),
        supabase.rpc('get_monthly_stats', { year_input: new Date().getFullYear() })
    ])

    console.log('chartResult:', chartResult)
    const profile = profileResult.data
    const accounts = accountsResult.data || []
    const categories = categoriesResult.data || []
    const recentTransactions = recentTxResult.data
    const monthlyTransactions = monthlyTxResult.data
    const monthlyStats = chartResult.data || []

    // Kalkulasi Keuangan
    const totalBalance = accounts?.reduce((sum, acc) => sum + Number(acc.balance), 0) || 0
    let incomeThisMonth = 0, expenseThisMonth = 0
    monthlyTransactions?.forEach(tx => {
        if (tx.type === 'income') incomeThisMonth += Number(tx.amount)
        if (tx.type === 'expense') expenseThisMonth += Number(tx.amount)
    })

    // Map data dari database ke format yang dibutuhkan MonthlyChart
    const chartData = monthlyStats.map((stat: any) => ({
        name: stat.month_name,
        income: Number(stat.income),
        expense: Number(stat.expense)
    }))

    return (
        <BalanceProvider>
            <div className="space-y-8">
                {/* Top Welcome Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                                Selamat datang kembali, {profile?.full_name?.split(' ')[0] || 'User'}!
                            </h1>
                            <p className="text-sm text-gray-500 mt-0.5">Ringkasan kondisi finansialmu hari ini.</p>
                        </div>
                        <div className="hidden sm:block">
                            <BalanceToggle />
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="sm:hidden">
                            <BalanceToggle />
                        </div>
                        <AddTransactionModal accounts={accounts} categories={categories} />
                    </div>
                </div>

                {/* Tampilan Tiga Kartu Utama Keuangan */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                    {/* Card: Saldo Bersih */}
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
                        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                            <Wallet className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider font-semibold">Total Saldo</p>
                            <p className="text-2xl font-bold text-gray-900 mt-0.5">
                                <MaskedAmount amount={totalBalance} />
                            </p>
                        </div>
                    </div>

                    {/* Card: Pemasukan */}
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
                        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                            <ArrowUpRight className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider font-semibold">Pemasukan Bulan Ini</p>
                            <p className="text-2xl font-bold text-emerald-600 mt-0.5">
                                <MaskedAmount amount={incomeThisMonth} />
                            </p>
                        </div>
                    </div>

                    {/* Card: Pengeluaran */}
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
                        <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
                            <ArrowDownLeft className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider font-semibold">Pengeluaran Bulan Ini</p>
                            <p className="text-2xl font-bold text-rose-600 mt-0.5">
                                <MaskedAmount amount={expenseThisMonth} />
                            </p>
                        </div>
                    </div>
                </div>

                {/* Monthly Statistical Chart */}
                <div className="w-full">
                    <MonthlyChart data={chartData} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Bagian Riwayat Transaksi */}
                    <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden h-fit">
                        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
                            <h2 className="font-semibold text-gray-900 tracking-tight">Aktivitas Terakhir</h2>
                            <Link href="/transactions" className="inline-flex items-center text-xs font-semibold text-indigo-600 hover:text-indigo-700 group transition">
                                Lihat semua
                                <ArrowRight className="w-3.5 h-3.5 ml-1 transform group-hover:translate-x-0.5 transition-transform" />
                            </Link>
                        </div>

                        <div className="divide-y divide-gray-50">
                            {recentTransactions && recentTransactions.length > 0 ? (
                                recentTransactions.map((tx: any) => (
                                    <div key={tx.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50/50 transition duration-200">
                                        <div className="flex items-center space-x-4">
                                            <div className={`p-2.5 rounded-xl ${tx.type === 'income' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                                {tx.type === 'income' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-900 leading-tight">{tx.description || tx.categories?.name || 'Transaksi'}</p>
                                                <p className="text-xs text-gray-400 mt-1 flex items-center">
                                                    <span className="font-medium text-gray-500">{tx.accounts?.name}</span>
                                                    <span className="mx-1.5 opacity-30">•</span>
                                                    <Calendar className="w-3 h-3 mr-1 inline opacity-60" />
                                                    {new Date(tx.transaction_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                                                </p>
                                            </div>
                                        </div>
                                        <span className={`text-sm font-bold ${tx.type === 'income' ? 'text-emerald-600' : 'text-gray-900'}`}>
                                            {tx.type === 'income' ? '+' : '-'} <MaskedAmount amount={Number(tx.amount)} />
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <div className="py-12 text-center text-sm text-gray-400">Belum ada transaksi tercatat.</div>
                            )}
                        </div>
                    </div>

                    {/* Card: Daftar Akun/Dompet */}
                    <div className="lg:col-span-1 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden h-fit">
                        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
                            <h2 className="font-semibold text-gray-900 tracking-tight">Rekening Saya</h2>
                            <Link href="/settings" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition">
                                Kelola
                            </Link>
                        </div>
                        <div className="p-4 space-y-3">
                            {accounts && accounts.length > 0 ? (
                                accounts.map((acc: any) => (
                                    <div
                                        key={acc.id}
                                        className="flex items-center justify-between p-3.5 rounded-xl border border-gray-50 hover:border-indigo-100 hover:bg-indigo-50/10 transition-all duration-200 group"
                                    >
                                        <div className="flex items-center space-x-3">
                                            <div
                                                className="w-2.5 h-2.5 rounded-full ring-4 ring-opacity-10"
                                                style={{ backgroundColor: acc.color || '#4f46e5', boxShadow: `0 0 0 4px ${acc.color}15` }}
                                            />
                                            <div>
                                                <p className="text-sm font-semibold text-gray-900 group-hover:text-indigo-900 transition-colors">{acc.name}</p>
                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{acc.type}</p>
                                            </div>
                                        </div>
                                        <p className="text-sm font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
                                            <MaskedAmount amount={Number(acc.balance)} />
                                        </p>
                                    </div>
                                ))
                            ) : (
                                <div className="py-8 text-center text-xs text-gray-400 font-medium italic">Belum ada akun terdaftar.</div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </BalanceProvider>
    )
}