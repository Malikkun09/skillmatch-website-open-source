import { studentApi } from '@/api'
import { ApiError } from '@/api/client'
import { MatchBreakdown } from '@/components/MatchBreakdown'
import { Button } from '@/components/ui/Button'
import { Card, CardBody } from '@/components/ui/Card'
import { PageLoader } from '@/components/ui/Feedback'
import { formatCurrency } from '@/lib/utils'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

export default function StudentJobDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [coverLetter, setCoverLetter] = useState('')
  const [message, setMessage] = useState('')

  const { data: job, isLoading } = useQuery({
    queryKey: ['job', id],
    queryFn: () => studentApi.job(parseInt(id!)).then((r) => r.data),
    enabled: !!id,
  })

  const applyMutation = useMutation({
    mutationFn: () => studentApi.apply(parseInt(id!), coverLetter),
    onSuccess: () => navigate('/student/applications'),
    onError: (err: ApiError) => setMessage(err.message),
  })

  if (isLoading) return <PageLoader />
  if (!job) return <p>Lowongan tidak ditemukan</p>

  const match = job.match

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to="/student/jobs" className="text-sm text-brand-600 hover:underline">← Kembali ke lowongan</Link>

      <Card>
        <CardBody>
          <h1 className="text-2xl font-bold text-slate-900">{job.title}</h1>
          <p className="mt-1 text-slate-500">{job.company?.name} · {job.city}</p>
          {job.salary_min && (
            <p className="mt-2 font-medium text-brand-600">
              {formatCurrency(job.salary_min)} - {formatCurrency(job.salary_max ?? job.salary_min)}
            </p>
          )}
          <div className="mt-4 prose prose-sm max-w-none text-slate-600">
            <p>{job.description}</p>
            {job.requirements_text && (
              <>
                <h4 className="mt-4 font-semibold">Requirements</h4>
                <p>{job.requirements_text}</p>
              </>
            )}
          </div>
        </CardBody>
      </Card>

      {match && <MatchBreakdown match={match} />}

      {match?.can_apply ? (
        <Card>
          <CardBody>
            <h3 className="font-semibold text-slate-800">Kirim Lamaran</h3>
            <textarea
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              rows={4}
              placeholder="Cover letter singkat — kenapa kamu cocok untuk posisi ini..."
              className="mt-3 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-brand-500"
            />
            {message && <p className="mt-2 text-sm text-rose-600">{message}</p>}
            <Button className="mt-3" loading={applyMutation.isPending} onClick={() => applyMutation.mutate()}>
              {match.is_recommended ? 'Apply Sekarang' : 'Apply (dengan peringatan)'}
            </Button>
          </CardBody>
        </Card>
      ) : (
        <Card className="border-rose-200 bg-rose-50">
          <CardBody>
            <p className="text-sm text-rose-700">
              Match score terlalu rendah untuk apply. Tingkatkan skill dan portfolio dulu, lalu cek roadmap.
            </p>
          </CardBody>
        </Card>
      )}
    </div>
  )
}
