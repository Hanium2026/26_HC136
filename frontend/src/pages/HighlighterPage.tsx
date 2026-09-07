/**
 * ⚠️ 데모 모드 (2026-09 시연 영상용)
 *
 * 실제 백엔드(/api/ask, /api/search, /api/policies/upload) + react-pdf 파이프라인은
 * 아래 "실전 연동 버전" 블록에 통째로 주석 처리해 두었다. 지금 활성화된 코드는
 * frontend/src/lib/highlighterDemo.ts 의 하드코딩 데이터로만 동작하며 백엔드/PDF/LLM
 * 키가 전혀 필요 없다.
 *
 * 복구 방법: 아래 "실전 연동 버전" 블록의 주석(/* ... *\/)을 풀고, 그 아래 "데모 버전"
 * 블록 전체(활성 코드)를 지운 뒤 export default 를 실전 버전 함수로 바꾸면 된다.
 * 자세한 배경은 프로젝트 루트 README.md 의 "데모 모드 안내" 참고.
 */

/* ============================== 실전 연동 버전 (현재 비활성) ==============================

import { useEffect, useMemo, useState } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import 'react-pdf/dist/Page/TextLayer.css'

import { ask, getPolicies, policyFileUrl, search, uploadPolicy } from '../api'
import AskBar, { type Mode } from '../features/highlighter/AskBar'
import ExplainCard from '../features/highlighter/ExplainCard'
import HighlightLayer from '../features/highlighter/HighlightLayer'
import { highlightContext } from '../lib/demoData'
import type { AskResponse, Highlight, PageSize, Policy, SearchResponse } from '../types'

pdfjs.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`

const PAGE_W = 620

export default function HighlighterPage() {
  const [policies, setPolicies] = useState<Policy[]>([])
  const [policyId, setPolicyId] = useState('')
  const [numPages, setNumPages] = useState(0)
  const [pageNumber, setPageNumber] = useState(1)

  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const [highlights, setHighlights] = useState<Highlight[]>([])
  const [pageSizes, setPageSizes] = useState<PageSize[]>([])
  const [askResult, setAskResult] = useState<AskResponse | null>(null)
  const [searchResult, setSearchResult] = useState<SearchResponse | null>(null)

  useEffect(() => {
    getPolicies()
      .then((list) => {
        setPolicies(list)
        if (list[0]) setPolicyId(list[0].id)
      })
      .catch(() => setError('백엔드(/api)에 연결하지 못했습니다. uvicorn 이 떠 있는지 확인하세요.'))
  }, [])

  const resetResult = () => {
    setHighlights([])
    setAskResult(null)
    setSearchResult(null)
    setError('')
  }

  const hlPages = useMemo(
    () => [...new Set(highlights.map((h) => h.page))].sort((a, b) => a - b),
    [highlights],
  )
  const hlByPage = useMemo(() => {
    const m = new Map<number, Highlight[]>()
    for (const h of highlights) m.set(h.page, [...(m.get(h.page) ?? []), h])
    return m
  }, [highlights])
  const sizeOf = (page: number) => pageSizes.find((p) => p.page === page)?.width ?? PAGE_W

  const handleUpload = async (file: File) => {
    setUploading(true)
    setError('')
    try {
      const up = await uploadPolicy(file)
      setPolicies(await getPolicies())
      setPolicyId(up.id)
      setNumPages(0)
      setPageNumber(1)
      resetResult()
    } catch {
      setError('업로드 실패. PDF 파일인지, 백엔드가 떠 있는지 확인하세요.')
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (mode: Mode, text: string) => {
    if (!policyId) return
    setLoading(true)
    resetResult()
    try {
      if (mode === 'ask') {
        const r = await ask(policyId, text, highlightContext)
        setAskResult(r)
        setHighlights(r.highlights)
        setPageSizes(r.pages)
        if (r.highlights.length) setPageNumber(Math.min(...r.highlights.map((h) => h.page)) + 1)
      } else {
        const r = await search(policyId, text)
        setSearchResult(r)
        setHighlights(r.highlights)
        setPageSizes(r.pages)
        if (r.highlights.length) setPageNumber(Math.min(...r.highlights.map((h) => h.page)) + 1)
      }
    } catch {
      setError('요청 실패. 약관을 업로드했는지, 백엔드 로그를 확인하세요.')
    } finally {
      setLoading(false)
    }
  }

  const gotoNextHl = () => {
    const next = hlPages.find((p) => p + 1 > pageNumber)
    if (next != null) setPageNumber(next + 1)
    else if (hlPages.length) setPageNumber(hlPages[0] + 1)
  }

  if (error && !policies.length) {
    return (
      <p className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</p>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">
          약관 맞춤 하이라이트 <span className="text-slate-400">(형광펜)</span>
        </h2>
        {hlPages.length > 1 && (
          <button onClick={gotoNextHl} className="text-sm text-brand hover:underline">
            다음 형광펜 ›
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-end gap-2">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-500">보험 선택</span>
          <select
            value={policyId}
            onChange={(e) => {
              setPolicyId(e.target.value)
              setNumPages(0)
              setPageNumber(1)
              resetResult()
            }}
            className="w-64 rounded-lg border px-3 py-2 text-sm"
          >
            {!policies.length && <option value="">등록된 약관 없음 — 업로드하세요</option>}
            {policies.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label className="cursor-pointer rounded-lg border border-brand px-3 py-2 text-sm font-medium text-brand hover:bg-blue-50">
          {uploading ? '업로드 중…' : '약관 PDF 업로드'}
          <input
            type="file"
            accept="application/pdf"
            className="hidden"
            disabled={uploading}
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) handleUpload(f)
              e.target.value = ''
            }}
          />
        </label>
      </div>

      <AskBar loading={loading} onSubmit={handleSubmit} />

      {error && policies.length > 0 && (
        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}

      <div className="grid gap-5 lg:grid-cols-[640px_1fr]">
        <div className="rounded-2xl border border-slate-200/70 bg-white shadow-card p-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-700">약관 원문 (하이라이트)</p>
            {highlights.length > 0 && (
              <span className="text-xs text-slate-400">형광펜 {highlights.length}곳</span>
            )}
          </div>

          {askResult?.clause && (
            <p className="mb-2 text-sm font-medium text-slate-800">
              제{askResult.clause.no}조 {askResult.clause.title}
            </p>
          )}

          <div className="max-h-[68vh] overflow-auto rounded-lg bg-slate-100 p-3">
            {!policyId && (
              <p className="p-4 text-sm text-slate-400">약관 PDF를 업로드하면 여기에 표시됩니다.</p>
            )}
            {policyId && (
              <Document
                file={policyFileUrl(policyId)}
                onLoadSuccess={({ numPages }) => setNumPages(numPages)}
                loading={<p className="p-4 text-sm text-slate-400">약관 불러오는 중…</p>}
              >
                <div className="relative mx-auto w-fit bg-white shadow-sm">
                  <Page pageNumber={pageNumber} width={PAGE_W} />
                  <HighlightLayer
                    highlights={hlByPage.get(pageNumber - 1) ?? []}
                    pdfWidth={sizeOf(pageNumber - 1)}
                    renderedWidth={PAGE_W}
                  />
                </div>
              </Document>
            )}
          </div>

          {policyId && (
            <div className="mt-2 flex items-center justify-center gap-4 text-sm text-slate-600">
              <button
                onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
                disabled={pageNumber <= 1}
                className="rounded px-2 py-1 hover:bg-slate-100 disabled:opacity-40"
              >
                ‹
              </button>
              <span className="tabular-nums">
                {pageNumber} / {numPages || '–'}
              </span>
              <button
                onClick={() => setPageNumber((p) => Math.min(numPages || p, p + 1))}
                disabled={!numPages || pageNumber >= numPages}
                className="rounded px-2 py-1 hover:bg-slate-100 disabled:opacity-40"
              >
                ›
              </button>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <p className="text-sm font-semibold text-slate-700">AI 요약 (내 상황 기준)</p>

          {loading && (
            <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-400">
              분석 중…
            </p>
          )}

          {!loading && askResult && (
            <ExplainCard result={askResult} onAskAnother={resetResult} />
          )}

          {!loading && searchResult && (
            <p className="rounded-2xl border border-slate-200/70 bg-white shadow-card p-4 text-sm text-slate-700">
              “{searchResult.keyword}” — {searchResult.count}곳 발견, 형광펜 표시함.
            </p>
          )}

          {!loading && !askResult && !searchResult && (
            <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-400">
              질문하거나 키워드를 검색하면, 관련 약관 조항이 왼쪽에 형광펜으로 표시되고 여기에 쉬운
              설명이 나옵니다.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

============================================================================================= */

// ============================== 데모 버전 (현재 활성) ==============================

import { useMemo, useState } from 'react'

import AskBar, { type Mode } from '../features/highlighter/AskBar'
import ExplainCard from '../features/highlighter/ExplainCard'
import {
  TOTAL_PAGES,
  demoClauses,
  demoPolicy,
  describeHighlightLocation,
  highlightContext,
  matchDemoAnswer,
  searchDemoSentences,
  type DemoAnswer,
} from '../lib/highlighterDemo'
import type { AskResponse, HighlightColor, Verdict } from '../types'

const MARK_FILL: Record<HighlightColor, string> = {
  yellow: 'rgba(250, 204, 21, 0.55)',
  red: 'rgba(248, 113, 113, 0.55)',
  green: 'rgba(74, 222, 128, 0.55)',
}

const VERDICT_COLOR: Record<Verdict, HighlightColor> = {
  보장: 'green',
  제외: 'red',
  조건부: 'yellow',
}

type Match = { clauseNo: number; ids: string[]; color: HighlightColor }

export default function HighlighterPage() {
  const [loading, setLoading] = useState(false)
  const [askAnswer, setAskAnswer] = useState<DemoAnswer | null>(null)
  const [searchInfo, setSearchInfo] = useState<{ keyword: string; count: number } | null>(null)
  const [matches, setMatches] = useState<Match[]>([])
  const [activeIndex, setActiveIndex] = useState(0)
  const [notFound, setNotFound] = useState('')

  // 실제 파일을 파싱하지 않는 가짜 업로드. 시연용으로 "업로드 → 분석" 연출만 재현하고
  // 파일명만 기억해 PDF 뷰어처럼 보이는 카드의 헤더에 표시한다.
  const [uploading, setUploading] = useState(false)
  const [uploadedName, setUploadedName] = useState<string | null>(null)

  const resetResult = () => {
    setAskAnswer(null)
    setSearchInfo(null)
    setMatches([])
    setActiveIndex(0)
    setNotFound('')
  }

  const handleFakeUpload = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setNotFound('PDF 파일만 업로드할 수 있습니다.')
      return
    }
    setUploading(true)
    resetResult()
    window.setTimeout(() => {
      setUploadedName(file.name)
      setUploading(false)
    }, 700)
  }

  const handleSubmit = (mode: Mode, text: string) => {
    setLoading(true)
    resetResult()
    // 실제 백엔드 호출 없이, 짧은 지연으로 "분석 중" 연출만 재현한다.
    window.setTimeout(() => {
      if (mode === 'ask') {
        const answer = matchDemoAnswer(text)
        if (!answer) {
          setNotFound('데모에 준비된 질문이 아닙니다. 아래 예시 질문으로 시연해 주세요.')
        } else {
          setAskAnswer(answer)
          setMatches([{ clauseNo: answer.clauseNo, ids: answer.highlightIds, color: VERDICT_COLOR[answer.verdict] }])
        }
      } else {
        const found = searchDemoSentences(text)
        const count = found.reduce((n, f) => n + f.ids.length, 0)
        if (!count) {
          setNotFound(`"${text}" 를 찾지 못했습니다. 아래 예시 키워드로 시연해 주세요.`)
        } else {
          setSearchInfo({ keyword: text, count })
          setMatches(found.map((f) => ({ ...f, color: 'yellow' as HighlightColor })))
        }
      }
      setLoading(false)
    }, 450)
  }

  const active = matches[activeIndex]
  const activeClause = useMemo(
    () => demoClauses.find((c) => c.no === active?.clauseNo) ?? null,
    [active],
  )

  const gotoNextMatch = () => setActiveIndex((i) => (i + 1) % matches.length)

  const askResponseForCard: AskResponse | null = useMemo(() => {
    if (!askAnswer) return null
    return {
      clause_no: askAnswer.clauseNo,
      clause: activeClause ? { no: activeClause.no, title: activeClause.title, page: 0 } : null,
      verdict: askAnswer.verdict,
      explanation: askAnswer.explanation,
      key_points: askAnswer.keyPoints,
      personalized: askAnswer.personalized,
      highlight_sentences: activeClause
        ? activeClause.sentences.filter((s) => askAnswer.highlightIds.includes(s.id)).map((s) => s.text)
        : [],
      highlights: [],
      pages: [],
    }
  }, [askAnswer, activeClause])

  const pdfFileName = uploadedName ?? `${demoPolicy.name}_약관.pdf`

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">
          약관 맞춤 하이라이트 <span className="text-slate-400">(형광펜)</span>
        </h2>
        {matches.length > 1 && (
          <button onClick={gotoNextMatch} className="text-sm text-brand hover:underline">
            다음 형광펜 ›
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-lg border px-3 py-2 text-sm text-slate-700">{demoPolicy.name}</span>
        <label className="cursor-pointer rounded-lg border border-brand px-3 py-2 text-sm font-medium text-brand hover:bg-blue-50">
          {uploading ? '업로드 중…' : '약관 PDF 업로드'}
          <input
            type="file"
            accept="application/pdf"
            className="hidden"
            disabled={uploading}
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) handleFakeUpload(f)
              e.target.value = ''
            }}
          />
        </label>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-500">
          데모 · {highlightContext}
        </span>
      </div>

      <AskBar loading={loading} onSubmit={handleSubmit} />

      {notFound && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">{notFound}</p>
      )}

      <div className="grid gap-5 lg:grid-cols-[640px_1fr]">
        {/* 좌: 약관 원문 (PDF 뷰어처럼 보이는 데모 카드) */}
        <div className="rounded-2xl border border-slate-200/70 bg-white shadow-card p-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-700">약관 원문 (하이라이트)</p>
            {active && (
              <span className="text-xs text-slate-400">
                형광펜 {active.ids.length}곳
                {activeClause && ` · ${describeHighlightLocation(activeClause.no, active.ids)}`}
              </span>
            )}
          </div>

          {activeClause && (
            <p className="mb-2 text-sm font-medium text-slate-800">
              제{activeClause.no}조 {activeClause.title}
            </p>
          )}

          <div className="max-h-[68vh] overflow-auto rounded-lg bg-slate-100 p-4">
            <div className="mx-auto w-full max-w-[560px] rounded-sm border border-slate-300 bg-white shadow-md">
              {/* PDF 뷰어 상단 바 (파일명 + 페이지 표시) */}
              <div className="flex items-center justify-between rounded-t-sm border-b border-slate-200 bg-slate-50 px-4 py-2 text-[11px] text-slate-400">
                <span className="truncate">📄 {pdfFileName}</span>
                <span className="tabular-nums">
                  {activeClause ? activeClause.page : 1} / {TOTAL_PAGES}
                </span>
              </div>

              <div className="p-6 font-serif text-sm leading-relaxed text-slate-700">
                {!activeClause && (
                  <p className="text-slate-400">질문하거나 키워드를 검색하면 관련 조항이 여기에 표시됩니다.</p>
                )}
                {activeClause && (
                  <div className="space-y-1.5">
                    {activeClause.sentences.map((s) => (
                      <p key={s.id} className="flex gap-3">
                        <span className="w-5 shrink-0 select-none text-right text-[11px] tabular-nums text-slate-300">
                          {s.line}
                        </span>
                        <span>
                          {active?.ids.includes(s.id) ? (
                            <mark
                              className="rounded-[2px] px-0.5 py-px"
                              style={{ backgroundColor: MARK_FILL[active.color] }}
                            >
                              {s.text}
                            </mark>
                          ) : (
                            s.text
                          )}
                        </span>
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 페이지 네비게이션 (조항이 실제 위치한 페이지 번호를 보여줌) */}
          <div className="mt-2 flex items-center justify-center gap-4 text-sm text-slate-400">
            <button disabled className="rounded px-2 py-1 opacity-40">
              ‹
            </button>
            <span className="tabular-nums">
              {activeClause ? activeClause.page : 1} / {TOTAL_PAGES}
            </span>
            <button disabled className="rounded px-2 py-1 opacity-40">
              ›
            </button>
          </div>
        </div>

        {/* 우: AI 요약 */}
        <div className="space-y-3">
          <p className="text-sm font-semibold text-slate-700">AI 요약 (내 상황 기준)</p>

          {loading && (
            <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-400">
              분석 중…
            </p>
          )}

          {!loading && askResponseForCard && (
            <ExplainCard result={askResponseForCard} onAskAnother={resetResult} />
          )}

          {!loading && searchInfo && (
            <p className="rounded-2xl border border-slate-200/70 bg-white shadow-card p-4 text-sm text-slate-700">
              “{searchInfo.keyword}” — {searchInfo.count}곳 발견, 형광펜 표시함.
            </p>
          )}

          {!loading && !askResponseForCard && !searchInfo && (
            <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-400">
              질문하거나 키워드를 검색하면, 관련 약관 조항이 왼쪽에 형광펜으로 표시되고 여기에 쉬운
              설명이 나옵니다.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
