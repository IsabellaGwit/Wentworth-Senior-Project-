import { useRef, useState, useCallback } from 'react'
import { CAMPUS, CAT_STYLE, type CampusLocation, type Category } from '../data/campus'

const VB_W = 850
const VB_H = 620

const SITE_ROADS = [
  'M226 59 L612 252',
  'M436 143 L228 586',
  'M64 373 L282 479',
  'M292 435 L438 505 Q451 510 458 497 L526 360',
  'M456 263 C449 291 470 313 501 325 C532 337 541 350 530 374 L483 457',
  'M476 263 C469 284 488 301 518 311 C550 322 563 339 555 359 C551 371 543 379 533 383',
]

const SITE_GREENS = [
  '264,84 329,117 291,181',
  '333,119 419,161 302,184',
  '354,181 417,163 397,202',
  '245,122 276,139 263,94',
  '245,229 310,262 290,301 220,268',
  '194,236 219,248 207,272 179,258',
  '218,278 237,287 213,305',
  '254,343 287,359 273,389 246,375',
  '276,353 315,372 281,439 228,413',
  '193,409 225,425 211,447',
  '439,283 460,306 429,299',
  '448,303 508,336 474,352 430,326',
  '321,349 342,359 317,408 299,398',
]

const BUILDING_GEOMETRY: Record<string, { paths: string[]; labelX: number; labelY: number }> = {
  library: {
    paths: [
      'M188 187 L216 201 L211 211 L239 224 L225 251 L213 245 L202 267 L228 280 L216 304 L150 277 Z',
      'M197 229 L207 234 L202 244 L192 239 Z',
      'M177 266 L205 280 L198 294 L169 280 Z',
    ],
    labelX: 190,
    labelY: 265,
  },
  'main-hall': {
    paths: [
      'M246 176 L279 193 L290 171 L335 193 L326 212 L350 224 L338 250 L319 240 L307 264 L270 246 L280 224 L251 210 L241 230 L221 220 Z',
      'M233 130 L265 146 L254 168 L221 151 Z',
      'M244 154 L277 171 L267 191 L233 174 Z',
    ],
    labelX: 286,
    labelY: 218,
  },
  science: {
    paths: [
      'M350 221 L365 229 L358 242 L381 253 L367 281 L351 273 L343 290 L316 277 L326 256 L312 249 L327 220 L341 227 Z',
      'M370 253 L397 267 L381 299 L355 286 Z',
    ],
    labelX: 354,
    labelY: 266,
  },
  cafeteria: {
    paths: [
      'M203 307 L274 342 L249 394 L176 359 Z',
      'M216 294 L235 303 L226 322 L207 313 Z',
    ],
    labelX: 226,
    labelY: 350,
  },
  'campus-center': {
    paths: [
      'M279 272 L354 309 L327 362 L253 326 Z',
      'M254 335 L319 367 L286 435 L220 403 Z',
      'M230 390 L250 400 L239 423 L219 413 Z',
    ],
    labelX: 289,
    labelY: 361,
  },
  sports: {
    paths: [
      'M384 312 L485 362 L468 397 L424 375 L411 401 L444 417 L429 448 L392 430 L379 456 L321 427 L338 391 L355 400 L367 375 L341 362 L358 328 Z',
      'M400 280 L431 295 L423 312 L444 322 L432 348 L390 327 Z',
    ],
    labelX: 405,
    labelY: 389,
  },
  admin: {
    paths: [
      'M425 405 L488 436 L463 488 L400 457 Z',
      'M413 449 L440 462 L429 485 L402 472 Z',
    ],
    labelX: 449,
    labelY: 451,
  },
}

const MAP_OFFSET_X = 86

interface Props {
  onViewFloorPlan: (loc: CampusLocation, floorId?: string) => void
}

export default function MapView({ onViewFloorPlan }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [vb, setVb] = useState({ x: 0, y: 0, w: VB_W, h: VB_H })
  const [drag, setDrag] = useState({ active: false, sx: 0, sy: 0, ox: 0, oy: 0 })
  const [hovered, setHovered] = useState<string | null>(null)
  const [selected, setSelected] = useState<CampusLocation | null>(null)
  const [filter, setFilter] = useState<Category | 'all'>('all')
  const [search, setSearch] = useState('')

  const onMouseDown = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    if ((e.target as SVGElement).closest('[data-building]')) return
    setDrag({ active: true, sx: e.clientX, sy: e.clientY, ox: vb.x, oy: vb.y })
  }, [vb])

  const onMouseMove = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    if (!drag.active) return
    const s = vb.w / (svgRef.current?.clientWidth ?? VB_W)
    setVb(v => ({ ...v, x: drag.ox - (e.clientX - drag.sx) * s, y: drag.oy - (e.clientY - drag.sy) * s }))
  }, [drag, vb.w])

  const onMouseUp = useCallback(() => setDrag(d => ({ ...d, active: false })), [])

  const onWheel = useCallback((e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault()
    const factor = e.deltaY > 0 ? 1.12 : 0.89
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect) return
    const mx = (e.clientX - rect.left) / rect.width
    const my = (e.clientY - rect.top) / rect.height
    setVb(v => {
      const nw = Math.max(300, Math.min(VB_W, v.w * factor))
      const nh = nw * (VB_H / VB_W)
      return { x: v.x + (v.w - nw) * mx, y: v.y + (v.h - nh) * my, w: nw, h: nh }
    })
  }, [])

  const filtered = CAMPUS.filter(l => {
    const matchCat = filter === 'all' || l.category === filter
    const matchSearch = !search || l.name.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })
  const filteredIds = new Set(filtered.map(l => l.id))

  const categories: { id: Category | 'all'; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'academic', label: 'Academic' },
    { id: 'dining', label: 'Dining' },
    { id: 'library', label: 'Library' },
    { id: 'sports', label: 'Sports' },
    { id: 'admin', label: 'Admin' },
    { id: 'outdoors', label: 'Outdoors' },
  ]

  return (
    <div className="flex h-screen w-screen overflow-hidden" style={{ background: '#080d18' }}>
      {/* Sidebar */}
      <aside
        className="flex flex-col shrink-0 border-r overflow-hidden"
        style={{ width: 300, background: '#0a1020', borderColor: '#1a2840' }}
      >
        <div className="px-5 pt-6 pb-4" style={{ borderBottom: '1px solid #1a2840' }}>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold tracking-widest uppercase" style={{ color: '#4f9cf9' }}>
              Westbrook
            </span>
          </div>
          <h1 className="text-2xl font-black leading-tight mb-4" style={{ fontFamily: 'Outfit, sans-serif', color: '#e8f0ff' }}>
            Campus Map
          </h1>
          <div className="flex items-center gap-2 rounded-lg px-3 py-2" style={{ background: '#111c2e', border: '1px solid #1e2d42' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4a6080" strokeWidth="2.5" strokeLinecap="round">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            <input
              className="bg-transparent text-sm outline-none flex-1 placeholder:text-[#4a6080]"
              style={{ color: '#a0b8d0' }}
              placeholder="Search locations…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Category filters */}
        <div className="px-4 py-3 flex flex-wrap gap-1.5" style={{ borderBottom: '1px solid #1a2840' }}>
          {categories.map(c => {
            const active = filter === c.id
            const col = c.id !== 'all' ? CAT_STYLE[c.id as Category].color : '#4f9cf9'
            return (
              <button key={c.id} onClick={() => setFilter(c.id)}
                className="rounded-full px-3 py-1 text-xs font-medium transition-all"
                style={active
                  ? { background: col + '22', color: col, border: `1px solid ${col}60` }
                  : { background: '#111c2e', color: '#4a6080', border: '1px solid #1e2d42' }
                }
              >
                {c.label}
              </button>
            )
          })}
        </div>

        {/* Location list */}
        <div className="flex-1 overflow-y-auto py-2">
          {filtered.length === 0 && (
            <p className="px-5 py-8 text-sm text-center" style={{ color: '#4a6080' }}>No locations found</p>
          )}
          {filtered.map(loc => {
            const style = CAT_STYLE[loc.category]
            const isActive = selected?.id === loc.id
            return (
              <div key={loc.id}>
                <button
                  className="w-full text-left px-5 py-3.5 transition-all"
                  style={isActive
                    ? { background: style.dim + '99', borderLeft: `3px solid ${style.color}` }
                    : { borderLeft: '3px solid transparent' }
                  }
                  onClick={() => setSelected(isActive ? null : loc)}
                  onMouseEnter={() => setHovered(loc.id)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-sm font-semibold" style={{ color: isActive ? '#e8f0ff' : '#8aa8c8', fontFamily: 'Outfit, sans-serif' }}>
                      {loc.name}
                    </span>
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full" style={{ background: style.dim, color: style.color }}>
                      {style.label}
                    </span>
                  </div>
                  <span className="text-xs" style={{ color: '#3a5070' }}>{loc.building}</span>

                  {isActive && (
                    <div className="mt-3 slide-up">
                      <p className="text-xs leading-relaxed mb-3" style={{ color: '#6080a0' }}>{loc.description}</p>
                      <div className="text-xs mb-3" style={{ color: '#4a6080' }}>
                        <span className="font-medium" style={{ color: '#7090b0' }}>Hours</span>
                        <br />{loc.hours}
                      </div>
                      <div className="flex flex-wrap gap-1 mb-3">
                        {loc.amenities.map(a => (
                          <span key={a} className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: '#111c2e', color: '#4a6080', border: '1px solid #1e2d42' }}>
                            {a}
                          </span>
                        ))}
                      </div>

                      {/* Floor selector */}
                      <div className="mb-1">
                        <p className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: '#2a3a50' }}>
                          Select a floor to explore
                        </p>
                        <div className="flex flex-col gap-1.5">
                          {loc.floors.map(floor => {
                            const svRooms = floor.rooms.filter(r => r.hasStreetView).length
                            const totalRooms = floor.rooms.filter(r => r.type !== 'stairwell' && r.type !== 'hallway').length
                            return (
                              <button
                                key={floor.id}
                                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all hover:opacity-80"
                                style={{ background: style.dim + '80', color: style.color, border: `1px solid ${style.color}40` }}
                                onClick={e => { e.stopPropagation(); onViewFloorPlan(loc, floor.id) }}
                              >
                                <span style={{ fontFamily: 'Outfit, sans-serif' }}>{floor.label}</span>
                                <span style={{ color: style.color + 'aa', fontSize: 10 }}>
                                  {svRooms}/{totalRooms} rooms ›
                                </span>
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </button>
              </div>
            )
          })}
        </div>

        <div className="px-5 py-3 text-[10px]" style={{ borderTop: '1px solid #1a2840', color: '#2a3e54' }}>
          Scroll to zoom · Drag to pan · Click building to explore floors
        </div>
      </aside>

      {/* Map area */}
      <div className="flex-1 relative overflow-hidden">
        <svg
          ref={svgRef}
          className="w-full h-full"
          style={{ cursor: drag.active ? 'grabbing' : 'grab', userSelect: 'none' }}
          viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
          onWheel={onWheel}
        >
          <rect x={-500} y={-500} width={VB_W + 1000} height={VB_H + 1000} fill="#080d18" />

          {Array.from({ length: 20 }, (_, i) => (
            <g key={i}>
              <line x1={i * 50} y1={-500} x2={i * 50} y2={VB_H + 500} stroke="#0e1825" strokeWidth="1" />
              <line x1={-500} y1={i * 50} x2={VB_W + 500} y2={i * 50} stroke="#0e1825" strokeWidth="1" />
            </g>
          ))}

          <g transform={`translate(${MAP_OFFSET_X} 0)`}>
            {SITE_GREENS.map((points, i) => (
              <polygon key={i} points={points} fill="#071b14" stroke="#286146" strokeWidth="1" />
            ))}

            {SITE_ROADS.map((path, i) => (
              <path
                key={`road-edge-${i}`}
                d={path}
                fill="none"
                stroke="#36506f"
                strokeWidth="17"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
            {SITE_ROADS.map((path, i) => (
              <path
                key={`road-${i}`}
                d={path}
                fill="none"
                stroke="#182338"
                strokeWidth="14"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}

            {CAMPUS.map(loc => {
              const geometry = BUILDING_GEOMETRY[loc.id]
              const style = CAT_STYLE[loc.category]
              const isActive = selected?.id === loc.id
              const isHovered = hovered === loc.id
              const inFilter = filteredIds.has(loc.id)
              const opacity = inFilter ? 1 : 0.18
              const labelWidth = Math.max(74, loc.short.length * 6.6 + 20)

              return (
                <g
                  key={loc.id}
                  data-building={loc.id}
                  style={{ cursor: 'pointer', opacity, transition: 'opacity 180ms ease' }}
                  onClick={() => setSelected(isActive ? null : loc)}
                  onMouseEnter={() => setHovered(loc.id)}
                  onMouseLeave={() => setHovered(null)}
                >
                  {geometry.paths.map((path, i) => (
                    <path
                      key={i}
                      d={path}
                      fill={isActive ? style.dim : '#111a2a'}
                      stroke={isActive ? style.color : isHovered ? style.color + 'aa' : '#344a6a'}
                      strokeWidth={isActive ? 2.4 : isHovered ? 1.8 : 1}
                      strokeLinejoin="round"
                    />
                  ))}

                  {(isActive || isHovered) && geometry.paths.map((path, i) => (
                    <path
                      key={`highlight-${i}`}
                      d={path}
                      fill={style.color + (isActive ? '1f' : '10')}
                      stroke={style.color + '45'}
                      strokeWidth="7"
                      strokeLinejoin="round"
                      style={{ pointerEvents: 'none' }}
                    />
                  ))}

                  <g transform={`translate(${geometry.labelX} ${geometry.labelY})`} style={{ pointerEvents: 'none' }}>
                    <rect
                      x={-labelWidth / 2}
                      y="-20"
                      width={labelWidth}
                      height="40"
                      rx="8"
                      fill={isActive ? '#0b1424' : '#0a1220e8'}
                      stroke={isActive || isHovered ? style.color : '#243754'}
                      strokeWidth={isActive ? 1.5 : 1}
                    />
                    <circle cx={-labelWidth / 2 + 10} cy="-6" r="3" fill={style.color} />
                    <text
                      x={-labelWidth / 2 + 17}
                      y="-3"
                      fill={isActive ? '#ffffff' : '#b4c7dc'}
                      fontSize="9"
                      fontWeight="700"
                      fontFamily="Outfit, sans-serif"
                    >
                      {loc.short}
                    </text>
                    <text
                      x={-labelWidth / 2 + 10}
                      y="11"
                      fill={style.color + 'cc'}
                      fontSize="7"
                      fontFamily="Inter, sans-serif"
                    >
                      {loc.floors.length} floor{loc.floors.length !== 1 ? 's' : ''} · View details
                    </text>
                  </g>

                  {isActive && (
                    <>
                      <circle cx={geometry.labelX} cy={geometry.labelY + 26} r="4" fill={style.color} />
                      <circle
                        cx={geometry.labelX}
                        cy={geometry.labelY + 26}
                        r="4"
                        fill="none"
                        stroke={style.color}
                        strokeWidth="1.5"
                        style={{ animation: 'pulse-ring 1.4s infinite', transformOrigin: `${geometry.labelX}px ${geometry.labelY + 26}px` }}
                      />
                    </>
                  )}
                </g>
              )
            })}
          </g>

          {/* Compass */}
          <g transform={`translate(${vb.x + vb.w - 70 * (vb.w / VB_W)}, ${vb.y + 60 * (vb.h / VB_H)}) scale(${vb.w / VB_W})`}>
            <circle cx="0" cy="0" r="28" fill="#0a1220" stroke="#1e2d42" strokeWidth="1.5" />
            {[
              { label: 'N', x: 0, y: -18, color: '#4f9cf9' },
              { label: 'S', x: 0, y: 22,  color: '#4a6080' },
              { label: 'E', x: 20, y: 5,  color: '#4a6080' },
              { label: 'W', x: -20, y: 5, color: '#4a6080' },
            ].map(d => (
              <text key={d.label} x={d.x} y={d.y} textAnchor="middle" fill={d.color}
                fontSize="9" fontWeight="700" fontFamily="Outfit, sans-serif">
                {d.label}
              </text>
            ))}
            <polygon points="0,-12 3,0 0,-2 -3,0" fill="#4f9cf9" />
            <polygon points="0,12 3,0 0,2 -3,0" fill="#1e2d42" />
          </g>

          {/* Scale bar */}
          <g transform={`translate(${vb.x + 20 * (vb.w / VB_W)}, ${vb.y + vb.h - 30 * (vb.h / VB_H)}) scale(${vb.w / VB_W})`}>
            <rect x="0" y="0" width="60" height="4" fill="#1e2d42" rx="2" />
            <rect x="0" y="0" width="30" height="4" fill="#4f9cf9" rx="2" />
            <text x="0" y="-4" fill="#2a3e54" fontSize="7" fontFamily="Inter, sans-serif">0</text>
            <text x="55" y="-4" fill="#2a3e54" fontSize="7" fontFamily="Inter, sans-serif">100m</text>
          </g>
        </svg>

        {/* Zoom controls */}
        <div className="absolute right-5 bottom-5 flex flex-col gap-1 rounded-lg overflow-hidden" style={{ border: '1px solid #1e2d42' }}>
          {[{ label: '+', delta: -0.25 }, { label: '−', delta: 0.25 }].map(btn => (
            <button
              key={btn.label}
              className="w-9 h-9 text-lg font-bold flex items-center justify-center transition-colors"
              style={{ background: '#0a1020', color: '#4a6080' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#4f9cf9')}
              onMouseLeave={e => (e.currentTarget.style.color = '#4a6080')}
              onClick={() =>
                setVb(v => {
                  const nw = Math.max(300, Math.min(VB_W, v.w * (1 + btn.delta)))
                  const nh = nw * (VB_H / VB_W)
                  return { x: v.x + (v.w - nw) * 0.5, y: v.y + (v.h - nh) * 0.5, w: nw, h: nh }
                })
              }
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
