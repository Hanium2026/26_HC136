import { useMemo, useState, type ReactNode } from 'react'
import CountUp from 'react-countup'

import PaymentTimeline from '../features/tracking/PaymentTimeline'
import StatusBadge from '../features/tracking/StatusBadge'
import { trackingPolicies, type Cycle, type TrackingPolicy } from '../lib/demoData'
import { computePolicy, formatDuration, formatEok, won } from '../lib/tracking'

type Edit = { joinedAt?: string; monthlyPremium?: number; cycle?: Cycle }

export default function TrackingPage() {
  const [tab, setTab] = useState<'summary' | string>('summary')
  const [edits, setEdits] = useState<Record<string, Edit>>({})

  const merged: TrackingPolicy[] = useMemo(
    () => trackingPolicies.map((p) => ({ ...p, ...edits[p.id] })),
    [edits],
  )
  const rows = useMemo(() => merged.map((p) => ({ p, c: computePolicy(p) })), [merged])

  const patch = (id: string, e: Edit) => setEdits((prev) => ({ ...prev, [id]: { ...prev[id], ...e } }))

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold">납입 / 보장금 트래킹</h2>

      <div className="flex flex-wrap gap-1 border-b">
        <Tab active={tab === 'summary'} onClick={() => setTab('summary')}>
          전체 요약
        </Tab>
        {merged.map((p) => (
          <Tab key={p.id} active={tab === p.id} onClick={() => setTab(p.id)}>
            {p.insurer} {p.product}
          </Tab>
        ))}
      </div>

      {tab === 'summary' ? (
        <Summary rows={rows} />
      ) : (
        <PolicyDetail
          policy={merged.find((p) => p.id === tab)!}
          onChange={(e) => patch(tab, e)}
        />
      )}
    </div>
  )
}

// ── 전체 요약 ────────────────────────────────────────────
function Summary({ rows }: { rows: { p: TrackingPolicy; c: ReturnType<typeof computePolicy> }[] }) {
  const totalCumulative = rows.reduce((s, { c }) => s + c.cumulative, 0)
  const monthlySum = rows.reduce((s, { p }) => s + p.monthlyPremium, 0)
  const avgMonths = Math.round(rows.reduce((s, { c }) => s + c.elapsedMonths, 0) / rows.length)
  const avgDays = Math.round(rows.reduce((s, { c }) => s + c.elapsedDays, 0) / rows.length)
  const totalCoverage = rows.reduce((s, { c }) => s + (c.coverage ?? 0), 0)
  const totalBase = rows.reduce((s, { p }) => s + (p.baseCoverage ?? 0), 0)

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card label="총 경과 기간 (평균)">
          <span className="text-2xl font-bold">{formatDuration(avgMonths)}</span>
          <p className="mt-1 text-xs text-slate-400">평균 {avgDays.toLocaleString('ko-KR')}일</p>
        </Card>
        <Card label="총 누적 납입액">
          <span className="text-2xl font-bold">
            ₩<CountUp end={totalCumulative} duration={1} separator="," preserveValue />
          </span>
          <p className="mt-1 text-xs text-slate-400">월 납입 합계 {won(monthlySum)}</p>
        </Card>
        <Card label="현재 기준 보장금액 (합산)">
          <span className="text-2xl font-bold">{formatEok(totalCoverage)}</span>
          <p className="mt-1 text-xs text-slate-400">기준 보장금액 {formatEok(totalBase)}</p>
        </Card>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-slate-700">보험별 납입 / 보장 현황</p>
        <div className="overflow-x-auto rounded-2xl border border-slate-200/70 bg-white shadow-card">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b text-xs text-slate-400">
                <Th className="text-left">보험</Th>
                <Th>경과 기간</Th>
                <Th>누적 납입액</Th>
                <Th>현재 보장금액</Th>
                <Th>해지환급금 (추정)</Th>
                <Th>상태</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ p, c }) => (
                <tr key={p.id} className="border-b last:border-0">
                  <td className="py-3 pl-4 pr-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-8 w-1 shrink-0 rounded"
                        style={{ background: p.barColor }}
                      />
                      <div>
                        <p className="font-medium text-slate-800">{p.insurer}</p>
                        <p className="text-xs text-slate-400">{p.product}</p>
                      </div>
                    </div>
                  </td>
                  <Td>
                    {formatDuration(c.elapsedMonths)}
                    <span className="block text-xs text-slate-400">
                      ({c.elapsedDays.toLocaleString('ko-KR')}일)
                    </span>
                  </Td>
                  <Td>
                    {won(c.cumulative)}
                    <span className="block text-xs text-slate-400">월 {won(p.monthlyPremium)}</span>
                  </Td>
                  <Td>
                    {c.coverage === null ? (
                      <span className="text-slate-500">{p.coverageText}</span>
                    ) : (
                      <>
                        {won(c.coverage)}
                        <span className="block text-xs text-slate-400">
                          {c.reduced ? `감액 ${p.reducedRatio * 100}% 적용` : '100% 보장'}
                        </span>
                      </>
                    )}
                  </Td>
                  <Td>{won(p.estSurrender)}</Td>
                  <Td>
                    <StatusBadge status={c.status} />
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-slate-400">
          ※ 해지환급금은 예상 금액으로 실제 금액과 다를 수 있습니다.
        </p>
      </div>
    </div>
  )
}

// ── 보험별 상세 (입력 + 계산) ────────────────────────────
function PolicyDetail({
  policy,
  onChange,
}: {
  policy: TrackingPolicy
  onChange: (e: Edit) => void
}) {
  const c = computePolicy(policy)

  return (
    <div className="space-y-6">
      <div className="grid gap-4 rounded-2xl border border-slate-200/70 bg-white shadow-card p-5 sm:grid-cols-3">
        <Field label="가입일">
          <input
            type="date"
            value={policy.joinedAt}
            onChange={(e) => onChange({ joinedAt: e.target.value })}
            className="w-full rounded-lg border px-3 py-2 text-sm"
          />
        </Field>
        <Field label="월 납입료 (원)">
          <input
            type="number"
            step={1000}
            value={policy.monthlyPremium}
            onChange={(e) => onChange({ monthlyPremium: Number(e.target.value) || 0 })}
            className="w-full rounded-lg border px-3 py-2 text-sm"
          />
        </Field>
        <Field label="납입주기">
          <select
            value={policy.cycle}
            onChange={(e) => onChange({ cycle: e.target.value as Cycle })}
            className="w-full rounded-lg border px-3 py-2 text-sm"
          >
            {(['월납', '3개월납', '6개월납', '연납'] as Cycle[]).map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card label="경과 기간">
          <span className="text-2xl font-bold">
            <CountUp end={c.elapsedMonths} duration={0.8} preserveValue />
            <span className="ml-1 text-base font-medium text-slate-400">개월차</span>
          </span>
          <p className="mt-1 text-xs text-slate-400">
            D+{c.elapsedDays.toLocaleString('ko-KR')}일
          </p>
        </Card>
        <Card label="누적 납입액">
          <span className="text-2xl font-bold">
            ₩<CountUp end={c.cumulative} duration={1} separator="," preserveValue />
          </span>
          <p className="mt-1 text-xs text-slate-400">
            월 {won(policy.monthlyPremium)} × {c.elapsedMonths}개월
          </p>
        </Card>
        <Card label="현재 기준 보장금액">
          {c.coverage === null ? (
            <span className="text-lg font-bold text-slate-600">{policy.coverageText}</span>
          ) : (
            <span className="text-2xl font-bold">
              ₩<CountUp end={c.coverage} duration={1} separator="," preserveValue />
            </span>
          )}
          <p className="mt-1 text-xs">
            {c.reduced ? (
              <span className="text-amber-600">
                가입 1년 미만 · {policy.reducedRatio * 100}% 감액 적용 중
              </span>
            ) : (
              <span className="text-emerald-600">100% 지급</span>
            )}
          </p>
        </Card>
      </div>

      <PaymentTimeline
        joinedAt={policy.joinedAt}
        elapsedMonths={c.elapsedMonths}
        reduceUnderMonths={policy.reduceUnderMonths}
      />

      <div className="flex items-center gap-2 rounded-2xl border border-slate-200/70 bg-white shadow-card p-5 text-sm text-slate-700">
        <StatusBadge status={c.status} />
        <span>
          <span className="font-semibold">
            {policy.insurer} {policy.product}
          </span>{' '}
          가입 {formatDuration(c.elapsedMonths)}차, 총 {won(c.cumulative)} 납부, 현재{' '}
          {policy.coverageLabel}{' '}
          {c.coverage === null ? policy.coverageText : won(c.coverage)} 보장 중.
        </span>
      </div>
    </div>
  )
}

// ── 작은 조각들 ─────────────────────────────────────────
function Tab({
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
      className={`-mb-px border-b-2 px-3 py-2 text-sm transition ${
        active
          ? 'border-brand font-medium text-brand'
          : 'border-transparent text-slate-500 hover:text-slate-700'
      }`}
    >
      {children}
    </button>
  )
}

function Card({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white shadow-card p-5">
      <p className="mb-2 text-xs font-medium text-slate-500">{label}</p>
      {children}
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-slate-500">{label}</span>
      {children}
    </label>
  )
}

function Th({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <th className={`px-3 py-2 text-right font-medium ${className}`}>{children}</th>
}

function Td({ children }: { children: ReactNode }) {
  return <td className="px-3 py-3 text-right align-top tabular-nums text-slate-700">{children}</td>
}
