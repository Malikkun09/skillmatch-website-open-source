import { studentApi } from '@/api'
import { MatchScore } from '@/components/MatchBreakdown'
import { Badge } from '@/components/ui/Badge'
import { Card, CardBody } from '@/components/ui/Card'
import { EmptyState, PageLoader } from '@/components/ui/Feedback'
import { formatCurrency } from '@/lib/utils'
import { useQuery } from '@tanstack/react-query'
import { Building2, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function StudentJobsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['jobs'],
    queryFn: () => studentApi.jobs().then((r) => r.data),
  })

  if (isLoading) return <PageLoader />

  const jobs = data?.items ?? []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Lowongan Magang & Kerja</h1>
        <p className="text-slate-500">Diurutkan berdasarkan match score — transparan & jelas alasannya</p>
      </div>

      {jobs.length > 0 ? (
        <div className="space-y-4">
          {jobs.map((job) => (
            <Link key={job.id} to={`/student/jobs/${job.id}`}>
              <Card className="transition hover:border-brand-200">
                <CardBody>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-slate-800">{job.title}</h3>
                        <Badge className="bg-slate-100 text-slate-600">{job.type}</Badge>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                        <span className="flex items-center gap-1"><Building2 className="h-3 w-3" /> {job.company?.name}</span>
                        {job.city && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {job.city}</span>}
                        {job.salary_min && <span>{formatCurrency(job.salary_min)} - {formatCurrency(job.salary_max ?? job.salary_min)}</span>}
                      </div>
                    </div>
                    {job.match && <MatchScore match={job.match} />}
                  </div>
                </CardBody>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState title="Belum ada lowongan" description="Cek kembali nanti atau lengkapi profil untuk match lebih baik." />
      )}
    </div>
  )
}
