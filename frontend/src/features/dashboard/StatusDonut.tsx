import { ArcElement, Chart, Tooltip } from 'chart.js'
import { Doughnut } from 'react-chartjs-2'

Chart.register(ArcElement, Tooltip)

type Slice = { label: string; value: number; color: string }

export default function StatusDonut({ data }: { data: Slice[] }) {
  const total = data.reduce((s, d) => s + d.value, 0)
  return (
    <div className="flex items-center gap-5">
      <div className="h-36 w-36 shrink-0">
        <Doughnut
          data={{
            labels: data.map((d) => d.label),
            datasets: [
              {
                data: data.map((d) => d.value),
                backgroundColor: data.map((d) => d.color),
                borderWidth: 0,
              },
            ],
          }}
          options={{ cutout: '64%', plugins: { legend: { display: false } } }}
        />
      </div>
      <ul className="space-y-1.5 text-sm">
        {data.map((d) => (
          <li key={d.label} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: d.color }} />
            <span className="text-slate-600">{d.label}</span>
            <span className="ml-6 font-semibold tabular-nums text-slate-800">{d.value}건</span>
          </li>
        ))}
        <li className="mt-1 flex items-center gap-2 border-t pt-1.5 text-xs text-slate-400">
          <span>총</span>
          <span className="ml-6 tabular-nums">{total}건</span>
        </li>
      </ul>
    </div>
  )
}
