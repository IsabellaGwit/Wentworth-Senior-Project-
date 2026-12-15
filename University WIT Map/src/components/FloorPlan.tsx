import { useEffect, useRef, useState, type ComponentType, type PointerEvent as ReactPointerEvent, type WheelEvent } from 'react'

import SomeGuyDark from '../assets/some-guy/dark.png'
import SomeGuyLight from '../assets/some-guy/light.png'

import wentworthCampus from '../assets/wentworth-campus.svg'
import wentworthCampusLight from '../assets/wentworth-campus-light.svg'

// SVG Floor plans imports
// DO NOT WILLY NILLY JUST IMPORT SVGs. PLEASE IMPORT THEM BASED ON ALPHABETICAL ORDER!!
// IT MAKES IT EASIER TO COMPARE WHAT'S BEEN IMPORTED AND WHAT HASNT BEEN. Thanks! - Kerry

// Dobbs Hall floor plans [K]

import DobbsFirstFloorLight from '../assets/floor-plans/dobbs-hall/floor-1/first-floor-dark.svg'
import DobbsFirstFloorDark from '../assets/floor-plans/dobbs-hall/floor-1/first-floor-dark.svg'

import DobbsSecondFloorLight from '../assets/floor-plans/dobbs-hall/floor-2/second-floor-dark.svg'
import DobbsSecondFloorDark from '../assets/floor-plans/dobbs-hall/floor-2/second-floor-dark.svg'

import DobbsThirdFloorLight from '../assets/floor-plans/dobbs-hall/floor-3/third-floor-light.svg'
import DobbsThirdFloorDark from '../assets/floor-plans/dobbs-hall/floor-3/third-floor-dark.svg'

import DobbsFourthFloorDark from '../assets/floor-plans/dobbs-hall/floor-4/fourth-floor-dark.svg'
import DobbsFourthFloorLight from '../assets/floor-plans/dobbs-hall/floor-4/fourth-floor-dark.svg'


// Rubenstein Hall floor plans [K]

import RubensteinFirstFloorDark from '../assets/floor-plans/rubenstein/floor-1/first-floor-dark.svg'

import RubensteinSecondFloorDark from '../assets/floor-plans/rubenstein/floor-2/second-floor-dark.svg'


// Watson Hall floor plans [K]

import WatsonGroundFloorDark from '../assets/floor-plans/watson-hall/floor-g/ground-floor-dark.svg'

import WatsonFirstFloorDark from '../assets/floor-plans/watson-hall/floor-1/first-floor-dark.svg'


// Wentworth Hall floor plans [K]

import WentworthFirstFloorDark from '../assets/floor-plans/wentworth-hall/floor-1/first-floor-dark.svg'

import WentworthSecondFloorDark from '../assets/floor-plans/wentworth-hall/floor-2/second-floor-dark.svg'

import WentworthThirdFloorDark from '../assets/floor-plans/wentworth-hall/floor-3/third-floor-dark.svg'
import WentworthThirdFloorLight from '../assets/floor-plans/wentworth-hall/floor-3/third-floor-dark.svg'


// Williston Hall floor plans [K]

import WillistonFirstFloorDark from '../assets/floor-plans/williston-hall/floor-1/first-floor-dark.svg'

import WillistonSecondFloorDark from '../assets/floor-plans/williston-hall/floor-2/second-floor-dark.svg'
import WillistonSecondFloorLight from '../assets/floor-plans/williston-hall/floor-2/second-floor-dark.svg'

import WillistonThirdFloorDark from '../assets/floor-plans/williston-hall/floor-3/third-floor-dark.svg'
import WillistonThirdFloorLight from '../assets/floor-plans/williston-hall/floor-3/third-floor-dark.svg'

import WillistonFourthFloorDark from '../assets/floor-plans/williston-hall/floor-4/fourth-floor-dark.svg'
import WillistonFourthFloorLight from '../assets/floor-plans/williston-hall/floor-4/fourth-floor-dark.svg'


// Willson Hall floor plans

import WillsonGroundFloorPlanLight from '../assets/floor-plans/willson-hall/floor-1/ground-floor-light.svg'
import WillsonGroundFloorPlanDark from '../assets/floor-plans/willson-hall/floor-1/ground-floor-dark.svg'

import WillsonSecondFloorPlanLight from '../assets/floor-plans/willson-hall/floor-2/second-floor-light.svg'
import WillsonSecondFloorPlanDark from '../assets/floor-plans/willson-hall/floor-2/second-floor-dark.svg'


import { BUILDING_GEOMETRY, type ThemeMode } from './MapView'
import { CAMPUS, CAT_STYLE, type CampusLocation, type Floor, type FloorConnection, type Room } from '../data/campus'
import SidePanelToggle from './SidePanelToggle'

interface FloorPlanEditorProps {
  open: boolean
  location: CampusLocation
  floor: Floor
  initialRooms: Room[]
  backgroundImage: string | null
  onDraftChange: (draft: FloorPlanDebugDraft) => void
  onClose: () => void
}

interface FloorPlanDebugDraft {
  version: number
  locationId: string
  floorId: string
  width: number
  height: number
  backgroundSvg?: string
  rooms?: Room[]
  doors?: FloorPlanDoor[]
  elements?: Array<(Room & { kind: 'room' }) | FloorPlanDoor>
}

interface FloorPlanDoor {
  kind: 'door'
  id: string
  x: number
  y: number
  w: number
  h: number
}

interface StreetViewDrag {
  pointerId: number
  startX: number
  startY: number
  x: number
  y: number
  moved: boolean
  fading: boolean
}

interface FloorPlanDebugModule {
  default: ComponentType<FloorPlanEditorProps>
  loadFloorPlanDraft?: (locationId: string, floorFolder: string) => Promise<FloorPlanDebugDraft | null>
  saveFloorPlanDraft?: (locationId: string, floorFolder: string, draft: FloorPlanDebugDraft) => Promise<void>
}

const floorPlanEditorModules = import.meta.env.DEV
  ? import.meta.glob<FloorPlanDebugModule>('./FloorPlanEditor.tsx', { eager: true })
  : {}
const floorPlanDebug = Object.values(floorPlanEditorModules)[0]
const FloorPlanEditor = floorPlanDebug?.default

interface Props {
  location: CampusLocation
  initialFloorId?: string
  themeMode: ThemeMode
  sidePanelOpen: boolean
  onSidePanelOpenChange: (open: boolean) => void
  onEnterRoom: (room: Room, floor: Floor) => void
  onFloorChange: (floor: Floor) => void
  onNavigateToFloor: (connection: FloorConnection) => void
  onViewFloorPlan: (location: CampusLocation, floorId?: string) => void
  onBack: () => void
}

const MAP_WIDTH = 720
const MAP_HEIGHT = 480
const DOBBS_THIRD_FLOOR_SIZE = { width: 325, height: 701 }
const DOBBS_THIRD_FLOOR_ROOM_BOUNDS: Record<string, { x: number; y: number; width: number; height: number }> = {
  'dobbs-3-305': { x: 240.485, y: 375, width: 50.0291, height: 50 },
  'dobbs-3-306': { x: 46, y: 274, width: 195, height: 101 },
  'dobbs-3-307': { x: 45.7961, y: 152, width: 92.4078, height: 104 },
  'dobbs-3-308': { x: 5, y: 38, width: 195, height: 77 },
  'dobbs-3-309': { x: 240.476, y: 75, width: 82.0485, height: 79 },
  'dobbs-3-310': { x: 157.359, y: 152, width: 83.2816, height: 104 },
}
const FLOOR_THEMES = {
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
    map: '#0e1d3b',
    grid: '#0e1825',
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
  },
} as const

function floorFolder(label: string) {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'floor'
}

function draftRooms(draft: FloorPlanDebugDraft | null): Room[] {
  if (!draft) return []
  const normalizeRoom = (item: Room & { kind?: string; previewImage?: string }): Room => {
    const { kind: _kind, previewImage, ...room } = item
    return {
      ...room,
      hasStreetView: room.hasStreetView || Boolean(room.panorama),
      photos: room.photos ?? (previewImage ? { N: previewImage, E: previewImage, S: previewImage, W: previewImage } : undefined),
    }
  }
  if (draft.rooms) return draft.rooms.map(room => normalizeRoom(room as Room & { previewImage?: string }))
  return (draft.elements ?? []).flatMap(element => element.kind === 'room' ? [normalizeRoom(element)] : [])
}

// getFloorPlan( locationId comes from campus.ts's ID entries, floorId also comes from campus.ts. )
// if (locationId === "building" && floorId === "floorID") {
//    return themeMode === 'dark' ? importSVGAssetDARK : importSVGAssetLIGHT

function getFloorPlan(locationId: string, floorId: string, themeMode: ThemeMode) {
  // Dobbs Hall floor plans
  if (locationId === "dobbs-hall" && floorId === "dobbs-1") {
    return themeMode === 'dark' ? DobbsFirstFloorDark : DobbsFirstFloorLight
  }
  if (locationId === "dobbs-hall" && floorId === "dobbs-2") {
    return themeMode === 'dark' ? DobbsSecondFloorDark : DobbsSecondFloorLight
  }
  if (locationId === 'dobbs-hall' && floorId === 'dobbs-3') {
    return themeMode === 'dark' ? DobbsThirdFloorDark : DobbsThirdFloorLight
  }
  if (locationId === 'dobbs-hall' && floorId === 'dobbs-4') {
    return themeMode === 'dark' ? DobbsFourthFloorDark : DobbsFourthFloorLight
  }

  // Rubenstein Hall floor plans
  if (locationId === 'ruben' && floorId === 'rb-1') {
    return themeMode === 'dark' ? RubensteinFirstFloorDark : RubensteinFirstFloorDark
  }
  if (locationId === 'ruben' && floorId === 'rb-2') {
    return themeMode === 'dark' ? RubensteinSecondFloorDark : RubensteinSecondFloorDark
  }

  // Wentworth Hall floor plans
  if (locationId === 'main-hall' && floorId === 'mh-1') {
    return themeMode === 'dark' ? WentworthFirstFloorDark : WentworthFirstFloorDark
  }
  if (locationId === 'main-hall' && floorId === 'mh-2') {
    return themeMode === 'dark' ? WentworthSecondFloorDark : WentworthSecondFloorDark
  }
  if (locationId === 'main-hall' && floorId === 'mh-3') {
    return themeMode === 'dark' ? WentworthThirdFloorDark : WentworthThirdFloorLight
  }

  // Watson Hall floor plans
  if (locationId === 'watson' && floorId === 'wat-g') {
    return themeMode === 'dark' ? WatsonGroundFloorDark : WatsonGroundFloorDark
  }
  if (locationId === 'watson' && floorId === 'wat-1') {
    return themeMode === 'dark' ? WatsonFirstFloorDark : WatsonFirstFloorDark
  }

  // Willson Hall floor plans
  if (locationId === 'library' && floorId === 'lib-1') {
    return themeMode === 'dark' ? WillsonGroundFloorPlanDark : WillsonGroundFloorPlanLight
  }
  if (locationId === 'library' && floorId === 'lib-2') {
    return themeMode === 'dark' ? WillsonSecondFloorPlanDark : WillsonSecondFloorPlanLight
  }

  // Williston Hall floor plans
  if (locationId === "admin" && floorId === "wst-1") {
    return themeMode === 'dark' ? WillistonFirstFloorDark : WillistonFirstFloorDark
  }
   if (locationId === "admin" && floorId === "wst-2") {
    return themeMode === 'dark' ? WillistonSecondFloorDark : WillistonSecondFloorLight
  }
  if (locationId === "admin" && floorId === "wst-3") {
    return themeMode === 'dark' ? WillistonThirdFloorDark : WillistonThirdFloorLight
  }
  if (locationId === "admin" && floorId === "wst-4") {
    return themeMode === 'dark' ? WillistonFourthFloorDark : WillistonFourthFloorLight
  }
  return null
}

export default function FloorPlan({ location, initialFloorId, themeMode, sidePanelOpen, onSidePanelOpenChange, onEnterRoom, onFloorChange, onNavigateToFloor, onViewFloorPlan, onBack }: Props) {
  const { floors, category } = location
  const catStyle = CAT_STYLE[category]
  const theme = FLOOR_THEMES[themeMode]
  const [activeFloorId, setActiveFloorId] = useState(
    () => (floors.find(floor => floor.id === initialFloorId) ?? floors[0]).id,
  )
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)
  const [editorOpen, setEditorOpen] = useState(false)
  const [debugDraft, setDebugDraft] = useState<FloorPlanDebugDraft | null>(null)
  const [draftError, setDraftError] = useState('')
  const [roomEditValues, setRoomEditValues] = useState<Room | null>(null)
  const [roomEditError, setRoomEditError] = useState('')
  const [roomEditMessage, setRoomEditMessage] = useState('')
  const [roomEditSaving, setRoomEditSaving] = useState(false)
  const [hoveredRoom, setHoveredRoom] = useState<Room | null>(null)
  const [pointerCoordinates, setPointerCoordinates] = useState<{ x: number; y: number } | null>(null)
  const [pinnedCoordinates, setPinnedCoordinates] = useState<{ x: number; y: number } | null>(null)
  const [viewBox, setViewBox] = useState({ x: 0, y: 0, w: MAP_WIDTH, h: MAP_HEIGHT })
  const [drag, setDrag] = useState<{ pointerId: number; x: number; y: number; originX: number; originY: number } | null>(null)
  const [measureMode, setMeasureMode] = useState(false)
  const [streetViewDrag, setStreetViewDrag] = useState<StreetViewDrag | null>(null)
  const dragMovedRef = useRef(false)
  const measureStartRef = useRef<{ pointerId: number; x: number; y: number } | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'p' || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
      if (event.target instanceof HTMLElement && (event.target.isContentEditable || event.target.matches('input, textarea, select'))) return

      event.preventDefault()
      measureStartRef.current = null
      dragMovedRef.current = false
      setDrag(null)
      setHoveredRoom(null)
      setMeasureMode(current => !current)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    if (initialFloorId && floors.some(floor => floor.id === initialFloorId)) {
      setActiveFloorId(initialFloorId)
      setSelectedRoom(null)
      setPinnedCoordinates(null)
      setPointerCoordinates(null)
      setViewBox({ x: 0, y: 0, w: MAP_WIDTH, h: MAP_HEIGHT })
    }
  }, [floors, initialFloorId])

  const activeFloorIndex = floors.findIndex(floor => floor.id === activeFloorId)
  const activeFloor = floors[activeFloorIndex] ?? floors[0]
  const navigateToCampusLocation = (targetLocation: CampusLocation) => {
    if (targetLocation.id === location.id || targetLocation.floors.length === 0) return
    onViewFloorPlan(targetLocation, targetLocation.floors[0].id)
  }
  const currentDraft = debugDraft?.locationId === location.id && debugDraft.floorId === activeFloor.id ? debugDraft : null
  const floorPlan = currentDraft?.backgroundSvg ?? getFloorPlan(location.id, activeFloor.id, themeMode)
  const mapWidth = currentDraft?.width || MAP_WIDTH
  const mapHeight = currentDraft?.height || MAP_HEIGHT
  const connectionScaleX = activeFloor.connectionCoordinateSize ? mapWidth / activeFloor.connectionCoordinateSize.width : 1
  const connectionScaleY = activeFloor.connectionCoordinateSize ? mapHeight / activeFloor.connectionCoordinateSize.height : 1
  const roomMap = new Map((currentDraft ? [] : activeFloor.rooms).map(room => [room.id, room]))
  draftRooms(currentDraft).forEach(room => roomMap.set(room.id, room))
  const floorRooms = [...roomMap.values()]
  const visibleRooms = floorRooms.filter(room => room.type !== 'hallway')
  const interactiveRooms = visibleRooms.filter(room => room.w > 0 && room.h > 0)
  const streetViewRooms = floorRooms.filter(room => room.hasStreetView && room.w > 0 && room.h > 0)
  const coordinateRoom = hoveredRoom ?? selectedRoom
  const coordinateReadout = pinnedCoordinates ?? pointerCoordinates
  const selectedImage = selectedRoom?.photos?.N ?? location.photos.N
  const updatedDobbsRooms = !currentDraft && location.id === 'dobbs-hall' && activeFloor.id === 'dobbs-3' && themeMode === 'dark'
  const dobbsPlanScale = Math.min(MAP_WIDTH / DOBBS_THIRD_FLOOR_SIZE.width, MAP_HEIGHT / DOBBS_THIRD_FLOOR_SIZE.height)
  const dobbsPlanOffsetX = (MAP_WIDTH - DOBBS_THIRD_FLOOR_SIZE.width * dobbsPlanScale) / 2
  const getRoomBounds = (room: Room) => {
    const updatedBounds = updatedDobbsRooms ? DOBBS_THIRD_FLOOR_ROOM_BOUNDS[room.id] : undefined
    return updatedBounds ? {
      x: dobbsPlanOffsetX + updatedBounds.x * dobbsPlanScale,
      y: updatedBounds.y * dobbsPlanScale,
      width: updatedBounds.width * dobbsPlanScale,
      height: updatedBounds.height * dobbsPlanScale,
    } : { x: room.x, y: room.y, width: room.w, height: room.h }
  }
  const editorRooms = floorRooms.map(room => {
    const updatedBounds = updatedDobbsRooms ? DOBBS_THIRD_FLOOR_ROOM_BOUNDS[room.id] : undefined
    return updatedBounds ? {
      ...room,
      x: dobbsPlanOffsetX + updatedBounds.x * dobbsPlanScale,
      y: updatedBounds.y * dobbsPlanScale,
      w: updatedBounds.width * dobbsPlanScale,
      h: updatedBounds.height * dobbsPlanScale,
    } : room
  })

  useEffect(() => {
    if (!floorPlanDebug?.loadFloorPlanDraft) {
      setDebugDraft(null)
      return
    }
    let disposed = false
    setDebugDraft(null)
    setDraftError('')
    void floorPlanDebug.loadFloorPlanDraft(location.id, floorFolder(activeFloor.label)).then(draft => {
      if (!disposed) setDebugDraft(draft)
    }).catch(cause => {
      if (!disposed) setDraftError(cause instanceof Error ? cause.message : 'Could not load the floor-plan draft.')
    })
    return () => { disposed = true }
  }, [location.id, activeFloor.id, activeFloor.label])

  useEffect(() => {
    setViewBox({ x: 0, y: 0, w: mapWidth, h: mapHeight })
  }, [activeFloor.id, mapWidth, mapHeight])

  const changeFloor = (floor: Floor) => {
    setActiveFloorId(floor.id)
    setSelectedRoom(null)
    setHoveredRoom(null)
    setPinnedCoordinates(null)
    setPointerCoordinates(null)
    setRoomEditValues(null)
    setRoomEditError('')
    setRoomEditMessage('')
    setViewBox({ x: 0, y: 0, w: MAP_WIDTH, h: MAP_HEIGHT })
    onFloorChange(floor)
  }

  const getMapCoordinates = (clientX: number, clientY: number) => {
    const svg = svgRef.current
    const screenTransform = svg?.getScreenCTM()
    if (!svg || !screenTransform) return null
    const point = svg.createSVGPoint()
    point.x = clientX
    point.y = clientY
    const mapPoint = point.matrixTransform(screenTransform.inverse())
    return { x: mapPoint.x, y: mapPoint.y }
  }

  const formatCoordinate = (value: number) => {
    const rounded = Math.round(value * 10) / 10
    return String(Object.is(rounded, -0) ? 0 : rounded)
  }

  const startPan = (event: ReactPointerEvent<SVGSVGElement>) => {
    dragMovedRef.current = false
    if (measureMode) {
      if (event.button !== 0) return
      const start = getMapCoordinates(event.clientX, event.clientY)
      if (!start) return
      event.preventDefault()
      event.currentTarget.setPointerCapture(event.pointerId)
      measureStartRef.current = { pointerId: event.pointerId, ...start }
      return
    }
    if ((event.target as SVGElement).closest('[data-room-id], [data-floor-connection-id]')) return
    event.currentTarget.setPointerCapture(event.pointerId)
    setDrag({
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      originX: viewBox.x,
      originY: viewBox.y,
    })
  }

  const movePan = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (measureStartRef.current?.pointerId === event.pointerId) return
    const mapPoint = getMapCoordinates(event.clientX, event.clientY)
    if (mapPoint) setPointerCoordinates(mapPoint)

    if (!drag || drag.pointerId !== event.pointerId) return
    if (Math.abs(event.clientX - drag.x) + Math.abs(event.clientY - drag.y) > 3) dragMovedRef.current = true
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect) return
    const scale = viewBox.w / rect.width
    setViewBox(current => ({
      ...current,
      x: drag.originX - (event.clientX - drag.x) * scale,
      y: drag.originY - (event.clientY - drag.y) * scale,
    }))
  }

  const zoomMap = (event: WheelEvent<SVGSVGElement>) => {
    event.preventDefault()
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect) return
    const factor = event.deltaY > 0 ? 1.12 : 0.89
    const mx = (event.clientX - rect.left) / rect.width
    const my = (event.clientY - rect.top) / rect.height
    setViewBox(current => {
      const width = Math.max(mapWidth * 0.05, Math.min(mapWidth, current.w * factor))
      const height = width * mapHeight / mapWidth
      return {
        x: current.x + (current.w - width) * mx,
        y: current.y + (current.h - height) * my,
        w: width,
        h: height,
      }
    })
  }

  const zoomBy = (factor: number) => {
    setViewBox(current => {
      const width = Math.max(mapWidth * 0.05, Math.min(mapWidth, current.w * factor))
      const height = width * mapHeight / mapWidth
      return {
        x: current.x + (current.w - width) / 2,
        y: current.y + (current.h - height) / 2,
        w: width,
        h: height,
      }
    })
  }

  const getStreetViewDropTarget = (clientX: number, clientY: number) => {
    const point = getMapCoordinates(clientX, clientY)
    if (!point) return null
    return streetViewRooms
      .map(room => {
        const bounds = getRoomBounds(room)
        const isInside = point.x >= bounds.x && point.x <= bounds.x + bounds.width
          && point.y >= bounds.y && point.y <= bounds.y + bounds.height
        const centerX = bounds.x + bounds.width / 2
        const centerY = bounds.y + bounds.height / 2
        return { room, isInside, distance: Math.hypot(point.x - centerX, point.y - centerY) }
      })
      .filter(candidate => candidate.isInside)
      .sort((a, b) => a.distance - b.distance)[0]?.room ?? null
  }

  const startStreetViewDrag = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    setStreetViewDrag({
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      x: event.clientX,
      y: event.clientY,
      moved: false,
      fading: false,
    })
  }

  useEffect(() => {
    if (!streetViewDrag || streetViewDrag.fading) return
    const handlePointerMove = (event: globalThis.PointerEvent) => {
      if (event.pointerId !== streetViewDrag.pointerId) return
      setStreetViewDrag(current => current && current.pointerId === event.pointerId
        ? {
          ...current,
          x: event.clientX,
          y: event.clientY,
          moved: current.moved || Math.abs(event.clientX - current.startX) + Math.abs(event.clientY - current.startY) > 4,
        }
        : current)
    }
    const handlePointerUp = (event: globalThis.PointerEvent) => {
      if (event.pointerId !== streetViewDrag.pointerId) return
      const moved = streetViewDrag.moved
        || Math.abs(event.clientX - streetViewDrag.startX) + Math.abs(event.clientY - streetViewDrag.startY) > 4
      if (!moved) {
        setStreetViewDrag(null)
        return
      }

      const target = getStreetViewDropTarget(event.clientX, event.clientY)
      if (target) {
        setStreetViewDrag(null)
        onEnterRoom(target, activeFloor)
      } else {
        setStreetViewDrag(current => current ? { ...current, x: event.clientX, y: event.clientY, fading: true } : current)
      }
    }
    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
    window.addEventListener('pointercancel', handlePointerUp)
    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('pointercancel', handlePointerUp)
    }
  }, [streetViewDrag, streetViewRooms, activeFloor, onEnterRoom])

  useEffect(() => {
    if (!streetViewDrag?.fading) return
    const timeout = window.setTimeout(() => setStreetViewDrag(null), 300)
    return () => window.clearTimeout(timeout)
  }, [streetViewDrag?.fading])

  const saveRoomChanges = async () => {
    if (!selectedRoom || !roomEditValues || !floorPlanDebug?.saveFloorPlanDraft) return
    const updatedRoom = { ...roomEditValues, id: roomEditValues.id.trim(), name: roomEditValues.name.trim() }
    if (!updatedRoom.id || !updatedRoom.name) {
      setRoomEditError('Room ID and name are required.')
      return
    }
    if (floorRooms.some(room => room.id === updatedRoom.id && room.id !== selectedRoom.id)) {
      setRoomEditError('That room ID is already in use on this floor.')
      return
    }

    const rooms = floorRooms.map(room => room.id === selectedRoom.id ? updatedRoom : room).map(room => ({
      ...room,
      panoramaHotspots: room.panoramaHotspots?.map(hotspot => hotspot.targetRoomId === selectedRoom.id
        ? { ...hotspot, targetRoomId: updatedRoom.id }
        : hotspot),
    }))
    const draft: FloorPlanDebugDraft = {
      version: 2,
      locationId: location.id,
      floorId: activeFloor.id,
      width: currentDraft?.width ?? MAP_WIDTH,
      height: currentDraft?.height ?? MAP_HEIGHT,
      backgroundSvg: currentDraft?.backgroundSvg,
      rooms,
      doors: currentDraft?.doors ?? (currentDraft?.elements ?? []).filter((element): element is FloorPlanDoor => element.kind === 'door'),
    }

    setRoomEditSaving(true)
    setRoomEditError('')
    try {
      await floorPlanDebug.saveFloorPlanDraft(location.id, floorFolder(activeFloor.label), draft)
      setDebugDraft(draft)
      setSelectedRoom(updatedRoom)
      setRoomEditValues(null)
      setRoomEditMessage('Saved to plan.debug.json.')
    } catch (cause) {
      setRoomEditError(cause instanceof Error ? cause.message : 'Could not save this room to the debug draft.')
    } finally {
      setRoomEditSaving(false)
    }
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden" style={{ background: theme.app, fontFamily: 'Inter, sans-serif' }}>
      {sidePanelOpen && <aside
        id="floor-plan-sidebar"
        className="absolute inset-y-0 left-0 z-20 flex w-[min(320px,85vw)] shrink-0 flex-col overflow-hidden border-r sm:relative sm:z-auto sm:w-80"
        style={{ background: theme.sidebar, borderColor: theme.border }}
      >
        <div className="shrink-0 border-b px-6 pb-4 pt-6" style={{ borderColor: theme.border }}>
          <div className="mb-5 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onBack}
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs transition-colors"
              style={{ color: theme.text }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M19 12H5m7 7-7-7 7-7" />
              </svg>
              Campus Map
            </button>
            <SidePanelToggle
              open={sidePanelOpen}
              onToggle={() => onSidePanelOpenChange(false)}
              controlsId="floor-plan-sidebar"
              background={theme.panel}
              borderColor={theme.border}
              color={theme.text}
            />
          </div>
          <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#4f9cf9' }}>Wentworth</span>
          <h1 className="mt-2 text-2xl font-black leading-tight" style={{ color: theme.title, fontFamily: 'Outfit, sans-serif' }}>{location.name}</h1>
          <div className="mt-2 flex items-center gap-2">
            <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ color: catStyle.color, background: `${catStyle.color}18` }}>{catStyle.label}</span>
            <span className="text-xs" style={{ color: theme.faint }}>{location.building}</span>
          </div>
        </div>

        {selectedRoom ? (
          <div className="flex-1 overflow-y-auto">
            <div className="relative aspect-[16/9] overflow-hidden" style={{ background: theme.panel }}>
              <img src={selectedImage} alt={`${selectedRoom.name} interior`} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => {
                  setSelectedRoom(null)
                  setRoomEditValues(null)
                }}
                aria-label="Close room details"
                className="absolute right-3 top-3 rounded-full border p-2 transition-colors"
                style={{ background: theme.panel, borderColor: theme.border, color: theme.text }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="m18 6-12 12M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6">
              {import.meta.env.DEV && roomEditValues ? (
                <form onSubmit={event => {
                  event.preventDefault()
                  void saveRoomChanges()
                }} className="space-y-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-400">Editing debug draft only</p>
                  {([
                    ['Room ID', 'id'],
                    ['Name', 'name'],
                  ] as const).map(([label, field]) => (
                    <label key={field} className="block text-[11px]" style={{ color: theme.muted }}>
                      {label}
                      <input
                        value={roomEditValues[field]}
                        onChange={event => setRoomEditValues(current => current ? { ...current, [field]: event.target.value } : current)}
                        className="mt-1 w-full rounded-md border px-2.5 py-2 text-xs outline-none focus:border-sky-400"
                        style={{ background: theme.panel, borderColor: theme.border, color: theme.title }}
                      />
                    </label>
                  ))}
                  <label className="block text-[11px]" style={{ color: theme.muted }}>
                    Room type
                    <select
                      value={roomEditValues.type}
                      onChange={event => setRoomEditValues(current => current ? { ...current, type: event.target.value as Room['type'] } : current)}
                      className="mt-1 w-full rounded-md border px-2.5 py-2 text-xs outline-none"
                      style={{ background: theme.panel, borderColor: theme.border, color: theme.title }}
                    >
                      {(['lobby', 'classroom', 'lab', 'dining', 'study', 'office', 'hallway', 'bathroom', 'stairwell', 'lounge', 'storage', 'pool', 'arena'] as const).map(type => <option key={type}>{type}</option>)}
                    </select>
                  </label>
                  <label className="block text-[11px]" style={{ color: theme.muted }}>
                    Description
                    <textarea
                      rows={3}
                      value={roomEditValues.description ?? ''}
                      onChange={event => setRoomEditValues(current => current ? { ...current, description: event.target.value } : current)}
                      className="mt-1 w-full rounded-md border px-2.5 py-2 text-xs outline-none"
                      style={{ background: theme.panel, borderColor: theme.border, color: theme.title }}
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['x', 'y', 'w', 'h'] as const).map(field => (
                      <label key={field} className="text-[11px] uppercase" style={{ color: theme.muted }}>
                        {field}
                        <input
                          type="number"
                          min={0}
                          step="0.1"
                          value={roomEditValues[field]}
                          onChange={event => setRoomEditValues(current => current ? { ...current, [field]: Number(event.target.value) } : current)}
                          className="mt-1 w-full rounded-md border px-2.5 py-2 text-xs"
                          style={{ background: theme.panel, borderColor: theme.border, color: theme.title }}
                        />
                      </label>
                    ))}
                  </div>
                  <fieldset>
                    <legend className="mb-1 text-[11px]" style={{ color: theme.muted }}>Room photos</legend>
                    <div className="space-y-2">
                      {(['N', 'E', 'S', 'W'] as const).map(direction => (
                        <label key={direction} className="flex items-center gap-2 text-[10px]" style={{ color: theme.muted }}>
                          <span>{direction}</span>
                          <input
                            value={roomEditValues.photos?.[direction] ?? ''}
                            onChange={event => setRoomEditValues(current => current ? {
                              ...current,
                              photos: { ...location.photos, ...current.photos, [direction]: event.target.value },
                            } : current)}
                            className="min-w-0 flex-1 rounded-md border px-2 py-1.5 text-[10px]"
                            style={{ background: theme.panel, borderColor: theme.border, color: theme.title }}
                          />
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <label className="block text-[11px]" style={{ color: theme.muted }}>
                    Panorama image URL
                    <input
                      value={roomEditValues.panorama ?? ''}
                      onChange={event => setRoomEditValues(current => current ? { ...current, panorama: event.target.value } : current)}
                      className="mt-1 w-full rounded-md border px-2.5 py-2 text-xs"
                      style={{ background: theme.panel, borderColor: theme.border, color: theme.title }}
                    />
                  </label>
                  <label className="flex items-center gap-2 text-[11px]" style={{ color: theme.muted }}>
                    <input
                      type="checkbox"
                      checked={roomEditValues.hasStreetView}
                      onChange={event => setRoomEditValues(current => current ? { ...current, hasStreetView: event.target.checked } : current)}
                    />
                    Panorama available
                  </label>
                  {roomEditError && <p role="alert" className="text-xs text-red-400">{roomEditError}</p>}
                  <div className="flex gap-2">
                    <button type="submit" disabled={roomEditSaving} className="flex-1 rounded-lg py-2 text-xs font-semibold disabled:opacity-50" style={{ background: catStyle.color, color: '#07111f' }}>
                      {roomEditSaving ? 'Saving…' : 'Save debug draft'}
                    </button>
                    <button type="button" onClick={() => { setRoomEditValues(null); setRoomEditError('') }} className="rounded-lg border px-3 py-2 text-xs" style={{ borderColor: theme.border, color: theme.text }}>
                      Cancel
                    </button>
                  </div>
                  <p className="text-[10px]" style={{ color: theme.faint }}>This writes only to plan.debug.json. campus.ts is unchanged.</p>
                </form>
              ) : (
                <>
                  <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: catStyle.color }}>
                    {activeFloor.label} · {selectedRoom.type}
                  </span>
                  <h2 className="mt-1 text-lg font-bold" style={{ color: theme.title, fontFamily: 'Outfit, sans-serif' }}>{selectedRoom.name}</h2>
                  <p className="mt-2 text-xs" style={{ color: theme.faint }}>{location.name}</p>
                  <p className="mt-4 text-xs leading-relaxed" style={{ color: theme.muted }}>
                    {selectedRoom.description ?? 'Room information will be added here.'}
                  </p>
                  {import.meta.env.DEV && floorPlanDebug?.saveFloorPlanDraft && (
                    <button
                      type="button"
                      onClick={() => {
                        setRoomEditValues({ ...selectedRoom })
                        setRoomEditError('')
                        setRoomEditMessage('')
                      }}
                      className="mt-4 w-full rounded-lg border py-2 text-xs font-semibold"
                      style={{ borderColor: theme.border, color: theme.title, background: theme.panel }}
                    >
                      Edit room details
                    </button>
                  )}
                </>
              )}
              {roomEditMessage && !roomEditValues && <p role="status" className="mt-3 text-xs text-emerald-500">{roomEditMessage}</p>}
              {!roomEditValues && selectedRoom.hasStreetView && (
                <button
                  type="button"
                  onClick={() => onEnterRoom(selectedRoom, activeFloor)}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold transition-opacity hover:opacity-90"
                  style={{ background: catStyle.color, color: '#07111f', fontFamily: 'Outfit, sans-serif' }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" /><path d="M12 8v4l3 3" />
                  </svg>
                  Open panorama
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            <div className="border-b px-6 py-4" style={{ borderColor: theme.border }}>
              <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: theme.subtle }}>About this building</p>
              <p className="mt-2 text-xs leading-relaxed" style={{ color: theme.muted }}>{location.description}</p>
            </div>
            <div className="px-6 py-4">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider" style={{ color: theme.subtle }}>
                Rooms · {activeFloor.label}
              </p>
              {visibleRooms.length > 0 ? (
                <div className="flex flex-col">
                  {visibleRooms.map(room => (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => {
                        setSelectedRoom(room)
                        setRoomEditValues(null)
                        setRoomEditMessage('')
                      }}
                      className="flex items-center justify-between border-b py-2.5 text-left text-xs transition-colors"
                      style={{ borderColor: theme.border, color: theme.text }}
                    >
                      <span>{room.name}</span>
                      {room.hasStreetView && <span style={{ color: catStyle.color }}>●</span>}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs leading-relaxed" style={{ color: theme.faint }}>
                  No floor plan or room information has been added for this floor yet.
                </p>
              )}
              {draftError && <p role="alert" className="mt-3 text-xs text-red-400">{draftError}</p>}
            </div>
          </div>
        )}

        <div className="shrink-0 border-t px-6 py-3 text-[10px]" style={{ borderColor: theme.border, color: theme.subtle }}>
          {selectedRoom ? 'Select another room on the plan' : 'Select a room on the plan for details'}
        </div>
      </aside>}

      <main className="relative min-w-0 flex-1 overflow-hidden" style={{ background: theme.map }}>
        {!sidePanelOpen && (
          <SidePanelToggle
            open={sidePanelOpen}
            onToggle={() => onSidePanelOpenChange(true)}
            controlsId="floor-plan-sidebar"
            background={theme.panel}
            borderColor={theme.border}
            color={theme.text}
            className="absolute left-5 top-[76px] z-10"
          />
        )}
        <div
          role="group"
          aria-label={`Campus overview for ${location.name}`}
          className="absolute right-5 top-5 z-10 w-[250px] max-w-[calc(100vw-2.5rem)] overflow-hidden rounded-xl border shadow-xl"
          style={{ background: theme.sidebar, borderColor: theme.border }}
        >
          <div className="flex items-center justify-between border-b px-3 py-2" style={{ borderColor: theme.border }}>
            <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: theme.text }}>Campus overview</span>
            <span className="max-w-[130px] truncate text-[10px] font-medium" style={{ color: catStyle.color }}>{location.short}</span>
          </div>
          <svg
            viewBox="0 0 850 725"
            className="block h-auto w-full"
            role="group"
            aria-label="Select a building to switch floors"
          >
            <image href={themeMode === 'light' ? wentworthCampusLight : wentworthCampus} x="0" y="0" width="850" height="725" />
            {CAMPUS.map(campusLocation => {
              const geometry = BUILDING_GEOMETRY[campusLocation.id]
              if (!geometry) return null
              const isCurrentLocation = campusLocation.id === location.id
              const hasFloorPlans = campusLocation.floors.length > 0
              const buildingColor = CAT_STYLE[campusLocation.category].color
              return (
                <g
                  key={campusLocation.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`${campusLocation.name}${isCurrentLocation ? ', currently open' : ''}${hasFloorPlans ? '' : ', no floor plans available'}`}
                  aria-disabled={!hasFloorPlans}
                  onClick={event => {
                    event.stopPropagation()
                    navigateToCampusLocation(campusLocation)
                  }}
                  onKeyDown={event => {
                    if (event.key !== 'Enter' && event.key !== ' ') return
                    event.preventDefault()
                    navigateToCampusLocation(campusLocation)
                  }}
                  style={{ cursor: hasFloorPlans ? 'pointer' : 'not-allowed' }}
                >
                  <title>{hasFloorPlans ? `Open ${campusLocation.name}` : `${campusLocation.name}: no floor plans available`}</title>
                  {geometry.paths.map(path => (
                    <path
                      key={path}
                      d={path}
                      fill={isCurrentLocation ? `${buildingColor}50` : 'transparent'}
                      stroke={isCurrentLocation ? buildingColor : 'transparent'}
                      strokeWidth={isCurrentLocation ? 3 : 1}
                      strokeLinejoin="round"
                      pointerEvents="all"
                    />
                  ))}
                  {isCurrentLocation && (
                    <circle
                      cx={geometry.labelX}
                      cy={geometry.labelY}
                      r="7"
                      fill={buildingColor}
                      stroke={theme.sidebar}
                      strokeWidth="3"
                      pointerEvents="none"
                    />
                  )}
                </g>
              )
            })}
          </svg>
          <div className="border-t px-3 py-1.5 text-[9px]" style={{ borderColor: theme.border, color: theme.faint }}>
            Click a building to switch
          </div>
        </div>
        <svg
          ref={svgRef}
          viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
          role="group"
          aria-label={`${location.name} ${activeFloor.label} floor plan`}
          className="h-full w-full"
          style={{ cursor: drag ? 'grabbing' : 'grab', touchAction: 'none', userSelect: 'none' }}
          onPointerDown={startPan}
          onPointerMove={movePan}
          onClickCapture={event => {
            if (!measureMode) return
            event.preventDefault()
            event.stopPropagation()
          }}
          onPointerLeave={() => setPointerCoordinates(null)}
          onPointerUp={event => {
            const start = measureStartRef.current
            if (start?.pointerId === event.pointerId) {
              event.preventDefault()
              event.stopPropagation()
              measureStartRef.current = null
              const end = getMapCoordinates(event.clientX, event.clientY)
              if (!end) return

              const x = Math.min(start.x, end.x)
              const y = Math.min(start.y, end.y)
              const w = Math.abs(end.x - start.x)
              const h = Math.abs(end.y - start.y)
              const coordinates = `x: ${formatCoordinate(x)}, y: ${formatCoordinate(y)}, w: ${formatCoordinate(w)}, h: ${formatCoordinate(h)},`
              if (!navigator.clipboard?.writeText) {
                console.error('Clipboard access is unavailable; could not copy the floor-plan measurement.')
                return
              }
              void navigator.clipboard.writeText(coordinates).catch(error => {
                console.error('Could not copy the floor-plan measurement to the clipboard.', error)
              })
              return
            }
            if (drag?.pointerId === event.pointerId) setDrag(null)
          }}
          onPointerCancel={() => {
            dragMovedRef.current = false
            measureStartRef.current = null
            setDrag(null)
          }}
          onClick={event => {
            if (event.detail === 0) return
            if (dragMovedRef.current) {
              dragMovedRef.current = false
              return
            }
            const mapPoint = getMapCoordinates(event.clientX, event.clientY)
            if (mapPoint) setPinnedCoordinates(mapPoint)
          }}
          onWheel={zoomMap}
        >
          <rect x="-1000" y="-1000" width="2720" height="2480" fill={theme.map} />
          <defs>
            <pattern id="floor-grid" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M 50 0 L 0 0 0 50" fill="none" stroke={theme.grid} strokeWidth="1" />
            </pattern>
          </defs>
          <rect x="-1000" y="-1000" width="2720" height="2480" fill="url(#floor-grid)" />
          {floorPlan && <image href={floorPlan} x="0" y="0" width={mapWidth} height={mapHeight} />}
          {interactiveRooms.map(room => {
            const isSelected = selectedRoom?.id === room.id
            const isHovered = hoveredRoom?.id === room.id
            const bounds = getRoomBounds(room)
            const roomX = bounds.x
            const roomY = bounds.y
            const roomWidth = bounds.width
            const roomHeight = bounds.height
            return (
              <g
                key={room.id}
                data-room-id={room.id}
                role="button"
                tabIndex={0}
                aria-label={`${room.name}${room.hasStreetView ? ', panorama available' : ''}`}
                aria-pressed={isSelected}
                onClick={() => {
                  setSelectedRoom(current => current?.id === room.id ? null : room)
                  setRoomEditValues(null)
                  setRoomEditMessage('')
                }}
                onKeyDown={event => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    setSelectedRoom(current => current?.id === room.id ? null : room)
                    setRoomEditValues(null)
                    setRoomEditMessage('')
                  }
                }}
                onMouseEnter={() => {
                  if (!measureMode) setHoveredRoom(room)
                }}
                onMouseLeave={() => {
                  if (!measureMode) setHoveredRoom(null)
                }}
                style={{ cursor: 'pointer', outline: 'none' }}
              >
                <rect
                  x={roomX}
                  y={roomY}
                  width={roomWidth}
                  height={roomHeight}
                  fill={isSelected ? `${catStyle.color}30` : isHovered ? `${catStyle.color}18` : floorPlan ? 'transparent' : `${catStyle.color}20`}
                  stroke={isSelected ? catStyle.color : isHovered ? `${catStyle.color}bb` : floorPlan ? 'transparent' : `${catStyle.color}90`}
                  strokeWidth={isSelected ? 3 : 2}
                  vectorEffect="non-scaling-stroke"
                />
                {!floorPlan && (
                  <text x={roomX + roomWidth / 2} y={roomY + roomHeight / 2} textAnchor="middle" dominantBaseline="middle" fill={theme.title} fontSize="12" pointerEvents="none">
                    {room.name}
                  </text>
                )}
                {room.hasStreetView && (
                  <circle
                    cx={roomX + roomWidth - 14}
                    cy={roomY + 14}
                    r="5"
                    fill={catStyle.color}
                    stroke={theme.map}
                    strokeWidth="2"
                    vectorEffect="non-scaling-stroke"
                    pointerEvents="none"
                  />
                )}
              </g>
            )
          })}
          {!floorPlan && interactiveRooms.length === 0 && (
            <g>
              <rect x={mapWidth * 0.17} y={mapHeight * 0.27} width={mapWidth * 0.66} height={mapHeight * 0.46} rx="12" fill={theme.sidebar} stroke={theme.border} />
              <text x={mapWidth / 2} y={mapHeight * 0.45} textAnchor="middle" fill={theme.faint} fontSize="13" fontFamily="Inter, sans-serif">Floor plan not added yet</text>
              <text x={mapWidth / 2} y={mapHeight * 0.51} textAnchor="middle" fill={theme.subtle} fontSize="10" fontFamily="Inter, sans-serif">{location.name} · {activeFloor.label}</text>
            </g>
          )}
          {pinnedCoordinates && (
            <g transform={`translate(${pinnedCoordinates.x} ${pinnedCoordinates.y})`} pointerEvents="none" aria-label="Pinned floor-plan location">
              <path
                d="M0 18s-10-11.4-10-18a10 10 0 1 1 20 0c0 6.6-10 18-10 18Z"
                fill="#f43f5e"
                stroke="white"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
              />
              <circle r="3" fill="white" />
            </g>
          )}
          {activeFloor.connections?.map(connection => {
            const x = connection.x * connectionScaleX
            const y = connection.y * connectionScaleY
            return (
              <g
                key={connection.id}
                data-floor-connection-id={connection.id}
                role="button"
                tabIndex={0}
                aria-label={`Go to ${connection.label}`}
                onClick={event => {
                  event.stopPropagation()
                  onNavigateToFloor(connection)
                }}
                onKeyDown={event => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    onNavigateToFloor(connection)
                  }
                }}
                style={{ cursor: 'pointer', outline: 'none' }}
              >
                <rect
                  x={x - 60 * connectionScaleX}
                  y={y - 15 * connectionScaleY}
                  width={120 * connectionScaleX}
                  height={30 * connectionScaleY}
                  rx={7 * connectionScaleX}
                  ry={7 * connectionScaleY}
                  fill={catStyle.color}
                  stroke="white"
                  strokeWidth="1.5"
                  vectorEffect="non-scaling-stroke"
                />
                <text
                  x={x}
                  y={y + 3 * connectionScaleY}
                  textAnchor="middle"
                  fill="#07111f"
                  fontSize={9 * connectionScaleY}
                  fontWeight="700"
                  pointerEvents="none"
                >
                  {connection.label}
                </text>
              </g>
            )
          })}
        </svg>

        <div className="pointer-events-none absolute left-5 top-5 rounded-lg border px-3 py-2" style={{ background: theme.sidebar, borderColor: theme.border }}>
          <p className="text-xs font-semibold" style={{ color: theme.title, fontFamily: 'Outfit, sans-serif' }}>{activeFloor.label}</p>
          <p className="mt-0.5 text-[10px]" style={{ color: theme.faint }}>
            {floorPlan ? `${location.short} · Select a room` : floorRooms.length > 0 ? `${location.short} · Debug room draft` : `${location.short} · Plan not added`}
          </p>
          <p className="mt-1 font-mono text-[9px]" style={{ color: theme.text }}>Building ID: {location.id}</p>
          <p className="font-mono text-[9px]" style={{ color: theme.text }}>Floor ID: {activeFloor.id}</p>
        </div>

        {import.meta.env.DEV && FloorPlanEditor && (
          <button
            type="button"
            onClick={() => setEditorOpen(true)}
            className="absolute left-5 top-[112px] z-10 rounded-lg border px-3 py-2 text-xs font-semibold shadow-lg"
            style={{ background: theme.sidebar, borderColor: theme.border, color: theme.title }}
          >
            Edit floor plan
          </button>
        )}

        <div
          role="group"
          aria-label="Floor picker"
          className="absolute right-4 top-1/2 w-[190px] -translate-y-1/2 rounded-xl border p-2 shadow-xl sm:right-6"
          style={{ background: theme.sidebar, borderColor: theme.border, backdropFilter: 'blur(10px)' }}
        >
          <div className="mb-1 px-1">
            <span className="text-[9px] font-semibold uppercase tracking-wider" style={{ color: theme.subtle }}>Floors</span>
          </div>
          {floors.map((floor, index) => {
            const isActive = floor.id === activeFloor.id
            return (
              <button
                key={floor.id}
                type="button"
                onClick={() => changeFloor(floor)}
                aria-current={isActive ? 'true' : undefined}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors"
                style={{ background: isActive ? `${catStyle.color}1f` : 'transparent', color: isActive ? theme.title : theme.faint }}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[10px] font-bold" style={{ background: isActive ? catStyle.color : theme.panel, color: isActive ? '#07111f' : theme.muted }}>{index + 1}</span>
                <span className="min-w-0 flex-1 truncate text-[11px] font-medium">{floor.label}</span>
                {isActive && <span className="text-[10px]" style={{ color: catStyle.color }}>●</span>}
              </button>
            )
          })}
        </div>

        <div className="absolute bottom-5 right-5 flex flex-col gap-1 overflow-hidden rounded-lg border shadow-lg" style={{ borderColor: theme.border }}>
          {[{ label: '+', factor: 0.8, title: 'Zoom in' }, { label: '−', factor: 1.25, title: 'Zoom out' }, { label: '⌂', factor: 0, title: 'Reset view' }].map(button => (
            <button
              key={button.label}
              type="button"
              title={button.title}
              aria-label={button.title}
              className="flex h-9 w-9 items-center justify-center text-base font-semibold transition-colors hover:text-[#4f9cf9]"
              style={{ background: theme.panel, color: theme.text }}
              onClick={() => {
                if (button.factor === 0) setViewBox({ x: 0, y: 0, w: mapWidth, h: mapHeight })
                else zoomBy(button.factor)
              }}
            >
              {button.label}
            </button>
          ))}
          <button
            type="button"
            title="Drag to open the nearest room panorama"
            aria-label="Drag to open the nearest room panorama"
            className="flex h-9 w-9 items-center justify-center transition-colors hover:bg-slate-500/10"
            style={{ background: theme.panel }}
            onPointerDown={startStreetViewDrag}
          >
            <img src={themeMode === 'dark' ? SomeGuyDark : SomeGuyLight} alt="" draggable={false} className="h-7 w-4 object-contain" />
          </button>
        </div>

        {streetViewDrag && (
          <img
            src={themeMode === 'dark' ? SomeGuyDark : SomeGuyLight}
            alt=""
            aria-hidden="true"
            draggable={false}
            className={`pointer-events-none fixed z-50 h-20 w-12 object-contain transition-opacity duration-300 ${streetViewDrag.fading ? 'opacity-0' : 'opacity-100'}`}
            style={{ left: streetViewDrag.x, top: streetViewDrag.y, transform: 'translate(-50%, -50%)' }}
          />
        )}

        <div className="pointer-events-none absolute bottom-5 left-5 max-w-[min(90%,420px)] rounded-lg px-3 py-2 text-[10px]" style={{ background: theme.sidebar, color: theme.subtle }}>
          <p>Click to pin coordinates · Drag to move · Scroll to zoom</p>
          <p className="mt-1">Drag the person icon onto a room to open its panorama.</p>
          <p className="mt-1 font-mono" style={{ color: theme.text }}>
            {pinnedCoordinates ? 'Pinned' : 'Cursor'}: {coordinateReadout
              ? `x ${coordinateReadout.x.toFixed(1)}, y ${coordinateReadout.y.toFixed(1)}`
              : 'move over the map'}
          </p>
          {coordinateRoom && (
            <p className="mt-1 font-mono" style={{ color: theme.text }}>
              Room data: {coordinateRoom.name} · x {coordinateRoom.x}, y {coordinateRoom.y}, w {coordinateRoom.w}, h {coordinateRoom.h}
            </p>
          )}
        </div>
      </main>
      {import.meta.env.DEV && FloorPlanEditor && (
        <FloorPlanEditor
          open={editorOpen}
          location={location}
          floor={activeFloor}
          initialRooms={editorRooms}
          backgroundImage={floorPlan}
          onDraftChange={setDebugDraft}
          onClose={() => setEditorOpen(false)}
        />
      )}
    </div>
  )
}
