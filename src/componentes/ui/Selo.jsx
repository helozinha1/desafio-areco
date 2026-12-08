const CLASSES_VARIANTE = {
  neutro: 'bg-rail text-ink-secondary border-border-subtle',
  codigo: 'bg-surface-subtle text-ink-primary border-border-subtle font-mono-code',
  humano: 'bg-human-50 text-human-700 border-human-200',
  ia: 'bg-ai-50 text-ai-700 border-ai-200',
  impacto: 'bg-impact-50 text-impact-700 border-impact-200',
  bloqueado: 'bg-blocked-50 text-blocked-700 border-blocked-200',
  seguro: 'bg-safe-50 text-safe-700 border-safe-200',
}

export function Selo({ variante = 'neutro', children, className = '', titulo }) {
  return (
    <span
      title={titulo}
      className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium leading-tight ${CLASSES_VARIANTE[variante]} ${className}`}
    >
      {children}
    </span>
  )
}
