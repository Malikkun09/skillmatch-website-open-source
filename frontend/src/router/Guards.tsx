import { useAuth } from '@/contexts/AuthContext'
import type { UserRole } from '@/types'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { PageLoader } from '@/components/ui/Feedback'

export function ProtectedRoute({ roles }: { roles?: UserRole[] }) {
  const { isAuthenticated, isLoading, role } = useAuth()
  const location = useLocation()

  if (isLoading) return <PageLoader />

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (roles && role && !roles.includes(role)) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}

export function GuestRoute() {
  const { isAuthenticated, isLoading, role } = useAuth()

  if (isLoading) return <PageLoader />

  if (isAuthenticated) {
    return <Navigate to={role === 'student' ? '/student' : '/dashboard'} replace />
  }

  return <Outlet />
}
