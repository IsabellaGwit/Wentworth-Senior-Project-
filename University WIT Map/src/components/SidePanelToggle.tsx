interface Props {
  open: boolean
  onToggle: () => void
  controlsId: string
  background: string
  borderColor: string
  color: string
  className?: string
}

export default function SidePanelToggle({ open, onToggle, controlsId, background, borderColor, color, className = '' }: Props) {
  const label = open ? 'Hide side panel' : 'Show side panel'

  return (
    <button
      type="button"
      aria-label={label}
      aria-controls={open ? controlsId : undefined}
      aria-expanded={open}
      title={label}
      onClick={onToggle}
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border shadow-lg transition-colors hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4f9cf9] ${className}`}
      style={{ background, borderColor, color }}
    >
      {open ? (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m18 6-12 12M6 6l12 12" />
        </svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5h16M4 12h16M4 19h16" />
        </svg>
      )}
    </button>
  )
}
