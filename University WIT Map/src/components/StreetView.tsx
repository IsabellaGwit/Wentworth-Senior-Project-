import { useEffect, useState } from 'react'
import { CAT_STYLE, type CampusLocation, type Floor, type Room } from '../data/campus'
import PanoramaCanvas from './PanoramaCanvas'
import SidePanelToggle from './SidePanelToggle'
import ThemeModeToggle from './ThemeModeToggle'
import type { ThemeMode } from './MapView'

interface Props {
  building: CampusLocation
  floor: Floor
  room: Room
  themeMode: ThemeMode
  onThemeModeChange: (themeMode: ThemeMode) => void
  sidePanelOpen: boolean
  onSidePanelOpenChange: (open: boolean) => void
  onViewFloorPlan: (floor: Floor) => void
  onBack: () => void
}

export default function StreetView({ building, floor, room, themeMode, onThemeModeChange, sidePanelOpen, onSidePanelOpenChange, onViewFloorPlan, onBack }: Props) {
  const [currentRoom, setCurrentRoom] = useState(room)
  const catStyle = CAT_STYLE[building.category[0]]
  const lightMode = themeMode === 'light'
  const overlay = lightMode ? 'rgba(248, 251, 251, .92)' : 'rgba(2, 6, 23, .82)'
  const overlaySoft = lightMode ? 'rgba(248, 251, 251, .82)' : 'rgba(2, 6, 23, .65)'
  const overlayBorder = lightMode ? 'rgba(20, 43, 60, .18)' : 'rgba(255, 255, 255, .15)'
  const textColor = lightMode ? '#142b3c' : '#f1f5f9'
  const mutedColor = lightMode ? 'rgba(20, 43, 60, .7)' : 'rgba(255, 255, 255, .7)'
  const faintColor = lightMode ? 'rgba(20, 43, 60, .5)' : 'rgba(255, 255, 255, .5)'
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
    <main className={`relative h-screen w-screen overflow-hidden ${lightMode ? 'bg-slate-100 text-slate-900' : 'bg-black text-white'}`}>
      <PanoramaCanvas
        src={currentRoom.panorama ?? currentRoom.photos?.N}
        projection={currentRoom.panorama ? 'dual-fisheye' : 'photo'}
        hotspots={connectedHotspots}
        onNavigate={navigateToRoom}
        themeMode={themeMode}
      />

      <div className="absolute left-5 top-5 z-20 flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="pointer-events-auto flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium shadow-lg backdrop-blur transition-colors"
            style={{ background: overlay, borderColor: overlayBorder, color: textColor }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5m7 7-7-7 7-7" />
            </svg>
            Floor Plan
          </button>
          <ThemeModeToggle
            mode={themeMode}
            onModeChange={onThemeModeChange}
            background={overlay}
            borderColor={overlayBorder}
            color={textColor}
          />
        </div>
        <div className="rounded-full px-3 py-1.5 text-xs backdrop-blur" style={{ background: overlaySoft, color: mutedColor }}>
          {building.short} <span className="mx-1" style={{ color: faintColor }}>›</span> {floor.label} <span className="mx-1" style={{ color: faintColor }}>›</span> <span style={{ color: catStyle.color }}>{currentRoom.name}</span>
        </div>
      </div>

      {sidePanelOpen ? (
        <section
          id="street-view-room-map"
          aria-label={`${floor.label} room map`}
          className="absolute right-5 top-5 z-20 w-56 rounded-xl border p-3 shadow-xl backdrop-blur-md"
          style={{ background: overlay, borderColor: overlayBorder, color: textColor }}
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-xs font-semibold">{floor.label}</h2>
              <p className="mt-0.5 text-[10px]" style={{ color: faintColor }}>Select a room with a panorama</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full px-2 py-0.5 text-[9px] font-semibold" style={{ background: catStyle.dim, color: catStyle.color }}>
                MAP
              </span>
              <SidePanelToggle
                open={sidePanelOpen}
                onToggle={() => onSidePanelOpenChange(false)}
                controlsId="street-view-room-map"
                background={overlay}
                borderColor={overlayBorder}
                color={mutedColor}
              />
            </div>
          </div>
          <svg viewBox="0 0 720 480" className="w-full rounded-md" style={{ background: lightMode ? '#e7eeee' : '#0f172a' }} role="group" aria-label="Clickable floor map">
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
                    fill={isHere ? catStyle.color : available ? `${catStyle.color}55` : lightMode ? '#d2dcdf' : '#1e293b'}
                    stroke={isHere || available ? catStyle.color : lightMode ? '#9aabb2' : '#475569'}
                    strokeWidth={isHere ? 5 : 2}
                  />
                </g>
              )
            })}
          </svg>
          <p className="mt-2 text-[10px] leading-relaxed" style={{ color: faintColor }}>
            Click a highlighted room to move to its panorama.
          </p>
        </section>
      ) : (
        <>
          <SidePanelToggle
            open={sidePanelOpen}
            onToggle={() => onSidePanelOpenChange(true)}
            controlsId="street-view-room-map"
            background={overlay}
            borderColor={overlayBorder}
            color={mutedColor}
            className="absolute right-5 top-5 z-20 backdrop-blur"
          />
          <section
            aria-label={`${building.name} description`}
            className="absolute right-5 top-[60px] z-20 w-[min(360px,calc(100%-2.5rem))] rounded-2xl border p-4 shadow-xl backdrop-blur-md"
            style={{ background: overlay, borderColor: overlayBorder, color: textColor }}
          >
            <h2 className="text-sm font-bold" style={{ fontFamily: 'Outfit, sans-serif' }}>{building.name}</h2>
            <p className="mt-2 text-xs leading-relaxed" style={{ color: mutedColor }}>{building.description}</p>
            <div className="mt-3 border-t pt-3" style={{ borderColor: overlayBorder }}>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider" style={{ color: faintColor }}>Explore a floor</p>
              <div className="flex flex-wrap gap-1.5">
                {building.floors.map(buildingFloor => (
                  <button
                    key={buildingFloor.id}
                    type="button"
                    onClick={() => onViewFloorPlan(buildingFloor)}
                    className="rounded-lg border px-2.5 py-1.5 text-[10px] font-semibold transition-opacity hover:opacity-80"
                    style={{
                      background: lightMode ? 'rgba(8, 145, 178, .1)' : 'rgba(103, 232, 249, .1)',
                      borderColor: lightMode ? 'rgba(8, 145, 178, .3)' : 'rgba(103, 232, 249, .3)',
                      color: lightMode ? '#0e7490' : '#a5f3fc',
                    }}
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
        {currentRoom.description && <p className="mt-1 max-w-lg text-sm leading-relaxed" style={{ color: mutedColor }}>{currentRoom.description}</p>}
        {unavailableLinks > 0 ? (
          <p role="alert" className="mt-3 text-xs text-amber-200">
            {unavailableLinks} doorway link{unavailableLinks === 1 ? '' : 's'} point to a room without a 360° panorama.
          </p>
        ) : connectedHotspots.length === 0 ? (
          <p className="mt-3 text-xs" style={{ color: mutedColor }}>
            No doorway links are configured for this panorama yet. Add a hotspot to this room to connect another viewpoint.
          </p>
        ) : null}
      </div>
    </main>
  )
}
