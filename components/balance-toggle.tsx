'use client'

import { Eye, EyeOff } from 'lucide-react'
import { useBalanceVisibility } from './balance-context'
import { useEffect, useState } from 'react'

export default function BalanceToggle() {
    const { isVisible, toggleVisibility } = useBalanceVisibility()
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    if (!mounted) return <div className="w-9 h-9" />

    return (
        <button
            onClick={toggleVisibility}
            className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all duration-200"
            title={isVisible ? 'Sembunyikan Saldo' : 'Tampilkan Saldo'}
        >
            {isVisible ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
        </button>
    )
}