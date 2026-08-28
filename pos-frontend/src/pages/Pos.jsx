import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { 
  Trash2, 
  Plus, 
  Minus, 
  Save, 
  Banknote, 
  Smartphone, 
  AlertTriangle,
  X,
  Search,
  LogOut,
  ShoppingCart
} from 'lucide-react'
import { productApi, transactionApi } from '../services/api'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import Toast from '../components/ui/Toast'

export default function Pos() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [cart, setCart] = useState([])
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [cashReceived, setCashReceived] = useState('')
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)
  const [showManualSearch, setShowManualSearch] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [showCancelConfirm, setShowCancelConfirm] = useState(false)
  const cashInputRef = useRef(null)

  useEffect(() => {
    let buffer = ''
    let timeout = null

    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' && e.target.type !== 'button') return

      if (e.key === 'Enter') {
        if (buffer.length > 3) {
          handleScan(buffer)
          buffer = ''
        }
      } else if (e.key.length === 1) {
        buffer += e.key
        clearTimeout(timeout)
        timeout = setTimeout(() => { buffer = '' }, 100)
      }

      if (e.key === 'F12' || (e.ctrlKey && e.key === 's')) {
        e.preventDefault()
        if (cart.length > 0) handleSave()
      }
      if (e.key === 'Escape') {
        if (cart.length > 0) setShowCancelConfirm(true)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [cart])

  const handleScan = async (barcode) => {
    try {
      const { data } = await productApi.lookup(barcode)
      if (data.stock <= 0) {
        setToast({ message: `Stok ${data.name} habis`, type: 'error' })
        return
      }
      addToCart(data)
    } catch (err) {
      if (err.response?.status === 404) {
        setToast({ message: 'Barcode tidak terdaftar', type: 'error' })
      }
    }
  }

  const addToCart = (product, qty = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.product_id === product.id)
      if (existing) {
        const newQty = existing.quantity + qty
        if (newQty > product.stock) {
          setToast({ message: `Stok tidak mencukupi. Tersisa: ${product.stock}`, type: 'warning' })
          return prev
        }
        return prev.map(item => 
          item.product_id === product.id 
            ? { ...item, quantity: newQty, subtotal: newQty * item.unit_price }
            : item
        )
      }
      return [...prev, {
        product_id: product.id,
        product_name: product.name,
        product_barcode: product.barcode,
        quantity: qty,
        unit_price: product.selling_price,
        stock: product.stock,
        subtotal: product.selling_price * qty
      }]
    })
  }

  const updateQty = (productId, delta) => {
    setCart(prev => prev.map(item => {
      if (item.product_id === productId) {
        const newQty = item.quantity + delta
        if (newQty < 1) return item
        if (newQty > item.stock) {
          setToast({ message: `Stok maksimal: ${item.stock}`, type: 'warning' })
          return item
        }
        return { ...item, quantity: newQty, subtotal: newQty * item.unit_price }
      }
      return item
    }).filter(item => item.quantity > 0))
  }

  const removeItem = (productId) => {
    setCart(prev => prev.filter(item => item.product_id !== productId))
  }

  const totalAmount = cart.reduce((sum, item) => sum + item.subtotal, 0)
  const changeAmount = paymentMethod === 'cash' && cashReceived 
    ? Math.max(0, parseInt(cashReceived || 0) - totalAmount) 
    : 0

  const handleSave = async () => {
    if (cart.length === 0) return
    if (paymentMethod === 'cash' && (!cashReceived || parseInt(cashReceived) < totalAmount)) {
      setToast({ message: 'Uang diterima kurang dari total', type: 'error' })
      cashInputRef.current?.focus()
      return
    }

    setLoading(true)
    try {
      const { data } = await transactionApi.create({
        items: cart.map(item => ({ product_id: item.product_id, quantity: item.quantity })),
        payment_method: paymentMethod,
        cash_received: paymentMethod === 'cash' ? parseInt(cashReceived) : null,
      })

      setToast({ message: 'Transaksi berhasil! Struk dicetak.', type: 'success' })
      printReceipt(data.transaction)
      setCart([])
      setCashReceived('')
      setPaymentMethod('cash')
    } catch (err) {
      setToast({ 
        message: err.response?.data?.message || 'Gagal menyimpan transaksi', 
        type: 'error' 
      })
    } finally {
      setLoading(false)
    }
  }

  const printReceipt = (transaction) => {
    const receiptWindow = window.open('', '_blank', 'width=400,height=600')
    const itemsHtml = transaction.items.map(item => `
      <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
        <div>${item.product_name}<br><small>${item.quantity} x ${formatRupiah(item.unit_price)}</small></div>
        <div style="text-align:right;">${formatRupiah(item.subtotal)}</div>
      </div>
    `).join('')

    receiptWindow.document.write(`
      <html>
        <head><title>Struk</title>
        <style>
          body { font-family: 'Courier New', monospace; font-size: 12px; width: 58mm; margin: 0 auto; padding: 8px; }
          .center { text-align: center; }
          .line { border-top: 1px dashed #000; margin: 8px 0; }
        </style></head>
        <body>
          <div class="center"><strong>MINIMARKET JAYA</strong><br>Jl. Mawar No. 123</div>
          <div class="line"></div>
          <div>${new Date(transaction.created_at).toLocaleString('id-ID')}</div>
          <div>Kasir: ${user?.name}</div>
          <div class="line"></div>
          ${itemsHtml}
          <div class="line"></div>
          <div style="display:flex;justify-content:space-between;"><strong>TOTAL</strong><strong>${formatRupiah(transaction.total_amount)}</strong></div>
          <div style="display:flex;justify-content:space-between;">Tunai<span>${formatRupiah(transaction.cash_received || 0)}</span></div>
          <div style="display:flex;justify-content:space-between;">Kembali<span>${formatRupiah(transaction.change_amount || 0)}</span></div>
          <div class="line"></div>
          <div class="center">TERIMA KASIH<br>Selamat Berbelanja</div>
        </body>
      </html>
    `)
    receiptWindow.document.close()
    receiptWindow.print()
  }

  const formatRupiah = (value) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value || 0)
  }

  const handleManualSearch = async () => {
    if (!searchQuery.trim()) return
    try {
      const { data } = await productApi.getAll({ search: searchQuery })
      setSearchResults(data.data || [])
    } catch {
      setSearchResults([])
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="flex h-screen flex-col bg-slate-50">
      <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600">
            <ShoppingCart className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-slate-900">KASIR AKTIF</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-500">
            {new Date().toLocaleTimeString('id-ID')}
          </span>
          <span className="text-sm font-medium text-slate-700">{user?.name}</span>
          <button onClick={handleLogout} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <div className="flex flex-1 flex-col">
          <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
            <h2 className="font-semibold text-slate-700">Keranjang Belanja ({cart.length} item)</h2>
            <div className="flex gap-2">
              <button 
                onClick={() => setShowManualSearch(true)}
                className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <Search className="h-4 w-4" /> Manual
              </button>
              {cart.length > 0 && (
                <button 
                  onClick={() => setShowCancelConfirm(true)}
                  className="flex items-center gap-2 rounded-lg border border-danger-200 px-3 py-2 text-sm font-medium text-danger-600 hover:bg-danger-50"
                >
                  <X className="h-4 w-4" /> Batal
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-auto p-4">
            {cart.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-slate-400">
                <ShoppingCart className="mb-4 h-16 w-16 opacity-20" />
                <p className="text-lg font-medium">Keranjang kosong</p>
                <p className="text-sm">Scan barcode untuk memulai transaksi</p>
              </div>
            ) : (
              <div className="space-y-2">
                {cart.map((item) => (
                  <div key={item.product_id} className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-sm border border-slate-100">
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-900">{item.product_name}</h3>
                      <p className="text-sm text-slate-500">{formatRupiah(item.unit_price)} / unit</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => updateQty(item.product_id, -1)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-8 text-center font-semibold">{item.quantity}</span>
                      <button 
                        onClick={() => updateQty(item.product_id, 1)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="w-32 text-right">
                      <p className="font-bold text-slate-900">{formatRupiah(item.subtotal)}</p>
                      <p className="text-xs text-slate-400">Stok: {item.stock}</p>
                    </div>
                    <button 
                      onClick={() => removeItem(item.product_id)}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:bg-danger-50 hover:text-danger-600"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="w-96 border-l border-slate-200 bg-white p-6 flex flex-col">
          <div className="flex-1">
            <div className="mb-6">
              <p className="text-sm text-slate-500">Total Bayar</p>
              <p className="text-4xl font-extrabold text-slate-900">{formatRupiah(totalAmount)}</p>
            </div>

            <div className="mb-6">
              <p className="mb-3 text-sm font-semibold text-slate-700">Metode Pembayaran</p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setPaymentMethod('cash')}
                  className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all ${
                    paymentMethod === 'cash' 
                      ? 'border-success-500 bg-success-50 text-success-700' 
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Banknote className="h-6 w-6" />
                  <span className="font-semibold">Tunai</span>
                </button>
                <button
                  onClick={() => setPaymentMethod('qris')}
                  className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all ${
                    paymentMethod === 'qris' 
                      ? 'border-primary-500 bg-primary-50 text-primary-700' 
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Smartphone className="h-6 w-6" />
                  <span className="font-semibold">QRIS</span>
                </button>
              </div>
            </div>

            {paymentMethod === 'cash' && (
              <div className="mb-6">
                <label className="mb-2 block text-sm font-semibold text-slate-700">Uang Diterima</label>
                <input
                  ref={cashInputRef}
                  type="number"
                  value={cashReceived}
                  onChange={(e) => setCashReceived(e.target.value)}
                  className="input text-right text-xl font-bold"
                  placeholder="0"
                  min={totalAmount}
                />
                {parseInt(cashReceived || 0) < totalAmount && cashReceived !== '' && (
                  <p className="mt-2 flex items-center gap-1 text-sm text-danger-600">
                    <AlertTriangle className="h-4 w-4" /> Uang kurang {formatRupiah(totalAmount - parseInt(cashReceived || 0))}
                  </p>
                )}
              </div>
            )}

            {paymentMethod === 'cash' && parseInt(cashReceived || 0) >= totalAmount && (
              <div className="mb-6 rounded-xl bg-success-50 p-4">
                <p className="text-sm text-success-700">Kembalian</p>
                <p className="text-2xl font-bold text-success-700">{formatRupiah(changeAmount)}</p>
              </div>
            )}

            {paymentMethod === 'qris' && (
              <div className="mb-6 flex flex-col items-center rounded-xl bg-slate-50 p-6">
                <div className="mb-2 h-40 w-40 bg-slate-200 rounded-lg flex items-center justify-center">
                  <span className="text-xs text-slate-400">QRIS Code</span>
                </div>
                <p className="text-sm text-slate-500">Scan QR code dengan aplikasi e-wallet</p>
              </div>
            )}
          </div>

          <Button 
            size="xl" 
            className="w-full gap-2" 
            disabled={cart.length === 0 || loading}
            onClick={handleSave}
          >
            <Save className="h-5 w-5" />
            {loading ? 'Menyimpan...' : 'Simpan & Cetak Struk (F12)'}
          </Button>
        </div>
      </div>

      <Modal isOpen={showManualSearch} onClose={() => { setShowManualSearch(false); setSearchQuery(''); setSearchResults([]) }} title="Cari Barang">
        <div className="space-y-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleManualSearch()}
              placeholder="Ketik nama atau barcode..."
              className="input flex-1"
              autoFocus
            />
            <Button onClick={handleManualSearch}>Cari</Button>
          </div>
          <div className="max-h-64 overflow-auto space-y-2">
            {searchResults.map(product => (
              <button
                key={product.id}
                onClick={() => {
                  if (product.stock <= 0) {
                    setToast({ message: 'Stok habis', type: 'error' })
                    return
                  }
                  addToCart(product)
                  setShowManualSearch(false)
                  setSearchQuery('')
                  setSearchResults([])
                }}
                className="w-full flex items-center justify-between rounded-lg border border-slate-200 p-3 hover:bg-slate-50 text-left"
              >
                <div>
                  <p className="font-medium">{product.name}</p>
                  <p className="text-sm text-slate-500">{product.barcode}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold">{formatRupiah(product.selling_price)}</p>
                  <p className={`text-xs ${product.stock <= product.min_stock ? 'text-danger-600' : 'text-slate-400'}`}>
                    Stok: {product.stock}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </Modal>

      <Modal isOpen={showCancelConfirm} onClose={() => setShowCancelConfirm(false)} title="Batalkan Transaksi?" size="sm">
        <p className="text-slate-600 mb-6">Semua item di keranjang akan dihapus. Lanjutkan?</p>
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setShowCancelConfirm(false)}>Tidak</Button>
          <Button variant="danger" className="flex-1" onClick={() => { setCart([]); setShowCancelConfirm(false); setCashReceived(''); }}>Ya, Batalkan</Button>
        </div>
      </Modal>

      {toast && (
        <div className="fixed top-4 right-4 z-50">
          <Toast {...toast} onClose={() => setToast(null)} />
        </div>
      )}
    </div>
  )
}
