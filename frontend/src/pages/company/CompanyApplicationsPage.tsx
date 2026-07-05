import { companyApi } from '@/api'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody } from '@/components/ui/Card'
import { PageLoader } from '@/components/ui/Feedback'
import { statusColor } from '@/lib/utils'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'

export default function CompanyApplicationsPage() {
  const { id } = useParams<{ id: string }>()
  const qc = useQueryClient()

  const { data: applications, isLoading } = useQuery({
    queryKey: ['job-applications', id],
    queryFn: () => companyApi.jobApplications(parseInt(id!)).then((r) => r.data),
    enabled: !!id,
  })

  const updateStatus = useMutation({
    mutationFn: ({ appId, status }: { appId: number; status: string }) =>
      companyApi.updateApplicationStatus(appId, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['job-applications', id] }),
  })

  if (isLoading) return <PageLoader />

  return (
    <div className="space-y-6">
      <Link to="/company/jobs" className="text-sm text-brand-600 hover:underline">← Kembali</Link>
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Kandidat</h1>
        <p className="text-slate-500">Diurutkan berdasarkan match score</p>
      </div>

      {applications && applications.length > 0 ? (
        <div className="space-y-4">
          {applications.map((app) => (
            <Card key={app.id}>
              <CardBody>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-semibold text-slate-800">{app.student?.name}</h3>
                    <p className="text-sm text-slate-500">{app.student?.jurusan} · {app.student?.city}</p>
                    <p className="mt-1 text-sm font-medium text-brand-600">Match {app.match_score}%</p>
                    {app.cover_letter && (
                      <p className="mt-2 text-sm text-slate-600 line-clamp-2">{app.cover_letter}</p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className={statusColor(app.status)}>{app.status}</Badge>
                    {app.status === 'pending' && (
                      <>
                        <Button size="sm" variant="outline" onClick={() => updateStatus.mutate({ appId: app.id, status: 'reviewed' })}>
                          Review
                        </Button>
                        <Button size="sm" onClick={() => updateStatus.mutate({ appId: app.id, status: 'shortlisted' })}>
                          Shortlist
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => updateStatus.mutate({ appId: app.id, status: 'rejected' })}>
                          Tolak
                        </Button>
                      </>
                    )}
                    {app.status === 'shortlisted' && (
                      <Button size="sm" onClick={() => updateStatus.mutate({ appId: app.id, status: 'interview' })}>
                        Interview
                      </Button>
                    )}
                    {app.status === 'interview' && (
                      <Button size="sm" onClick={() => updateStatus.mutate({ appId: app.id, status: 'accepted' })}>
                        Terima
                      </Button>
                    )}
                  </div>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      ) : (
        <Card><CardBody className="text-center text-slate-500">Belum ada pelamar</CardBody></Card>
      )}
    </div>
  )
}
