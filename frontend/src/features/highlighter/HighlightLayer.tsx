import type { Highlight, HighlightColor } from '../../types'

const FILL: Record<HighlightColor, string> = {
  yellow: 'rgba(250, 204, 21, 0.45)',
  red: 'rgba(248, 113, 113, 0.45)',
  green: 'rgba(74, 222, 128, 0.45)',
}

type Props = {
  highlights: Highlight[] // 이 페이지의 것만 넘길 것
  pdfWidth: number // 구조화 시점의 PDF 페이지 폭 (pt)
  renderedWidth: number // 실제 렌더 폭 (px) — <Page width={...}> 값과 동일
}

// PDF 좌표 * (렌더폭 / PDF폭) 으로 스케일해 반투명 박스를 얹는다.
export default function HighlightLayer({ highlights, pdfWidth, renderedWidth }: Props) {
  const scale = renderedWidth / pdfWidth
  return (
    <div className="pointer-events-none absolute inset-0">
      {highlights.map((h, i) => (
        <div
          key={i}
          className="absolute rounded-[2px] mix-blend-multiply"
          style={{
            left: h.bbox[0] * scale,
            top: h.bbox[1] * scale,
            width: (h.bbox[2] - h.bbox[0]) * scale,
            height: (h.bbox[3] - h.bbox[1]) * scale,
            background: FILL[h.color],
          }}
        />
      ))}
    </div>
  )
}
