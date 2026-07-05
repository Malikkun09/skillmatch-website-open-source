import type { MatchData } from '@/types'
import { matchColor, skillStatusIcon } from '@/lib/utils'
import { Badge } from '@/components/ui/Badge'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'

export function MatchScore({ match }: { match: MatchData }) {
  return (
    <div className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-sm font-bold ${matchColor(match.match_percentage)}`}>
      Match {match.match_percentage}%
    </div>
  )
}

export function MatchBreakdown({ match }: { match: MatchData }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-slate-800">Breakdown Match</h3>
          <MatchScore match={match} />
        </div>
      </CardHeader>
      <CardBody className="space-y-4">
        <div className="space-y-2">
          {match.breakdown.skills.map((s) => (
            <div key={s.skill_id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
              <span>
                {skillStatusIcon(s.status)} {s.skill}
                {s.is_critical && <Badge className="ml-2 bg-rose-100 text-rose-700">Kritis</Badge>}
              </span>
              <span className="font-medium text-slate-600">
                {s.user_score}/{s.required}
              </span>
            </div>
          ))}
        </div>

        {match.breakdown.bonuses.length > 0 && (
          <div>
            <p className="mb-1 text-xs font-medium uppercase text-emerald-600">Bonus</p>
            {match.breakdown.bonuses.map((b) => (
              <p key={b.type} className="text-sm text-slate-600">+{b.points}% {b.label}</p>
            ))}
          </div>
        )}

        {match.breakdown.penalties.length > 0 && (
          <div>
            <p className="mb-1 text-xs font-medium uppercase text-rose-600">Penalty</p>
            {match.breakdown.penalties.map((p) => (
              <p key={p.type} className="text-sm text-slate-600">-{p.points}% {p.label}</p>
            ))}
          </div>
        )}

        <p className="rounded-lg bg-brand-50 p-3 text-sm text-brand-800">{match.recommendation}</p>
      </CardBody>
    </Card>
  )
}
