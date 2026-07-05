import { Button } from '@/components/ui/Button'
import { Compass } from 'lucide-react'
import { Link, Outlet } from 'react-router-dom'

export function PublicLayout() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Compass className="h-7 w-7 text-brand-600" />
            SkillMatch
          </Link>
          <nav className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-brand-600">
              Masuk
            </Link>
            <Link to="/register">
              <Button size="sm">Daftar Gratis</Button>
            </Link>
          </nav>
        </div>
      </header>
      <Outlet />
    </div>
  )
}

export function AuthLayout() {
  return (
    <div className="gradient-hero flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2 text-xl font-bold text-slate-900">
          <Compass className="h-8 w-8 text-brand-600" />
          SkillMatch
        </Link>
        <Outlet />
      </div>
    </div>
  )
}
