import { useState } from 'react'
import { CAT_STYLE, type CampusLocation, type Floor, type Room, type RoomType } from '../data/campus'

// Color scheme per room type for the floor plan SVG
const ROOM_COLOR: Record<RoomType, { fill: string; fillSV: string; stroke: string; strokeSV: string; label: string }> = {
  lobby:     { fill: '#080f1e', fillSV: '#0d1c38', stroke: '#182840', strokeSV: '#2a4a80', label: 'Lobby' },
  classroom: { fill: '#070c1a', fillSV: '#0a1630', stroke: '#161e34', strokeSV: '#1e3878', label: 'Classroom' },
  lab:       { fill: '#050e0c', fillSV: '#071a16', stroke: '#101e1a', strokeSV: '#1a5040', label: 'Lab' },
  dining:    { fill: '#100800', fillSV: '#1e1000', stroke: '#201408', strokeSV: '#683010', label: 'Dining' },
  study:     { fill: '#060810', fillSV: '#0a0e22', stroke: '#121628', strokeSV: '#1a2870', label: 'Study' },
  office:    { fill: '#060608', fillSV: '#0c0c14', stroke: '#141418', strokeSV: '#2a2050', label: 'Office' },
  hallway:   { fill: '#09101a', fillSV: '#09101a', stroke: '#111820', strokeSV: '#111820', label: 'Hallway' },
  bathroom:  { fill: '#050608', fillSV: '#050608', stroke: '#0c0e12', strokeSV: '#0c0e12', label: 'Restroom' },
  stairwell: { fill: '#040506', fillSV: '#040506', stroke: '#080a0c', strokeSV: '#080a0c', label: 'Stairwell' },
  lounge:    { fill: '#070810', fillSV: '#0c0e20', stroke: '#141628', strokeSV: '#203060', label: 'Lounge' },
  storage:   { fill: '#040506', fillSV: '#040506', stroke: '#080a0c', strokeSV: '#080a0c', label: 'Storage' },
  pool:      { fill: '#050e12', fillSV: '#081822', stroke: '#0e2028', strokeSV: '#155070', label: 'Pool' },
  arena:     { fill: '#080b10', fillSV: '#0e1220', stroke: '#141822', strokeSV: '#203060', label: 'Arena' },
}

interface Props {
  location: CampusLocation
  initialFloorId?: string
  onEnterRoom: (room: Room, floor: Floor) => void
  onBack: () => void
}

export default function FloorPlan({ location, initialFloorId, onEnterRoom, onBack }: Props) {
  const { floors, category } = location
  const catStyle = CAT_STYLE[category]

  const [activeFloorId, setActiveFloorId] = useState(initialFloorId ?? floors[0].id)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)

  const activeFloor = floors.find(f => f.id === activeFloorId) ?? floors[0]

  const selectRoom = (room: Room) => {
    if (room.type === 'stairwell' || room.type === 'hallway') return
    setSelectedRoom(prev => prev?.id === room.id ? null : room)
  }

  const svCount = activeFloor.rooms.filter(r => r.hasStreetView).length
  const totalCount = activeFloor.rooms.filter(r => r.type !== 'stairwell' && r.type !== 'hallway').length

  return (
    <div
      className="flex flex-col h-screen w-screen overflow-hidden"
      style={{ background: '#06090f', fontFamily: 'Inter, sans-serif' }}
    >
      {/* ── Header ── */}
      <header
        className="flex items-center gap-4 px-6 py-4 shrink-0"
        style={{ background: '#080d18', borderBottom: '1px solid #1a2840' }}
      >
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm transition-opacity hover:opacity-70"
          style={{ color: '#4a6080' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M19 12H5M12 5l-7 7 7 7" />
          </svg>
          Campus Map
        </button>

        <div className="w-px h-5" style={{ background: '#1e2d42' }} />

        <div>
          <div className="flex items-center gap-2">
            <span
              className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
              style={{ background: catStyle.dim, color: catStyle.color, border: `1px solid ${catStyle.color}40` }}
            >
              {catStyle.label}
            </span>
            <span className="text-xs" style={{ color: '#2a3e54' }}>{location.building}</span>
          </div>
          <h1
            className="text-xl font-black leading-tight"
            style={{ fontFamily: 'Outfit, sans-serif', color: '#e8f0ff' }}
          >
            {location.name}
          </h1>
        </div>

        {/* Floor tabs */}
        <div className="ml-auto flex items-center gap-1.5">
          {floors.map(f => {
            const active = f.id === activeFloorId
            return (
              <button
                key={f.id}
                onClick={() => { setActiveFloorId(f.id); setSelectedRoom(null) }}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                style={
                  active
                    ? { background: catStyle.dim, color: catStyle.color, border: `1px solid ${catStyle.color}50` }
                    : { background: '#0e1624', color: '#3a5070', border: '1px solid #1a2840' }
                }
              >
                {f.label}
              </button>
            )
          })}
        </div>
      </header>

      {/* ── Main content ── */}
      <div className="flex flex-1 overflow-hidden">

        {/* Floor plan SVG */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 relative p-6">
            {/* Legend */}
            <div className="absolute top-6 left-6 z-10 flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: catStyle.color }} />
                <span className="text-[10px]" style={{ color: '#4a6080' }}>Street view available</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded" style={{ border: '1.5px dashed #2a3a50', background: 'transparent' }} />
                <span className="text-[10px]" style={{ color: '#2a3a50' }}>No street view</span>
              </div>
              <span className="text-[10px]" style={{ color: '#2a3a50' }}>
                {svCount} of {totalCount} rooms available
              </span>
            </div>

            <svg
              className="w-full h-full"
              viewBox="0 0 720 480"
              style={{ overflow: 'visible' }}

            >
              
              {/* Background */}
              <rect x="0" y="0" width="720" height="480" fill="#070b14" rx="2" />

              {/* Building outline */}
              <rect x="0" y="0" width="720" height="480" fill="none"
                stroke={catStyle.color + '30'} strokeWidth="2" rx="2" />

              {activeFloor.rooms.map(room => {
                const isSV = room.hasStreetView
                const isInteractive = room.type !== 'stairwell' && room.type !== 'hallway'
                const isHovered = hoveredId === room.id && isInteractive
                const isSelected = selectedRoom?.id === room.id
                const scheme = ROOM_COLOR[room.type]

                return (
                  <g
                    key={room.id}
                    onClick={() => selectRoom(room)}
                    onMouseEnter={() => isInteractive && setHoveredId(room.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    style={{ cursor: isInteractive ? 'pointer' : 'default' }}
                  >
                    {/* Room fill */}
                    <rect
                      x={room.x} y={room.y} width={room.w} height={room.h}
                      fill={isSV ? scheme.fillSV : scheme.fill}
                      stroke={
                        isSelected ? catStyle.color :
                        isHovered  ? (isSV ? catStyle.color + '80' : '#2a3a50') :
                        isSV       ? scheme.strokeSV :
                        scheme.stroke
                      }
                      strokeWidth={isSelected ? 2 : isHovered ? 1.5 : 1}
                      strokeDasharray={isSV ? '' : '5 4'}
                      opacity={room.type === 'stairwell' ? 0.5 : 1}
                      rx="2"
                      style={{ transition: 'fill 0.15s, stroke 0.15s' }}
                    />

                    {/* Hover / selected glow overlay */}
                    {(isHovered || isSelected) && isInteractive && (
                      <rect
                        x={room.x} y={room.y} width={room.w} height={room.h}
                        fill={isSelected ? catStyle.color + '12' : catStyle.color + '08'}
                        rx="2"
                      />
                    )}

                    {/* SV availability indicator dot (top-right corner) */}
                    {isSV && isInteractive && (
                      <circle
                        cx={room.x + room.w - 8}
                        cy={room.y + 8}
                        r="4"
                        fill={catStyle.color}
                        opacity={0.85}
                      />
                    )}

                    {/* Room label */}
                    {isInteractive && room.w > 40 && room.h > 30 && (
                      <>
                        <text
                          x={room.x + room.w / 2}
                          y={room.y + room.h / 2 - (room.h > 80 ? 8 : 0)}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fill={
                            isSelected ? '#e8f0ff' :
                            isSV       ? '#607090' :
                            '#2a3548'
                          }
                          fontSize={room.w < 120 ? 9 : 11}
                          fontWeight="600"
                          fontFamily="Outfit, sans-serif"
                          style={{ pointerEvents: 'none', userSelect: 'none' }}
                        >
                          {room.name}
                        </text>
                        {isSV && room.h > 80 && (
                          <text
                            x={room.x + room.w / 2}
                            y={room.y + room.h / 2 + 10}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fill={catStyle.color + '70'}
                            fontSize={8}
                            fontFamily="Inter, sans-serif"
                            style={{ pointerEvents: 'none', userSelect: 'none' }}
                          >
                            {ROOM_COLOR[room.type].label}
                          </text>
                        )}
                      </>
                    )}

                    {/* Stairwell icon */}
                    {room.type === 'stairwell' && (
                      <text
                        x={room.x + room.w / 2}
                        y={room.y + room.h / 2}
                        textAnchor="middle" dominantBaseline="middle"
                        fill="#1e2d42" fontSize="9"
                        style={{ pointerEvents: 'none', userSelect: 'none' }}
                      >
                        ↕
                      </text>
                    )}
                  </g>
                )
              })}

              {/* Compass indicator */}
              <g transform="translate(694, 455)">
                <circle cx="0" cy="0" r="16" fill="#070b14" stroke="#1a2840" strokeWidth="1" />
                <text x="0" y="-8"  textAnchor="middle" fill="#4f9cf9" fontSize="7" fontWeight="800" fontFamily="Outfit">N</text>
                <text x="0" y="12"  textAnchor="middle" fill="#1e2d42" fontSize="7" fontFamily="Outfit">S</text>
                <text x="9" y="3"  textAnchor="middle" fill="#1e2d42" fontSize="7" fontFamily="Outfit">E</text>
                <text x="-9" y="3" textAnchor="middle" fill="#1e2d42" fontSize="7" fontFamily="Outfit">W</text>
              </g>
            </svg>
          </div>

          {/* Click hint when nothing selected */}
          {!selectedRoom && (
            <div className="shrink-0 pb-4 text-center">
              <span className="text-xs" style={{ color: '#2a3a50' }}>
                Click a room to see details · Rooms with a{' '}
                <span style={{ color: catStyle.color }}>●</span>{' '}
                dot have street view
              </span>
            </div>
          )}
        </div>

        {/* ── Right panel: room details ── */}
        {selectedRoom && (
          <aside
            className="shrink-0 flex flex-col overflow-y-auto"
            style={{
              width: 320,
              background: '#080d18',
              borderLeft: '1px solid #1a2840',
            }}
          >
            {/* Panel header */}
            <div
              className="px-5 pt-5 pb-4 flex items-start justify-between"
              style={{ borderBottom: `1px solid ${selectedRoom.hasStreetView ? catStyle.color + '30' : '#1a2840'}` }}
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                    style={
                      selectedRoom.hasStreetView
                        ? { background: catStyle.dim, color: catStyle.color, border: `1px solid ${catStyle.color}50` }
                        : { background: '#101820', color: '#2a3a50', border: '1px dashed #1a2840' }
                    }
                  >
                    {selectedRoom.hasStreetView ? `${ROOM_COLOR[selectedRoom.type].label} · Street View` : ROOM_COLOR[selectedRoom.type].label}
                  </span>
                </div>
                <h2
                  className="text-lg font-black"
                  style={{ fontFamily: 'Outfit, sans-serif', color: '#e2eaf5' }}
                >
                  {selectedRoom.name}
                </h2>
                <p className="text-xs mt-0.5" style={{ color: '#2a3a50' }}>
                  {location.name} · {activeFloor.label}
                </p>
              </div>
              <button
                onClick={() => setSelectedRoom(null)}
                className="mt-0.5 p-1 rounded transition-opacity hover:opacity-60"
                style={{ color: '#2a3a50' }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Description */}
            <div className="px-5 py-4 flex-1">
              {selectedRoom.description ? (
                <p className="text-sm leading-relaxed mb-5" style={{ color: '#6080a0' }}>
                  {selectedRoom.description}
                </p>
              ) : (
                <p className="text-sm mb-5" style={{ color: '#2a3a50' }}>
                  No additional information available for this room.
                </p>
              )}

              {/* Dimensions hint */}
              <div
                className="flex items-center gap-2 px-3 py-2 rounded-lg mb-5 text-xs"
                style={{ background: '#0a1020', border: '1px solid #1a2840', color: '#3a5070' }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" />
                </svg>
                {selectedRoom.w} × {selectedRoom.h} units · {activeFloor.label}
              </div>

              {/* Street view CTA */}
              {selectedRoom.hasStreetView ? (
                <button
                  className="w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all hover:opacity-90 active:scale-98"
                  style={{
                    background: catStyle.color,
                    color: '#040810',
                    fontFamily: 'Outfit, sans-serif',
                    boxShadow: `0 0 20px ${catStyle.color}30`,
                  }}
                  onClick={() => onEnterRoom(selectedRoom, activeFloor)}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <circle cx="12" cy="12" r="10"/>
                    <path d="M12 8v4l3 3"/>
                  </svg>
                  Enter Street View
                </button>
              ) : (
                <div
                  className="w-full py-3 rounded-xl text-sm text-center"
                  style={{ background: '#0a1020', border: '1px dashed #1a2840', color: '#2a3a50' }}
                >
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/>
                    </svg>
                    <span>No street view for this room</span>
                  </div>
                  <span className="text-[10px]">Coverage may be added in future updates</span>
                </div>
              )}
            </div>

            {/* Other rooms on this floor with street view */}
            {(() => {
              const others = activeFloor.rooms.filter(
                r => r.hasStreetView && r.id !== selectedRoom.id &&
                     r.type !== 'stairwell' && r.type !== 'hallway'
              )
              if (others.length === 0) return null
              return (
                <div className="px-5 pb-5" style={{ borderTop: '1px solid #1a2840' }}>
                  <p className="text-[10px] font-semibold uppercase tracking-wider mt-4 mb-2" style={{ color: '#2a3a50' }}>
                    Other rooms with street view
                  </p>
                  <div className="flex flex-col gap-1">
                    {others.map(r => (
                      <button
                        key={r.id}
                        className="text-left px-3 py-2 rounded-lg text-xs transition-all hover:opacity-80"
                        style={{ background: '#0a1020', color: '#4a6a8a', border: '1px solid #1a2840' }}
                        onClick={() => setSelectedRoom(r)}
                      >
                        <span style={{ color: catStyle.color, marginRight: 6 }}>●</span>
                        {r.name}
                      </button>
                    ))}
                  </div>
                </div>
              )
            })()}
          </aside>
        )}
      </div>
    </div>
  )
}
