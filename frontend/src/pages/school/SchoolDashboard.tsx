import { schoolApi } from '@/api'
import { Card, CardBody } from '@/components/ui/Card'
import { PageLoader } from '@/components/ui/Feedback'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { useQuery } from '@tanstack/react-query'
import { GraduationCap, TrendingUp, Users } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function SchoolDashboard() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['school-analytics'],
    queryFn: () => schoolApi.analytics().then((r) => r.data) as Promise<{
      total_students: number
      avg_profile_completeness: number
      ready_for_internship: number
      with_portfolio: number
    }>,
  })

  if (isLoading) return <PageLoader />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard Sekolah</h1>
        <p className="text-slate-500">Monitor readiness karier siswa SMK</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Users, label: 'Total Siswa', value: analytics?.total_students ?? 0, color: 'bg-brand-50 text-brand-600' },
          { icon: TrendingUp, label: 'Rata-rata Profil', value: `${analytics?.avg_profile_completeness ?? 0}%`, color: 'bg-violet-50 text-violet-600' },
          { icon: GraduationCap, label: 'Siap Magang', value: analytics?.ready_for_internship ?? 0, color: 'bg-emerald-50 text-emerald-600' },
          { icon: Users, label: 'Punya Portfolio', value: analytics?.with_portfolio ?? 0, color: 'bg-amber-50 text-amber-600' },
        ].map((s) => (
          <Card key={s.label}>
            <CardBody className="flex items-center gap-4">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.color}`}>
                <s.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500">{s.label}</p>
                <p className="text-xl font-bold text-slate-800">{s.value}</p>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <Card>
        <CardBody>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-800">Kelengkapan Profil Rata-rata</h2>
            <Link to="/school/students" className="text-sm text-brand-600 hover:underline">Lihat Siswa →</Link>
          </div>
          <ProgressBar value={analytics?.avg_profile_completeness ?? 0} className="mt-3" />
        </CardBody>
      </Card>
    </div>
  )
}
