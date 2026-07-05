import { useAuth } from '@/contexts/AuthContext'
import { Navigate } from 'react-router-dom'

export default function DashboardRedirect() {
  const { role } = useAuth()

  switch (role) {
    case 'student':
      return <Navigate to="/student" replace />
    case 'company':
      return <Navigate to="/company" replace />
    case 'school_admin':
      return <Navigate to="/school" replace />
    case 'super_admin':
      return <Navigate to="/admin" replace />
    default:
      return <Navigate to="/login" replace />
  }
}
