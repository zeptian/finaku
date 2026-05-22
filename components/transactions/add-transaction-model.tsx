'use client'

import { useState } from 'react'
import { Plus, X, Loader2 } from 'lucide-react'
import { createTransaction } from '@/app/(dashboard)/transactions/actions'

interface AddTransactionModalProps {
    accounts: { id: string; name: string }[]
    categories: { id: string; name: string; type: string }[]
}

export default function AddTransactionModal({ accounts, categories }: AddTransactionModalProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [isPending, setIsPending] = useState(false)
    const [selectedType, setSelectedType] = useState<'income' | 'expense'>('expense')

    // Filter kategori berdasarkan tipe yang sedang dipilih (Pemasukan / Pengeluaran)
    const filteredCategories = categories.filter(cat => cat.type === selectedType)

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setIsPending(true)
        const formData = new FormData(e.currentTarget)

        try {
            await createTransaction(formData)
            setIsOpen(false)
                ; (e.target as HTMLFormElement).reset()
        } catch (error) {
            alert('Gagal menyimpan transaksi: ' + error)
        } finally {
            setIsPending(false)
        }
    }

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="inline-flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2.5 rounded-xl shadow-sm transition"
            >
                <Plus className="w-4 h-4 mr-1.5" />
                Tambah Transaksi
            </button>

            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl relative animate-in fade-in zoom-in-95 duration-150">
                        <button
                            onClick={() => setIsOpen(false)}
                            className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Catat Transaksi Baru</h3>

                        <form onSubmit={handleSubmit} className="space-y-4">

                            <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-xl">
                                <button
                                    type="button"
                                    onClick={() => setSelectedType('expense')}
                                    className={`py-2 text-sm font-medium rounded-lg transition ${selectedType === 'expense' ? 'bg-white text-rose-600 shadow-sm' : 'text-gray-500'
                                        }`}>
                                    Pengeluaran
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSelectedType('income')}
                                    className={`py-2 text-sm font-medium rounded-lg transition ${selectedType === 'income' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500'
                                        }`}
                                >
                                    Pemasukan
                                </button>
                            </div>
                            <input type="hidden" name="type" value={selectedType} />


                            <div>
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Nominal (Rp)</label>
                                <input
                                    type="number"
                                    name="amount"
                                    required
                                    min="1"
                                    placeholder="0"
                                    className="mt-1 block w-full rounded-xl border border-gray-200 px-3 py-2.5 text-gray-900 font-semibold text-lg focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                />
                            </div>


                            <div>
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Dompet / Rekening</label>
                                <select
                                    name="account_id"
                                    required
                                    className="mt-1 block w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm bg-white text-gray-900 focus:border-indigo-500 focus:outline-none"
                                >
                                    <option value="">Pilih Dompet...</option>
                                    {accounts.map(acc => (
                                        <option key={acc.id} value={acc.id}>{acc.name}</option>
                                    ))}
                                </select>
                            </div>


                            <div>
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Kategori</label>
                                <select
                                    name="category_id"
                                    className="mt-1 block w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm bg-white text-gray-900 focus:border-indigo-500 focus:outline-none"
                                >
                                    <option value="">Pilih Kategori (Opsional)...</option>
                                    {filteredCategories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>


                            <div>
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Tanggal</label>
                                <input
                                    type="date"
                                    name="transaction_date"
                                    defaultValue={new Date().toISOString().split('T')[0]}
                                    className="mt-1 block w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none"
                                />
                            </div>


                            <div>
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Keterangan / Catatan</label>
                                <input
                                    type="text"
                                    name="description"
                                    placeholder="Misal: Beli kopi susu senja"
                                    className="mt-1 block w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none"
                                />
                            </div>


                            <button
                                type="submit"
                                disabled={isPending}
                                className="w-full mt-2 inline-flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-sm font-semibold py-3 rounded-xl shadow-sm transition"
                            >
                                {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Simpan Transaksi'}
                            </button>
                        </form>
                    </div >
                </div >
            )}
        </>
    )
}