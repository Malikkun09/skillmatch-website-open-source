import { studentApi } from '@/api'
import { MatchScore } from '@/components/MatchBreakdown'
import { Card, CardBody } from '@/components/ui/Card'
import { PageLoader } from '@/components/ui/Feedback'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { useAuth } from '@/contexts/AuthContext'
import { useQuery } from '@tanstack/react-query'
import { Briefcase, FolderOpen, Map, Target } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function StudentDashboard() {
  const { user } = useAuth()

  const { data: onboarding, isLoading: loadingOnboarding } = useQuery({
    queryKey: ['onboarding'],
    queryFn: () => studentApi.onboardingStatus().then((r) => r.data),
  })

  const { data: recommendations } = useQuery({
    queryKey: ['role-recommendations'],
    queryFn: () => studentApi.roleRecommendations().then((r) => r.data),
  })

  const { data: roadmap } = useQuery({
    queryKey: ['roadmap'],
    queryFn: () => studentApi.roadmap().then((r) => r.data).catch(() => null),
  })

  const { data: applications } = useQuery({
    queryKey: ['applications'],
    queryFn: () => studentApi.applications().then((r) => r.data),
  })

  if (loadingOnboarding) return <PageLoader />

  const profile = user?.student_profile
  const completeness = onboarding?.profile_completeness ?? profile?.profile_completeness ?? 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Halo, {user?.name?.split(' ')[0]}! 👋</h1>
        <p className="text-slate-500">Ini ringkasan perjalanan kariermu hari ini.</p>
      </div>

      {/* Profile completeness */}
      <Card>
        <CardBody>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Kelengkapan Profil</p>
              <p className="text-2xl font-bold text-slate-900">{completeness}%</p>
            </div>
            {completeness < 100 && (
              <Link to="/student/profile" className="text-sm font-medium text-brand-600 hover:underline">
                Lengkapi →
              </Link>
            )}
          </div>
          <ProgressBar value={completeness} className="mt-3" />
        </CardBody>
      </Card>

      {/* Quick stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Target, label: 'Target Karier', value: onboarding?.has_career_target ? 'Sudah set' : 'Belum set', to: '/student/career', color: 'bg-violet-50 text-violet-600' },
          { icon: FolderOpen, label: 'Portfolio', value: onboarding?.has_portfolio ? 'Ada' : 'Kosong', to: '/student/portfolio', color: 'bg-amber-50 text-amber-600' },
          { icon: Map, label: 'Roadmap', value: roadmap ? `Minggu ${roadmap.milestones?.length ?? 0}` : 'Belum ada', to: '/student/roadmap', color: 'bg-brand-50 text-brand-600' },
          { icon: Briefcase, label: 'Lamaran Aktif', value: applications?.filter((a) => !['accepted', 'rejected'].includes(a.status)).length ?? 0, to: '/student/applications', color: 'bg-emerald-50 text-emerald-600' },
        ].map((s) => (
          <Link key={s.label} to={s.to}>
            <Card className="transition hover:border-brand-200">
              <CardBody className="flex items-center gap-4">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.color}`}>
                  <s.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">{s.label}</p>
                  <p className="font-semibold text-slate-800">{s.value}</p>
                </div>
              </CardBody>
            </Card>
          </Link>
        ))}
      </div>

      {/* Top role recommendations */}
      {recommendations && recommendations.length > 0 && (
        <Card>
          <CardBody>
            <h2 className="mb-4 font-semibold text-slate-800">Rekomendasi Role Terbaik</h2>
            <div className="space-y-3">
              {recommendations.slice(0, 3).map((rec) => (
                <div key={rec.role.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                  <div>
                    <p className="font-medium text-slate-800">{rec.role.name}</p>
                    <p className="text-xs text-slate-500">{rec.role.category}</p>
                  </div>
                  <MatchScore match={rec.match} />
                </div>
              ))}
            </div>
            <Link to="/student/career" className="mt-3 inline-block text-sm font-medium text-brand-600 hover:underline">
              Lihat semua rekomendasi →
            </Link>
          </CardBody>
        </Card>
      )}

      {/* Onboarding checklist */}
      {!onboarding?.has_career_target && (
        <Card className="border-brand-200 bg-brand-50/50">
          <CardBody>
            <h3 className="font-semibold text-brand-800">Langkah Selanjutnya</h3>
            <ul className="mt-2 space-y-1 text-sm text-brand-700">
              {!onboarding?.has_skills && <li>• Lengkapi self-assessment skill</li>}
              {!onboarding?.has_career_target && <li>• Pilih target karier</li>}
              {!onboarding?.has_portfolio && <li>• Upload project pertama ke portfolio</li>}
            </ul>
          </CardBody>
        </Card>
      )}
    </div>
  )
}
