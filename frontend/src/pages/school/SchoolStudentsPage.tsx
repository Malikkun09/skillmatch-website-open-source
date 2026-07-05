import { schoolApi } from '@/api'
import { Card, CardBody } from '@/components/ui/Card'
import { EmptyState, PageLoader } from '@/components/ui/Feedback'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { useQuery } from '@tanstack/react-query'

interface StudentItem {
  id: number
  name: string
  jurusan: string | null
  kelas: string | null
  profile_completeness: number
  portfolio_count: number
  application_count: number
}

export default function SchoolStudentsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['school-students'],
    queryFn: () =>
      schoolApi.students().then((r) => r.data) as Promise<{ items: StudentItem[] }>,
  })

  if (isLoading) return <PageLoader />

  const students = data?.items ?? []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Daftar Siswa</h1>
        <p className="text-slate-500">Progress career readiness per siswa</p>
      </div>

      {students.length > 0 ? (
        <div className="space-y-3">
          {students.map((s) => (
            <Card key={s.id}>
              <CardBody>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-semibold text-slate-800">{s.name}</h3>
                    <p className="text-sm text-slate-500">{s.jurusan} · {s.kelas}</p>
                  </div>
                  <div className="flex items-center gap-6 text-sm">
                    <div className="w-32">
                      <ProgressBar value={s.profile_completeness} />
                      <p className="mt-1 text-xs text-slate-500">{s.profile_completeness}% profil</p>
                    </div>
                    <span className="text-slate-500">{s.portfolio_count} portfolio</span>
                    <span className="text-slate-500">{s.application_count} lamaran</span>
                  </div>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState title="Belum ada siswa terdaftar" description="Siswa yang mendaftar dengan sekolah ini akan muncul di sini." />
      )}
    </div>
  )
}
