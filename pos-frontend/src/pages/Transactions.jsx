import React, { useEffect, useState } from 'react'
import { transactionApi } from '../services/api'
import { Eye, Calendar } from 'lucide-react'
import Modal from '../components/ui/Modal'

export default function Transactions() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedTransaction, setSelectedTransaction] = useState(null)
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0])

  useEffect(() => {
    loadTransactions()
  }, [dateFilter])

  const loadTransactions = async () => {
    setLoading(true)
    try {
      const { data } = await transactionApi.getAll({ date: dateFilter })
      setTransactions(data.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const formatRupiah = (v) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(v || 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Riwayat Transaksi</h1>
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-slate-400" />
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="input py-2"
          />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-6 py-3 text-left font-medium">Waktu</th>
                <th className="px-6 py-3 text-left font-medium">Kasir</th>
                <th className="px-6 py-3 text-right font-medium">Jumlah Item</th>
                <th className="px-6 py-3 text-right font-medium">Total</th>
                <th className="px-6 py-3 text-center font-medium">Metode</th>
                <th className="px-6 py-3 text-center font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={6} className="px-6 py-20 text-center text-slate-400">Memuat...</td></tr>
              ) : transactions.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-20 text-center text-slate-400">Tidak ada transaksi</td></tr>
              ) : (
                transactions.map(t => (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="px-6 py-3 text-slate-900">
                      {new Date(t.created_at).toLocaleTimeString('id-ID')}
                    </td>
                    <td className="px-6 py-3 text-slate-900">{t.user?.name}</td>
                    <td className="px-6 py-3 text-right">{t.items?.length || 0}</td>
                    <td className="px-6 py-3 text-right font-semibold">{formatRupiah(t.total_amount)}</td>
                    <td className="px-6 py-3 text-center">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
                        t.payment_method === 'cash' ? 'bg-success-100 text-success-700' : 'bg-primary-100 text-primary-700'
                      }`}>
                        {t.payment_method === 'cash' ? 'Tunai' : 'QRIS'}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-center">
                      <button 
                        onClick={() => setSelectedTransaction(t)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-primary-50 hover:text-primary-600"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal 
        isOpen={!!selectedTransaction} 
        onClose={() => setSelectedTransaction(null)} 
        title="Detail Transaksi"
        size="md"
      >
        {selectedTransaction && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-slate-500">Waktu</p>
                <p className="font-medium">{new Date(selectedTransaction.created_at).toLocaleString('id-ID')}</p>
              </div>
              <div>
                <p className="text-slate-500">Kasir</p>
                <p className="font-medium">{selectedTransaction.user?.name}</p>
              </div>
              <div>
                <p className="text-slate-500">Metode Bayar</p>
                <p className="font-medium capitalize">{selectedTransaction.payment_method}</p>
              </div>
              <div>
                <p className="text-slate-500">Total</p>
                <p className="font-bold text-lg">{formatRupiah(selectedTransaction.total_amount)}</p>
              </div>
            </div>
            <div className="border-t border-slate-100 pt-4">
              <p className="mb-2 font-semibold text-slate-700">Daftar Item</p>
              <div className="space-y-2">
                {selectedTransaction.items?.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <div>
                      <p className="font-medium">{item.product_name}</p>
                      <p className="text-slate-500">{item.quantity} x {formatRupiah(item.unit_price)}</p>
                    </div>
                    <p className="font-semibold">{formatRupiah(item.subtotal)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
