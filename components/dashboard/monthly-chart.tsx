'use client'

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell
} from 'recharts'
import { useBalanceVisibility } from '@/components/balance-context'

interface MonthlyChartProps {
    data: {
        name: string
        income: number
        expense: number
    }[]
}

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(value)
}

export default function MonthlyChart({ data }: MonthlyChartProps) {
    const { isVisible } = useBalanceVisibility()

    return (
        <div className="w-full bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h3 className="font-bold text-gray-900 tracking-tight">Statistik Bulanan</h3>
                    <p className="text-xs text-gray-500 mt-0.5">Perbandingan pemasukan dan pengeluaran</p>
                </div>
                <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest">
                    <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                        <span className="text-gray-400">Pemasukan</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                        <span className="text-gray-400">Pengeluaran</span>
                    </div>
                </div>
            </div>

            <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={data}
                        margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
                        barGap={10}
                    >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                        <XAxis
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#9ca3af', fontSize: 11, fontWeight: 500 }}
                            dy={10}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#9ca3af', fontSize: 11 }}
                            tickFormatter={(value) => `Rp${value / 1000000}jt`}
                        />
                        <Tooltip
                            cursor={{ fill: '#f8fafc', radius: 12 }}
                            content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                    return (
                                        <div className="bg-white p-4 border border-gray-100 shadow-2xl rounded-2xl animate-in fade-in zoom-in duration-200">
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 text-center">
                                                {payload[0].payload.name}
                                            </p>
                                            <div className="space-y-2">
                                                {payload.map((entry: any) => (
                                                    <div key={entry.name} className="flex items-center justify-between gap-6">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                                                            <span className="text-xs font-medium text-gray-500">{entry.name === 'income' ? 'Masuk' : 'Keluar'}</span>
                                                        </div>
                                                        <span className={`text-xs font-bold ${entry.dataKey === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                                            {isVisible ? formatCurrency(entry.value) : '••••••••'}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )
                                }
                                return null
                            }}
                        />
                        <Bar
                            dataKey="income"
                            fill="#10b981"
                            radius={[6, 6, 0, 0]}
                            barSize={50}
                        />
                        <Bar
                            dataKey="expense"
                            fill="#f43f5e"
                            radius={[6, 6, 0, 0]}
                            barSize={50}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    )
}
