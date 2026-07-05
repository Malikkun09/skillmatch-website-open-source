import { studentApi } from '@/api'
import { Button } from '@/components/ui/Button'
import { Card, CardBody } from '@/components/ui/Card'
import { EmptyState, PageLoader } from '@/components/ui/Feedback'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Clock, Play } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'

export default function StudentQuizzesPage() {
  const { data: quizzes, isLoading } = useQuery({
    queryKey: ['quizzes'],
    queryFn: () => studentApi.quizzes().then((r) => r.data),
  })

  if (isLoading) return <PageLoader />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Skill Quiz</h1>
        <p className="text-slate-500">Bukti objektif skill-mu — hasil quiz mempengaruhi skor final</p>
      </div>

      {quizzes && quizzes.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {quizzes.map((quiz) => (
            <Card key={quiz.id}>
              <CardBody>
                <h3 className="font-semibold text-slate-800">{quiz.name}</h3>
                <p className="mt-1 text-sm text-slate-500">{quiz.description}</p>
                <div className="mt-3 flex items-center gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {quiz.time_limit_minutes} menit</span>
                  <span>{quiz.question_count ?? '?'} soal</span>
                  <span>Pass: {quiz.passing_score}%</span>
                </div>
                <Link to={`/student/quizzes/${quiz.id}`} className="mt-4 inline-block">
                  <Button size="sm"><Play className="h-3 w-3" /> Mulai Quiz</Button>
                </Link>
              </CardBody>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState title="Belum ada quiz tersedia" description="Quiz akan ditambahkan oleh admin untuk jurusanmu." />
      )}
    </div>
  )
}

export function StudentQuizTakePage() {
  const { id } = useParams<{ id: string }>()
  const quizId = parseInt(id ?? '0')
  const qc = useQueryClient()
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [result, setResult] = useState<{ score: number; passed: boolean } | null>(null)
  const [startTime] = useState(Date.now())

  const { data: quiz, isLoading } = useQuery({
    queryKey: ['quiz', quizId],
    queryFn: () => studentApi.quiz(quizId).then((r) => r.data),
    enabled: !!quizId,
  })

  const submitMutation = useMutation({
    mutationFn: () => {
      const duration = Math.round((Date.now() - startTime) / 1000)
      return studentApi.submitQuiz(quizId, answers, duration)
    },
    onSuccess: (res) => {
      setResult(res.data)
      qc.invalidateQueries({ queryKey: ['student-skills'] })
    },
  })

  if (isLoading) return <PageLoader />
  if (!quiz) return <EmptyState title="Quiz tidak ditemukan" />

  if (result) {
    return (
      <Card className="mx-auto max-w-lg">
        <CardBody className="text-center">
          <div className="text-5xl">{result.passed ? '🎉' : '📚'}</div>
          <h2 className="mt-4 text-2xl font-bold text-slate-900">Skor: {result.score}%</h2>
          <p className="mt-2 text-slate-500">{result.passed ? 'Lulus! Skill score-mu telah diperbarui.' : 'Belum lulus. Coba lagi setelah belajar.'}</p>
          <Link to="/student/quizzes" className="mt-4 inline-block"><Button>Kembali</Button></Link>
        </CardBody>
      </Card>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{quiz.name}</h1>
        <p className="text-slate-500">{quiz.questions?.length} soal · {quiz.time_limit_minutes} menit</p>
      </div>

      {quiz.questions?.map((q, i) => (
        <Card key={q.id}>
          <CardBody>
            <p className="mb-3 font-medium text-slate-800">{i + 1}. {q.question}</p>
            <div className="space-y-2">
              {q.options.map((opt) => (
                <label
                  key={opt}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                    answers[q.id] === opt ? 'border-brand-500 bg-brand-50' : 'border-slate-200 hover:border-brand-200'
                  }`}
                >
                  <input
                    type="radio"
                    name={`q-${q.id}`}
                    value={opt}
                    checked={answers[q.id] === opt}
                    onChange={() => setAnswers((a) => ({ ...a, [q.id]: opt }))}
                    className="text-brand-600"
                  />
                  {opt}
                </label>
              ))}
            </div>
          </CardBody>
        </Card>
      ))}

      <Button
        className="w-full"
        loading={submitMutation.isPending}
        disabled={Object.keys(answers).length < (quiz.questions?.length ?? 0)}
        onClick={() => submitMutation.mutate()}
      >
        Submit Quiz
      </Button>
    </div>
  )
}
