type Props = {
  joinedAt: string
  elapsedMonths: number
  reduceUnderMonths: number
}

// 가입일 ── 오늘 ── 감액 해제 시점 을 한 줄 타임라인으로.
export default function PaymentTimeline({ joinedAt, elapsedMonths, reduceUnderMonths }: Props) {
  const total = Math.max(reduceUnderMonths, elapsedMonths) + 2
  const todayPct = (elapsedMonths / total) * 100
  const milestonePct = (reduceUnderMonths / total) * 100

  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white shadow-card p-5">
      <p className="mb-4 text-sm font-semibold text-slate-700">납입 타임라인</p>
      <div className="relative h-2 rounded bg-slate-100">
        <div className="h-2 rounded bg-brand" style={{ width: `${todayPct}%` }} />
        <Marker pct={0} label={`가입 ${joinedAt}`} />
        {reduceUnderMonths > 0 && (
          <Marker pct={milestonePct} label={`${reduceUnderMonths}개월 (감액 해제)`} muted />
        )}
        <Marker pct={todayPct} label={`오늘 · ${elapsedMonths}개월차`} accent />
      </div>
      <div className="h-10" />
    </div>
  )
}

function Marker({
  pct,
  label,
  accent,
  muted,
}: {
  pct: number
  label: string
  accent?: boolean
  muted?: boolean
}) {
  return (
    <div className="absolute top-0 -translate-x-1/2" style={{ left: `${pct}%` }}>
      <div
        className={`mx-auto h-2 w-2 rounded-full ${
          accent ? 'bg-brand-dark' : muted ? 'bg-slate-300' : 'bg-slate-400'
        }`}
      />
      <span
        className={`mt-1 block whitespace-nowrap text-[11px] ${
          accent ? 'font-medium text-brand-dark' : 'text-slate-400'
        }`}
      >
        {label}
      </span>
    </div>
  )
}
