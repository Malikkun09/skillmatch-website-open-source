import { studentApi } from '@/api'
import { ApiError } from '@/api/client'
import { MatchBreakdown } from '@/components/MatchBreakdown'
import { Button } from '@/components/ui/Button'
import { Card, CardBody } from '@/components/ui/Card'
import { PageLoader } from '@/components/ui/Feedback'
import { Textarea } from '@/components/ui/Textarea'
import { formatCurrency } from '@/lib/utils'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

export default function StudentJobDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [coverLetter, setCoverLetter] = useState('')
  const [selectedPortfolioIds, setSelectedPortfolioIds] = useState<number[]>([])
  const [message, setMessage] = useState('')

  const { data: job, isLoading } = useQuery({
    queryKey: ['job', id],
    queryFn: () => studentApi.job(parseInt(id!)).then((r) => r.data),
    enabled: !!id,
  })

  const { data: portfolio } = useQuery({
    queryKey: ['portfolio'],
    queryFn: () => studentApi.portfolio().then((r) => r.data),
  })

  const portfolioOptions = useMemo(
    () => (portfolio ?? []).filter((p) => p.type !== 'experience' || p.external_url),
    [portfolio],
  )

  function togglePortfolio(pid: number) {
    setSelectedPortfolioIds((ids) =>
      ids.includes(pid) ? ids.filter((x) => x !== pid) : [...ids, pid],
    )
  }

  const applyMutation = useMutation({
    mutationFn: () =>
      studentApi.apply(
        parseInt(id!),
        coverLetter.trim() || undefined,
        selectedPortfolioIds.length > 0 ? selectedPortfolioIds : undefined,
      ),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['applications'] })
      navigate('/student/applications')
    },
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
          <div className="mt-4 space-y-3 text-sm text-slate-600">
            <p className="whitespace-pre-line">{job.description}</p>
            {job.requirements_text && (
              <>
                <h4 className="mt-4 font-semibold text-slate-800">Requirements</h4>
                <p className="whitespace-pre-line">{job.requirements_text}</p>
              </>
            )}
          </div>
        </CardBody>
      </Card>

      {match && <MatchBreakdown match={match} />}

      {match?.can_apply ? (
        <Card>
          <CardBody className="space-y-4">
            <h3 className="font-semibold text-slate-800">Kirim Lamaran</h3>
            <Textarea
              label="Cover Letter"
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              rows={4}
              placeholder="Ceritakan kenapa kamu cocok untuk posisi ini..."
            />

            {portfolioOptions.length > 0 && (
              <div>
                <p className="mb-2 text-sm font-medium text-slate-700">
                  Lampirkan Portfolio <span className="text-slate-400">(opsional)</span>
                </p>
                <div className="space-y-2">
                  {portfolioOptions.map((p) => {
                    const checked = selectedPortfolioIds.includes(p.id)
                    return (
                      <label
                        key={p.id}
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2 text-sm transition ${
                          checked ? 'border-brand-500 bg-brand-50' : 'border-slate-200 hover:border-brand-200'
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="mt-1 text-brand-600"
                          checked={checked}
                          onChange={() => togglePortfolio(p.id)}
                        />
                        <span className="flex-1">
                          <span className="block font-medium text-slate-800">{p.title}</span>
                          {p.description && (
                            <span className="line-clamp-2 text-xs text-slate-500">{p.description}</span>
                          )}
                        </span>
                      </label>
                    )
                  })}
                </div>
              </div>
            )}

            {message && <p className="text-sm text-rose-600">{message}</p>}
            <Button
              className="w-full"
              loading={applyMutation.isPending}
              onClick={() => applyMutation.mutate()}
            >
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
