'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

export const ICON_OPTIONS = ['💰', '🍔', '🚗', '🏠', '🛒', '👕', '🏥', '🎓', '🎮', '✈️', '🎁', '💡', '📶', '🧼', '💵', '📈', '🏦', '🧧', '🛠️', '🍹']

interface IconPickerProps {
    value: string
    onChange: (icon: string) => void
}

export default function IconPicker({ value, onChange }: IconPickerProps) {
    const [isOpen, setIsOpen] = useState(false)

    return (
        <div className="relative">
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between px-4 py-3 bg-white border border-gray-300 rounded-2xl shadow-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-left outline-none"
            >
                <span className="flex items-center gap-2">
                    <span className="text-xl leading-none">{value}</span>
                    <span className="text-sm font-medium text-gray-700">Pilih Icon</span>
                </span>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <>
                    {/* Overlay untuk menutup picker saat klik di luar */}
                    <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
                    <div className="absolute z-20 mt-2 p-2 bg-white border border-gray-100 rounded-2xl shadow-xl grid grid-cols-5 gap-1 w-full animate-in fade-in zoom-in duration-100">
                        {ICON_OPTIONS.map((icon) => (
                            <button
                                key={icon}
                                type="button"
                                onClick={() => {
                                    onChange(icon)
                                    setIsOpen(false)
                                }}
                                className={`text-xl p-2 rounded-xl border transition-all flex items-center justify-center ${value === icon
                                    ? 'bg-indigo-50 border-indigo-200 scale-105 shadow-sm'
                                    : 'bg-transparent border-transparent hover:bg-gray-50 hover:border-gray-100'
                                    }`}
                            >
                                {icon}
                            </button>
                        ))}
                    </div>
                </>
            )}
        </div>
    )
}