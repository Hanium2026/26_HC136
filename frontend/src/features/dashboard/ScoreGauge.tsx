import { ArcElement, Chart, Tooltip } from 'chart.js'
import { Doughnut } from 'react-chartjs-2'

Chart.register(ArcElement, Tooltip)

type Props = { score: number; max?: number }

export default function ScoreGauge({ score, max = 100 }: Props) {
  const color = score >= 70 ? '#059669' : score >= 50 ? '#f59e0b' : '#ef4444'
  return (
    <div className="relative mx-auto h-40 w-40">
      <Doughnut
        data={{
          datasets: [
            {
              data: [score, Math.max(0, max - score)],
              backgroundColor: [color, '#f1f5f9'],
              borderWidth: 0,
            },
          ],
        }}
        options={{
          cutout: '78%',
          plugins: { tooltip: { enabled: false }, legend: { display: false } },
        }}
      />
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-slate-800">{score}</span>
        <span className="text-xs text-slate-400">/ {max}</span>
      </div>
    </div>
  )
}
