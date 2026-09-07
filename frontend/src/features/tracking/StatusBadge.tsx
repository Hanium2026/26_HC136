type Props = { status: '감액기간' | '정상' }

export default function StatusBadge({ status }: Props) {
  const cls =
    status === '감액기간'
      ? 'bg-amber-100 text-amber-700'
      : 'bg-emerald-100 text-emerald-700'
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>{status}</span>
}
