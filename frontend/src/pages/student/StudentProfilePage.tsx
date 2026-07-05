import { studentApi } from '@/api'
import { ApiError } from '@/api/client'
import { Button } from '@/components/ui/Button'
import { Card, CardBody } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { PageLoader } from '@/components/ui/Feedback'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { Select } from '@/components/ui/Select'
import { useAuth } from '@/contexts/AuthContext'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type FormEvent, useEffect, useState } from 'react'

export default function StudentProfilePage() {
  const { refreshUser } = useAuth()
  const qc = useQueryClient()

  const { data: profile, isLoading } = useQuery({
    queryKey: ['student-profile'],
    queryFn: () => studentApi.profile().then((r) => r.data),
  })

  const [form, setForm] = useState({
    jurusan: '',
    kelas: '',
    graduation_year: '',
    city: '',
    province: '',
    bio: '',
  })
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (profile) {
      setForm({
        jurusan: profile.jurusan ?? '',
        kelas: profile.kelas ?? '',
        graduation_year: profile.graduation_year?.toString() ?? '',
        city: profile.city ?? '',
        province: profile.province ?? '',
        bio: profile.bio ?? '',
      })
    }
  }, [profile])

  const mutation = useMutation({
    mutationFn: () =>
      studentApi.updateProfile({
        ...form,
        graduation_year: form.graduation_year ? parseInt(form.graduation_year) : null,
        onboarding_step: 2,
      }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['student-profile'] })
      await qc.invalidateQueries({ queryKey: ['onboarding'] })
      await refreshUser()
      setMessage('Profil berhasil disimpan!')
    },
    onError: (err: ApiError) => setMessage(err.message),
  })

  if (isLoading) return <PageLoader />

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setMessage('')
    mutation.mutate()
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profil Siswa</h1>
        <p className="text-slate-500">Lengkapi profil untuk match score yang lebih akurat</p>
      </div>

      <Card>
        <CardBody>
          <div className="mb-6">
            <p className="text-sm text-slate-500">Kelengkapan Profil</p>
            <div className="mt-1 flex items-center gap-3">
              <ProgressBar value={profile?.profile_completeness ?? 0} className="flex-1" />
              <span className="font-bold text-brand-600">{profile?.profile_completeness ?? 0}%</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Select
              label="Jurusan"
              value={form.jurusan}
              onChange={(e) => setForm((f) => ({ ...f, jurusan: e.target.value }))}
              options={[
                { value: '', label: 'Pilih jurusan' },
                { value: 'RPL', label: 'RPL' },
                { value: 'TKJ', label: 'TKJ' },
                { value: 'MM', label: 'Multimedia' },
                { value: 'AKL', label: 'AKL' },
                { value: 'OTKP', label: 'OTKP' },
              ]}
            />
            <Input label="Kelas" value={form.kelas} onChange={(e) => setForm((f) => ({ ...f, kelas: e.target.value }))} placeholder="XII RPL 1" />
            <Input label="Tahun Lulus" type="number" value={form.graduation_year} onChange={(e) => setForm((f) => ({ ...f, graduation_year: e.target.value }))} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Kota" value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} />
              <Input label="Provinsi" value={form.province} onChange={(e) => setForm((f) => ({ ...f, province: e.target.value }))} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Bio</label>
              <textarea
                value={form.bio}
                onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                rows={3}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                placeholder="Ceritakan singkat tentang dirimu dan minat karier..."
              />
            </div>
            {message && <p className={`text-sm ${message.includes('berhasil') ? 'text-emerald-600' : 'text-rose-600'}`}>{message}</p>}
            <Button type="submit" loading={mutation.isPending}>Simpan Profil</Button>
          </form>
        </CardBody>
      </Card>
    </div>
  )
}
