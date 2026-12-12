interface Props {
  mode: 'dark' | 'light'
  onModeChange: (mode: 'dark' | 'light') => void
  background: string
  borderColor: string
  color: string
}

export default function ThemeModeToggle({ mode, onModeChange, background, borderColor, color }: Props) {
  const nextMode = mode === 'dark' ? 'light' : 'dark'

  return (
    <button
      type="button"
      aria-label={`Switch to ${nextMode} mode`}
      title={`Switch to ${nextMode} mode`}
      className="flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] font-semibold transition-all"
      style={{ background, color, border: `1px solid ${borderColor}` }}
      onClick={() => onModeChange(nextMode)}
    >
      {mode === 'dark' ? (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z" />
        </svg>
      )}
      {mode === 'dark' ? 'Light' : 'Dark'}
    </button>
  )
}
