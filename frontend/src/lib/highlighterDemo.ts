// 기능 ③ 약관 형광펜 — 시연용 더미 데이터.
// 백엔드/PDF/LLM 없이 프론트엔드만으로 동작한다. (실제 연동은 backend/app 참고)
import type { Verdict } from '../types'

export const demoPolicy = { id: 'hanwha-cancer', name: '한화생명 The건강한 암보험' }

/** ② 탭과 동일한 시연 시나리오 — 우측 "내 상황 적용" 문구에 반영 */
export const highlightContext =
  '한화생명 The건강한 암보험 가입 8개월차 · 감액기간(가입 1년 미만) · 암진단비 가입금액 5,000만원'

export type DemoSentence = { id: string; text: string }
export type DemoClause = { no: number; title: string; sentences: DemoSentence[] }

export const demoClauses: DemoClause[] = [
  {
    no: 3,
    title: '보장개시일',
    sentences: [
      {
        id: 'c3-1',
        text: '이 계약의 보장개시일은 제1회 보험료를 받은 날부터 그 날을 포함하여 90일이 지난 날의 다음날로 합니다. 다만, 갱신계약의 경우에는 갱신일을 보장개시일로 합니다.',
      },
    ],
  },
  {
    no: 5,
    title: '암 진단보험금의 지급',
    sentences: [
      {
        id: 'c5-1',
        text: '회사는 피보험자가 이 특약의 보험기간 중 암보장개시일 이후에 암으로 진단이 확정된 경우 최초 1회에 한하여 암진단보험금을 지급합니다.',
      },
      {
        id: 'c5-2',
        text: '다만, 암보장개시일 이후 1년 미만에 암으로 진단이 확정된 경우에는 보험가입금액의 50%를 암진단보험금으로 지급합니다.',
      },
      {
        id: 'c5-3',
        text: '기타피부암, 갑상선암, 대장점막내암 및 제자리암은 이 특약에서 정한 암의 진단확정으로 보지 않습니다.',
      },
    ],
  },
  {
    no: 6,
    title: '뇌출혈 진단보험금의 지급',
    sentences: [
      {
        id: 'c6-1',
        text: '회사는 피보험자가 보험기간 중 뇌출혈로 진단이 확정된 경우 뇌출혈진단보험금을 지급합니다.',
      },
      {
        id: 'c6-2',
        text: '뇌경색, 일과성 뇌허혈발작 등 뇌출혈 이외의 뇌혈관질환으로 진단된 경우에는 이 특약의 보험금을 지급하지 않습니다.',
      },
      {
        id: 'c6-3',
        text: '뇌혈관질환진단비 특약에 별도로 가입한 경우에 한하여 뇌경색 등을 보장합니다.',
      },
    ],
  },
  {
    no: 7,
    title: '질병입원급여금의 지급',
    sentences: [
      {
        id: 'c7-1',
        text: '회사는 피보험자가 이 특약의 보험기간 중 질병으로 인하여 입원하여 치료를 받은 경우 입원 1일당 질병입원급여금을 지급합니다.',
      },
      {
        id: 'c7-2',
        text: '다만, 동일한 질병으로 인한 입원은 최초 입원일부터 180일을 한도로 합니다.',
      },
      {
        id: 'c7-3',
        text: '퇴원한 날부터 180일 이내에 동일한 원인으로 재입원한 경우에는 계속된 입원으로 봅니다.',
      },
    ],
  },
  {
    no: 15,
    title: '해지환급금',
    sentences: [
      { id: 'c15-1', text: '계약이 해지된 경우 회사는 해지환급금을 계약자에게 지급합니다.' },
      {
        id: 'c15-2',
        text: '해지환급금은 납입한 보험료 및 그 이자를 넘지 않는 범위에서 산출되며, 계약일로부터 경과기간에 따라 달라집니다.',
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
