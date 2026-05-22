'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
    LayoutDashboard,
    ReceiptIndianRupee, // Bisa diganti Wallet atau ArrowLeftRight
    PieChart,
    LogOut,
    TrendingUp,
    Settings
} from 'lucide-react'
import { logout } from '@/app/(auth)/actions'

const navigation = [
    { name: 'Ringkasan', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Transaksi', href: '/transactions', icon: ReceiptIndianRupee },
    { name: 'Anggaran', href: '/budgets', icon: PieChart },
    { name: 'Pengaturan', href: '/settings', icon: Settings },
]

export default function Sidebar() {
    const pathname = usePathname()

    return (
        <>
            {/* SIDEBAR UNTUK DESKTOP (Layar Besar) */}
            <aside className="hidden md:fixed md:inset-y-0 md:flex md:w-64 md:flex-col border-r border-gray-200 bg-white">
                <div className="flex flex-col flex-grow pt-5 pb-4 overflow-y-auto">
                    {/* Logo Aplikasi */}
                    <div className="flex items-center flex-shrink-0 px-6 space-x-2">
                        <div className="p-2 bg-indigo-600 rounded-lg text-white">
                            <TrendingUp className="w-5 h-5" />
                        </div>
                        <span className="text-xl font-bold text-gray-900 tracking-tight">Fintra.</span>
                    </div>

                    {/* Menu Navigasi */}
                    <nav className="mt-8 flex-1 px-4 space-y-1">
                        {navigation.map((item) => {
                            const isActive = pathname === item.href
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={`group flex items-center px-3 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 ${isActive
                                        ? 'bg-indigo-50 text-indigo-600'
                                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                        }`}
                                >
                                    <item.icon
                                        className={`mr-3 h-5 w-5 flex-shrink-0 ${isActive ? 'text-indigo-600' : 'text-gray-400 group-hover:text-gray-500'
                                            }`}
                                    />
                                    {item.name}
                                </Link>
                            )
                        })}
                    </nav>
                </div>

                {/* Bagian Bawah Sidebar (Tombol Logout) */}
                <div className="flex-shrink-0 flex border-t border-gray-200 p-4">
                    <form action={logout} className="w-full">
                        <button
                            type="submit"
                            className="group flex w-full items-center px-3 py-2.5 text-sm font-medium text-gray-600 rounded-xl hover:bg-rose-50 hover:text-rose-600 transition-all duration-200"
                        >
                            <LogOut className="mr-3 h-5 w-5 text-gray-400 group-hover:text-rose-500 flex-shrink-0" />
                            Keluar Akun
                        </button>
                    </form>
                </div>
            </aside>

            {/* BOTTOM NAVIGATION UNTUK MOBILE (Layar HP) */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 px-4 py-2 flex justify-around items-center shadow-lg">
                {navigation.map((item) => {
                    const isActive = pathname === item.href
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={`flex flex-col items-center justify-center py-1 px-3 rounded-lg text-xs font-medium ${isActive ? 'text-indigo-600' : 'text-gray-500'
                                }`}
                        >
                            <item.icon className={`h-5 w-5 ${isActive ? 'text-indigo-600' : 'text-gray-400'}`} />
                            <span className="mt-1 text-[10px]">{item.name}</span>
                        </Link>
                    );
                })}
                {/* Tombol Keluar di Mobile */}
                <form action={logout}>
                    <button type="submit" className="flex flex-col items-center justify-center py-1 px-3 text-gray-500">
                        <LogOut className="h-5 w-5 text-gray-400" />
                        <span className="mt-1 text-[10px]">Keluar</span>
                    </button>
                </form>
            </div>
        </>
    )
}