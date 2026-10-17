import { useState, useEffect, useCallback } from 'react'
import { CAT_STYLE, TURN_LEFT, TURN_RIGHT, DIR_LABEL, type CampusLocation, type Floor, type Room, type Direction } from '../data/campus'

interface Props {
  building: CampusLocation
  floor: Floor
  room: Room
  onBack: () => void  // returns to floor plan
}

export default function StreetView({ building, floor, room, onBack }: Props) {
  const [dir, setDir] = useState<Direction>('N')
  const [transitioning, setTransitioning] = useState(false)
  const [frameKey, setFrameKey] = useState(0)

  const catStyle = CAT_STYLE[building.category]

  const turn = useCallback((next: Direction) => {
    if (transitioning) return
    setTransitioning(true)
    setTimeout(() => {
      setDir(next)
      setFrameKey(k => k + 1)
      setTransitioning(false)
    }, 220)
  }, [transitioning])

  const turnLeft  = useCallback(() => turn(TURN_LEFT[dir]),  [turn, dir])
  const turnRight = useCallback(() => turn(TURN_RIGHT[dir]), [turn, dir])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft'  || e.key === 'a') turnLeft()
      if (e.key === 'ArrowRight' || e.key === 'd') turnRight()
      if (e.key === 'Escape') onBack()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [turnLeft, turnRight, onBack])

  const photo = room.photos?.[dir] ?? room.photos?.N ?? ''
  const DIRS: Direction[] = ['N', 'E', 'S', 'W']

  return (
    <div className="relative w-screen h-screen overflow-hidden" style={{ background: '#000' }}>

      {/* Background photo */}
      <div
        key={`${room.id}-${dir}-${frameKey}`}
        className="absolute inset-0 street-enter"
        style={{
          backgroundImage: `url(${photo})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: transitioning ? 0 : 1,
          transition: 'opacity 0.22s ease',
        }}
      />

      {/* Overlays */}
      <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(4,8,20,0.97) 0%, rgba(4,8,20,0.45) 32%, rgba(4,8,20,0.08) 58%, rgba(4,8,20,0.5) 100%)' }} />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, transparent 25%, rgba(4,8,20,0.45) 100%)' }} />

      {/* ── TOP BAR ── */}
      <div className="absolute top-0 left-0 right-0 flex items-start justify-between px-6 pt-6 z-20">

        {/* Breadcrumb navigation */}
        <div className="flex flex-col gap-2">
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all hover:opacity-80"
            style={{ background: 'rgba(8,13,24,0.88)', color: '#a0b8d0', border: '1px solid #1e2d42', backdropFilter: 'blur(8px)' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
            Floor Plan
          </button>

          {/* Path: building → floor → room */}
          <div className="flex items-center gap-1 text-[11px]" style={{ color: '#2a3a50' }}>
            <span>{building.short}</span>
            <span>›</span>
            <span>{floor.label}</span>
            <span>›</span>
            <span style={{ color: catStyle.color }}>{room.name}</span>
          </div>
        </div>

        {/* Compass */}
        <div
          className="flex flex-col items-center gap-2 p-3 rounded-xl"
          style={{ background: 'rgba(6,9,15,0.9)', border: '1px solid #1a2840', backdropFilter: 'blur(10px)' }}
        >
          <div className="flex gap-1">
            {DIRS.map(d => (
              <button
                key={d}
                onClick={() => turn(d)}
                disabled={transitioning}
                className="w-8 h-8 rounded-lg text-xs font-bold transition-all disabled:opacity-40"
                style={
                  d === dir
                    ? { background: catStyle.color, color: '#040810', fontFamily: 'Outfit, sans-serif' }
                    : { background: '#111c2e', color: '#3a5070', border: '1px solid #1a2840', fontFamily: 'Outfit, sans-serif' }
                }
              >
                {d}
              </button>
            ))}
          </div>
          <span className="text-[9px]" style={{ color: '#2a3a50' }}>Facing {DIR_LABEL[dir]}</span>
        </div>
      </div>

      {/* ── MINI-MAP ── */}
      <div
        className="absolute z-20"
        style={{
          top: 24, left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(6,9,15,0.9)', border: '1px solid #1a2840',
          borderRadius: 10, padding: '8px 10px', backdropFilter: 'blur(10px)',
        }}
      >
        <svg width="130" height="90" viewBox="0 0 720 480">
          <rect width="720" height="480" fill="#060810" rx="2" />
          {floor.rooms.map(r => {
            const isHere = r.id === room.id
            return (
              <rect
                key={r.id}
                x={r.x} y={r.y} width={r.w} height={r.h}
                rx="2"
                fill={isHere ? catStyle.dim : '#0c1520'}
                stroke={isHere ? catStyle.color : '#1a2840'}
                strokeWidth={isHere ? 3 : 1}
              />
            )
          })}
          {/* You-are-here marker */}
          <circle
            cx={room.x + room.w / 2}
            cy={room.y + room.h / 2}
            r="10" fill={catStyle.color}
          />
          <text
            x={room.x + room.w / 2}
            y={room.y + room.h / 2 + 4}
            textAnchor="middle" fill="#040810" fontSize="12" fontWeight="900"
          >
            ★
          </text>
        </svg>
        <p className="text-[9px] text-center mt-1" style={{ color: '#2a3a50' }}>
          {room.name} · {floor.label}
        </p>
      </div>

      {/* ── BOTTOM ── */}
      <div className="absolute bottom-0 left-0 right-0 z-20 px-6 pb-8">

        {/* Location info */}
        <div className="mb-5">
          <div className="flex items-center gap-2 mb-2">
            <span
              className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
              style={{ background: catStyle.dim, color: catStyle.color, border: `1px solid ${catStyle.color}40` }}
            >
              {catStyle.label}
            </span>
            <span className="text-xs" style={{ color: '#3a5070' }}>{building.building} · {floor.label}</span>
          </div>
          <h2
            className="text-4xl font-black leading-none mb-1"
            style={{ fontFamily: 'Outfit, sans-serif', color: '#f0f6ff' }}
          >
            {room.name}
          </h2>
          {room.description && (
            <p className="text-sm max-w-lg" style={{ color: '#6080a0', lineHeight: 1.5 }}>
              {room.description}
            </p>
          )}
        </div>

        {/* Turn controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={turnLeft}
            disabled={transitioning}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-80 disabled:opacity-40"
            style={{ background: 'rgba(10,16,30,0.9)', color: '#7090b0', border: '1px solid #1e2d42', backdropFilter: 'blur(8px)', fontFamily: 'Outfit, sans-serif' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="m15 18-6-6 6-6" />
            </svg>
            Turn Left
          </button>

          <button
            onClick={turnRight}
            disabled={transitioning}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-80 disabled:opacity-40"
            style={{ background: 'rgba(10,16,30,0.9)', color: '#7090b0', border: '1px solid #1e2d42', backdropFilter: 'blur(8px)', fontFamily: 'Outfit, sans-serif' }}
          >
            Turn Right
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>

          <div className="flex-1" />

          <span className="text-[10px]" style={{ color: '#2a3050' }}>A D · Esc</span>

          <button
            onClick={onBack}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-80"
            style={{ background: catStyle.dim, color: catStyle.color, border: `1px solid ${catStyle.color}50`, backdropFilter: 'blur(8px)', fontFamily: 'Outfit, sans-serif' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
            </svg>
            Back to Floor Plan
          </button>
        </div>
      </div>
    </div>
  )
}
