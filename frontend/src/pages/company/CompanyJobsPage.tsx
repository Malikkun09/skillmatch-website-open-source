import { catalogApi, companyApi } from '@/api'
import { Button } from '@/components/ui/Button'
import { Card, CardBody } from '@/components/ui/Card'
import { EmptyState, PageLoader } from '@/components/ui/Feedback'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Badge } from '@/components/ui/Badge'
import { statusColor } from '@/lib/utils'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'

export default function CompanyJobsPage() {
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    title: '',
    type: 'internship',
    description: '',
    city: '',
    province: '',
    salary_min: '',
    salary_max: '',
    status: 'active',
    skill_ids: [] as number[],
  })

  const { data: jobs, isLoading } = useQuery({
    queryKey: ['company-jobs'],
    queryFn: () => companyApi.jobs().then((r) => r.data),
  })

  const { data: skills } = useQuery({
    queryKey: ['skills-catalog'],
    queryFn: () => catalogApi.skills().then((r) => r.data),
  })

  const createMutation = useMutation({
    mutationFn: () =>
      companyApi.createJob({
        ...form,
        salary_min: form.salary_min ? parseInt(form.salary_min) : null,
        salary_max: form.salary_max ? parseInt(form.salary_max) : null,
        skills: form.skill_ids.map((id) => ({
          skill_id: id,
          min_level: 3,
          weight: 5,
          is_critical: false,
        })),
      }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['company-jobs'] })
      setShowForm(false)
    },
  })

  if (isLoading) return <PageLoader />

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    createMutation.mutate()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Kelola Lowongan</h1>
          <p className="text-slate-500">Posting magang & kerja untuk siswa SMK</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}><Plus className="h-4 w-4" /> Buat Lowongan</Button>
      </div>

      {showForm && (
        <Card>
          <CardBody>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input label="Judul Posisi" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} required />
              <Select
                label="Tipe"
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                options={[
                  { value: 'internship', label: 'Magang' },
                  { value: 'job', label: 'Kerja Full-time' },
                  { value: 'part_time', label: 'Part-time' },
                ]}
              />
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Deskripsi</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  rows={4}
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Kota" value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} />
                <Input label="Provinsi" value={form.province} onChange={(e) => setForm((f) => ({ ...f, province: e.target.value }))} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Gaji Min" type="number" value={form.salary_min} onChange={(e) => setForm((f) => ({ ...f, salary_min: e.target.value }))} />
                <Input label="Gaji Max" type="number" value={form.salary_max} onChange={(e) => setForm((f) => ({ ...f, salary_max: e.target.value }))} />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Skill Requirements</label>
                <div className="flex flex-wrap gap-2">
                  {skills?.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          skill_ids: f.skill_ids.includes(s.id)
                            ? f.skill_ids.filter((id) => id !== s.id)
                            : [...f.skill_ids, s.id],
                        }))
                      }
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        form.skill_ids.includes(s.id) ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {s.name}
                    </button>
                  ))}
                </div>
              </div>
              <Button type="submit" loading={createMutation.isPending}>Publish Lowongan</Button>
            </form>
          </CardBody>
        </Card>
      )}

      {jobs && jobs.length > 0 ? (
        <div className="space-y-3">
          {jobs.map((job) => (
            <Card key={job.id}>
              <CardBody className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-slate-800">{job.title}</h3>
                  <p className="text-sm text-slate-500">{job.city} · {job.type}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className={statusColor(job.status)}>{job.status}</Badge>
                  <Link to={`/company/jobs/${job.id}/applications`}>
                    <Button size="sm" variant="outline">Kandidat</Button>
                  </Link>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState title="Belum ada lowongan" description="Buat lowongan pertama untuk menarik kandidat SMK." />
      )}
    </div>
  )
}
