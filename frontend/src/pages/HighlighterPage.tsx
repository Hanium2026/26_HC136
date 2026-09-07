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

      {/* 보험 선택 + 업로드 */}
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
        {/* 좌: 약관 원문 */}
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

        {/* 우: AI 요약 */}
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
