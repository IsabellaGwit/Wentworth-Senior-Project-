import { useRef, useState, useCallback, useEffect } from 'react'
import wentworthCampus from '../assets/wentworth-campus.svg'
import wentworthCampusLight from '../assets/wentworth-campus-light.svg'
import { CAMPUS, CAT_STYLE, type CampusLocation, type Category } from '../data/campus'

const VB_W = 850
const VB_H = 620

const BUILDING_GEOMETRY: Record<string, { paths: string[]; labelX: number; labelY: number }> = {
  library: {
    paths: [
      'm 261.27182,262.97555 -9.09668,16.51415 12.5711,6.22203 -0.92784,1.57792 21.24112,9.90528 10.41049,-18.92926 -19.80865,-10.09996 -0.69297,1.36792 z',
    ],
    labelX: 274,
    labelY: 280,
  },
  'main-hall': {
    paths: [
      'm 414.44859,201.41305 -2.28145,4.33664 6.94396,3.37802 -10.00398,17.66733 -6.77048,-3.96324 -2.4489,4.59406 -56.06677,-25.81185 2.06318,-4.5306 -6.09699,-2.9693 9.5325,-16.90401 6.42895,3.58658 3.10649,-5.32498 z',
    ],
    labelX: 380,
    labelY: 204,
  },
  science: {
    paths: [
      'm 380.04789,278.62186 59.85556,27.91408 -17.67428,32.396 -4.14013,-1.86481 -6.14582,10.42695 -49.08896,-22.59634 5.11678,-10.15075 -5.05087,-2.9673 z',
    ],
    labelX: 400,
    labelY: 315,
  },
  cafeteria: {
    paths: [
      'm 410.26016,229.94286 11.3561,4.90121 -7.85525,14.67059 47.0815,23.71062 -13.46387,25.14471 -64.96605,-31.59284 12.75096,-25.31573 7.07782,3.32861 z',
    ],
    labelX: 421,
    labelY: 264,
  },
  'campus-center': {
    paths: [
      'm 335.63455,194.38425 -12.41362,-5.52223 -10.93245,19.3591 -10.40742,-4.90189 -9.26386,17.08733 27.77599,13.08472 9.73985,-17.64481 -4.76907,-2.7497 z',
    ],
    labelX: 314,
    labelY: 211,
  },
  sports: {
    paths: [
      'm 352.17802,365.15076 14.06971,6.49107 5.87048,-10.8648 6.63415,2.81707 6.94806,-12.51534 26.24631,12.22529 -7.24911,14.16247 -6.1345,-2.30871 -4.77582,9.08668 5.37937,2.64681 -36.47976,63.82554 -47.21928,-22.14496 z',
    ],
    labelX: 364,
    labelY: 401,
  },
  admin: {
    paths: [
      'm 347.74891,130.80605 -1.11079,2.08438 -16.91767,-7.53479 -7.85742,15.64003 15.59935,7.19067 -20.78691,37.02661 21.77227,10.07269 30.77201,-54.25403 z',
    ],
    labelX: 343,
    labelY: 158,
  },
  'kingman-hall': {
    paths: ['m 262.44336,214.89103 -29.35264,55.29442 18.41354,9.07931 31.0735,-55.66096 z'],
    labelX: 258,
    labelY: 247,
  },
  'dobbs-hall': {
    paths: ['m 462.14151,183.75251 -1.16056,2.27613 18.41712,8.97741 -8.92105,16.53319 -18.6251,-8.76797 -20.14989,37.49832 -23.53521,-11.13463 31.23298,-55.71586 z'],
    labelX: 445,
    labelY: 209,
  },
  'power-plant': {
    paths: ['m 272.74178,183.61213 -15.28488,28.09472 31.19884,14.15841 15.33568,-27.99594 z'],
    labelX: 281,
    labelY: 205,
  },
  'beatty-hall': {
    paths: ['m 288.57181,313.76731 14.15728,7.56939 4.5082,-7.1495 44.53028,21.51745 -2.83558,4.9466 -1.99002,-0.90213 -29.29326,52.92551 -1.67614,-0.82259 -7.12884,12.80199 -31.40217,-13.70054 7.73239,-13.08131 -25.42281,-11.7421 z'],
    labelX: 323,
    labelY: 355,
  },
  'ira-allen': {
    paths: ['m 491.88775,282.41346 20.3573,-39.94021 4.53626,1.90459 2.54854,-6.13279 c 6.70113,2.68452 9.10869,3.89681 19.92826,8.22871 l -3.70204,8.56396 12.51296,3.55858 -1.55455,5.03122 4.61005,1.24632 -11.29331,34.10933 -17.38926,-4.46536 -4.55458,9.07867 -4.6157,-1.66646 1.16246,-3.22513 -21.247,-8.4991 2.48449,-5.92768 z'],
    labelX: 521,
    labelY: 270,
  },
  'annex-central': {
    paths: ['m 480.39195,338.44913 10.30713,4.63695 2.35428,-4.16313 5.63982,3.13172 -1.88392,3.64351 10.46248,5.63638 -9.48852,15.46218 21.47048,11.23904 -11.76687,19.62974 -21.62244,-10.59765 -10.12517,17.94772 -26.41331,-12.61443 z'],
    labelX: 486,
    labelY: 372,
  },
  'annex-service': {
    paths: ['m 524.2105,370.98225 18.65534,9.25025 -19.79794,32.40684 -18.33006,-8.88056 z'],
    labelX: 524,
    labelY: 392,
  },
  'annex-south': {
    paths: ['m 438.33523,393.47969 18.10086,8.07129 2.37273,-3.94154 62.5804,30.50843 -15.46341,25.96697 -80.74722,-37.9838 z'],
    labelX: 474,
    labelY: 426,
  },
  'annex-north': {
    paths: ['m 488.00884,306.95772 107.16023,50.17367 -13.36229,22.40855 -25.76798,-12.41958 -2.04768,4.0073 -3.28611,-1.19412 -1.43203,2.15144 -7.25268,-3.54537 3.39787,-6.26991 -70.50187,-32.17629 z'],
    labelX: 535,
    labelY: 344,
  },
  'annex-east': {
    paths: ['m 529.00105,415.34986 48.58223,23.42346 -19.55447,33.18294 -4.83416,-1.6895 -1.98362,3.67554 -2.72669,-1.2782 -1.79999,2.64502 -27.55945,-13.45464 1.16868,-3.29767 -6.01424,-2.30694 12.19076,-21.99804 -5.97937,-3.07305 z'],
    labelX: 547,
    labelY: 447,
  },
}

const MAP_OFFSET_X = 0

const MAP_THEMES = {
  dark: {
    app: '#080d18',
    sidebar: '#0a1020',
    border: '#1a2840',
    panel: '#111c2e',
    panelSoft: '#0f1929',
    title: '#e8f0ff',
    text: '#8aa8c8',
    muted: '#6080a0',
    faint: '#4a6080',
    subtle: '#2a3e54',
    map: '#080d18',
    grid: '#0e1825',
    label: '#07111f',
    labelText: '#f4f8ff',
    labelBorder: '#344b67',
  },
  light: {
    app: '#e7eeee',
    sidebar: '#f8fbfb',
    border: '#d3dfe2',
    panel: '#ffffff',
    panelSoft: '#eef4f5',
    title: '#142b3c',
    text: '#38556b',
    muted: '#617b8d',
    faint: '#758b9a',
    subtle: '#93a4ae',
    map: '#eef3f2',
    grid: '#dce6e5',
    label: '#ffffff',
    labelText: '#172e3e',
    labelBorder: '#8fa3ae',
  },
} as const

interface Props {
  onViewFloorPlan: (loc: CampusLocation, floorId?: string) => void
}

export default function MapView({ onViewFloorPlan }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const labelTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [vb, setVb] = useState({ x: 0, y: 0, w: VB_W, h: VB_H })
  const [drag, setDrag] = useState({ active: false, sx: 0, sy: 0, ox: 0, oy: 0 })
  const [hovered, setHovered] = useState<string | null>(null)
  const [selected, setSelected] = useState<CampusLocation | null>(null)
  const [filter, setFilter] = useState<Category | 'all'>('all')
  const [search, setSearch] = useState('')
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>('dark')
  const [visibleLabel, setVisibleLabel] = useState<string | null>(null)
  const theme = MAP_THEMES[themeMode]

  useEffect(() => {
    return () => {
      if (labelTimerRef.current) clearTimeout(labelTimerRef.current)
    }
  }, [])

  const startMapHover = useCallback((locationId: string) => {
    setHovered(locationId)
    setVisibleLabel(null)
    if (labelTimerRef.current) clearTimeout(labelTimerRef.current)
    labelTimerRef.current = setTimeout(() => {
      setVisibleLabel(locationId)
    }, 3000)
  }, [])

  const endMapHover = useCallback(() => {
    if (labelTimerRef.current) clearTimeout(labelTimerRef.current)
    labelTimerRef.current = null
    setHovered(null)
    setVisibleLabel(null)
  }, [])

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
    <div className="flex h-screen w-screen overflow-hidden transition-colors duration-300" style={{ background: theme.app }}>
      {/* Sidebar */}
      <aside
        className="flex flex-col shrink-0 border-r overflow-hidden"
        style={{ width: 300, background: theme.sidebar, borderColor: theme.border }}
      >
        <div className="px-5 pt-6 pb-4" style={{ borderBottom: `1px solid ${theme.border}` }}>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-xs font-semibold tracking-widest uppercase" style={{ color: '#4f9cf9' }}>
              Wentworth
            </span>
            <button
              aria-label={`Switch to ${themeMode === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${themeMode === 'dark' ? 'light' : 'dark'} mode`}
              className="flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] font-semibold transition-all"
              style={{ background: theme.panel, color: theme.faint, border: `1px solid ${theme.border}` }}
              onClick={() => setThemeMode(mode => mode === 'dark' ? 'light' : 'dark')}
            >
              {themeMode === 'dark' ? (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                </svg>
              ) : (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z" />
                </svg>
              )}
              {themeMode === 'dark' ? 'Light' : 'Dark'}
            </button>
          </div>
          <h1 className="text-2xl font-black leading-tight mb-4" style={{ fontFamily: 'Outfit, sans-serif', color: theme.title }}>
            Campus Map
          </h1>
          <div className="flex items-center gap-2 rounded-lg px-3 py-2" style={{ background: theme.panel, border: `1px solid ${theme.border}` }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={theme.faint} strokeWidth="2.5" strokeLinecap="round">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            <input
              className={`bg-transparent text-sm outline-none flex-1 ${themeMode === 'light' ? 'placeholder:text-[#8ca0ad]' : 'placeholder:text-[#4a6080]'}`}
              style={{ color: theme.text }}
              placeholder="Search locations…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Category filters */}
        <div className="px-4 py-3 flex flex-wrap gap-1.5" style={{ borderBottom: `1px solid ${theme.border}` }}>
          {categories.map(c => {
            const active = filter === c.id
            const col = c.id !== 'all' ? CAT_STYLE[c.id as Category].color : '#4f9cf9'
            return (
              <button key={c.id} onClick={() => setFilter(c.id)}
                className="rounded-full px-3 py-1 text-xs font-medium transition-all"
                style={active
                  ? { background: col + '22', color: col, border: `1px solid ${col}60` }
                  : { background: theme.panel, color: theme.faint, border: `1px solid ${theme.border}` }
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
            <p className="px-5 py-8 text-sm text-center" style={{ color: theme.faint }}>No locations found</p>
          )}
          {filtered.map(loc => {
            const style = CAT_STYLE[loc.category]
            const isActive = selected?.id === loc.id
            return (
              <div key={loc.id}>
                <button
                  className="w-full text-left px-5 py-3.5 transition-all"
                  style={isActive
                    ? { background: themeMode === 'light' ? style.color + '14' : style.dim + '99', borderLeft: `3px solid ${style.color}` }
                    : { borderLeft: '3px solid transparent' }
                  }
                  onClick={() => setSelected(isActive ? null : loc)}
                  onMouseEnter={() => setHovered(loc.id)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-sm font-semibold" style={{ color: isActive ? theme.title : theme.text, fontFamily: 'Outfit, sans-serif' }}>
                      {loc.name}
                    </span>
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full" style={{ background: themeMode === 'light' ? style.color + '16' : style.dim, color: style.color }}>
                      {style.label}
                    </span>
                  </div>
                  <span className="text-xs" style={{ color: theme.faint }}>{loc.building}</span>

                  {isActive && (
                    <div className="mt-3 slide-up">
                      <p className="text-xs leading-relaxed mb-3" style={{ color: theme.muted }}>{loc.description}</p>
                      <div className="text-xs mb-3" style={{ color: theme.faint }}>
                        <span className="font-medium" style={{ color: theme.text }}>Hours</span>
                        <br />{loc.hours}
                      </div>
                      <div className="flex flex-wrap gap-1 mb-3">
                        {loc.amenities.map(a => (
                          <span key={a} className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: theme.panel, color: theme.faint, border: `1px solid ${theme.border}` }}>
                            {a}
                          </span>
                        ))}
                      </div>

                      {/* Floor selector */}
                      <div className="mb-1">
                        <p className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: theme.subtle }}>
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
                                style={{ background: themeMode === 'light' ? style.color + '12' : style.dim + '80', color: style.color, border: `1px solid ${style.color}40` }}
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

        <div className="px-5 py-3 text-[10px]" style={{ borderTop: `1px solid ${theme.border}`, color: theme.subtle }}>
          Scroll to zoom · Drag to pan · Hover 3 seconds for label · Click to explore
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
          <defs>
            <filter id="building-label-shadow" x="-30%" y="-40%" width="160%" height="180%">
              <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#07111f" floodOpacity={themeMode === 'light' ? '.18' : '.55'} />
            </filter>
          </defs>
          <rect x={-500} y={-500} width={VB_W + 1000} height={VB_H + 1000} fill={theme.map} />

          {Array.from({ length: 20 }, (_, i) => (
            <g key={i}>
              <line x1={i * 50} y1={-500} x2={i * 50} y2={VB_H + 500} stroke={theme.grid} strokeWidth="1" />
              <line x1={-500} y1={i * 50} x2={VB_W + 500} y2={i * 50} stroke={theme.grid} strokeWidth="1" />
            </g>
          ))}

          <image href={themeMode === 'light' ? wentworthCampusLight : wentworthCampus} x="0" y="0" width={VB_W} height={VB_H} />

          <g transform={`translate(${MAP_OFFSET_X} 0)`}>
            {CAMPUS.map(loc => {
              const geometry = BUILDING_GEOMETRY[loc.id]
              const style = CAT_STYLE[loc.category]
              const isActive = selected?.id === loc.id
              const isHovered = hovered === loc.id
              const inFilter = filteredIds.has(loc.id)
              const opacity = inFilter ? 1 : 0.18
              const labelWidth = Math.max(92, loc.short.length * 7.2 + 30)
              const showLabel = isActive || visibleLabel === loc.id

              return (
                <g
                  key={loc.id}
                  data-building={loc.id}
                  style={{ cursor: 'pointer', opacity, transition: 'opacity 180ms ease' }}
                  onClick={() => setSelected(isActive ? null : loc)}
                  onMouseEnter={() => startMapHover(loc.id)}
                  onMouseLeave={endMapHover}
                >
                  {geometry.paths.map((path, i) => (
                    <path
                      key={i}
                      d={path}
                      fill={isActive ? style.color + '28' : isHovered ? style.color + '14' : 'transparent'}
                      stroke={isActive ? style.color : isHovered ? style.color + 'aa' : 'transparent'}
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

                  {showLabel && (
                    <g transform={`translate(${geometry.labelX} ${geometry.labelY})`} style={{ pointerEvents: 'none' }}>
                      <animate attributeName="opacity" from="0" to="1" dur="0.18s" />
                      <rect
                        x={-labelWidth / 2}
                        y="-23"
                        width={labelWidth}
                        height="46"
                        rx="9"
                        fill={theme.label}
                        fillOpacity={themeMode === 'light' ? .96 : .94}
                        stroke={style.color}
                        strokeWidth="2"
                        filter="url(#building-label-shadow)"
                      />
                      <circle cx={-labelWidth / 2 + 12} cy="-6" r="4" fill={style.color} />
                      <text
                        x={-labelWidth / 2 + 21}
                        y="-2"
                        fill={theme.labelText}
                        fontSize="10.5"
                        fontWeight="700"
                        fontFamily="Outfit, sans-serif"
                      >
                        {loc.short}
                      </text>
                      <text
                        x={-labelWidth / 2 + 12}
                        y="14"
                        fill={themeMode === 'light' ? theme.muted : style.color}
                        fontSize="8"
                        fontWeight="500"
                        fontFamily="Inter, sans-serif"
                      >
                        {loc.floors.length} floor{loc.floors.length !== 1 ? 's' : ''} · Click for details
                      </text>
                    </g>
                  )}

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
            <circle cx="0" cy="0" r="28" fill={theme.panel} stroke={theme.border} strokeWidth="1.5" />
            {[
              { label: 'N', x: 0, y: -18, color: '#4f9cf9' },
              { label: 'S', x: 0, y: 22,  color: theme.faint },
              { label: 'E', x: 20, y: 5,  color: theme.faint },
              { label: 'W', x: -20, y: 5, color: theme.faint },
            ].map(d => (
              <text key={d.label} x={d.x} y={d.y} textAnchor="middle" fill={d.color}
                fontSize="9" fontWeight="700" fontFamily="Outfit, sans-serif">
                {d.label}
              </text>
            ))}
            <polygon points="0,-12 3,0 0,-2 -3,0" fill="#4f9cf9" />
            <polygon points="0,12 3,0 0,2 -3,0" fill={theme.border} />
          </g>

          {/* Scale bar */}
          <g transform={`translate(${vb.x + 20 * (vb.w / VB_W)}, ${vb.y + vb.h - 30 * (vb.h / VB_H)}) scale(${vb.w / VB_W})`}>
            <rect x="0" y="0" width="60" height="4" fill={theme.border} rx="2" />
            <rect x="0" y="0" width="30" height="4" fill="#4f9cf9" rx="2" />
            <text x="0" y="-4" fill={theme.subtle} fontSize="7" fontFamily="Inter, sans-serif">0</text>
            <text x="55" y="-4" fill={theme.subtle} fontSize="7" fontFamily="Inter, sans-serif">100m</text>
          </g>
        </svg>

        {/* Zoom controls */}
        <div className="absolute right-5 bottom-5 flex flex-col gap-1 rounded-lg overflow-hidden shadow-lg" style={{ border: `1px solid ${theme.border}` }}>
          {[{ label: '+', delta: -0.25 }, { label: '−', delta: 0.25 }].map(btn => (
            <button
              key={btn.label}
              className="w-9 h-9 text-lg font-bold flex items-center justify-center transition-colors"
              style={{ background: theme.panel, color: theme.faint }}
              onMouseEnter={e => (e.currentTarget.style.color = '#4f9cf9')}
              onMouseLeave={e => (e.currentTarget.style.color = theme.faint)}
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
