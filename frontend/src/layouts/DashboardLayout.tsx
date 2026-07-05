import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/lib/utils'
import {
  Briefcase,
  ClipboardList,
  Compass,
  FileText,
  FolderOpen,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Target,
  User,
  X,
  Zap,
} from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Button } from '@/components/ui/Button'

const studentNav = [
  { to: '/student', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/student/profile', label: 'Profil', icon: User },
  { to: '/student/career', label: 'Karier & Gap', icon: Target },
  { to: '/student/skills', label: 'Skill Assessment', icon: Zap },
  { to: '/student/quizzes', label: 'Quiz', icon: ClipboardList },
  { to: '/student/portfolio', label: 'Portfolio', icon: FolderOpen },
  { to: '/student/roadmap', label: 'Roadmap', icon: Map },
  { to: '/student/jobs', label: 'Lowongan', icon: Briefcase },
  { to: '/student/applications', label: 'Lamaran', icon: FileText },
]

const companyNav = [
  { to: '/company', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/company/jobs', label: 'Lowongan', icon: Briefcase },
]

const schoolNav = [
  { to: '/school', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/school/students', label: 'Siswa', icon: GraduationCap },
]

const adminNav = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
]

function getNav(role: string | null) {
  if (role === 'student') return studentNav
  if (role === 'company') return companyNav
  if (role === 'school_admin') return schoolNav
  if (role === 'super_admin') return adminNav
  return []
}

export function DashboardLayout() {
  const { user, role, logout } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const nav = getNav(role)

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar desktop */}
      <aside className="hidden w-64 flex-shrink-0 border-r border-slate-200 bg-white lg:flex lg:flex-col">
        <div className="flex h-16 items-center gap-2 border-b border-slate-100 px-6">
          <Compass className="h-7 w-7 text-brand-600" />
          <span className="text-lg font-bold text-slate-900">SkillMatch</span>
        </div>
        <nav className="flex-1 space-y-1 p-4">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                  isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50',
                )
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-slate-100 p-4">
          <p className="truncate text-sm font-medium text-slate-800">{user?.name}</p>
          <p className="truncate text-xs text-slate-500">{user?.email}</p>
          <Button variant="ghost" size="sm" className="mt-2 w-full justify-start" onClick={() => logout()}>
            <LogOut className="h-4 w-4" /> Keluar
          </Button>
        </div>
      </aside>

      {/* Mobile header */}
      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
          <Link to="/" className="flex items-center gap-2 font-bold text-brand-700">
            <Compass className="h-6 w-6" /> SkillMatch
          </Link>
          <button onClick={() => setMobileOpen(!mobileOpen)} className="rounded-lg p-2 hover:bg-slate-100">
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>

        {mobileOpen && (
          <div className="border-b border-slate-200 bg-white p-4 lg:hidden">
            <nav className="space-y-1">
              {nav.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium',
                      isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600',
                    )
                  }
                >
                  <item.icon className="h-4 w-4" /> {item.label}
                </NavLink>
              ))}
            </nav>
          </div>
        )}

        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
