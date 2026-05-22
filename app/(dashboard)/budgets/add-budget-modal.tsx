'use client'

import { useState } from 'react'
import { Plus, X, Loader2 } from 'lucide-react'
import { createBudget } from './actions'

interface Category {
    id: string
    name: string
    icon: string | null
}

export default function AddBudgetModal({ categories }: { categories: Category[] }) {
    const [isOpen, setIsOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setIsLoading(true)
        setError(null)

        const formData = new FormData(e.currentTarget)
        const result = await createBudget(formData)

        if (result?.error) {
            setError(result.error)
            setIsLoading(false)
        } else {
            setIsOpen(false)
            setIsLoading(false)
            e.currentTarget.reset()
        }
    }

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl hover:bg-indigo-700 transition-all text-sm font-semibold shadow-md shadow-indigo-100"
            >
                <Plus className="w-4 h-4" />
                Tambah Anggaran
            </button>

            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px]">
                    <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="flex items-center justify-between p-6 border-b border-gray-50">
                            <h2 className="text-xl font-bold text-gray-900">Buat Anggaran Baru</h2>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-400"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-gray-600">
                            {error && (
                                <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl">
                                    {error}
                                </div>
                            )}

                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 ml-1">Kategori Pengeluaran</label>
                                <select
                                    name="category_id"
                                    required
                                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-2xl shadow-sm focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all appearance-none text-gray-900"
                                >
                                    <option value="">Pilih kategori...</option>
                                    {categories.map((cat) => (
                                        <option key={cat.id} value={cat.id}>
                                            {cat.icon || '💰'} {cat.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 ml-1">Target Batas (Rp)</label>
                                <input
                                    name="amount"
                                    type="number"
                                    required
                                    placeholder="Contoh: 1500000"
                                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-2xl shadow-sm focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-gray-900"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 ml-1">Periode</label>
                                    <select name="period_type" required className="w-full px-4 py-3 bg-white border border-gray-300 rounded-2xl shadow-sm focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-gray-900">
                                        <option value="monthly">Bulanan</option>
                                        <option value="weekly">Mingguan</option>
                                        <option value="yearly">Tahunan</option>
                                        <option value="one-time">Sekali Saja</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 ml-1">Mulai Dari</label>
                                    <input name="start_date" type="date" required defaultValue={new Date().toISOString().split('T')[0]} className="w-full px-4 py-3 bg-white border border-gray-300 rounded-2xl shadow-sm focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-gray-900" />
                                </div>
                            </div>

                            <button disabled={isLoading} type="submit" className="w-full mt-2 bg-indigo-600 text-white py-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center justify-center gap-2">
                                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Simpan Anggaran'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </>
    )
}