import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import Login from './pages/Login'
import Pos from './pages/Pos'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Products from './pages/Products'
import ProductForm from './pages/ProductForm'
import StockIn from './pages/StockIn'
import Unauthorized from './pages/Unauthorized'
import AppShell from './components/AppShell'

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-600 border-t-transparent"></div>
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />
  }

  return children
}

function RoleBasedHome() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'cashier') return <Navigate to="/pos" replace />
  return <Navigate to="/dashboard" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <RoleBasedHome />
          </ProtectedRoute>
        }
      />

      <Route
        path="/pos"
        element={
          <ProtectedRoute roles={['cashier', 'manager', 'admin']}>
            <Pos />
          </ProtectedRoute>
        }
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute roles={['manager', 'admin']}>
            <AppShell>
              <Dashboard />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/transactions"
        element={
          <ProtectedRoute roles={['cashier', 'manager', 'admin']}>
            <AppShell>
              <Transactions />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/products"
        element={
          <ProtectedRoute roles={['manager', 'admin']}>
            <AppShell>
              <Products />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/products/new"
        element={
          <ProtectedRoute roles={['manager', 'admin']}>
            <AppShell>
              <ProductForm />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/products/:id/edit"
        element={
          <ProtectedRoute roles={['manager', 'admin']}>
            <AppShell>
              <ProductForm />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/stock/in"
        element={
          <ProtectedRoute roles={['manager', 'admin']}>
            <AppShell>
              <StockIn />
            </AppShell>
          </ProtectedRoute>
        }
      />
    </Routes>
  )
}
