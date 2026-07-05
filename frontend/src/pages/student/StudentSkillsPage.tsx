import { catalogApi, studentApi } from '@/api'
import { ApiError } from '@/api/client'
import { Button } from '@/components/ui/Button'
import { Card, CardBody } from '@/components/ui/Card'
import { PageLoader } from '@/components/ui/Feedback'
import { levelLabel } from '@/lib/utils'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

export default function StudentSkillsPage() {
  const qc = useQueryClient()
  const [ratings, setRatings] = useState<Record<number, number>>({})
  const [message, setMessage] = useState('')

  const { data: allSkills, isLoading: loadingSkills } = useQuery({
    queryKey: ['skills-catalog'],
    queryFn: () => catalogApi.skills().then((r) => r.data),
  })

  const { data: mySkills, isLoading: loadingMy } = useQuery({
    queryKey: ['student-skills'],
    queryFn: () => studentApi.skills().then((r) => r.data),
  })

  const mutation = useMutation({
    mutationFn: () => {
      const skills = Object.entries(ratings).map(([skill_id, level]) => ({
        skill_id: parseInt(skill_id),
        level,
      }))
      return studentApi.selfAssess(skills)
    },
    onSuccess: async () => {
      setMessage('Self-assessment tersimpan!')
      await qc.invalidateQueries({ queryKey: ['student-skills'] })
      await qc.invalidateQueries({ queryKey: ['onboarding'] })
    },
    onError: (err: ApiError) => setMessage(err.message),
  })

  if (loadingSkills || loadingMy) return <PageLoader />

  const domains = [...new Set(allSkills?.map((s) => s.domain) ?? [])]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Skill Assessment</h1>
        <p className="text-slate-500">Nilai skill-mu (1-5). Bukti project & quiz akan meningkatkan skor final.</p>
      </div>

      {/* Current scores */}
      {mySkills && mySkills.length > 0 && (
        <Card>
          <CardBody>
            <h2 className="mb-3 font-semibold text-slate-800">Skill Saat Ini</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {mySkills.map((ss) => (
                <div key={ss.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
                  <span>{ss.skill?.name}</span>
                  <span className="font-medium text-brand-600">
                    {ss.final_score} · {levelLabel(ss.level)}
                  </span>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Self assess */}
      <Card>
        <CardBody>
          <h2 className="mb-4 font-semibold text-slate-800">Self-Assessment</h2>
          {domains.map((domain) => (
            <div key={domain} className="mb-6">
              <h3 className="mb-2 text-sm font-medium text-slate-500">{domain}</h3>
              <div className="space-y-3">
                {allSkills?.filter((s) => s.domain === domain).map((skill) => (
                  <div key={skill.id} className="flex items-center justify-between gap-4">
                    <span className="text-sm font-medium text-slate-700">{skill.name}</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setRatings((r) => ({ ...r, [skill.id]: level }))}
                          className={`h-8 w-8 rounded-lg text-sm font-medium transition ${
                            ratings[skill.id] === level
                              ? 'bg-brand-600 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-brand-100'
                          }`}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {message && <p className="mb-3 text-sm text-emerald-600">{message}</p>}
          <Button
            onClick={() => mutation.mutate()}
            loading={mutation.isPending}
            disabled={Object.keys(ratings).length === 0}
          >
            Simpan Self-Assessment
          </Button>
        </CardBody>
      </Card>
    </div>
  )
}
