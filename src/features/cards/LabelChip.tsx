export function LabelChip({ name, color }: { name: string; color: string }) {
  return (
    <span
      style={{ backgroundColor: color }}
      className="inline-flex max-w-full items-center truncate rounded-full px-2 py-0.5 text-xs font-medium text-white"
    >
      {name}
    </span>
  )
}
