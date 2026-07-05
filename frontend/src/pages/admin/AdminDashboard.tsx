import { adminApi } from '@/api'
import { Card, CardBody } from '@/components/ui/Card'
import { PageLoader } from '@/components/ui/Feedback'
import { useQuery } from '@tanstack/react-query'
import { Briefcase, Building2, FileText, Users } from 'lucide-react'

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => adminApi.dashboard().then((r) => r.data),
  })

  if (isLoading) return <PageLoader />

  const cards = [
    { icon: Users, label: 'Total Users', value: stats?.users ?? 0 },
    { icon: Users, label: 'Students', value: stats?.students ?? 0 },
    { icon: Building2, label: 'Companies', value: stats?.companies ?? 0 },
    { icon: Building2, label: 'Verified', value: stats?.verified_companies ?? 0 },
    { icon: Briefcase, label: 'Active Jobs', value: stats?.active_jobs ?? 0 },
    { icon: FileText, label: 'Applications', value: stats?.applications ?? 0 },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Super Admin</h1>
        <p className="text-slate-500">Platform overview & management</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardBody className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                <c.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500">{c.label}</p>
                <p className="text-2xl font-bold text-slate-800">{c.value}</p>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>
    </div>
  )
}
