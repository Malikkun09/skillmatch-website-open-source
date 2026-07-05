import { companyApi } from '@/api'
import { Badge } from '@/components/ui/Badge'
import { Card, CardBody } from '@/components/ui/Card'
import { PageLoader } from '@/components/ui/Feedback'
import { statusColor } from '@/lib/utils'
import { useQuery } from '@tanstack/react-query'
import { Briefcase, Users } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function CompanyDashboard() {
  const { data: company, isLoading } = useQuery({
    queryKey: ['company-profile'],
    queryFn: () => companyApi.profile().then((r) => r.data),
  })

  const { data: jobs } = useQuery({
    queryKey: ['company-jobs'],
    queryFn: () => companyApi.jobs().then((r) => r.data),
  })

  if (isLoading) return <PageLoader />

  const activeJobs = jobs?.filter((j) => j.status === 'active').length ?? 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{company?.name}</h1>
        <div className="mt-1 flex items-center gap-2">
          <p className="text-slate-500">Dashboard Recruiter</p>
          {company?.is_verified && <Badge className="bg-emerald-100 text-emerald-700">Terverifikasi</Badge>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <Briefcase className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Lowongan Aktif</p>
              <p className="text-2xl font-bold">{activeJobs}</p>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total Lowongan</p>
              <p className="text-2xl font-bold">{jobs?.length ?? 0}</p>
            </div>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardBody>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-slate-800">Lowongan Terbaru</h2>
            <Link to="/company/jobs" className="text-sm text-brand-600 hover:underline">Kelola →</Link>
          </div>
          {jobs?.slice(0, 5).map((job) => (
            <div key={job.id} className="flex items-center justify-between border-b border-slate-50 py-3 last:border-0">
              <div>
                <p className="font-medium text-slate-800">{job.title}</p>
                <p className="text-xs text-slate-500">{job.city} · {job.type}</p>
              </div>
              <Badge className={statusColor(job.status)}>{job.status}</Badge>
            </div>
          ))}
        </CardBody>
      </Card>
    </div>
  )
}
