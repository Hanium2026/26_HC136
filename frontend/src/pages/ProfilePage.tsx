import { useMemo, useState, type ReactNode } from 'react'

import RiskRadar from '../features/radar/RiskRadar'
import {
  RECOMMENDED,
  RISK_KEYS,
  policies,
  riskByPolicy,
  riskProfile,
  type RiskScore,
} from '../lib/demoData'

const DEFICIENT_BELOW = 50
const SUFFICIENT_FROM = 80

function diagnose(data: RiskScore[]) {
  const deficient = data.filter((d) => d.score < DEFICIENT_BELOW).sort((a, b) => a.score - b.score)
  const sufficient = data.filter((d) => d.score >= SUFFICIENT_FROM).sort((a, b) => b.score - a.score)
  return { deficient, sufficient }
}

export default function ProfilePage() {
  const [view, setView] = useState<'sum' | string>('sum')
  const [showDetail, setShowDetail] = useState(false)

  const data = view === 'sum' ? riskProfile : riskByPolicy[view] ?? riskProfile
  const viewLabel =
    view === 'sum' ? '내 보장 합산' : policies.find((p) => p.id === view)?.insurer ?? ''

  const { deficient, sufficient } = useMemo(() => diagnose(data), [data])

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">
        내 보장 한눈에 보기 <span className="text-slate-400">(6대 리스크)</span>
      </h2>

      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        {/* 왼쪽: 방사형 차트 */}
        <section className="rounded-2xl border border-slate-200/70 bg-white shadow-card p-5">
          <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-5 bg-brand" /> {viewLabel}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-5 border-t-2 border-dashed border-slate-400" /> 권장 보장 수준
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-4 rounded-sm bg-pink-200" /> 부족 구간
            </span>
          </div>

          <div className="mb-4 flex flex-wrap gap-1">
            <Chip active={view === 'sum'} onClick={() => setView('sum')}>
              합산 보기
            </Chip>
            {policies.map((p) => (
              <Chip key={p.id} active={view === p.id} onClick={() => setView(p.id)}>
                {p.insurer}
              </Chip>
            ))}
          </div>

          <RiskRadar data={data} recommended={RECOMMENDED} label={viewLabel} />
        </section>

        {/* 오른쪽: 리스크 진단 코멘트 */}
        <section className="rounded-2xl border border-slate-200/70 bg-white shadow-card p-5">
          <h3 className="mb-4 text-base font-bold">리스크 진단 코멘트</h3>

          <div className="space-y-3">
            {deficient.map((d) => (
              <Comment
                key={d.key}
                tone={d.score < 30 ? 'bad' : 'mid'}
                title={`${d.key} 질환 보장이 부족합니다`}
                score={d.score}
              />
            ))}

            {sufficient.length > 0 && (
              <Comment
                tone="good"
                title={`${sufficient.map((s) => s.key).join(', ')} 보장은 충분합니다`}
                score={sufficient[sufficient.length - 1].score}
              />
            )}

            {deficient.length === 0 && sufficient.length === 0 && (
              <p className="text-sm text-slate-400">진단할 항목이 없습니다.</p>
            )}
          </div>

          <button
            onClick={() => setShowDetail((v) => !v)}
            className="mt-4 w-full rounded-lg border py-2 text-sm text-slate-600 hover:bg-slate-50"
          >
            {showDetail ? '접기 ▲' : '자세히 보기 ›'}
          </button>

          {showDetail && <DetailTable />}
        </section>
      </div>
    </div>
  )
}

function DetailTable() {
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="text-slate-400">
            <th className="py-1 text-left font-medium">리스크</th>
            {policies.map((p) => (
              <th key={p.id} className="py-1 text-right font-medium">
                {p.insurer}
              </th>
            ))}
            <th className="py-1 text-right font-medium">합산</th>
          </tr>
        </thead>
        <tbody>
          {RISK_KEYS.map((key) => {
            const sum = riskProfile.find((r) => r.key === key)?.score ?? 0
            return (
              <tr key={key} className="border-t">
                <td className="py-1 text-left text-slate-600">{key}</td>
                {policies.map((p) => (
                  <td key={p.id} className="py-1 text-right tabular-nums text-slate-500">
                    {riskByPolicy[p.id].find((r) => r.key === key)?.score ?? 0}
                  </td>
                ))}
                <td className="py-1 text-right font-semibold tabular-nums">{sum}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function Comment({
  tone,
  title,
  score,
}: {
  tone: 'bad' | 'mid' | 'good'
  title: string
  score: number
}) {
  const style = {
    bad: { ring: 'bg-red-100 text-red-600', text: 'text-red-600', icon: '✕' },
    mid: { ring: 'bg-amber-100 text-amber-600', text: 'text-amber-600', icon: '▲' },
    good: { ring: 'bg-emerald-100 text-emerald-600', text: 'text-emerald-600', icon: '✓' },
  }[tone]

  return (
    <div className="flex gap-3">
      <span
        className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs ${style.ring}`}
      >
        {style.icon}
      </span>
      <div>
        <p className={`text-sm font-semibold ${style.text}`}>{title}</p>
        <p className="text-xs text-slate-400">{score}점 / 100점</p>
      </div>
    </div>
  )
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-xs transition ${
        active
          ? 'border-brand bg-brand text-white'
          : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
      }`}
    >
      {children}
    </button>
  )
}
