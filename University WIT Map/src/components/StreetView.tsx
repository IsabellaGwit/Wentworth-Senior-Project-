import { useEffect, useState } from 'react'
import { CAMPUS, CAT_STYLE, type CampusLocation, type Floor, type Room } from '../data/campus'
import PanoramaCanvas from './PanoramaCanvas'
import SidePanelToggle from './SidePanelToggle'

interface Props {
  building: CampusLocation
  floor: Floor
  room: Room
  sidePanelOpen: boolean
  onSidePanelOpenChange: (open: boolean) => void
  onBack: () => void
  onNavigateToRoom: (roomId: string) => void
}

const PANORAMA_NORTH_STORAGE_PREFIX = 'wentworth-map-panorama-north:'
const PANORAMA_NORTH_FILE_VERSION = 2
const normalizeYaw = (yaw: number) => {
  const wrappedYaw = ((yaw + 180) % 360 + 360) % 360 - 180
  const roundedYaw = Number(wrappedYaw.toFixed(1))
  return roundedYaw === 180 ? -180 : roundedYaw
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readPanoramaNorthYaw(room: Room) {
  const savedYaw = window.localStorage.getItem(`${PANORAMA_NORTH_STORAGE_PREFIX}${room.id}`)
  if (savedYaw !== null) {
    const parsedYaw = Number(savedYaw)
    if (Number.isFinite(parsedYaw)) return normalizeYaw(parsedYaw)
    console.error(`Invalid saved panorama north coordinate for room ${room.id}: ${savedYaw}`)
  }
  return normalizeYaw(room.panoramaNorthYaw ?? 0)
}

function findPanoramaRoom(roomId: string) {
  for (const location of CAMPUS) {
    for (const floor of location.floors) {
      const room = floor.rooms.find(candidate => candidate.id === roomId && candidate.panorama)
      if (room) return { location, floor, room }
    }
  }
  return undefined
}

function getPanoramaNorthCalibrations() {
  const calibrations = new Map<string, number>()

  for (let index = 0; index < window.localStorage.length; index += 1) {
    const key = window.localStorage.key(index)
    if (!key?.startsWith(PANORAMA_NORTH_STORAGE_PREFIX)) continue
    const roomId = key.slice(PANORAMA_NORTH_STORAGE_PREFIX.length)
    const savedYaw = window.localStorage.getItem(key)
    if (savedYaw === null) continue
    const parsedYaw = Number(savedYaw)
    if (!Number.isFinite(parsedYaw)) {
      console.error(`Invalid saved panorama north coordinate for room ${roomId}: ${savedYaw}`)
      continue
    }
    if (!findPanoramaRoom(roomId)) {
      console.error(`Saved panorama north coordinate references an unknown room: ${roomId}`)
      continue
    }
    calibrations.set(roomId, normalizeYaw(parsedYaw))
  }

  return Array.from(calibrations, ([id, northYaw]) => ({ id, northYaw }))
}

function parsePanoramaNorthCalibrationFile(contents: string) {
  const parsed: unknown = JSON.parse(contents)
  if (!isRecord(parsed)) {
    throw new Error('Expected a versioned panorama North calibration file.')
  }

  const calibrations: Record<string, number> = {}
  const addCalibration = (roomId: unknown, yaw: unknown) => {
    if (typeof roomId !== 'string' || !roomId) {
      throw new Error('Every calibration must include a room id.')
    }
    if (!findPanoramaRoom(roomId)) {
      throw new Error(`The file references a room without a panorama: ${roomId}`)
    }
    if (typeof yaw !== 'number' || !Number.isFinite(yaw)) {
      throw new Error(`The North yaw for room ${roomId} must be a finite number.`)
    }
    if (Object.prototype.hasOwnProperty.call(calibrations, roomId)) {
      throw new Error(`The file contains duplicate calibrations for room ${roomId}.`)
    }
    calibrations[roomId] = normalizeYaw(yaw)
  }

  if (parsed.version === 1 && isRecord(parsed.calibrations)) {
    for (const [roomId, yaw] of Object.entries(parsed.calibrations)) addCalibration(roomId, yaw)
    return calibrations
  }

  if (parsed.version !== PANORAMA_NORTH_FILE_VERSION || !Array.isArray(parsed.calibrations)) {
    throw new Error('Expected a version 2 panorama North calibration file with an array of room entries.')
  }

  for (const entry of parsed.calibrations) {
    if (!isRecord(entry)) throw new Error('Every calibration entry must be an object with id and northYaw fields.')
    addCalibration(entry.id, entry.northYaw)
  }
  return calibrations
}

export default function StreetView({ building, floor, room, sidePanelOpen, onSidePanelOpenChange, onBack, onNavigateToRoom }: Props) {
  const catStyle = CAT_STYLE[building.category]
  const [northYawOverrides, setNorthYawOverrides] = useState<Record<string, number>>({})
  const [northYawFileStatus, setNorthYawFileStatus] = useState({ message: '', error: false })
  const panoramaNorthYaw = northYawOverrides[room.id] ?? readPanoramaNorthYaw(room)
  const configuredHotspots = room.panoramaHotspots ?? []
  const connectedHotspots = configuredHotspots.filter(hotspot => findPanoramaRoom(hotspot.targetRoomId))
  const unavailableLinks = configuredHotspots.length - connectedHotspots.length

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onBack()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onBack])

  const navigateToRoom = (roomId: string) => {
    if (findPanoramaRoom(roomId)) {
      onNavigateToRoom(roomId)
    } else {
      console.error(`Invalid panorama hotspot target: ${roomId}`)
    }
  }

  const savePanoramaNorthYaw = (yaw: number) => {
    const normalizedYaw = normalizeYaw(yaw)
    window.localStorage.setItem(`${PANORAMA_NORTH_STORAGE_PREFIX}${room.id}`, String(normalizedYaw))
    setNorthYawOverrides(current => ({ ...current, [room.id]: normalizedYaw }))
  }

  const exportPanoramaNorthCalibrations = () => {
    let downloadUrl: string | undefined
    let link: HTMLAnchorElement | undefined
    try {
      const calibrations = getPanoramaNorthCalibrations()
      const fileContents = JSON.stringify({
        version: PANORAMA_NORTH_FILE_VERSION,
        calibrations,
      }, null, 2)
      downloadUrl = URL.createObjectURL(new Blob([fileContents], { type: 'application/json' }))
      link = document.createElement('a')
      link.href = downloadUrl
      link.download = 'panorama-north-calibrations.json'
      document.body.appendChild(link)
      link.click()
      setNorthYawFileStatus({
        message: `Exported ${calibrations.length} room calibration${calibrations.length === 1 ? '' : 's'}.`,
        error: false,
      })
    } catch (cause) {
      console.error('Could not export panorama North calibrations.', cause)
      setNorthYawFileStatus({ message: 'Export failed. See the console for details.', error: true })
    } finally {
      link?.remove()
      if (downloadUrl) {
        const url = downloadUrl
        window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      }
    }
  }

  const importPanoramaNorthCalibrations = async (file: File) => {
    try {
      const calibrations = parsePanoramaNorthCalibrationFile(await file.text())
      for (const [roomId, yaw] of Object.entries(calibrations)) {
        window.localStorage.setItem(`${PANORAMA_NORTH_STORAGE_PREFIX}${roomId}`, String(yaw))
      }
      setNorthYawOverrides(current => ({ ...current, ...calibrations }))
      setNorthYawFileStatus({
        message: `Imported ${Object.keys(calibrations).length} calibration${Object.keys(calibrations).length === 1 ? '' : 's'}. Other rooms were left unchanged.`,
        error: false,
      })
    } catch (cause) {
      console.error('Could not import panorama North calibrations.', cause)
      const reason = cause instanceof Error ? cause.message : 'Unknown file or storage error.'
      setNorthYawFileStatus({ message: `Import failed: ${reason}`, error: true })
    }
  }

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-black text-white">
      <PanoramaCanvas
        src={room.panorama ?? room.photos?.N}
        projection={room.panorama ? 'dual-fisheye' : 'photo'}
        roomId={room.id}
        northYaw={panoramaNorthYaw}
        hotspots={connectedHotspots}
        onNavigate={navigateToRoom}
        onNorthYawChange={savePanoramaNorthYaw}
        northYawFileStatus={northYawFileStatus}
        onExportNorthYawCalibrations={exportPanoramaNorthCalibrations}
        onImportNorthYawCalibrations={importPanoramaNorthCalibrations}
      />

      <div className="absolute left-5 top-5 z-20 flex flex-col gap-2">
        <button
          type="button"
          onClick={onBack}
          className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/80 px-4 py-2 text-sm font-medium text-slate-100 shadow-lg backdrop-blur transition-colors hover:bg-slate-900"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5m7 7-7-7 7-7" />
          </svg>
          Floor Plan
        </button>
        <div className="rounded-full bg-slate-950/65 px-3 py-1.5 text-xs text-white/75 backdrop-blur">
          {building.short} <span className="mx-1 text-white/40">›</span> {floor.label} <span className="mx-1 text-white/40">›</span> <span style={{ color: catStyle.color }}>{room.name}</span>
        </div>
      </div>

      {sidePanelOpen ? (
        <section
          id="street-view-room-map"
          aria-label={`${floor.label} room map`}
          className="absolute right-5 top-5 z-20 w-56 rounded-xl border border-white/15 bg-slate-950/80 p-3 shadow-xl backdrop-blur-md"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-xs font-semibold text-white">{floor.label}</h2>
              <p className="mt-0.5 text-[10px] text-white/50">Select a room with a panorama</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full px-2 py-0.5 text-[9px] font-semibold" style={{ background: catStyle.dim, color: catStyle.color }}>
                MAP
              </span>
              <SidePanelToggle
                open={sidePanelOpen}
                onToggle={() => onSidePanelOpenChange(false)}
                controlsId="street-view-room-map"
                background="rgba(2, 6, 23, .8)"
                borderColor="rgba(255, 255, 255, .15)"
                color="rgba(255, 255, 255, .7)"
              />
            </div>
          </div>
          <svg viewBox="0 0 720 480" className="w-full rounded-md bg-slate-900/80" role="group" aria-label="Clickable floor map">
            {floor.rooms.map(floorRoom => {
              const isHere = floorRoom.id === room.id
              const available = Boolean(floorRoom.panorama)
              return (
                <g
                  key={floorRoom.id}
                  role={available ? 'button' : undefined}
                  tabIndex={available ? 0 : undefined}
                  aria-label={available ? `Open ${floorRoom.name} panorama` : floorRoom.name}
                  onClick={available ? () => navigateToRoom(floorRoom.id) : undefined}
                  onKeyDown={available ? event => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      navigateToRoom(floorRoom.id)
                    }
                  } : undefined}
                  style={{ cursor: available ? 'pointer' : 'default' }}
                >
                  <rect
                    x={floorRoom.x}
                    y={floorRoom.y}
                    width={floorRoom.w}
                    height={floorRoom.h}
                    fill={isHere ? catStyle.color : available ? `${catStyle.color}55` : '#1e293b'}
                    stroke={isHere || available ? catStyle.color : '#475569'}
                    strokeWidth={isHere ? 5 : 2}
                  />
                </g>
              )
            })}
          </svg>
          <p className="mt-2 text-[10px] leading-relaxed text-white/55">
            Click a highlighted room to move to its panorama.
          </p>
        </section>
      ) : (
        <SidePanelToggle
          open={sidePanelOpen}
          onToggle={() => onSidePanelOpenChange(true)}
          controlsId="street-view-room-map"
          background="rgba(2, 6, 23, .8)"
          borderColor="rgba(255, 255, 255, .15)"
          color="rgba(255, 255, 255, .7)"
          className="absolute right-5 top-5 z-20 backdrop-blur"
        />
      )}

      <div className="pointer-events-none absolute bottom-0 left-0 z-20 max-w-2xl px-6 pb-7 pt-16">
        <h1 className="text-3xl font-black leading-tight" style={{ fontFamily: 'Outfit, sans-serif' }}>{room.name}</h1>
        {room.description && <p className="mt-1 max-w-lg text-sm leading-relaxed text-white/70">{room.description}</p>}
        {unavailableLinks > 0 ? (
          <p role="alert" className="mt-3 text-xs text-amber-200">
            {unavailableLinks} doorway link{unavailableLinks === 1 ? '' : 's'} point to a room without a 360° panorama.
          </p>
        ) : connectedHotspots.length === 0 ? (
          <p className="mt-3 text-xs text-white/65">
            No doorway links are configured for this panorama yet. Add a hotspot to this room to connect another viewpoint.
          </p>
        ) : null}
      </div>
    </main>
  )
}
