import { studentApi } from '@/api'
import { Button } from '@/components/ui/Button'
import { Card, CardBody } from '@/components/ui/Card'
import { EmptyState, PageLoader } from '@/components/ui/Feedback'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, Circle, Map } from 'lucide-react'

export default function StudentRoadmapPage() {
  const qc = useQueryClient()

  const { data: roadmap, isLoading, refetch } = useQuery({
    queryKey: ['roadmap'],
    queryFn: () => studentApi.roadmap().then((r) => r.data).catch(() => null),
  })

  const generateMutation = useMutation({
    mutationFn: () => studentApi.generateRoadmap(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['roadmap'] })
      refetch()
    },
  })

  const taskMutation = useMutation({
    mutationFn: ({ week, taskIndex, completed }: { week: number; taskIndex: number; completed: boolean }) =>
      studentApi.updateRoadmapTask(week, taskIndex, completed),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['roadmap'] }),
  })

  if (isLoading) return <PageLoader />

  if (!roadmap) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Learning Roadmap</h1>
          <p className="text-slate-500">Milestone belajar menuju target kariermu</p>
        </div>
        <EmptyState
          title="Belum ada roadmap"
          description="Set target karier dulu, lalu generate roadmap belajar 6 minggu."
          action={
            <Button loading={generateMutation.isPending} onClick={() => generateMutation.mutate()}>
              <Map className="h-4 w-4" /> Generate Roadmap
            </Button>
          }
        />
      </div>
    )
  }

  const totalTasks = roadmap.milestones.reduce((acc, m) => acc + (m.tasks?.length ?? 0), 0)
  const completedTasks = roadmap.milestones.reduce(
    (acc, m) => acc + (m.tasks?.filter((t) => t.completed).length ?? 0),
    0,
  )
  const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Learning Roadmap</h1>
          <p className="text-slate-500">Target: {roadmap.career_role?.name}</p>
        </div>
        <Button variant="outline" size="sm" loading={generateMutation.isPending} onClick={() => generateMutation.mutate()}>
          Regenerate
        </Button>
      </div>

      <Card>
        <CardBody>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">Progress</span>
            <span className="font-medium">{completedTasks}/{totalTasks} task</span>
          </div>
          <ProgressBar value={progress} className="mt-2" color="emerald" />
        </CardBody>
      </Card>

      <div className="space-y-4">
        {roadmap.milestones.map((milestone) => (
          <Card key={milestone.week}>
            <CardBody>
              <h3 className="font-semibold text-slate-800">{milestone.title}</h3>
              <p className="mt-1 text-xs text-slate-500">Expected: {milestone.expected_evidence}</p>
              <ul className="mt-3 space-y-2">
                {milestone.tasks?.map((task, taskIndex) => (
                  <li key={taskIndex}>
                    <button
                      onClick={() =>
                        taskMutation.mutate({
                          week: milestone.week,
                          taskIndex,
                          completed: !task.completed,
                        })
                      }
                      className="flex w-full items-start gap-3 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-slate-50"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-500" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 flex-shrink-0 text-slate-300" />
                      )}
                      <span className={task.completed ? 'text-slate-400 line-through' : 'text-slate-700'}>
                        {task.title}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              {milestone.resources?.length > 0 && (
                <div className="mt-3 border-t border-slate-100 pt-3">
                  <p className="text-xs font-medium text-slate-500">Resources:</p>
                  {milestone.resources.map((r) => (
                    <a key={r.url} href={r.url} target="_blank" rel="noreferrer" className="block text-xs text-brand-600 hover:underline">
                      {r.title}
                    </a>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        ))}
      </div>
    </div>
  )
}
