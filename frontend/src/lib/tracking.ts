import type { TrackingPolicy } from './demoData'

export function monthsSince(from: string, to = new Date()): number {
  const f = new Date(from)
  if (Number.isNaN(f.getTime())) return 0
  let m = (to.getFullYear() - f.getFullYear()) * 12 + (to.getMonth() - f.getMonth())
  if (to.getDate() < f.getDate()) m -= 1
  return Math.max(m, 0)
}

export function daysSince(from: string, to = new Date()): number {
  const f = new Date(from)
  if (Number.isNaN(f.getTime())) return 0
  return Math.max(0, Math.round((to.getTime() - f.getTime()) / 86_400_000))
}

/** 8 -> "8개월", 21 -> "1년 9개월" */
export function formatDuration(months: number): string {
  const y = Math.floor(months / 12)
  const m = months % 12
  return [y ? `${y}년` : '', m ? `${m}개월` : ''].filter(Boolean).join(' ') || '0개월'
}

/** 55_000_000 -> "5,500만원", 128_000_000 -> "1억 2,800만원" */
export function formatEok(n: number): string {
  const eok = Math.floor(n / 100_000_000)
  const man = Math.floor((n % 100_000_000) / 10_000)
  if (eok && man) return `${eok}억 ${man.toLocaleString('ko-KR')}만원`
  if (eok) return `${eok}억원`
  return `${man.toLocaleString('ko-KR')}만원`
}

export const won = (n: number) => `${n.toLocaleString('ko-KR')}원`

export type Computed = {
  elapsedMonths: number
  elapsedDays: number
  cumulative: number
  reduced: boolean
  coverage: number | null // null = 정액 보장금 없음
  status: '감액기간' | '정상'
}

export function computePolicy(
  p: Pick<
    TrackingPolicy,
    'joinedAt' | 'monthlyPremium' | 'baseCoverage' | 'reduceUnderMonths' | 'reducedRatio'
  >,
): Computed {
  const elapsedMonths = monthsSince(p.joinedAt)
  const reduced = p.reduceUnderMonths > 0 && elapsedMonths < p.reduceUnderMonths
  return {
    elapsedMonths,
    elapsedDays: daysSince(p.joinedAt),
    cumulative: p.monthlyPremium * elapsedMonths,
    reduced,
    coverage:
      p.baseCoverage === null
        ? null
        : Math.round(p.baseCoverage * (reduced ? p.reducedRatio : 1)),
    status: reduced ? '감액기간' : '정상',
  }
}
