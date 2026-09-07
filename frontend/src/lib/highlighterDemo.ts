// 기능 ③ 약관 형광펜 — 시연용 더미 데이터.
// 백엔드/PDF/LLM 없이 프론트엔드만으로 동작한다. (실제 연동은 backend/app 참고)
import type { Verdict } from '../types'

export const demoPolicy = { id: 'hanwha-cancer', name: '한화생명 The건강한 암보험' }

/** ② 탭과 동일한 시연 시나리오 — 우측 "내 상황 적용" 문구에 반영 */
export const highlightContext =
  '한화생명 The건강한 암보험 가입 8개월차 · 감액기간(가입 1년 미만) · 암진단비 가입금액 5,000만원'

/** 데모 약관 PDF의 총 페이지 수 (가짜 페이지네이션 표시용) */
export const TOTAL_PAGES = 42

export type DemoSentence = { id: string; line: number; text: string }
export type DemoClause = { no: number; title: string; page: number; sentences: DemoSentence[] }

export const demoClauses: DemoClause[] = [
  {
    no: 3,
    title: '보장개시일',
    page: 4,
    sentences: [
      {
        id: 'c3-0',
        line: 1,
        text: '이 약관은 각 특약별 보장개시일과 회사의 보험금 지급 책임이 시작되는 시점을 정하는 것을 목적으로 합니다.',
      },
      {
        id: 'c3-1',
        line: 2,
        text: '이 계약의 보장개시일은 제1회 보험료를 받은 날부터 그 날을 포함하여 90일이 지난 날의 다음날로 합니다. 다만, 갱신계약의 경우에는 갱신일을 보장개시일로 합니다.',
      },
      {
        id: 'c3-2',
        line: 3,
        text: '제1회 보험료는 계약자가 청약과 동시에 납입한 보험료를 말하며, 자동이체를 신청한 경우에는 실제 출금일을 기준으로 합니다.',
      },
      {
        id: 'c3-3',
        line: 4,
        text: '보장개시일 이후에 발생한 사고 또는 진단에 대하여만 회사가 이 특약에서 정한 보험금 지급 책임을 집니다.',
      },
      {
        id: 'c3-4',
        line: 5,
        text: '보장개시일 이전에 진단이 확정된 질병이나 발생한 재해에 대하여는 이 특약에서 정한 보험금을 지급하지 않습니다.',
      },
      {
        id: 'c3-5',
        line: 6,
        text: '계약자가 계약을 부활(효력회복)한 경우 보장개시일은 부활일을 기준으로 다시 계산합니다.',
      },
    ],
  },
  {
    no: 5,
    title: '암 진단보험금의 지급',
    page: 11,
    sentences: [
      {
        id: 'c5-0',
        line: 1,
        text: '회사가 암보장개시일 이후 암의 진단이 확정된 경우에 지급하는 보험금의 지급 사유는 다음 각 호와 같습니다.',
      },
      {
        id: 'c5-1',
        line: 2,
        text: '회사는 피보험자가 이 특약의 보험기간 중 암보장개시일 이후에 암으로 진단이 확정된 경우 최초 1회에 한하여 암진단보험금을 지급합니다.',
      },
      {
        id: 'c5-2',
        line: 3,
        text: '다만, 암보장개시일 이후 1년 미만에 암으로 진단이 확정된 경우에는 보험가입금액의 50%를 암진단보험금으로 지급합니다.',
      },
      {
        id: 'c5-3',
        line: 4,
        text: '기타피부암, 갑상선암, 대장점막내암 및 제자리암은 이 특약에서 정한 암의 진단확정으로 보지 않습니다.',
      },
      {
        id: 'c5-4',
        line: 5,
        text: '암의 진단확정은 병리 또는 진단검사의학 전문의 자격을 가진 자에 의하여 조직검사, 미세바늘흡인검사, 혈액검사 및 골수검사 등의 소견을 기초로 판단합니다.',
      },
      {
        id: 'c5-5',
        line: 6,
        text: '해외에서 진단이 확정된 경우에는 이에 상응하는 자격을 가진 자가 발급한 진단서에 의합니다.',
      },
      {
        id: 'c5-6',
        line: 7,
        text: '암 진단보험금은 동일한 암에 대하여 최초 1회에 한하여 지급하며, 이미 암진단보험금을 지급받은 경우에는 다시 지급하지 않습니다.',
      },
      {
        id: 'c5-7',
        line: 8,
        text: '제1항 내지 제3항의 지급 사유가 중복하여 발생한 경우에는 그 중 큰 금액 하나만 지급합니다.',
      },
    ],
  },
  {
    no: 6,
    title: '뇌출혈 진단보험금의 지급',
    page: 14,
    sentences: [
      {
        id: 'c6-0',
        line: 1,
        text: '뇌출혈 진단보험금의 지급 사유와 진단 확정의 기준은 다음과 같습니다.',
      },
      {
        id: 'c6-1',
        line: 2,
        text: '회사는 피보험자가 보험기간 중 뇌출혈로 진단이 확정된 경우 뇌출혈진단보험금을 지급합니다.',
      },
      {
        id: 'c6-2',
        line: 3,
        text: '뇌경색, 일과성 뇌허혈발작 등 뇌출혈 이외의 뇌혈관질환으로 진단된 경우에는 이 특약의 보험금을 지급하지 않습니다.',
      },
      {
        id: 'c6-3',
        line: 4,
        text: '뇌혈관질환진단비 특약에 별도로 가입한 경우에 한하여 뇌경색 등을 보장합니다.',
      },
      {
        id: 'c6-4',
        line: 5,
        text: '뇌출혈의 진단은 병력기록 및 신경학적 검사소견과 함께 뇌전산화단층촬영(CT), 자기공명영상(MRI) 등의 검사 결과를 기초로 합니다.',
      },
      {
        id: 'c6-5',
        line: 6,
        text: '단순한 두통이나 뇌진탕 등 위 진단 기준에 해당하지 않는 경우에는 이 특약의 보험금을 지급하지 않습니다.',
      },
      {
        id: 'c6-6',
        line: 7,
        text: '이 특약의 보험기간이 시작되기 전에 발생한 뇌출혈은 이 특약의 보장에서 제외합니다.',
      },
    ],
  },
  {
    no: 7,
    title: '질병입원급여금의 지급',
    page: 18,
    sentences: [
      {
        id: 'c7-0',
        line: 1,
        text: '질병입원급여금의 지급 기준과 입원의 정의는 다음과 같습니다.',
      },
      {
        id: 'c7-1',
        line: 2,
        text: '회사는 피보험자가 이 특약의 보험기간 중 질병으로 인하여 입원하여 치료를 받은 경우 입원 1일당 질병입원급여금을 지급합니다.',
      },
      {
        id: 'c7-2',
        line: 3,
        text: '다만, 동일한 질병으로 인한 입원은 최초 입원일부터 180일을 한도로 합니다.',
      },
      {
        id: 'c7-3',
        line: 4,
        text: '퇴원한 날부터 180일 이내에 동일한 원인으로 재입원한 경우에는 계속된 입원으로 봅니다.',
      },
      {
        id: 'c7-4',
        line: 5,
        text: '입원이라 함은 병원에 입실하여 의사의 관리 하에 계속하여 치료를 받는 것을 말하며, 통원치료는 입원으로 보지 않습니다.',
      },
      {
        id: 'c7-5',
        line: 6,
        text: '동일한 질병으로 2회 이상 입원한 경우에는 그 각각의 입원일수를 합산하여 산정합니다.',
      },
      {
        id: 'c7-6',
        line: 7,
        text: '질병입원급여금 청구 시에는 입퇴원확인서 및 진료비계산서 등 회사가 정한 서류를 제출하여야 합니다.',
      },
    ],
  },
  {
    no: 15,
    title: '해지환급금',
    page: 32,
    sentences: [
      {
        id: 'c15-0',
        line: 1,
        text: '계약이 해지되는 경우 회사가 지급하는 해지환급금의 산출 기준은 다음과 같습니다.',
      },
      { id: 'c15-1', line: 2, text: '계약이 해지된 경우 회사는 해지환급금을 계약자에게 지급합니다.' },
      {
        id: 'c15-2',
        line: 3,
        text: '해지환급금은 납입한 보험료 및 그 이자를 넘지 않는 범위에서 산출되며, 계약일로부터 경과기간에 따라 달라집니다.',
      },
      {
        id: 'c15-3',
        line: 4,
        text: '해지환급금의 세부 계산방법은 이 약관에 첨부된 해지환급금 계산기준표(부표)에 따릅니다.',
      },
      {
        id: 'c15-4',
        line: 5,
        text: '계약자가 보험료를 납입하지 아니하여 계약이 해지되는 경우에도 해지환급금을 청구할 수 있습니다.',
      },
      {
        id: 'c15-5',
        line: 6,
        text: '해지환급금 지급 시 발생하는 이자소득에 대하여는 관련 세법이 정하는 바에 따라 세금이 부과될 수 있습니다.',
      },
    ],
  },
]

export type DemoAnswer = {
  match: string[]
  clauseNo: number
  verdict: Verdict
  highlightIds: string[]
  keyPoints: string[]
  personalized: string
  explanation: string
}

export const demoAnswers: DemoAnswer[] = [
  {
    match: ['위암', '암진단', '암 진단', '암보장', '암보험'],
    clauseNo: 5,
    verdict: '보장',
    highlightIds: ['c5-1', 'c5-2'],
    keyPoints: [
      '암 진단 시 가입금액의 100% 지급',
      '1년 미만 진단 시 50% 지급 (감액기간)',
      '기타피부암·갑상선암·제자리암은 제외',
    ],
    personalized:
      '현재 가입 8개월차(감액기간)이므로, 위암 진단 시 가입금액 5,000만원의 50%인 2,500만원까지 보장됩니다.',
    explanation:
      '위암은 약관상 \'암\'(악성신생물)에 포함됩니다. 보장개시일(가입 90일 이후) 이후 진단확정 시 암진단비가 지급되며, 가입 1년 미만이면 50%만 지급됩니다.',
  },
  {
    match: ['뇌혈관', '뇌출혈', '뇌졸중', '뇌경색'],
    clauseNo: 6,
    verdict: '제외',
    highlightIds: ['c6-1', 'c6-2'],
    keyPoints: [
      "'뇌출혈'만 보장",
      '뇌경색·단순 뇌혈관질환 진단은 제외',
      '뇌혈관질환진단비 특약이 별도로 필요',
    ],
    personalized: '현재 보유한 약관으로는 뇌경색이 보장되지 않습니다. 뇌혈관 리스크를 채우려면 특약 가입이 필요합니다.',
    explanation: "이 약관은 '뇌출혈'만 보장하고 뇌경색·단순 뇌혈관질환 진단은 제외됩니다.",
  },
  {
    match: ['입원일당', '입원비', '입원 시', '입원하면', '입원'],
    clauseNo: 7,
    verdict: '조건부',
    highlightIds: ['c7-1', 'c7-2'],
    keyPoints: [
      '질병 입원 1일당 정액 지급',
      '같은 원인 입원은 1회당 180일 한도',
      '퇴원 후 180일 내 재입원은 계속된 입원으로 간주',
    ],
    personalized: '입원 시 1일당 정액이 지급되며, 같은 원인의 입원은 180일까지만 보장됩니다.',
    explanation: '질병으로 입원하면 입원 1일당 정액이 지급되나, 같은 원인의 입원은 1회당 180일 한도가 적용됩니다.',
  },
]

/** "질문" 모드: 미리 정의된 3개 상황에 매칭, 없으면 null (실서비스라면 LLM 폴백) */
export function matchDemoAnswer(question: string): DemoAnswer | null {
  const q = question.replace(/\s/g, '')
  for (const a of demoAnswers) {
    if (a.match.some((m) => q.includes(m.replace(/\s/g, '')))) return a
  }
  return null
}

/** "키워드 검색" 모드: 전체 조항에서 문자열 매칭 */
export function searchDemoSentences(keyword: string): { clauseNo: number; ids: string[] }[] {
  const k = keyword.replace(/\s/g, '')
  if (!k) return []
  const out: { clauseNo: number; ids: string[] }[] = []
  for (const c of demoClauses) {
    const ids = c.sentences.filter((s) => s.text.replace(/\s/g, '').includes(k)).map((s) => s.id)
    if (ids.length) out.push({ clauseNo: c.no, ids })
  }
  return out
}

/** 형광펜이 표시된 위치를 "13p · 4~5번째 줄"처럼 사람이 읽을 수 있는 문구로 변환 */
export function describeHighlightLocation(clauseNo: number, ids: string[]): string {
  const clause = demoClauses.find((c) => c.no === clauseNo)
  if (!clause || ids.length === 0) return ''
  const lines = clause.sentences.filter((s) => ids.includes(s.id)).map((s) => s.line)
  if (lines.length === 0) return ''
  const min = Math.min(...lines)
  const max = Math.max(...lines)
  const lineText = min === max ? `${min}번째 줄` : `${min}~${max}번째 줄`
  return `${clause.page}p · ${lineText}`
}
