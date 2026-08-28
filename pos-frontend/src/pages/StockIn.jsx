import React, { useState, useEffect } from 'react'
import { productApi, stockApi } from '../services/api'
import { ArrowLeftRight } from 'lucide-react'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import Toast from '../components/ui/Toast'

export default function StockIn() {
  const [products, setProducts] = useState([])
  const [selectedProduct, setSelectedProduct] = useState('')
  const [quantity, setQuantity] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async () => {
    try {
      const { data } = await productApi.getAll({ per_page: 100 })
      setProducts(data.data || [])
    } catch (err) {
      console.error(err)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedProduct || !quantity) return

    setLoading(true)
    try {
      await stockApi.stockIn({
        product_id: selectedProduct,
        quantity: parseInt(quantity),
        notes,
      })
      setToast({ message: 'Stok masuk berhasil dicatat', type: 'success' })
      setSelectedProduct('')
      setQuantity('')
      setNotes('')
      loadProducts()
    } catch (err) {
      setToast({ message: 'Gagal mencatat stok masuk', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Stok Masuk</h1>

      <form onSubmit={handleSubmit} className="card space-y-6 p-8">
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">Pilih Barang *</label>
          <select
            value={selectedProduct}
            onChange={(e) => setSelectedProduct(e.target.value)}
            className="input"
            required
          >
            <option value="">-- Pilih Barang --</option>
            {products.map(p => (
              <option key={p.id} value={p.id}>
                {p.name} (Stok: {p.stock})
              </option>
            ))}
          </select>
        </div>

        <Input
          label="Jumlah Masuk *"
          type="number"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          required
          min="1"
        />

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">Keterangan</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="input min-h-[100px] resize-none"
            placeholder="Contoh: Supplier PT. Sejahtera"
          />
        </div>

        <Button type="submit" className="w-full gap-2" disabled={loading}>
          <ArrowLeftRight className="h-5 w-5" />
          {loading ? 'Menyimpan...' : 'Catat Stok Masuk'}
        </Button>
      </form>

      {toast && (
        <div className="fixed top-4 right-4 z-50">
          <Toast {...toast} onClose={() => setToast(null)} />
        </div>
      )}
    </div>
  )
}
