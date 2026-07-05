import { catalogApi, studentApi } from '@/api'
import { ApiError } from '@/api/client'
import { MatchScore } from '@/components/MatchBreakdown'
import { Button } from '@/components/ui/Button'
import { Card, CardBody } from '@/components/ui/Card'
import { PageLoader } from '@/components/ui/Feedback'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

export default function StudentCareerPage() {
  const qc = useQueryClient()
  const [selectedRole, setSelectedRole] = useState<number | null>(null)
  const [message, setMessage] = useState('')

  const { data: roles, isLoading: loadingRoles } = useQuery({
    queryKey: ['career-roles'],
    queryFn: () => catalogApi.careerRoles().then((r) => r.data),
  })

  const { data: gap, isLoading: loadingGap, refetch: refetchGap } = useQuery({
    queryKey: ['skill-gap'],
    queryFn: () => studentApi.skillGap().then((r) => r.data),
    retry: false,
  })

  const { data: recommendations } = useQuery({
    queryKey: ['role-recommendations'],
    queryFn: () => studentApi.roleRecommendations().then((r) => r.data),
  })

  const setTarget = useMutation({
    mutationFn: (roleId: number) => studentApi.setCareerTarget(roleId, 'primary'),
    onSuccess: async () => {
      setMessage('Target karier disimpan!')
      await qc.invalidateQueries({ queryKey: ['skill-gap'] })
      await qc.invalidateQueries({ queryKey: ['onboarding'] })
      refetchGap()
    },
    onError: (err: ApiError) => setMessage(err.message),
  })

  if (loadingRoles) return <PageLoader />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Karier & Skill Gap</h1>
        <p className="text-slate-500">Pilih target karier dan lihat gap skill-mu</p>
      </div>

      {/* Role selection */}
      <Card>
        <CardBody>
          <h2 className="mb-4 font-semibold text-slate-800">Pilih Target Karier</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {roles?.map((role) => (
              <button
                key={role.id}
                onClick={() => setSelectedRole(role.id)}
                className={`rounded-xl border p-4 text-left transition ${
                  selectedRole === role.id ? 'border-brand-500 bg-brand-50' : 'border-slate-200 hover:border-brand-200'
                }`}
              >
                <p className="font-medium text-slate-800">{role.name}</p>
                <p className="mt-1 text-xs text-slate-500">{role.description?.slice(0, 80)}...</p>
                {role.avg_salary_range && (
                  <p className="mt-2 text-xs font-medium text-brand-600">{role.avg_salary_range}</p>
                )}
              </button>
            ))}
          </div>
          {selectedRole && (
            <Button className="mt-4" loading={setTarget.isPending} onClick={() => setTarget.mutate(selectedRole)}>
              Set sebagai Target Utama
            </Button>
          )}
          {message && <p className="mt-2 text-sm text-emerald-600">{message}</p>}
        </CardBody>
      </Card>

      {/* Recommendations */}
      {recommendations && recommendations.length > 0 && (
        <Card>
          <CardBody>
            <h2 className="mb-4 font-semibold text-slate-800">Rekomendasi Berdasarkan Skill</h2>
            <div className="space-y-3">
              {recommendations.map((rec) => (
                <div key={rec.role.id} className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3">
                  <div>
                    <p className="font-medium">{rec.role.name}</p>
                    <p className="text-xs text-slate-500">{rec.match.recommendation}</p>
                  </div>
                  <MatchScore match={rec.match} />
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Gap analysis */}
      {gap && (
        <Card>
          <CardBody>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-slate-800">Skill Gap: {gap.career_role.name}</h2>
                <p className="text-sm text-slate-500">
                  {gap.summary.met} met · {gap.summary.partial} partial · {gap.summary.gap} gap
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-brand-600">{gap.readiness_percentage}%</p>
                <p className="text-xs text-slate-500">Readiness</p>
              </div>
            </div>
            <ProgressBar value={gap.readiness_percentage} color="emerald" />

            <div className="mt-6 space-y-2">
              <h3 className="text-sm font-semibold text-rose-600">Prioritas Skill (Gap)</h3>
              {gap.priority_skills.map((s) => (
                <div key={s.skill} className="flex items-center justify-between rounded-lg bg-rose-50 px-3 py-2 text-sm">
                  <span>❌ {s.skill} {s.is_critical && '(Kritis)'}</span>
                  <span className="font-medium text-rose-600">-{s.gap} poin</span>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {!gap && !loadingGap && (
        <Card>
          <CardBody className="text-center text-slate-500">
            Pilih target karier terlebih dahulu untuk melihat skill gap analysis.
          </CardBody>
        </Card>
      )}
    </div>
  )
}
