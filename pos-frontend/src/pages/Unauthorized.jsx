import React from 'react'
import { Link } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import Button from '../components/ui/Button'

export default function Unauthorized() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="text-center">
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-danger-100">
          <ShieldAlert className="h-12 w-12 text-danger-600" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900">Akses Ditolak</h1>
        <p className="mt-2 text-slate-500">Anda tidak memiliki izin untuk mengakses halaman ini.</p>
        <div className="mt-8">
          <Link to="/">
            <Button>Kembali ke Beranda</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
