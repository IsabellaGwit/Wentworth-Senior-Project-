import { useState, type FormEvent } from 'react'

interface Props {
  open: boolean
  roomId: string
  yaw: number
  pitch: number
  onClose: () => void
  onSaved: (hotspot: { id: string; label: string; targetRoomId: string; yaw: number; pitch: number }) => void
}

export default function HotspotDebug({ open, roomId, yaw, pitch, onClose, onSaved }: Props) {
  const [id, setId] = useState('')
  const [label, setLabel] = useState('')
  const [targetRoomId, setTargetRoomId] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const saveHotspot = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setMessage('')

    try {
      const response = await fetch('/__debug/hotspot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, label, targetRoomId, roomId, yaw, pitch }),
      })
      const result = await response.json() as { error?: string }
      if (!response.ok) throw new Error(result.error || 'Could not save hotspot.')
      onSaved({ id: id.trim(), label: label.trim(), targetRoomId: targetRoomId.trim(), yaw, pitch })
      setMessage('Saved and previewing in this panorama.')
      setId('')
      setLabel('')
      setTargetRoomId('')
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'Could not save hotspot.')
    } finally {
      setSaving(false)
    }
  }

  const inputClass = 'mt-1 w-full rounded-md border border-white/15 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-sky-400'

  return (
    <>
      <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center" aria-hidden="true">
        <span className="text-2xl font-bold leading-none text-white drop-shadow-[0_1px_2px_rgba(0,0,0,1)]">+</span>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4" role="presentation" onMouseDown={event => {
          if (event.target === event.currentTarget) onClose()
        }}>
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="hotspot-debug-title"
            className="w-full max-w-md rounded-xl border border-white/15 bg-slate-950 p-5 text-white shadow-2xl"
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h2 id="hotspot-debug-title" className="text-lg font-bold">Add panorama hotspot</h2>
                <p className="mt-1 text-xs text-white/60">From room: <code>{roomId}</code></p>
              </div>
              <button type="button" onClick={onClose} className="rounded px-2 py-1 text-white/60 hover:bg-white/10 hover:text-white" aria-label="Close hotspot form">
                ×
              </button>
            </div>

            <form onSubmit={saveHotspot} className="space-y-3">
              <label className="block text-xs text-white/75">
                Hotspot ID
                <input autoFocus required value={id} onChange={event => setId(event.target.value)} className={inputClass} />
              </label>
              <label className="block text-xs text-white/75">
                Label
                <input required value={label} onChange={event => setLabel(event.target.value)} className={inputClass} />
              </label>
              <label className="block text-xs text-white/75">
                Target room ID
                <input required value={targetRoomId} onChange={event => setTargetRoomId(event.target.value)} className={inputClass} />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs text-white/75">
                  Yaw (current view)
                  <input readOnly value={yaw.toFixed(1)} className={`${inputClass} text-white/60`} />
                </label>
                <label className="block text-xs text-white/75">
                  Pitch (current view)
                  <input readOnly value={pitch.toFixed(1)} className={`${inputClass} text-white/60`} />
                </label>
              </div>

              {message && <p role="status" className="text-xs text-sky-200">{message}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={onClose} className="rounded-md px-3 py-2 text-sm text-white/70 hover:bg-white/10">
                  Close
                </button>
                <button disabled={saving} type="submit" className="rounded-md bg-sky-600 px-3 py-2 text-sm font-semibold hover:bg-sky-500 disabled:opacity-50">
                  {saving ? 'Saving…' : 'Save hotspot'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  )
}
