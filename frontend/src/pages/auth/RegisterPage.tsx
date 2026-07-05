import { ApiError } from '@/api/client'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/Button'
import { Card, CardBody } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    role: 'student',
    jurusan: 'RPL',
    company_name: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function update(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await register(form)
      const role = user.role?.slug
      if (role === 'student') navigate('/student/profile', { replace: true })
      else if (role === 'company') navigate('/company', { replace: true })
      else navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Registrasi gagal')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardBody>
        <h1 className="text-2xl font-bold text-slate-900">Daftar</h1>
        <p className="mt-1 text-sm text-slate-500">Mulai petualangan kariermu</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Input label="Nama Lengkap" value={form.name} onChange={(e) => update('name', e.target.value)} required />
          <Input label="Email" type="email" value={form.email} onChange={(e) => update('email', e.target.value)} required />
          <Select
            label="Daftar Sebagai"
            value={form.role}
            onChange={(e) => update('role', e.target.value)}
            options={[
              { value: 'student', label: 'Siswa SMK / Fresh Graduate' },
              { value: 'company', label: 'Perusahaan / Recruiter' },
            ]}
          />
          {form.role === 'student' && (
            <Select
              label="Jurusan"
              value={form.jurusan}
              onChange={(e) => update('jurusan', e.target.value)}
              options={[
                { value: 'RPL', label: 'RPL' },
                { value: 'TKJ', label: 'TKJ' },
                { value: 'MM', label: 'Multimedia' },
                { value: 'AKL', label: 'AKL' },
                { value: 'OTKP', label: 'OTKP' },
              ]}
            />
          )}
          {form.role === 'company' && (
            <Input label="Nama Perusahaan" value={form.company_name} onChange={(e) => update('company_name', e.target.value)} required />
          )}
          <Input label="Password" type="password" value={form.password} onChange={(e) => update('password', e.target.value)} required />
          <Input label="Konfirmasi Password" type="password" value={form.password_confirmation} onChange={(e) => update('password_confirmation', e.target.value)} required />
          {error && <p className="text-sm text-rose-600">{error}</p>}
          <Button type="submit" className="w-full" loading={loading}>Daftar</Button>
        </form>

        <p className="mt-4 text-center text-sm text-slate-500">
          Sudah punya akun?{' '}
          <Link to="/login" className="font-medium text-brand-600 hover:underline">Masuk</Link>
        </p>
      </CardBody>
    </Card>
  )
}
