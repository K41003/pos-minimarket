import React, { useEffect, useState } from 'react'
import { dashboardApi } from '../services/api'
import { 
  TrendingUp, 
  ShoppingBag, 
  Receipt, 
  Package, 
  AlertTriangle 
} from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboard()
  }, [])

  const loadDashboard = async () => {
    try {
      const { data } = await dashboardApi.getSummary()
      setData(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const formatRupiah = (v) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(v || 0)

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[1,2,3,4].map(i => <div key={i} className="h-36 animate-pulse rounded-xl bg-slate-200" />)}
        </div>
        <div className="h-80 animate-pulse rounded-xl bg-slate-200" />
      </div>
    )
  }

  if (!data) return <div className="text-center py-20 text-slate-500">Gagal memuat data</div>

  const yesterdayChange = data.yesterday.revenue > 0 
    ? Math.round(((data.today.revenue - data.yesterday.revenue) / data.yesterday.revenue) * 100)
    : 0

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Ringkasan Hari Ini</h1>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Omzet</p>
              <p className="mt-1 text-3xl font-extrabold text-slate-900">{formatRupiah(data.today.revenue)}</p>
              <p className={`mt-1 text-sm font-medium ${yesterdayChange >= 0 ? 'text-success-600' : 'text-danger-600'}`}>
                {yesterdayChange >= 0 ? '↗' : '↘'} {Math.abs(yesterdayChange)}% vs kemarin
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
              <TrendingUp className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Transaksi</p>
              <p className="mt-1 text-3xl font-extrabold text-slate-900">{data.today.transactions}</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-success-100 text-success-600">
              <Receipt className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Rata-rata Transaksi</p>
              <p className="mt-1 text-3xl font-extrabold text-slate-900">{formatRupiah(data.today.avg_transaction)}</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-warning-100 text-warning-600">
              <ShoppingBag className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Item Terjual</p>
              <p className="mt-1 text-3xl font-extrabold text-slate-900">{data.today.items_sold}</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
              <Package className="h-6 w-6" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <h2 className="mb-4 text-lg font-bold text-slate-900">Grafik Penjualan 7 Hari</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.chart_data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} tickFormatter={(v) => `Rp${(v/1000).toFixed(0)}K`} />
                <Tooltip 
                  formatter={(v) => formatRupiah(v)}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
                />
                <Line type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="mb-4 text-lg font-bold text-slate-900">Top 5 Barang Terlaris</h2>
          <div className="space-y-4">
            {data.top_products.map((product, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold ${
                  i === 0 ? 'bg-warning-100 text-warning-700' : 'bg-slate-100 text-slate-600'
                }`}>
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="truncate font-medium text-slate-900">{product.product_name}</p>
                  <p className="text-sm text-slate-500">{product.total_sold} pcs terjual</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {data.low_stock.length > 0 && (
        <div className="card border-danger-200">
          <div className="flex items-center gap-2 border-b border-slate-100 px-6 py-4">
            <AlertTriangle className="h-5 w-5 text-danger-600" />
            <h2 className="text-lg font-bold text-slate-900">Barang Stok Menipis</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-6 py-3 text-left font-medium">Nama Barang</th>
                  <th className="px-6 py-3 text-right font-medium">Stok</th>
                  <th className="px-6 py-3 text-right font-medium">Harga Jual</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.low_stock.map(item => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-6 py-3 font-medium text-slate-900">{item.name}</td>
                    <td className="px-6 py-3 text-right">
                      <span className="inline-flex rounded-full bg-danger-100 px-2 py-0.5 text-xs font-semibold text-danger-700">
                        {item.stock}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-right">{formatRupiah(item.selling_price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
