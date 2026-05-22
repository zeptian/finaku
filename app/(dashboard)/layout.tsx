import Sidebar from '@/components/layout/sidebar'

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="min-h-screen bg-white">
            {/* Navigasi Kiri (Desktop) & Bawah (Mobile) */}
            <Sidebar />

            {/* Area Konten Utama */}
            <div className="md:pl-64 flex flex-col flex-1 pb-20 md:pb-0">
                <main className="py-8 px-4 sm:px-6 lg:px-10 bg-white">
                    <div className="w-full max-w-full">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    )
}