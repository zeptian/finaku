'use client'

import { useState } from 'react'
import { Plus, X, Loader2 } from 'lucide-react'
import { createAccount } from './actions'

export default function AddAccountModal() {
    const [isOpen, setIsOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setIsLoading(true)
        setError(null)

        const formData = new FormData(e.currentTarget)
        const result = await createAccount(formData)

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
                className="inline-flex items-center text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-800 px-3 py-1.5 rounded-lg transition"
            >
                <Plus className="w-3.5 h-3.5 mr-1" /> Tambah
            </button>

            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px]">
                    <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl animate-in fade-in zoom-in duration-200">
                        <div className="flex items-center justify-between p-6 border-b border-gray-50">
                            <h2 className="text-xl font-bold text-gray-900">Tambah Dompet Baru</h2>
                            <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-gray-100 rounded-xl text-gray-400">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-gray-600">
                            {error && <div className="p-3 text-sm text-red-600 bg-red-50 rounded-xl">{error}</div>}
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase mb-1.5 ml-1">Nama Dompet</label>
                                <input name="name" type="text" required placeholder="BCA, Mandiri, Cash, dll" className="w-full px-4 py-3 bg-white border border-gray-300 rounded-2xl outline-none shadow-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase mb-1.5 ml-1">Tipe</label>
                                <select name="type" required className="w-full px-4 py-3 bg-white border border-gray-300 rounded-2xl outline-none shadow-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all">
                                    <option value="bank">Bank</option>
                                    <option value="ewallet">E-Wallet</option>
                                    <option value="cash">Cash / Tunai</option>
                                    <option value="savings">Tabungan</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase mb-1.5 ml-1">Saldo Awal</label>
                                <input name="balance" type="number" required placeholder="0" className="w-full px-4 py-3 bg-white border border-gray-300 rounded-2xl outline-none shadow-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase mb-1.5 ml-1">Warna Indikator</label>
                                <input name="color" type="color" defaultValue="#4f46e5" className="w-full h-12 p-1 bg-white border border-gray-300 rounded-2xl outline-none shadow-sm cursor-pointer transition-all" />
                            </div>
                            <button disabled={isLoading} type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold hover:bg-indigo-700 transition flex items-center justify-center gap-2 text-sm">
                                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Simpan Dompet'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </>
    )
}