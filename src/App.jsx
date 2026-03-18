import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { useToast } from './hooks/useToast'
import Toast from './components/Toast'

// Pages
import Login from './pages/Login'
import Register from './pages/Register'

// Admin pages
import Dashboard from './pages/admin/Dashboard'
import ManageEvents from './pages/admin/ManageEvents'
import EventForm from './pages/admin/EventForm'
import EventDetail from './pages/admin/EventDetail'
import Registrations from './pages/admin/Registrations'
import Users from './pages/admin/Users'
import CheckIn from './pages/admin/CheckIn'

// User pages
import BrowseEvents from './pages/user/BrowseEvents'
import MyTickets from './pages/user/MyTickets'
import UserDashboard from './pages/user/UserDashboard'

function PrivateRoute({ children, adminOnly = false }) {
  const { user, profile, loading } = useAuth()

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
      <div style={{
        width: '28px', height: '28px',
        border: '3px solid #e4e7ec',
        borderTopColor: '#1a6b4a',
        borderRadius: '50%',
        animation: 'spin 0.7s linear infinite'
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )

  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && profile?.role !== 'admin') return <Navigate to="/user/dashboard" replace />
  return children
}

function RootRedirect() {
  const { user, profile, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  if (profile?.role === 'admin') return <Navigate to="/admin/dashboard" replace />
  return <Navigate to="/user/dashboard" replace />
}

function AppRoutes() {
  const { toasts, dismiss } = useToast()

  return (
    <>
      <Routes>
        {/* Root */}
        <Route path="/" element={<RootRedirect />} />

        {/* Auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Admin routes */}
        <Route path="/admin/dashboard" element={<PrivateRoute adminOnly><Dashboard /></PrivateRoute>} />
        <Route path="/admin/events" element={<PrivateRoute adminOnly><ManageEvents /></PrivateRoute>} />
        <Route path="/admin/events/new" element={<PrivateRoute adminOnly><EventForm /></PrivateRoute>} />
        <Route path="/admin/events/edit/:id" element={<PrivateRoute adminOnly><EventForm /></PrivateRoute>} />
        <Route path="/admin/events/:id" element={<PrivateRoute adminOnly><EventDetail /></PrivateRoute>} />
        <Route path="/admin/registrations" element={<PrivateRoute adminOnly><Registrations /></PrivateRoute>} />
        <Route path="/admin/users" element={<PrivateRoute adminOnly><Users /></PrivateRoute>} />
        <Route path="/admin/check-in" element={<PrivateRoute adminOnly><CheckIn /></PrivateRoute>} />

        {/* User routes */}
        <Route path="/user/dashboard" element={<PrivateRoute><UserDashboard /></PrivateRoute>} />
        <Route path="/user/events" element={<PrivateRoute><BrowseEvents /></PrivateRoute>} />
        <Route path="/user/tickets" element={<PrivateRoute><MyTickets /></PrivateRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toast toasts={toasts} dismiss={dismiss} />
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
