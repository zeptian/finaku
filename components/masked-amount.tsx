'use client'

import { useBalanceVisibility } from './balance-context'
import { useEffect, useState } from 'react'

interface MaskedAmountProps {
    amount: number
}

const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(amount)
}

export default function MaskedAmount({ amount }: MaskedAmountProps) {
    const { isVisible } = useBalanceVisibility()
    const [mounted, setMounted] = useState(false)

    // Hindari hydration mismatch
    useEffect(() => {
        setMounted(true)
    }, [])

    if (!mounted) return <span>{formatRupiah(amount)}</span>

    if (!isVisible) {
        return <span className="font-mono tracking-tighter opacity-80">••••••••</span>
    }

    return <span>{formatRupiah(amount)}</span>
}