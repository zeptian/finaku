import { login } from '../actions'
import Link from 'next/link'

interface SearchParams {
    searchParams: Promise<{ error?: string; message?: string }>
}

export default async function LoginPage({ searchParams }: SearchParams) {
    const { error, message } = await searchParams

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
            <div className="w-full max-w-md space-y-8 rounded-xl bg-white p-8 shadow-md">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900">
                        Masuk ke Finansial Tracker
                    </h2>
                </div>

                {/* Notifikasi Error / Sukses */}
                {error && (
                    <div className="rounded-md bg-red-50 p-4 text-sm text-red-700">
                        {decodeURIComponent(error)}
                    </div>
                )}
                {message && (
                    <div className="rounded-md bg-green-50 p-4 text-sm text-green-700">
                        {decodeURIComponent(message)}
                    </div>
                )}

                <form className="mt-8 space-y-6" action={login}>
                    <div className="space-y-4 rounded-md shadow-sm">
                        <div>
                            <label className="text-sm font-medium text-gray-700">Email</label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                className="relative block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-500 focus:z-10 focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                                placeholder="nama@email.com"
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-700">Password</label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                className="relative block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-500 focus:z-10 focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            className="group relative flex w-full justify-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                        >
                            Masuk
                        </button>
                    </div>
                </form>

                <p className="text-center text-sm text-gray-600">
                    Belum punya akun?{' '}
                    <Link href="/register" className="font-medium text-indigo-600 hover:text-indigo-500">
                        Daftar di sini
                    </Link>
                </p>
            </div>
        </div>
    )
}