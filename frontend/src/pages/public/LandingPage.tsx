import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardBody } from '@/components/ui/Card'
import { ArrowRight, Briefcase, Map, Target, Zap } from 'lucide-react'

const steps = [
  { icon: Zap, title: 'Assessment Skill', desc: 'Self-assessment + quiz untuk ukur skill objektif berbasis bukti.' },
  { icon: Target, title: 'Gap Analysis', desc: 'Lihat skill yang sudah met, partial, atau masih gap ke target karier.' },
  { icon: Map, title: 'Roadmap Belajar', desc: 'Dapat milestone mingguan yang actionable, bukan teori kosong.' },
  { icon: Briefcase, title: 'Match & Apply', desc: 'Lowongan magang/kerja dengan skor match transparan + alasan.' },
]

const roles = [
  { title: 'Frontend Developer', jurusan: 'RPL, MM' },
  { title: 'Backend Developer', jurusan: 'RPL, TKJ' },
  { title: 'Network Admin', jurusan: 'TKJ' },
  { title: 'Digital Marketing', jurusan: 'Bisnis, MM' },
]

export default function LandingPage() {
  return (
    <>
      {/* Hero */}
      <section className="gradient-hero">
        <div className="mx-auto max-w-6xl px-4 py-20 md:py-28">
          <div className="grid items-center gap-12 md:grid-cols-2">
            <div>
              <span className="mb-4 inline-block rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">
                GPS Karier untuk Siswa SMK
              </span>
              <h1 className="text-4xl font-extrabold leading-tight text-slate-900 md:text-5xl">
                Tahu skill kamu.
                <span className="text-brand-600"> Tahu langkah berikutnya.</span>
              </h1>
              <p className="mt-4 text-lg text-slate-600">
                SkillMatch membantu siswa SMK memetakan skill, melihat gap ke target karier, dan melamar magang/kerja pertama dengan confidence.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/register">
                  <Button size="lg">
                    Mulai Gratis <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/login">
                  <Button variant="outline" size="lg">Sudah Punya Akun</Button>
                </Link>
              </div>
            </div>

            {/* Mock dashboard card */}
            <Card className="overflow-hidden">
              <CardBody className="space-y-4 p-6">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-slate-800">Match Score</p>
                  <span className="rounded-xl bg-emerald-50 px-3 py-1 text-sm font-bold text-emerald-600">72%</span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
                    <span>✅ React</span><span className="font-medium">78/80</span>
                  </div>
                  <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
                    <span>⚠️ Git</span><span className="font-medium">45/60</span>
                  </div>
                  <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
                    <span>❌ TypeScript</span><span className="font-medium">20/50</span>
                  </div>
                </div>
                <p className="rounded-lg bg-brand-50 p-3 text-xs text-brand-800">
                  Fokuskan roadmap minggu 3–4 pada TypeScript sebelum apply.
                </p>
              </CardBody>
            </Card>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-bold text-slate-900">Cara Kerja SkillMatch</h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-slate-600">
            Bukan LMS. Platform career readiness dari assessment sampai apply.
          </p>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <Card key={s.title} className="relative">
                <CardBody>
                  <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
                    <s.icon className="h-5 w-5" />
                  </span>
                  <span className="absolute right-4 top-4 text-2xl font-bold text-slate-100">{i + 1}</span>
                  <h3 className="font-semibold text-slate-800">{s.title}</h3>
                  <p className="mt-1 text-sm text-slate-500">{s.desc}</p>
                </CardBody>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Role examples */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-3xl font-bold text-slate-900">Role yang Realistis untuk SMK</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {roles.map((r) => (
              <Card key={r.title}>
                <CardBody>
                  <h3 className="font-semibold text-slate-800">{r.title}</h3>
                  <p className="mt-1 text-sm text-slate-500">Jurusan: {r.jurusan}</p>
                </CardBody>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="gradient-hero py-20">
        <div className="mx-auto max-w-2xl px-4 text-center">
          <h2 className="text-3xl font-bold text-slate-900">Siap mulai perjalanan kariermu?</h2>
          <p className="mt-3 text-slate-600">Gratis untuk siswa SMK. Daftar dan mulai assessment hari ini.</p>
          <Link to="/register" className="mt-6 inline-block">
            <Button size="lg">Daftar Sekarang</Button>
          </Link>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-8 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} SkillMatch — Career GPS untuk Generasi SMK
      </footer>
    </>
  )
}
