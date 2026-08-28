import React, { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { productApi } from '../services/api'
import { ArrowLeft } from 'lucide-react'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import Toast from '../components/ui/Toast'

export default function ProductForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id
  const [form, setForm] = useState({
    barcode: '',
    name: '',
    category: '',
    unit: 'pcs',
    purchase_price: '',
    selling_price: '',
    stock: '',
    min_stock: 10,
  })
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (isEdit) {
      loadProduct()
    }
  }, [id])

  const loadProduct = async () => {
    setLoading(true)
    try {
      const { data } = await productApi.getById(id)
      setForm({
        barcode: data.barcode,
        name: data.name,
        category: data.category || '',
        unit: data.unit || 'pcs',
        purchase_price: data.purchase_price,
        selling_price: data.selling_price,
        stock: data.stock,
        min_stock: data.min_stock,
      })
    } catch (err) {
      setToast({ message: 'Gagal memuat data barang', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        ...form,
        purchase_price: parseInt(form.purchase_price) || 0,
        selling_price: parseInt(form.selling_price) || 0,
        stock: parseInt(form.stock) || 0,
        min_stock: parseInt(form.min_stock) || 10,
      }

      if (isEdit) {
        await productApi.update(id, payload)
      } else {
        await productApi.create(payload)
      }

      setToast({ message: `Barang berhasil ${isEdit ? 'diperbarui' : 'ditambahkan'}`, type: 'success' })
      setTimeout(() => navigate('/products'), 1000)
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.errors?.barcode?.[0] || 'Gagal menyimpan barang'
      setToast({ message: msg, type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-600 border-t-transparent"></div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex items-center gap-4">
        <Link to="/products" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-bold text-slate-900">
          {isEdit ? 'Edit Barang' : 'Tambah Barang Baru'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-6 p-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Input
            label="Barcode *"
            value={form.barcode}
            onChange={(e) => setForm({ ...form, barcode: e.target.value })}
            required
          />
          <Input
            label="Nama Barang *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            label="Kategori"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            placeholder="Contoh: Mie Instan"
          />
          <Input
            label="Satuan"
            value={form.unit}
            onChange={(e) => setForm({ ...form, unit: e.target.value })}
            placeholder="pcs, kg, liter"
          />
          <Input
            label="Harga Beli *"
            type="number"
            prefix="Rp"
            value={form.purchase_price}
            onChange={(e) => setForm({ ...form, purchase_price: e.target.value })}
            required
            min="0"
          />
          <Input
            label="Harga Jual *"
            type="number"
            prefix="Rp"
            value={form.selling_price}
            onChange={(e) => setForm({ ...form, selling_price: e.target.value })}
            required
            min="0"
          />
          <Input
            label="Stok Awal *"
            type="number"
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: e.target.value })}
            required
            min="0"
          />
          <Input
            label="Stok Minimum"
            type="number"
            value={form.min_stock}
            onChange={(e) => setForm({ ...form, min_stock: e.target.value })}
            min="0"
          />
        </div>

        <div className="flex gap-4 pt-4">
          <Link to="/products" className="flex-1">
            <Button type="button" variant="secondary" className="w-full">Batal</Button>
          </Link>
          <Button type="submit" className="flex-1" disabled={saving}>
            {saving ? 'Menyimpan...' : 'Simpan Barang'}
          </Button>
        </div>
      </form>

      {toast && (
        <div className="fixed top-4 right-4 z-50">
          <Toast {...toast} onClose={() => setToast(null)} />
        </div>
      )}
    </div>
  )
}
