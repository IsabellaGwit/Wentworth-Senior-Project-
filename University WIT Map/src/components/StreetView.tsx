import { useEffect, useState } from 'react'
import { CAT_STYLE, type CampusLocation, type Floor, type Room } from '../data/campus'
import PanoramaCanvas from './PanoramaCanvas'
import SidePanelToggle from './SidePanelToggle'

interface Props {
  building: CampusLocation
  floor: Floor
  room: Room
  sidePanelOpen: boolean
  onSidePanelOpenChange: (open: boolean) => void
  onViewFloorPlan: (floor: Floor) => void
  onBack: () => void
}

export default function StreetView({ building, floor, room, sidePanelOpen, onSidePanelOpenChange, onViewFloorPlan, onBack }: Props) {
  const [currentRoom, setCurrentRoom] = useState(room)
  const catStyle = CAT_STYLE[building.category[0]]
  const configuredHotspots = currentRoom.panoramaHotspots ?? []
  const connectedHotspots = configuredHotspots.filter(hotspot =>
    floor.rooms.some(candidate => candidate.id === hotspot.targetRoomId && candidate.panorama),
  )
  const unavailableLinks = configuredHotspots.length - connectedHotspots.length

  useEffect(() => setCurrentRoom(room), [room.id])

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onBack()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onBack])

  const navigateToRoom = (roomId: string) => {
    const target = floor.rooms.find(candidate => candidate.id === roomId)
    if (target?.panorama) setCurrentRoom(target)
  }

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-black text-white">
      <PanoramaCanvas
        src={currentRoom.panorama ?? currentRoom.photos?.N}
        projection={currentRoom.panorama ? 'dual-fisheye' : 'photo'}
        hotspots={connectedHotspots}
        onNavigate={navigateToRoom}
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
          {building.short} <span className="mx-1 text-white/40">›</span> {floor.label} <span className="mx-1 text-white/40">›</span> <span style={{ color: catStyle.color }}>{currentRoom.name}</span>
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
              const isHere = floorRoom.id === currentRoom.id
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
        <>
          <SidePanelToggle
            open={sidePanelOpen}
            onToggle={() => onSidePanelOpenChange(true)}
            controlsId="street-view-room-map"
            background="rgba(2, 6, 23, .8)"
            borderColor="rgba(255, 255, 255, .15)"
            color="rgba(255, 255, 255, .7)"
            className="absolute right-5 top-5 z-20 backdrop-blur"
          />
          <section
            aria-label={`${building.name} description`}
            className="absolute right-5 top-[60px] z-20 w-[min(360px,calc(100%-2.5rem))] rounded-2xl border border-white/15 bg-slate-950/80 p-4 shadow-xl backdrop-blur-md"
          >
            <h2 className="text-sm font-bold" style={{ fontFamily: 'Outfit, sans-serif' }}>{building.name}</h2>
            <p className="mt-2 text-xs leading-relaxed text-white/70">{building.description}</p>
            <div className="mt-3 border-t border-white/10 pt-3">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-white/45">Explore a floor</p>
              <div className="flex flex-wrap gap-1.5">
                {building.floors.map(buildingFloor => (
                  <button
                    key={buildingFloor.id}
                    type="button"
                    onClick={() => onViewFloorPlan(buildingFloor)}
                    className="rounded-lg border border-cyan-300/30 bg-cyan-300/10 px-2.5 py-1.5 text-[10px] font-semibold text-cyan-200 transition-opacity hover:opacity-80"
                  >
                    {buildingFloor.label}
                  </button>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      <div className="pointer-events-none absolute bottom-0 left-0 z-20 max-w-2xl px-6 pb-7 pt-16">
        <h1 className="text-3xl font-black leading-tight" style={{ fontFamily: 'Outfit, sans-serif' }}>{currentRoom.name}</h1>
        {currentRoom.description && <p className="mt-1 max-w-lg text-sm leading-relaxed text-white/70">{currentRoom.description}</p>}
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
