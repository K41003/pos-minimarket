import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { productApi } from '../services/api'
import { Plus, Search, Pencil, Trash2 } from 'lucide-react'
import Button from '../components/ui/Button'
import Toast from '../components/ui/Toast'

export default function Products() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [toast, setToast] = useState(null)

  useEffect(() => {
    loadProducts()
  }, [search])

  const loadProducts = async () => {
    setLoading(true)
    try {
      const { data } = await productApi.getAll({ search })
      setProducts(data.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Hapus barang ini?')) return
    try {
      await productApi.delete(id)
      setToast({ message: 'Barang dihapus', type: 'success' })
      loadProducts()
    } catch (err) {
      setToast({ message: 'Gagal menghapus barang', type: 'error' })
    }
  }

  const formatRupiah = (v) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(v || 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Daftar Barang</h1>
        <Link to="/products/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" /> Tambah Barang
          </Button>
        </Link>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama atau barcode..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-10"
          />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-6 py-3 text-left font-medium">Barcode</th>
                <th className="px-6 py-3 text-left font-medium">Nama</th>
                <th className="px-6 py-3 text-right font-medium">Harga Jual</th>
                <th className="px-6 py-3 text-right font-medium">Stok</th>
                <th className="px-6 py-3 text-center font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={5} className="px-6 py-20 text-center text-slate-400">Memuat...</td></tr>
              ) : products.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-20 text-center text-slate-400">Tidak ada barang</td></tr>
              ) : (
                products.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-6 py-3 font-mono text-slate-600">{p.barcode}</td>
                    <td className="px-6 py-3 font-medium text-slate-900">{p.name}</td>
                    <td className="px-6 py-3 text-right">{formatRupiah(p.selling_price)}</td>
                    <td className="px-6 py-3 text-right">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
                        p.stock <= p.min_stock ? 'bg-danger-100 text-danger-700' : 'bg-success-100 text-success-700'
                      }`}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-center">
                      <div className="flex justify-center gap-2">
                        <Link 
                          to={`/products/${p.id}/edit`}
                          className="rounded-lg p-2 text-slate-400 hover:bg-primary-50 hover:text-primary-600"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button 
                          onClick={() => handleDelete(p.id)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-danger-50 hover:text-danger-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {toast && (
        <div className="fixed top-4 right-4 z-50">
          <Toast {...toast} onClose={() => setToast(null)} />
        </div>
      )}
    </div>
  )
}
