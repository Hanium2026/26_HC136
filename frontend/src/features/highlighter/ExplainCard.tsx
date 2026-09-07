import type { AskResponse, Verdict } from '../../types'

const BADGE: Record<Verdict, string> = {
  보장: 'bg-emerald-100 text-emerald-700',
  제외: 'bg-red-100 text-red-700',
  조건부: 'bg-amber-100 text-amber-700',
}

type Props = {
  result: AskResponse
  onAskAnother: () => void
}

export default function ExplainCard({ result, onAskAnother }: Props) {
  return (
    <div className="space-y-4 rounded-2xl border border-slate-200/70 bg-white shadow-card p-5">
      <div className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">
        이 조항이 당신 상황과 관련 있습니다 ✨
      </div>

      <div className="flex items-center gap-2 text-sm text-slate-500">
        <span className={`rounded px-2 py-0.5 text-xs font-semibold ${BADGE[result.verdict]}`}>
          {result.verdict}
        </span>
        {result.clause && (
          <span>
            제{result.clause.no}조 {result.clause.title}
          </span>
        )}
      </div>

      {result.key_points.length > 0 && (
        <div>
          <p className="mb-1.5 text-xs font-semibold text-slate-400">핵심 내용</p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
            {result.key_points.map((k, i) => (
              <li key={i}>{k}</li>
            ))}
          </ul>
        </div>
      )}

      {(result.personalized || result.explanation) && (
        <div>
          <p className="mb-1.5 text-xs font-semibold text-slate-400">내 상황 적용</p>
          <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm leading-relaxed text-emerald-900">
            {result.personalized || result.explanation}
          </p>
        </div>
      )}

      {result.highlight_sentences.length > 0 && (
        <details className="text-xs text-slate-500">
          <summary className="cursor-pointer select-none">약관 원문 문장 보기</summary>
          <ul className="mt-1.5 space-y-1">
            {result.highlight_sentences.map((s, i) => (
              <li key={i} className="leading-relaxed">
                “{s}”
              </li>
            ))}
          </ul>
        </details>
      )}

      <button
        onClick={onAskAnother}
        className="w-full rounded-lg border py-2 text-sm text-slate-600 hover:bg-slate-50"
      >
        💬 다른 질문하기
      </button>
    </div>
  )
}
