import { Chart, Filler, LineElement, PointElement, RadialLinearScale, Tooltip } from 'chart.js'
import { Radar } from 'react-chartjs-2'

import type { RiskScore } from '../../lib/demoData'

Chart.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip)

type Props = {
  data: RiskScore[]
  recommended?: number
  label?: string
}

export default function RiskRadar({ data, recommended = 70, label = '내 보장 합산' }: Props) {
  const labelColor = (score: number) =>
    score < 30 ? '#ef4444' : score < 50 ? '#d97706' : '#1e293b'

  // 옵션은 scriptable 함수가 많아 any 로 둔다 (데모용).
  const options: any = {
    responsive: true,
    maintainAspectRatio: true,
    scales: {
      r: {
        min: 0,
        max: 100,
        ticks: { display: false, stepSize: 20 },
        grid: { color: '#e2e8f0' },
        angleLines: { color: '#e2e8f0' },
        pointLabels: {
          font: { size: 13, weight: 'bold' },
          color: (ctx: { index: number }) => labelColor(data[ctx.index]?.score ?? 100),
          callback: (text: string, index: number) => [text, `${data[index]?.score ?? 0}점`],
        },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx: { dataset: { label?: string }; parsed: { r: number } }) =>
            `${ctx.dataset.label}: ${ctx.parsed.r}점`,
        },
      },
    },
  }

  return (
    <Radar
      options={options}
      data={{
        labels: data.map((d) => d.key),
        datasets: [
          {
            label: '권장 보장 수준',
            data: data.map(() => recommended),
            borderColor: '#94a3b8',
            borderDash: [6, 4],
            borderWidth: 1.5,
            backgroundColor: 'rgba(244, 114, 182, 0.16)', // 부족 구간 핑크
            fill: true,
            pointRadius: 0,
          },
          {
            label,
            data: data.map((d) => d.score),
            borderColor: '#059669',
            borderWidth: 2,
            backgroundColor: 'rgba(5, 150, 105, 0.18)',
            fill: true,
            pointBackgroundColor: '#059669',
            pointRadius: 3,
          },
        ],
      }}
    />
  )
}
