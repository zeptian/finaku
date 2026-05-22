'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'

const BalanceContext = createContext({
    isVisible: true,
    toggleVisibility: () => { },
})

export const useBalanceVisibility = () => useContext(BalanceContext)

export const BalanceProvider = ({ children }: { children: React.ReactNode }) => {
    const [isVisible, setIsVisible] = useState(true)

    // Muat preferensi dari local storage saat mount
    useEffect(() => {
        const stored = localStorage.getItem('balance-visible')
        if (stored !== null) setIsVisible(stored === 'true')
    }, [])

    const toggleVisibility = () => {
        const newValue = !isVisible
        setIsVisible(newValue)
        localStorage.setItem('balance-visible', String(newValue))
    }

    return (
        <BalanceContext.Provider value={{ isVisible, toggleVisibility }}>
            {children}
        </BalanceContext.Provider>
    )
}