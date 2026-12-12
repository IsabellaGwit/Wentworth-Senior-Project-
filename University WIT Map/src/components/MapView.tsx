import { useRef, useState, useCallback, useEffect, type KeyboardEvent, type PointerEvent } from 'react'
import wentworthCampus from '../assets/wentworth-campus.svg'
import wentworthCampusLight from '../assets/wentworth-campus-light.svg'
import enterIcon from '../assets/Enter.svg'
import { CAMPUS, CAT_STYLE, type CampusLocation, type Category } from '../data/campus'
import SidePanelToggle from './SidePanelToggle'

const VB_W = 850
const VB_H = 725
const MIN_VIEWBOX_WIDTH = 120
const ENTRANCE_ZOOM_THRESHOLD = 200
const ENTRANCE_MARKER_SCALE = 0.8
const normalizeRotation = (degrees: number) => ((degrees % 360) + 540) % 360 - 180

const ENTRANCE_MARKERS = [
  { buildingId: 'willson-hall', label: 'Willson Hall entrance', x: 284, y: 266, size: 10, rotation: -155 }, //Done
  { buildingId: 'kingman-hall', label: 'Kingsman Hall entrance', x: 239, y: 279.0, size: 10, rotation: 32 }, //Done 
  { buildingId: 'kingman-hall', label: 'Kingsman 2', x: 280, y: 238, size: 10, rotation: -60 }, //Done
  { buildingId: 'rubenstein', label: 'Rubenstein 1', x: 296.1, y: 228.2, size: 10, rotation: 25 }, //Done
  { buildingId: 'rubenstein', label: 'Rubenstein 2', x: 309.5, y: 200.5, size: 10, rotation: -155 }, //DOne
  { buildingId: 'williston', label: 'Williston 1', x: 314.2, y: 179.2, size: 10, rotation: 120 }, //Done
  { buildingId: 'watson', label: 'Watson 1', x: 431, y: 251, size: 10, rotation: -152 }, //Done
  { buildingId: 'dobbs-hall', label: 'Dobbs 1', x: 424.8, y: 243.0, size: 10, rotation: 25 }, //Done
  { buildingId: 'wentworth', label: 'Wentworth 1', x: 390.9, y: 183.9, size: 10, rotation: -150 }, //Done
  { buildingId: 'watson', label: 'Watson 2', x: 383, y: 252, size: 10, rotation: 120 }, //Done
  { buildingId: 'watson', label: 'Watson 3', x: 393.8, y: 277.9, size: 10, rotation: 25 },
  { buildingId: 'ceis', label: 'CEIS 1', x: 360.0, y: 317.0, size: 10, rotation: 115 },
  { buildingId: 'ceis', label: 'CEIS 2', x: 420.3, y: 345.4, size: 10, rotation: -65 },
  { buildingId: 'beatty', label: 'Beatty 1', x: 298.5, y: 312.9, size: 10, rotation: -155 },
  { buildingId: 'beatty', label: 'Beatty 2', x: 276.6, y: 324.8, size: 10, rotation: 115 },
  { buildingId: 'annex-central', label: 'Annex 1', x: 460.0, y: 361.0, size: 10, rotation: 120 }, //Done
  { buildingId: 'annex-central', label: 'Annex 2', x: 452.7, y: 396.7, size: 10, rotation: 120},
  { buildingId: 'iran-allan', label: 'Iran Allan 1', x: 505.0, y: 301.5, size: 10, rotation: 22 },
  { buildingId: 'iran-allan', label: 'Iran Allan 2', x: 488.0, y: 286.0, size: 10, rotation: 115 },
  { buildingId: 'annex-north', label: 'Annex 3', x: 512.0, y: 311.5, size: 10, rotation: -155 },
  { buildingId: 'gym', label: 'Gym 1', x: 378.3, y: 356.3, size: 10, rotation: -155 },
  { buildingId: 'sweeny-field', label: 'Sweeny Field entrance', x: 355.0, y: 541.0, size: 10, rotation: 210 },
]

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
  'sweeny-field': {
    paths: ['m 348.53161,542.84253 63.96138,35.99349 c -21.77339,30.48808 -41.44382,57.97195 -62.61636,89.36129 l -54.42937,-35.66389 c 18.59604,-29.89696 34.18789,-59.19309 53.08435,-89.69089 z'],
    labelX: 365,
    labelY: 575,
  },
  'parking-lot-1': {
    paths: ['m 619.6171,334.12804 -71.82803,-28.74581 -8.07516,3.67977 -8.59423,17.94481 59.11303,27.61309 4.9534,2.22982 -13.31554,23.47277 -25.52801,-12.28739 -25.5803,46.78186 47.3432,22.78004 51.6314,-85.84894 c 3.52756,-8.50774 -0.6234,-13.07609 -10.11976,-17.62002 z'],
    labelX: 582,
    labelY: 365,
  },
  'parking-lot-2': {
    paths: ['m 470.59447,211.62612 -18.69266,-8.72122 -20.16077,37.57403 -10.27106,-4.85665 -7.06616,13.22902 18.86913,9.56237 1.47147,-2.32356 25.92873,12.72134 -1.64479,2.59921 c 0.93875,0.51235 -3.1e-4,-0.004 2.33827,1.27152 l -1.00595,1.98542 2.92707,1.84655 36.15394,-70.93585 -20.11329,-10.07483 z'],
    labelX: 458,
    labelY: 242,
  },
  'parking-lot-3': {
    paths: ['m 421.39568,581.527 -65.22989,91.78517 22.12869,14.79 c 26.46466,-27.87349 50.15264,-55.51321 73.6131,-87.59259z'],
    labelX: 400,
    labelY: 640,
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

export type ThemeMode = keyof typeof MAP_THEMES

interface Props {
  onViewFloorPlan: (loc: CampusLocation, floorId?: string) => void
  selectedLocationId: string | null
  onSelectLocation: (location: CampusLocation | null) => void
  themeMode: ThemeMode
  onThemeModeChange: (themeMode: ThemeMode) => void
  sidePanelOpen: boolean
  onSidePanelOpenChange: (open: boolean) => void
}

export default function MapView({ onViewFloorPlan, selectedLocationId, onSelectLocation, themeMode, onThemeModeChange, sidePanelOpen, onSidePanelOpenChange }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const locationListRef = useRef<HTMLDivElement>(null)
  const didPanRef = useRef(false)
  const rotationDragRef = useRef<{ pointerId: number; startAngle: number; startRotation: number } | null>(null)
  const [vb, setVb] = useState({ x: 0, y: 0, w: VB_W, h: VB_H })
  const [drag, setDrag] = useState({ active: false, sx: 0, sy: 0, ox: 0, oy: 0 })
  const [hovered, setHovered] = useState<string | null>(null)
  const [cursorCoordinates, setCursorCoordinates] = useState<{ x: number; y: number } | null>(null)
  const selected = CAMPUS.find(location => location.id === selectedLocationId) ?? null
  const [filter, setFilter] = useState<Category | 'all'>('all')
  const [search, setSearch] = useState('')
  const [rotation, setRotation] = useState(0)
  const [selectedAnchor, setSelectedAnchor] = useState<{ locationId: string; x: number; y: number } | null>(null)
  const theme = MAP_THEMES[themeMode]

  useEffect(() => {
    if (!selectedLocationId) return
    const selectedCard = locationListRef.current?.querySelector<HTMLElement>(`[data-location-id="${selectedLocationId}"]`)
    selectedCard?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }, [selectedLocationId])

  const startMapHover = useCallback((locationId: string) => {
    setHovered(locationId)
  }, [])

  const endMapHover = useCallback(() => {
    setHovered(null)
  }, [])

  const onMouseDown = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    if ((e.target as SVGElement).closest('[data-building]')) return
    didPanRef.current = false
    setDrag({ active: true, sx: e.clientX, sy: e.clientY, ox: vb.x, oy: vb.y })
  }, [vb])

  const onMouseMove = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current
    const screenMatrix = svg?.getScreenCTM()
    if (svg && screenMatrix) {
      const point = svg.createSVGPoint()
      point.x = e.clientX
      point.y = e.clientY
      const mapPoint = point.matrixTransform(screenMatrix.inverse())
      const radians = -rotation * Math.PI / 180
      const dx = mapPoint.x - VB_W / 2
      const dy = mapPoint.y - VB_H / 2
      setCursorCoordinates({
        x: VB_W / 2 + dx * Math.cos(radians) - dy * Math.sin(radians),
        y: VB_H / 2 + dx * Math.sin(radians) + dy * Math.cos(radians),
      })
    }
    if (!drag.active) return
    if (Math.abs(e.clientX - drag.sx) > 3 || Math.abs(e.clientY - drag.sy) > 3) didPanRef.current = true
    const s = vb.w / (svgRef.current?.clientWidth ?? VB_W)
    setVb(v => ({ ...v, x: drag.ox - (e.clientX - drag.sx) * s, y: drag.oy - (e.clientY - drag.sy) * s }))
  }, [drag, rotation, vb.w])

  const onMouseUp = useCallback(() => setDrag(d => ({ ...d, active: false })), [])

  const onWheel = useCallback((e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault()
    const factor = e.deltaY > 0 ? 1.12 : 0.89
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect) return
    const mx = (e.clientX - rect.left) / rect.width
    const my = (e.clientY - rect.top) / rect.height
    setVb(v => {
      const nw = Math.max(MIN_VIEWBOX_WIDTH, Math.min(VB_W, v.w * factor))
      const nh = nw * (VB_H / VB_W)
      return { x: v.x + (v.w - nw) * mx, y: v.y + (v.h - nh) * my, w: nw, h: nh }
    })
  }, [])

  const getRotationAngle = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    return Math.atan2(event.clientY - (rect.top + rect.height / 2), event.clientX - (rect.left + rect.width / 2)) * 180 / Math.PI
  }

  const startRotation = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    rotationDragRef.current = {
      pointerId: event.pointerId,
      startAngle: getRotationAngle(event),
      startRotation: rotation,
    }
  }

  const updateRotation = (event: PointerEvent<HTMLDivElement>) => {
    const activeDrag = rotationDragRef.current
    if (!activeDrag || activeDrag.pointerId !== event.pointerId) return
    const angleDelta = normalizeRotation(getRotationAngle(event) - activeDrag.startAngle)
    setRotation(normalizeRotation(activeDrag.startRotation + angleDelta))
  }

  const endRotation = (event: PointerEvent<HTMLDivElement>) => {
    if (rotationDragRef.current?.pointerId === event.pointerId) rotationDragRef.current = null
  }

  const rotateWithKeyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault()
      setRotation(value => normalizeRotation(value - 15))
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault()
      setRotation(value => normalizeRotation(value + 15))
    } else if (event.key === 'Home') {
      event.preventDefault()
      setRotation(0)
    }
  }

  const selectBuildingFromMap = (event: React.MouseEvent<SVGGElement>, location: CampusLocation) => {
    const svg = svgRef.current
    const screenMatrix = svg?.getScreenCTM()
    if (svg && screenMatrix) {
      const point = svg.createSVGPoint()
      point.x = event.clientX
      point.y = event.clientY
      const mapPoint = point.matrixTransform(screenMatrix.inverse())
      const radians = -rotation * Math.PI / 180
      const dx = mapPoint.x - VB_W / 2
      const dy = mapPoint.y - VB_H / 2
      setSelectedAnchor({
        locationId: location.id,
        x: VB_W / 2 + dx * Math.cos(radians) - dy * Math.sin(radians),
        y: VB_H / 2 + dx * Math.sin(radians) + dy * Math.cos(radians),
      })
    }
    setSearch('')
    setFilter('all')
    onSelectLocation(location)
  }

  const filtered = CAMPUS.filter(l => {
    const matchCat = filter === 'all' || l.category.includes(filter)
    const normalizedSearch = search.toLowerCase()
    const matchSearch = !search
      || l.name.toLowerCase().includes(normalizedSearch)
      || l.category.some(tag => CAT_STYLE[tag].label.toLowerCase().includes(normalizedSearch))
    return matchCat && matchSearch
  })
  const filteredIds = new Set(filtered.map(l => l.id))
  const showEntranceMarkers = vb.w <= ENTRANCE_ZOOM_THRESHOLD

  const categories: { id: Category | 'all'; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'academic', label: 'Academic' },
    { id: 'dining', label: 'Dining' },
    { id: 'library', label: 'Library' },
    { id: 'sports', label: 'Sports' },
    { id: 'admin', label: 'Admin' },
    { id: 'outdoors', label: 'Outdoors' },
    { id: 'fields', label: 'Fields' },
    { id: 'parking', label: 'Parking' },
    { id: 'studio', label: 'Studio' },
    { id: 'office', label: 'Office' },
  ]

  return (
    <div className="relative flex h-screen w-screen overflow-hidden transition-colors duration-300" style={{ background: theme.app }}>
      {/* Sidebar */}
      {sidePanelOpen && <aside
        id="campus-map-sidebar"
        className="absolute inset-y-0 left-0 z-20 flex w-[min(320px,85vw)] shrink-0 flex-col overflow-hidden border-r sm:relative sm:z-auto sm:w-80"
        style={{ background: theme.sidebar, borderColor: theme.border }}
      >
        <div className="px-5 pt-6 pb-4" style={{ borderBottom: `1px solid ${theme.border}` }}>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-xs font-semibold tracking-widest uppercase" style={{ color: '#4f9cf9' }}>
              Wentworth
            </span>
            <div className="flex items-center gap-1.5">
              <SidePanelToggle
                open={sidePanelOpen}
                onToggle={() => onSidePanelOpenChange(false)}
                controlsId="campus-map-sidebar"
                background={theme.panel}
                borderColor={theme.border}
                color={theme.faint}
              />
              <button
                aria-label={`Switch to ${themeMode === 'dark' ? 'light' : 'dark'} mode`}
                title={`Switch to ${themeMode === 'dark' ? 'light' : 'dark'} mode`}
                className="flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] font-semibold transition-all"
                style={{ background: theme.panel, color: theme.faint, border: `1px solid ${theme.border}` }}
                onClick={() => onThemeModeChange(themeMode === 'dark' ? 'light' : 'dark')}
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
        <div ref={locationListRef} className="flex-1 overflow-y-auto py-2">
          {filtered.length === 0 && (
            <p className="px-5 py-8 text-sm text-center" style={{ color: theme.faint }}>No locations found</p>
          )}
          {filtered.map(loc => {
            const style = CAT_STYLE[loc.category[0]]
            const categoryTags = loc.category
            const isActive = selected?.id === loc.id
            return (
              <div key={loc.id} data-location-id={loc.id}>
                <button
                  className="w-full text-left px-5 py-3.5 transition-all"
                  style={isActive
                    ? { background: themeMode === 'light' ? style.color + '14' : style.dim + '99', borderLeft: `3px solid ${style.color}` }
                    : { borderLeft: '3px solid transparent' }
                  }
                  onClick={() => {
                    setSelectedAnchor(null)
                    onSelectLocation(loc)
                  }}
                  onDoubleClick={() => onViewFloorPlan(loc, loc.floors[0]?.id)}
                  onMouseEnter={() => setHovered(loc.id)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1 mb-0.5">
                    <span className="text-sm font-semibold" style={{ color: isActive ? theme.title : theme.text, fontFamily: 'Outfit, sans-serif' }}>
                      {loc.name}
                    </span>
                    <div className="flex flex-wrap justify-end gap-1">
                      {categoryTags.map(tag => {
                        const tagStyle = CAT_STYLE[tag]
                        return (
                          <span key={tag} className="text-[10px] font-medium px-1.5 py-0.5 rounded-full" style={{ background: themeMode === 'light' ? tagStyle.color + '16' : tagStyle.dim, color: tagStyle.color }}>
                            {tagStyle.label}
                          </span>
                        )
                      })}
                    </div>
                  </div>
                  <span className="text-xs" style={{ color: theme.faint }}>{loc.building}</span>
                </button>

                {isActive && (
                    <div className="slide-up mt-3 px-6 pb-4">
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
                                  {totalRooms === 0 ? 'Plan not added ›' : `${svRooms}/${totalRooms} rooms ›`}
                                </span>
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                )}
              </div>
            )
          })}
        </div>

        <div className="px-5 py-3 text-[10px]" style={{ borderTop: `1px solid ${theme.border}`, color: theme.subtle }}>
          Scroll to zoom · Drag to pan · Hover or click a building to identify it
        </div>
      </aside>}

      {/* Map area */}
      <div className="flex-1 relative overflow-hidden">
        {!sidePanelOpen && (
          <SidePanelToggle
            open={sidePanelOpen}
            onToggle={() => onSidePanelOpenChange(true)}
            controlsId="campus-map-sidebar"
            background={theme.panel}
            borderColor={theme.border}
            color={theme.faint}
            className="absolute left-5 top-5 z-10"
          />
        )}
        {!sidePanelOpen && selected && (
          <section
            aria-live="polite"
            aria-label={`${selected.name} description`}
            className="absolute right-5 top-[108px] z-10 w-[min(360px,calc(100%-5.5rem))] rounded-2xl border p-4 shadow-xl"
            style={{ background: theme.panel, borderColor: theme.border }}
          >
            <div className="flex items-start gap-3">
              <span
                className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ background: CAT_STYLE[selected.category[0]].color }}
              />
              <div className="min-w-0">
                <h2 className="text-sm font-bold" style={{ color: theme.title, fontFamily: 'Outfit, sans-serif' }}>
                  {selected.name}
                </h2>
                <p className="mt-2 text-xs leading-relaxed" style={{ color: theme.muted }}>
                  {selected.description}
                </p>
                <div className="mt-3 border-t pt-3" style={{ borderColor: theme.border }}>
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider" style={{ color: theme.subtle }}>
                    Explore a floor
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {selected.floors.map(floor => (
                      <button
                        key={floor.id}
                        type="button"
                        onClick={() => onViewFloorPlan(selected, floor.id)}
                        className="rounded-lg px-2.5 py-1.5 text-[10px] font-semibold transition-opacity hover:opacity-80"
                        style={{
                          background: `${CAT_STYLE[selected.category[0]].color}18`,
                          border: `1px solid ${CAT_STYLE[selected.category[0]].color}45`,
                          color: CAT_STYLE[selected.category[0]].color,
                        }}
                      >
                        {floor.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
        <svg
          ref={svgRef}
          className="w-full h-full"
          style={{ cursor: drag.active ? 'grabbing' : 'grab', userSelect: 'none' }}
          viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={() => {
            onMouseUp()
            setCursorCoordinates(null)
          }}
          onClick={e => {
            if ((e.target as SVGElement).closest('[data-building]')) return
            if (didPanRef.current) {
              didPanRef.current = false
              return
            }
            setSelectedAnchor(null)
            onSelectLocation(null)
          }}
          onWheel={onWheel}
        >
          <defs>
            <filter id="building-label-shadow" x="-30%" y="-40%" width="160%" height="180%">
              <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#07111f" floodOpacity={themeMode === 'light' ? '.18' : '.55'} />
            </filter>
          </defs>
          <rect x={-500} y={-500} width={VB_W + 1000} height={VB_H + 1000} fill={theme.map} />

          <g transform={`rotate(${rotation} ${VB_W / 2} ${VB_H / 2})`}>
          {Array.from({ length: 20 }, (_, i) => (
            <g key={i}>
              <line x1={i * 50} y1={-500} x2={i * 50} y2={VB_H + 500} stroke={theme.grid} strokeWidth="1" />
              <line x1={-500} y1={i * 50} x2={VB_W + 500} y2={i * 50} stroke={theme.grid} strokeWidth="1" />
            </g>
          ))}

          <image href={themeMode === 'light' ? wentworthCampusLight : wentworthCampus} x="0" y="0" width={VB_W} height={VB_H} />

          <g transform={`translate(${MAP_OFFSET_X} 0)`}>
            {ENTRANCE_MARKERS.map(marker => (
              <image
                key={marker.buildingId}
                href={enterIcon}
                x={marker.x - marker.size * ENTRANCE_MARKER_SCALE / 2}
                y={marker.y - marker.size * ENTRANCE_MARKER_SCALE / 2}
                width={marker.size * ENTRANCE_MARKER_SCALE}
                height={marker.size * ENTRANCE_MARKER_SCALE}
                transform={`rotate(${marker.rotation} ${marker.x} ${marker.y})`}
                role="img"
                aria-label={marker.label}
                aria-hidden={!showEntranceMarkers}
                pointerEvents="none"
                style={{ opacity: showEntranceMarkers ? 1 : 0, transition: 'opacity 250ms ease' }}
              />
            ))}
            {CAMPUS.map(loc => {
              const geometry = BUILDING_GEOMETRY[loc.id]
              const style = CAT_STYLE[loc.category[0]]
              const isActive = selected?.id === loc.id
              const isHovered = hovered === loc.id
              const inFilter = filteredIds.has(loc.id)
              const opacity = inFilter ? 1 : 0.18
              const labelWidth = Math.max(92, loc.short.length * 7.2 + 30)
              const showLabel = isActive || isHovered

              return (
                <g
                  key={loc.id}
                  data-building={loc.id}
                  style={{ cursor: 'pointer', opacity, transition: 'opacity 180ms ease' }}
                  onClick={event => selectBuildingFromMap(event, loc)}
                  onDoubleClick={event => {
                    event.preventDefault()
                    event.stopPropagation()
                    onViewFloorPlan(loc, loc.floors[0]?.id)
                  }}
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

                  {isActive && selectedAnchor?.locationId === loc.id && (
                    <line
                      x1={geometry.labelX}
                      y1={geometry.labelY - 43}
                      x2={selectedAnchor.x}
                      y2={selectedAnchor.y}
                      stroke={style.color}
                      strokeOpacity="0.7"
                      strokeWidth="1.5"
                      pointerEvents="none"
                    />
                  )}

                  {showLabel && (
                    <g transform={`translate(${geometry.labelX} ${geometry.labelY - 58})`} style={{ pointerEvents: 'none' }}>
                      <g transform={`rotate(${-rotation})`}>
                        <animate attributeName="opacity" from="0" to="1" dur="0.18s" />
                        <rect
                          x={-labelWidth / 2}
                          y="-23"
                          width={labelWidth}
                          height="38"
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
                          y="9"
                          fill={themeMode === 'light' ? theme.muted : style.color}
                          fontSize="8"
                          fontWeight="500"
                          fontFamily="Inter, sans-serif"
                        >
                          {loc.floors.length} floor{loc.floors.length !== 1 ? 's' : ''}
                        </text>
                      </g>
                    </g>
                  )}

                  {isActive && (
                    <>
                      <circle
                        cx={selectedAnchor?.locationId === loc.id ? selectedAnchor.x : geometry.labelX}
                        cy={selectedAnchor?.locationId === loc.id ? selectedAnchor.y : geometry.labelY}
                        r="4"
                        fill={style.color}
                      />
                      <circle
                        cx={selectedAnchor?.locationId === loc.id ? selectedAnchor.x : geometry.labelX}
                        cy={selectedAnchor?.locationId === loc.id ? selectedAnchor.y : geometry.labelY}
                        r="4"
                        fill="none"
                        stroke={style.color}
                        strokeWidth="1.5"
                        style={{
                          animation: 'pulse-ring 1.4s infinite',
                          transformOrigin: `${selectedAnchor?.locationId === loc.id ? selectedAnchor.x : geometry.labelX}px ${selectedAnchor?.locationId === loc.id ? selectedAnchor.y : geometry.labelY}px`,
                        }}
                      />
                    </>
                  )}
                </g>
              )
            })}
          </g>
          </g>
        </svg>

        <div
          aria-label="Map cursor coordinates"
          className="absolute right-[108px] top-5 flex h-[76px] min-w-[132px] flex-col items-center justify-center gap-1 rounded-full border px-3 shadow-lg"
          style={{ background: theme.panel, borderColor: theme.border, color: theme.faint }}
        >
          <span className="text-[9px] font-semibold tracking-wider">MAP COORDINATES</span>
          <span className="whitespace-nowrap font-mono text-[10px]" style={{ color: theme.text }}>
            {cursorCoordinates
              ? `X ${cursorCoordinates.x.toFixed(1)}  Y ${cursorCoordinates.y.toFixed(1)}`
              : 'Move over map'}
          </span>
        </div>

        <div
          role="slider"
          tabIndex={0}
          aria-label="Rotate campus map"
          aria-valuemin={-180}
          aria-valuemax={180}
          aria-valuenow={Math.round(rotation)}
          aria-valuetext={`${Math.round(rotation)} degrees`}
          title="Drag to rotate the map. Use arrow keys to rotate; Home resets north."
          className="absolute right-5 top-5 flex h-[76px] w-[76px] cursor-grab touch-none flex-col items-center justify-center rounded-full border shadow-lg outline-none focus-visible:ring-2 focus-visible:ring-[#4f9cf9] active:cursor-grabbing"
          style={{ background: theme.panel, borderColor: theme.border, color: theme.faint }}
          onPointerDown={startRotation}
          onPointerMove={updateRotation}
          onPointerUp={endRotation}
          onPointerCancel={endRotation}
          onKeyDown={rotateWithKeyboard}
        >
          <span className="absolute top-[6px] text-[9px] font-bold" style={{ color: '#4f9cf9' }}>N</span>
          <span className="absolute bottom-[6px] text-[9px]">S</span>
          <span className="absolute left-[8px] text-[9px]">W</span>
          <span className="absolute right-[8px] text-[9px]">E</span>
          <svg
            width="34"
            height="34"
            viewBox="0 0 34 34"
            aria-hidden="true"
            style={{ transform: `rotate(${-rotation}deg)`, pointerEvents: 'none' }}
          >
            <circle cx="17" cy="17" r="14" fill="none" stroke={theme.border} strokeWidth="1.5" />
            <path d="M17 5 22 18 17 15 12 18Z" fill="#4f9cf9" />
            <path d="m17 29-5-13 5 3 5-3Z" fill={theme.faint} />
          </svg>
        </div>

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
                  const nw = Math.max(MIN_VIEWBOX_WIDTH, Math.min(VB_W, v.w * (1 + btn.delta)))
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
