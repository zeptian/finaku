import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { updateProfile, updateSecurity } from './actions'
import {
  User,
  Wallet,
  Tags,
  Plus,
  Globe,
  Trash2,
  Edit3,
  ShieldCheck,
  Mail,
  Lock
} from 'lucide-react'
import AddAccountModal from './add-account-modal'
import AddCategoryModal from './add-category-modal'

export default async function SettingsPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Ambil data profil, akun, dan kategori milik user secara paralel
  const [profileResult, accountsResult, categoriesResult] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('accounts').select('*').eq('user_id', user.id),
    supabase.from('categories').select('*').eq('user_id', user.id)
  ])

  const profile = profileResult.data
  const accounts = accountsResult.data || []
  const categories = categoriesResult.data || []

  return (
    <div className="space-y-10 w-full bg-white min-h-screen pb-12">
      {/* Header Halaman */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Pengaturan & Kustomisasi</h1>
        <p className="text-sm text-gray-500 mt-0.5">Personalisasikan akun, dompet, dan kategori pencatatan keuanganmu.</p>
      </div>

      <div className="grid grid-cols-1 gap-10 xl:grid-cols-3">

        {/* LOKASI 1: PENGATURAN PROFIL */}
        <div className="space-y-6 xl:col-span-1 border border-gray-200 rounded-3xl p-8 bg-white shadow-sm h-fit">
          <div className="flex items-center space-x-2 pb-4 border-b border-gray-100">
            <User className="w-5 h-5 text-indigo-600" />
            <h2 className="font-bold text-gray-900">Profil Dasar</h2>
          </div>

          <form action={async (formData) => { "use server"; await updateProfile(formData); }} className="space-y-5">
            <div className="flex flex-col items-center pb-4">
              <div className="relative group">
                <div className="w-24 h-24 rounded-full bg-gray-100 border-4 border-white shadow-md overflow-hidden flex items-center justify-center">
                  {user.user_metadata?.avatar_url ? (
                    <img src={user.user_metadata.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-10 h-10 text-gray-300" />
                  )}
                </div>
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition rounded-full cursor-pointer">
                  <Edit3 className="w-5 h-5 text-white" />
                </div>
              </div>
              <p className="mt-2 text-[10px] text-gray-400 font-medium uppercase tracking-widest">Foto Profil</p>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">URL Foto (Optional)</label>
              <input
                name="avatar_url"
                type="text"
                placeholder="https://example.com/photo.jpg"
                defaultValue={user.user_metadata?.avatar_url || ''}
                className="mt-1.5 block w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Nama / Username</label>
              <input
                name="full_name"
                type="text"
                defaultValue={profile?.full_name || ''}
                className="mt-1.5 block w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Mata Uang Utama</label>
              <select
                name="currency"
                defaultValue={profile?.currency || 'IDR'}
                className="mt-1.5 block w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
              >
                <option value="IDR">IDR (Rupiah)</option>
                <option value="USD">USD (Dollar)</option>
                <option value="EUR">EUR (Euro)</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold py-4 rounded-2xl transition shadow-lg shadow-indigo-100"
            >
              Simpan Profil
            </button>
          </form>
        </div>

        {/* LOKASI 4: KEAMANAN AKUN (EMAIL & PASSWORD) */}
        <div className="space-y-6 xl:col-span-2 border border-gray-200 rounded-3xl p-8 bg-white shadow-sm h-fit">
          <div className="flex items-center space-x-2 pb-4 border-b border-gray-100">
            <ShieldCheck className="w-5 h-5 text-indigo-600" />
            <h2 className="font-bold text-gray-900">Keamanan & Login</h2>
          </div>

          <form action={async (formData) => { "use server"; await updateSecurity(formData); }} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Alamat Email</label>
                <div className="relative mt-1.5">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    name="email"
                    type="email"
                    defaultValue={user.email || ''}
                    className="block w-full rounded-2xl border border-gray-300 bg-white pl-11 pr-4 py-3 text-sm text-gray-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Password Baru</label>
                <div className="relative mt-1.5">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    name="password"
                    type="password"
                    placeholder="Minimum 6 karakter"
                    className="block w-full rounded-2xl border border-gray-300 bg-white pl-11 pr-4 py-3 text-sm text-gray-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-8 bg-gray-900 hover:bg-black text-white text-sm font-bold py-4 rounded-2xl transition shadow-xl"
              >
                Perbarui Kredensial
              </button>
            </div>
          </form>
        </div>

        {/* LOKASI 2: MANAJEMEN DOMPET / REKENING */}
        <div className="space-y-6 xl:col-span-3 border border-gray-200 rounded-2xl p-6 bg-white shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <div className="flex items-center space-x-2">
              <Wallet className="w-5 h-5 text-indigo-600" />
              <h2 className="font-semibold text-gray-900">Kelola Dompet / Rekening ({accounts.length})</h2>
            </div>
            <AddAccountModal />
          </div>

          {/* Daftar Dompet */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {accounts.map((acc) => (
              <div
                key={acc.id}
                className="p-4 border border-gray-200 rounded-xl flex items-center justify-between hover:border-gray-300 transition bg-white"
              >
                <div className="flex items-center space-x-3">
                  {/* Indikator Warna Dompet */}
                  <div
                    className="w-4 h-4 rounded-full flex-shrink-0"
                    style={{ backgroundColor: acc.color || '#4f46e5' }}
                  />
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">{acc.name}</h3>
                    <p className="text-xs text-gray-400 capitalize">{acc.type}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  <button className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button className="p-1.5 text-gray-400 hover:text-rose-600 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* LOKASI 3: MANAJEMEN KATEGORI TRANSAKSI */}
        <div className="space-y-6 xl:col-span-3 border border-gray-200 rounded-2xl p-6 bg-white shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <div className="flex items-center space-x-2">
              <Tags className="w-5 h-5 text-indigo-600" />
              <h2 className="font-semibold text-gray-900">Kategori Transaksi Kustom ({categories.length})</h2>
            </div>
            <AddCategoryModal />
          </div>

          {/* Grid Kategori Pengguna */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="p-3 border border-gray-150 rounded-xl flex flex-col justify-between space-y-3 bg-white"
              >
                <div className="flex justify-between items-start">
                  <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider uppercase ${cat.type === 'income' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                    }`}>
                    {cat.type === 'income' ? 'Masuk' : 'Keluar'}
                  </span>

                  <div className="flex space-x-0.5">
                    <button className="p-1 text-gray-400 hover:text-rose-600 rounded">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg bg-gray-50 p-1.5 rounded-lg border border-gray-100 shadow-sm leading-none">
                      {cat.icon || '💰'}
                    </span>
                    <p className="text-sm font-semibold text-gray-900 truncate">{cat.name}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}