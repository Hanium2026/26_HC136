import { useState } from 'react'

export type Mode = 'ask' | 'search'

const PRESETS: Record<Mode, string[]> = {
  ask: ['위암 걸리면 보장되나요?', '뇌혈관 진단시 보장되나요?', '입원일당은 얼마인가요?'],
  search: ['입원일당', '해지환급금', '보장개시일'],
}

type Props = {
  loading: boolean
  onSubmit: (mode: Mode, text: string) => void
}

export default function AskBar({ loading, onSubmit }: Props) {
  const [mode, setMode] = useState<Mode>('ask')
  const [text, setText] = useState('')

  const submit = (value: string) => {
    const v = value.trim()
    if (!v || loading) return
    onSubmit(mode, v)
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-1 text-sm">
        {(['ask', 'search'] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`rounded px-2.5 py-1 ${
              mode === m ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            {m === 'ask' ? '질문' : '키워드 검색'}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit(text)
        }}
        className="flex gap-2"
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={mode === 'ask' ? '내 상황을 물어보세요' : '약관에서 찾을 단어'}
          className="flex-1 rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand"
        />
        <button
          disabled={loading}
          className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {loading ? '분석 중…' : mode === 'ask' ? '질문' : '검색'}
        </button>
      </form>

      <div className="flex flex-wrap gap-1.5">
        {PRESETS[mode].map((p) => (
          <button
            key={p}
            onClick={() => {
              setText(p)
              submit(p)
            }}
            className="rounded-full border border-slate-200 px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-50"
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  )
}
