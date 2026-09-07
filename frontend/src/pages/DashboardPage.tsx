import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

import ScoreGauge from '../features/dashboard/ScoreGauge'
import StatusDonut from '../features/dashboard/StatusDonut'
import RiskRadar from '../features/radar/RiskRadar'
import { RECOMMENDED, dashboard, riskProfile, user } from '../lib/demoData'

const won = (n: number) => n.toLocaleString('ko-KR')
const d = dashboard
type NavTab = (typeof dashboard.navTabs)[number]

export default function DashboardPage() {
  const [view, setView] = useState<NavTab>('최종분석')

  return (
    <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
      <Sidebar />

      <section className="space-y-4">
        {/* 상단 탭 (클릭 전환) */}
        <div className="flex flex-wrap gap-1 overflow-x-auto rounded-lg border bg-white p-1 text-xs">
          {d.navTabs.map((t) => (
            <button
              key={t}
              onClick={() => setView(t)}
              className={`whitespace-nowrap rounded px-2.5 py-1.5 transition ${
                t === view ? 'bg-brand text-white' : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex items-baseline gap-2">
          <h2 className="text-lg font-bold">{view}</h2>
          <span className="text-sm text-slate-400">
            {user.name} · {d.coveredCount}개 담보 · {d.analysisDate}
          </span>
        </div>

        {view === '최종분석' && <Overview />}
        {view === '리스크 리포트' && <RiskReport />}
        {view === '보장가입현황' && <ContractsTable />}
        {view === '납부내역현황' && <PaymentTable />}
        {view === '예상환급액' && <RefundTable />}
        {view === 'PDF리포트' && <PdfReport />}
        {(view === '상품분석' || view === '시뮬레이션') && <ComingSoon name={view} />}
      </section>
    </div>
  )
}

// ── 사이드바 ─────────────────────────────────────────────
function Sidebar() {
  return (
    <aside className="space-y-4">
      <AddPolicyCard />

      <div className="rounded-2xl border border-slate-200/70 bg-white shadow-card p-4">
        <p className="text-xs text-slate-400">총 보험료</p>
        <p className="text-xl font-bold">₩{won(d.totalPremium)}</p>
        <p className="mt-0.5 text-xs text-red-500">+{won(d.premiumDelta)}원 갱신 반영</p>
      </div>

      <div className="rounded-2xl border border-slate-200/70 bg-white shadow-card p-4">
        <p className="mb-2 text-xs font-medium text-slate-500">보장 현황</p>
        <ul className="space-y-1.5 text-sm">
          <Row label="질병" value={`${d.counts.disease}건`} />
          <Row label="후유장해" value={`${d.counts.aftereffect}건`} />
          <Row label="부족" value={`${d.counts.lack}건`} tone="warn" />
          <Row label="미가입" value={`${d.counts.none}건`} tone="bad" />
        </ul>
        <p className="mt-2 border-t pt-2 text-xs text-slate-400">계약 {d.contracts}건</p>
      </div>

      <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
        <p className="mb-2 text-sm font-semibold text-red-700">🔴 긴급 경고</p>
        <ul className="space-y-2 text-xs leading-relaxed text-red-800">
          {d.alerts.map((a, i) => (
            <li key={i}>· {a}</li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl border border-slate-200/70 bg-white shadow-card p-4">
        <p className="text-xs text-slate-400">사용자 등급 — 최종분석</p>
        <p className="text-lg font-bold">{d.grade.label}</p>
        <p className="mt-0.5 text-xs text-slate-500">{d.grade.note}</p>
      </div>
    </aside>
  )
}

// ── 보험 추가 (MVP 시연용 — 입력값은 로컬 상태로만 보관) ──
type AddedPolicy = { insurer: string; product: string; premium: string }

function AddPolicyCard() {
  const [insurer, setInsurer] = useState('')
  const [product, setProduct] = useState('')
  const [premium, setPremium] = useState('')
  const [added, setAdded] = useState<AddedPolicy[]>([])

  const canAdd = insurer.trim() !== '' && product.trim() !== ''

  const handleAdd = () => {
    if (!canAdd) return
    setAdded((prev) => [...prev, { insurer: insurer.trim(), product: product.trim(), premium: premium.trim() }])
    setInsurer('')
    setProduct('')
    setPremium('')
  }

  return (
    <div className="rounded-2xl border border-dashed border-brand/40 bg-blue-50/40 p-4">
      <p className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
        <span className="grid h-4 w-4 place-items-center rounded-full bg-brand text-[11px] leading-none text-white">
          +
        </span>
        보험 추가
      </p>

      <div className="space-y-2">
        <input
          value={insurer}
          onChange={(e) => setInsurer(e.target.value)}
          placeholder="보험사명 (예: OO생명)"
          className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand"
        />
        <input
          value={product}
          onChange={(e) => setProduct(e.target.value)}
          placeholder="상품명 (예: OO건강보험)"
          className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand"
        />
        <input
          value={premium}
          onChange={(e) => setPremium(e.target.value)}
          placeholder="월 보험료 (원)"
          inputMode="numeric"
          className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand"
        />
        <button
          onClick={handleAdd}
          disabled={!canAdd}
          className="w-full rounded-lg bg-brand py-2 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-40"
        >
          추가하기
        </button>
      </div>

      {added.length > 0 && (
        <ul className="mt-3 space-y-1.5 border-t pt-3 text-xs">
          {added.map((p, i) => (
            <li key={i} className="flex items-center justify-between text-slate-600">
              <span>
                <span className="font-medium text-slate-800">{p.insurer}</span> · {p.product}
              </span>
              {p.premium && <span className="tabular-nums text-slate-400">월 {won(Number(p.premium) || 0)}원</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

// ── 최종분석 (기본 화면) ─────────────────────────────────
function Overview() {
  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="종합 보장 점수">
          <ScoreGauge score={d.coverageScore} />
        </Card>

        <Card title="보장 현황 요약">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Stat label="총 계약" value={`${d.contracts}건`} />
            <Stat label="충분" value={`${d.statusDist[0].value}건`} />
            <Stat label="부족" value={`${d.statusDist[1].value}건`} tone="warn" />
            <Stat label="미가입" value={`${d.statusDist[2].value}건`} tone="bad" />
            <Stat label="총 보험료" value={`₩${won(d.totalPremium)}`} />
            <Stat label="갱신" value={`${d.renewals.count}건 (${d.renewals.note})`} />
          </div>
        </Card>

        <Card title="카테고리별 충족도">
          <div className="mx-auto max-w-[320px]">
            <RiskRadar data={riskProfile} recommended={RECOMMENDED} label="내 보장 합산" />
          </div>
        </Card>

        <Card title="보장 상태 분포">
          <StatusDonut data={d.statusDist} />
        </Card>
      </div>

      <div className="mt-4 flex gap-2 text-sm">
        <Link
          to="/profile"
          className="rounded-lg border border-brand px-3 py-2 font-medium text-brand hover:bg-blue-50"
        >
          6대 리스크 상세 보기 ›
        </Link>
        <Link to="/highlighter" className="rounded-lg border px-3 py-2 text-slate-600 hover:bg-slate-50">
          약관 형광펜 ›
        </Link>
      </div>
    </>
  )
}

function RiskReport() {
  return (
    <Card title="6대 리스크 충족도">
      <div className="mx-auto max-w-[380px]">
        <RiskRadar data={riskProfile} recommended={RECOMMENDED} label="내 보장 합산" />
      </div>
      <p className="mt-3 text-sm text-slate-500">
        뇌혈관(20) · 후유장해(40) 항목이 권장 수준({RECOMMENDED}) 미만입니다. 상세 진단은{' '}
        <Link to="/profile" className="text-brand hover:underline">
          ① 통합 리스크 프로필
        </Link>
        에서 확인하세요.
      </p>
    </Card>
  )
}

// ── 보장가입현황 ────────────────────────────────────────
function ContractsTable() {
  return (
    <Card title={`보장가입현황 (${d.contractsList.length}건)`}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b text-xs text-slate-400">
              <Th className="text-left">보험사 / 상품</Th>
              <Th className="text-left">담보</Th>
              <Th>가입금액</Th>
              <Th>월 보험료</Th>
              <Th>상태</Th>
            </tr>
          </thead>
          <tbody>
            {d.contractsList.map((c, i) => (
              <tr key={i} className="border-b last:border-0">
                <td className="py-2.5 pr-3">
                  <p className="font-medium text-slate-800">{c.insurer}</p>
                  <p className="text-xs text-slate-400">{c.product}</p>
                </td>
                <td className="py-2.5 pr-3 text-slate-600">{c.cover}</td>
                <Td>{c.amount === null ? '실손' : c.amount === 0 ? '—' : `₩${won(c.amount)}`}</Td>
                <Td>{c.premium ? `₩${won(c.premium)}` : '—'}</Td>
                <Td>
                  <StatusPill status={c.status} />
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

function PaymentTable() {
  const total = d.refunds.reduce((s, r) => s + r.paid, 0)
  return (
    <Card title="납부내역현황">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-xs text-slate-400">
            <Th className="text-left">보험</Th>
            <Th>누적 납입액</Th>
          </tr>
        </thead>
        <tbody>
          {d.refunds.map((r) => (
            <tr key={r.name} className="border-b last:border-0">
              <td className="py-2.5 pr-3 text-slate-700">{r.name}</td>
              <Td>₩{won(r.paid)}</Td>
            </tr>
          ))}
          <tr>
            <td className="py-2.5 pr-3 font-semibold">합계</td>
            <Td>
              <span className="font-semibold">₩{won(total)}</span>
            </Td>
          </tr>
        </tbody>
      </table>
    </Card>
  )
}

function RefundTable() {
  return (
    <Card title="예상환급액">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-xs text-slate-400">
            <Th className="text-left">보험</Th>
            <Th>누적 납입액</Th>
            <Th>예상 해지환급금</Th>
            <Th>환급률</Th>
          </tr>
        </thead>
        <tbody>
          {d.refunds.map((r) => (
            <tr key={r.name} className="border-b last:border-0">
              <td className="py-2.5 pr-3 text-slate-700">{r.name}</td>
              <Td>₩{won(r.paid)}</Td>
              <Td>₩{won(r.refund)}</Td>
              <Td>{Math.round((r.refund / r.paid) * 100)}%</Td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-slate-400">
        ※ 해지환급금은 예상 금액으로 실제 금액과 다를 수 있습니다.
      </p>
    </Card>
  )
}

function PdfReport() {
  return (
    <Card title="PDF 리포트">
      <p className="text-sm text-slate-600">
        현재 분석 결과를 PDF로 저장합니다. 아래 버튼을 누르면 인쇄 대화상자가 열립니다.
      </p>
      <button
        onClick={() => window.print()}
        className="mt-3 rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white"
      >
        리포트 인쇄 / PDF 저장
      </button>
    </Card>
  )
}

function ComingSoon({ name }: { name: string }) {
  return (
    <Card title={name}>
      <p className="py-8 text-center text-sm text-slate-400">
        “{name}” 화면은 시연 범위 밖입니다. (준비 중)
      </p>
    </Card>
  )
}

// ── 작은 조각들 ─────────────────────────────────────────
function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white shadow-card p-5">
      <p className="mb-3 text-sm font-semibold text-slate-700">{title}</p>
      {children}
    </div>
  )
}

function Row({ label, value, tone }: { label: string; value: string; tone?: 'warn' | 'bad' }) {
  return (
    <li className="flex items-center justify-between">
      <span className="text-slate-500">{label}</span>
      <span
        className={`font-semibold tabular-nums ${
          tone === 'bad' ? 'text-red-500' : tone === 'warn' ? 'text-amber-600' : 'text-slate-800'
        }`}
      >
        {value}
      </span>
    </li>
  )
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: 'warn' | 'bad' }) {
  return (
    <div className="rounded-lg bg-slate-50 px-3 py-2">
      <p className="text-xs text-slate-400">{label}</p>
      <p
        className={`font-semibold ${
          tone === 'bad' ? 'text-red-500' : tone === 'warn' ? 'text-amber-600' : 'text-slate-800'
        }`}
      >
        {value}
      </p>
    </div>
  )
}

function Th({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <th className={`px-2 py-2 text-right font-medium ${className}`}>{children}</th>
}

function Td({ children }: { children: ReactNode }) {
  return <td className="px-2 py-2.5 text-right align-top tabular-nums text-slate-700">{children}</td>
}

function StatusPill({ status }: { status: string }) {
  const cls =
    status === '미가입'
      ? 'bg-red-100 text-red-700'
      : status === '감액기간' || status === '갱신예정'
        ? 'bg-amber-100 text-amber-700'
        : 'bg-emerald-100 text-emerald-700'
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>{status}</span>
}
