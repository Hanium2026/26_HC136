export type HighlightColor = 'yellow' | 'red' | 'green'

export type Highlight = {
  page: number
  bbox: [number, number, number, number] // PDF 좌표 [x0, y0, x1, y1]
  color: HighlightColor
}

export type PageSize = { page: number; width: number; height: number }

export type Verdict = '보장' | '제외' | '조건부'

export type AskResponse = {
  clause_no: number
  clause: { no: number; title: string; page: number } | null
  verdict: Verdict
  explanation: string
  key_points: string[]
  personalized: string
  highlight_sentences: string[]
  highlights: Highlight[]
  pages: PageSize[]
}

export type SearchResponse = {
  keyword: string
  count: number
  highlights: Highlight[]
  pages: PageSize[]
}

export type Policy = { id: string; name: string; file: string }
