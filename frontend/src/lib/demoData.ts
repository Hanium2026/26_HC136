// 기능 ①·② 시연용 하드코딩 데이터. 발표 시나리오 숫자는 여기서 조정.
// (실제 약관 분석/입력 연동은 데모 이후 과제)

export const user = { name: '김현수' }

// ─────────────────────────────────────────────────────────
// 기능 ① 통합 리스크 프로필
// ─────────────────────────────────────────────────────────
export const RISK_KEYS = ['암', '뇌혈관', '심장', '입원', '수술', '후유장해'] as const
export type RiskScore = { key: string; score: number }

/** 레이더의 점선 기준선 (권장 보장 수준) */
export const RECOMMENDED = 70

/** 합산 프로필 (목업 기준 고정값) */
export const riskProfile: RiskScore[] = [
  { key: '암', score: 85 },
  { key: '뇌혈관', score: 20 },
  { key: '심장', score: 60 },
  { key: '입원', score: 90 },
  { key: '수술', score: 75 },
  { key: '후유장해', score: 40 },
]

/** ① 토글에 뜨는 보험사 목록 */
export const policies = [
  { id: 'hanwha-cancer', insurer: '한화생명' },
  { id: 'samsung-silson', insurer: '삼성생명' },
]

// ─────────────────────────────────────────────────────────
// 대시보드 (리스크 리포트 / 최종분석) — 전부 하드코딩
// ─────────────────────────────────────────────────────────
export const dashboard = {
  analysisDate: '2025.03.23',
  coveredCount: 37, // 분석된 담보 수
  coverageScore: 68, // 종합 보장 점수 / 100
  totalPremium: 1_036_565,
  premiumDelta: 153_090, // 갱신 반영분
  contracts: 12,
  renewals: { count: 3, note: '10만원 예상 반영' },
  counts: { disease: 37, aftereffect: 4, lack: 3, none: 23 },
  statusDist: [
    { label: '충분', value: 37, color: '#059669' },
    { label: '부족', value: 3, color: '#f59e0b' },
    { label: '미가입', value: 23, color: '#ef4444' },
  ],
  alerts: [
    '신장 특약 4개 항목이 전체 미가입 상태입니다. 종합 실손과 함께 가입 검토가 필요합니다.',
    '경추 상해 구간(C1·3·4·5) 담보가 미가입 상태입니다.',
    '자동갱신 예정 계약 3건, 예상 보험료 +153,090원이 반영됩니다.',
  ],
  grade: { label: '표준체 · B+', note: '6대 리스크 중 2개 항목이 권장 수준 미만' },
  navTabs: [
    '보장가입현황',
    '상품분석',
    '납부내역현황',
    '예상환급액',
    '시뮬레이션',
    '리스크 리포트',
    '최종분석',
    'PDF리포트',
  ] as const,
  activeNav: '최종분석',

  // 보장가입현황 (하드코딩)
  contractsList: [
    { insurer: '한화생명', product: 'The건강한 암보험', cover: '암진단비', amount: 50_000_000, premium: 50_000, status: '감액기간' },
    { insurer: '한화생명', product: 'The건강한 암보험', cover: '질병입원일당', amount: 30_000, premium: 0, status: '정상' },
    { insurer: '삼성생명', product: '실손의료보험', cover: '질병입원(실손)', amount: null, premium: 63_000, status: '정상' },
    { insurer: '삼성생명', product: '실손의료보험', cover: '질병통원(실손)', amount: null, premium: 0, status: '정상' },
    { insurer: 'DB손해보험', product: '교통상해보험', cover: '교통상해 사망', amount: 100_000_000, premium: 33_000, status: '정상' },
    { insurer: 'DB손해보험', product: '교통상해보험', cover: '교통상해 후유장해', amount: 100_000_000, premium: 0, status: '정상' },
    { insurer: 'DB손해보험', product: '교통상해보험', cover: '골절 진단금', amount: 300_000, premium: 0, status: '정상' },
    { insurer: '현대해상', product: '굿앤굿 건강보험', cover: '뇌혈관질환진단비', amount: 0, premium: 0, status: '미가입' },
    { insurer: '현대해상', product: '굿앤굿 건강보험', cover: '허혈성심장질환진단비', amount: 0, premium: 0, status: '미가입' },
    { insurer: '메리츠화재', product: '내가만든가족보장', cover: '신장질환 특약', amount: 0, premium: 0, status: '미가입' },
    { insurer: 'KB손해보험', product: '상해보장', cover: '경추(C1·3·4·5) 상해', amount: 0, premium: 0, status: '미가입' },
    { insurer: '라이나생명', product: '치아보험', cover: '보철치료', amount: 1_500_000, premium: 24_530, status: '갱신예정' },
  ],

  // 납부내역 / 예상환급액 (하드코딩)
  refunds: [
    { name: '한화생명 The건강한 암보험', paid: 400_000, refund: 280_000 },
    { name: '삼성생명 실손의료보험', paid: 1_323_000, refund: 1_200_000 },
    { name: 'DB손해보험 교통상해보험', paid: 1_692_000, refund: 380_000 },
    { name: '라이나생명 치아보험', paid: 735_900, refund: 120_000 },
  ],
}

/** 보험사별 기여 점수 (토글 "뿸기" 보기 / 자세히 보기 표에 사용) */
export const riskByPolicy: Record<string, RiskScore[]> = {
  'hanwha-cancer': [
    { key: '암', score: 74 },
    { key: '뇌혈관', score: 0 },
    { key: '심장', score: 22 },
    { key: '입원', score: 32 },
    { key: '수술', score: 48 },
    { key: '후유장해', score: 18 },
  ],
  'samsung-silson': [
    { key: '암', score: 18 },
    { key: '뇌혈관', score: 20 },
    { key: '심장', score: 40 },
    { key: '입원', score: 62 },
    { key: '수술', score: 30 },
    { key: '후유장해', score: 24 },
  ],
}

// ─────────────────────────────────────────────────────────
// 기능 ② 납입·보장 트래킹
// ─────────────────────────────────────────────────────────
export type Cycle = '월납' | '3개월납' | '6개월납' | '연납'

export type TrackingPolicy = {
  id: string
  insurer: string
  product: string
  joinedAt: string // YYYY-MM-DD
  monthlyPremium: number // 월 환산 납입료(원)
  cycle: Cycle
  baseCoverage: number | null // null = 정액 보장금 없음(실손 등)
  coverageText?: string // baseCoverage 가 null 일 때 표시 문구
  coverageLabel: string
  reduceUnderMonths: number // 이 개월 수 미만이면 감액 (0 = 감액 없음)
  reducedRatio: number // 감액 구간 지급률
  estSurrender: number // 해지환급금 추정(하드코딩)
  barColor: string // 표 좌측 바 색
}

/** 기능 ③ 에서 LLM 에 함께 보내는 "내 상황" 문구 (시연 시나리오 고정) */
export const highlightContext =
  '한화생명 The건강한 암보험 가입 8개월차 · 감액기간(가입 1년 미만) · 암진단비 가입금액 5,000만원'

export const trackingPolicies: TrackingPolicy[] = [
  {
    id: 'hanwha-cancer',
    insurer: '한화생명',
    product: 'The건강한 암보험',
    joinedAt: '2026-01-06',
    monthlyPremium: 50_000,
    cycle: '월납',
    baseCoverage: 50_000_000,
    coverageLabel: '암진단비',
    reduceUnderMonths: 12,
    reducedRatio: 0.5,
    estSurrender: 280_000,
    barColor: '#f59e0b',
  },
  {
    id: 'samsung-silson',
    insurer: '삼성생명',
    product: '실손의료보험',
    joinedAt: '2024-12-01',
    monthlyPremium: 63_000,
    cycle: '월납',
    baseCoverage: null,
    coverageText: '보장한도 내 실비 (자기부담금 적용)',
    coverageLabel: '실손 보장',
    reduceUnderMonths: 0,
    reducedRatio: 1,
    estSurrender: 1_200_000,
    barColor: '#10b981',
  },
  {
    id: 'db-traffic',
    insurer: 'DB손해보험',
    product: '교통상해보험',
    joinedAt: '2023-09-07',
    monthlyPremium: 47_000,
    cycle: '월납',
    baseCoverage: 30_000_000,
    coverageLabel: '교통상해 사망·후유장해',
    reduceUnderMonths: 0,
    reducedRatio: 1,
    estSurrender: 380_000,
    barColor: '#8b5cf6',
  },
]
