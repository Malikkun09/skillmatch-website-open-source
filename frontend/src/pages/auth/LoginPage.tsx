import { ApiError } from '@/api/client'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/Button'
import { Card, CardBody } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { type FormEvent, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(email, password)
      const role = user.role?.slug
      if (from) navigate(from, { replace: true })
      else if (role === 'student') navigate('/student', { replace: true })
      else if (role === 'company') navigate('/company', { replace: true })
      else if (role === 'school_admin') navigate('/school', { replace: true })
      else if (role === 'super_admin') navigate('/admin', { replace: true })
      else navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Login gagal')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardBody>
        <h1 className="text-2xl font-bold text-slate-900">Masuk</h1>
        <p className="mt-1 text-sm text-slate-500">Lanjutkan perjalanan kariermu</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          {error && <p className="text-sm text-rose-600">{error}</p>}
          <Button type="submit" className="w-full" loading={loading}>Masuk</Button>
        </form>

        <p className="mt-4 text-center text-sm text-slate-500">
          Belum punya akun?{' '}
          <Link to="/register" className="font-medium text-brand-600 hover:underline">Daftar</Link>
        </p>

        <div className="mt-6 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
          <p className="font-medium text-slate-700">Demo account:</p>
          <p>siswa@skillmatch.test / password</p>
        </div>
      </CardBody>
    </Card>
  )
}
