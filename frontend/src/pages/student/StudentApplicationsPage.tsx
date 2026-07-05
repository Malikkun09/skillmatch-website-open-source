import { studentApi } from '@/api'
import { Badge } from '@/components/ui/Badge'
import { Card, CardBody } from '@/components/ui/Card'
import { EmptyState, PageLoader } from '@/components/ui/Feedback'
import { statusColor } from '@/lib/utils'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'

export default function StudentApplicationsPage() {
  const { data: applications, isLoading } = useQuery({
    queryKey: ['applications'],
    queryFn: () => studentApi.applications().then((r) => r.data),
  })

  if (isLoading) return <PageLoader />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tracking Lamaran</h1>
        <p className="text-slate-500">Pantau status lamaran magang/kerja kamu</p>
      </div>

      {applications && applications.length > 0 ? (
        <div className="space-y-4">
          {applications.map((app) => (
            <Card key={app.id}>
              <CardBody>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-semibold text-slate-800">{app.job?.title}</h3>
                    <p className="text-sm text-slate-500">{app.job?.company?.name}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      Dilamar: {new Date(app.applied_at).toLocaleDateString('id-ID')}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-slate-600">Match {app.match_score}%</span>
                    <Badge className={statusColor(app.status)}>{app.status}</Badge>
                  </div>
                </div>

                {app.status_logs && app.status_logs.length > 0 && (
                  <div className="mt-4 border-t border-slate-100 pt-3">
                    <p className="mb-2 text-xs font-medium uppercase text-slate-400">Timeline</p>
                    {app.status_logs.map((log, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm text-slate-600">
                        <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
                        <Badge className={statusColor(log.status)}>{log.status}</Badge>
                        {log.note && <span className="text-slate-500">— {log.note}</span>}
                        <span className="text-xs text-slate-400">
                          {new Date(log.created_at).toLocaleDateString('id-ID')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardBody>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Belum ada lamaran"
          description="Cari lowongan yang cocok dan apply dengan match score transparan."
          action={<Link to="/student/jobs" className="text-brand-600 hover:underline">Lihat Lowongan →</Link>}
        />
      )}
    </div>
  )
}
