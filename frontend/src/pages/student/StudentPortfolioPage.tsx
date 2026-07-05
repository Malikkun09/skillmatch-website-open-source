import { catalogApi, studentApi } from '@/api'
import { Button } from '@/components/ui/Button'
import { Card, CardBody } from '@/components/ui/Card'
import { EmptyState, PageLoader } from '@/components/ui/Feedback'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Badge } from '@/components/ui/Badge'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ExternalLink, Plus, Trash2 } from 'lucide-react'
import { type FormEvent, useState } from 'react'

export default function StudentPortfolioPage() {
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    type: 'project',
    title: '',
    description: '',
    external_url: '',
    tech_stack: '',
    skills_tagged: [] as number[],
  })

  const { data: items, isLoading } = useQuery({
    queryKey: ['portfolio'],
    queryFn: () => studentApi.portfolio().then((r) => r.data),
  })

  const { data: skills } = useQuery({
    queryKey: ['skills-catalog'],
    queryFn: () => catalogApi.skills().then((r) => r.data),
  })

  const createMutation = useMutation({
    mutationFn: () =>
      studentApi.createPortfolio({
        type: form.type as 'project' | 'certificate' | 'experience',
        title: form.title,
        description: form.description,
        external_url: form.external_url || null,
        tech_stack: form.tech_stack ? form.tech_stack.split(',').map((s) => s.trim()) : null,
        skills_tagged: form.skills_tagged,
        is_featured: false,
      }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['portfolio'] })
      await qc.invalidateQueries({ queryKey: ['student-skills'] })
      await qc.invalidateQueries({ queryKey: ['onboarding'] })
      setShowForm(false)
      setForm({ type: 'project', title: '', description: '', external_url: '', tech_stack: '', skills_tagged: [] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => studentApi.deletePortfolio(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['portfolio'] }),
  })

  if (isLoading) return <PageLoader />

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    createMutation.mutate()
  }

  function toggleSkill(skillId: number) {
    setForm((f) => ({
      ...f,
      skills_tagged: f.skills_tagged.includes(skillId)
        ? f.skills_tagged.filter((id) => id !== skillId)
        : [...f.skills_tagged, skillId],
    }))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Portfolio</h1>
          <p className="text-slate-500">Project & bukti skill — lebih bernilai dari klaim kosong</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4" /> Tambah
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardBody>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Select
                label="Tipe"
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                options={[
                  { value: 'project', label: 'Project' },
                  { value: 'certificate', label: 'Sertifikat' },
                  { value: 'experience', label: 'Pengalaman/Magang' },
                ]}
              />
              <Input label="Judul" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} required />
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Deskripsi</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  rows={3}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                />
              </div>
              <Input label="Link Demo/GitHub" value={form.external_url} onChange={(e) => setForm((f) => ({ ...f, external_url: e.target.value }))} placeholder="https://github.com/..." />
              <Input label="Tech Stack (pisahkan koma)" value={form.tech_stack} onChange={(e) => setForm((f) => ({ ...f, tech_stack: e.target.value }))} placeholder="React, Laravel, MySQL" />
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Skill Terkait</label>
                <div className="flex flex-wrap gap-2">
                  {skills?.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleSkill(s.id)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                        form.skills_tagged.includes(s.id) ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {s.name}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit" loading={createMutation.isPending}>Simpan</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Batal</Button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}

      {items && items.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <Card key={item.id}>
              <CardBody>
                <div className="flex items-start justify-between">
                  <div>
                    <Badge className="mb-2 bg-slate-100 text-slate-600">{item.type}</Badge>
                    <h3 className="font-semibold text-slate-800">{item.title}</h3>
                    <p className="mt-1 text-sm text-slate-500 line-clamp-2">{item.description}</p>
                  </div>
                  <button onClick={() => deleteMutation.mutate(item.id)} className="text-slate-400 hover:text-rose-500">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                {item.tech_stack && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {item.tech_stack.map((t) => (
                      <Badge key={t} className="bg-brand-50 text-brand-700">{t}</Badge>
                    ))}
                  </div>
                )}
                {item.external_url && (
                  <a href={item.external_url} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm text-brand-600 hover:underline">
                    <ExternalLink className="h-3 w-3" /> Lihat
                  </a>
                )}
                <p className="mt-2 text-xs text-slate-400">Evidence score: {item.evidence_score}</p>
              </CardBody>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Portfolio masih kosong"
          description="Upload project pertamamu — bahkan project kecil pun berharga sebagai bukti skill."
          action={<Button onClick={() => setShowForm(true)}><Plus className="h-4 w-4" /> Tambah Project</Button>}
        />
      )}
    </div>
  )
}
