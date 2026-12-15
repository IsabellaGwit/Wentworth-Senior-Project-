import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import type { CampusLocation, Floor, PanoramaHotspot, Room, RoomType } from '../data/campus'

const DEFAULT_WIDTH = 1000
const DEFAULT_HEIGHT = 700
const ROOM_TYPES: RoomType[] = [
  'lobby', 'classroom', 'lab', 'dining', 'study', 'office', 'hallway',
  'bathroom', 'stairwell', 'lounge', 'storage', 'pool', 'arena',
]
const TOOLS = [
  { id: 'select', label: 'Select / move' },
  { id: 'room', label: 'Room' },
  { id: 'hallway', label: 'Hallway' },
  { id: 'stairwell', label: 'Stairs' },
  { id: 'door', label: 'Door' },
] as const

type Tool = typeof TOOLS[number]['id']

interface EditorRoom extends Room {
  kind: 'room'
  previewImage?: string
}

interface EditorDoor {
  kind: 'door'
  id: string
  x: number
  y: number
  w: number
  h: number
}

type EditorElement = EditorRoom | EditorDoor

export interface FloorPlanDraft {
  version: 2
  locationId: string
  floorId: string
  width: number
  height: number
  backgroundSvg?: string
  rooms: Room[]
  doors: EditorDoor[]
  elements?: EditorElement[]
}

interface Props {
  open: boolean
  location: CampusLocation
  floor: Floor
  initialRooms: Room[]
  backgroundImage: string | null
  onDraftChange: (draft: FloorPlanDraft) => void
  onClose: () => void
}

function roundToTenth(value: number) {
  return Math.round(value * 10) / 10
}

function slug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'floor'
}

function makeInitialElements(rooms: Room[]): EditorElement[] {
  return rooms.map(room => ({ ...room, kind: 'room' }))
}

function elementsFromDraft(draft: FloorPlanDraft | null, initialRooms: Room[]): EditorElement[] {
  if (!draft) return makeInitialElements(initialRooms)
  const enablePanorama = (element: EditorElement): EditorElement => (
    element.kind === 'room' && element.panorama && !element.hasStreetView
      ? { ...element, hasStreetView: true }
      : element
  )
  if (draft.elements) return draft.elements.map(enablePanorama)
  return [
    ...draft.rooms.map(room => enablePanorama({ ...room, kind: 'room' as const })),
    ...draft.doors,
  ]
}

function roomsForDraft(elements: EditorElement[]): Room[] {
  return elements.flatMap(element => {
    if (element.kind !== 'room') return []
    const { kind: _kind, previewImage, ...room } = element
    return [{ ...room, photos: room.photos ?? (previewImage ? pictureDirections(previewImage) : undefined) }]
  })
}

function parseSvgSize(svg: string) {
  const viewBox = svg.match(/<svg\b[^>]*\bviewBox\s*=\s*["']\s*([^"']+)["']/i)?.[1]
  if (viewBox) {
    const values = viewBox.trim().split(/[\s,]+/).map(Number)
    if (values.length === 4 && values.every(Number.isFinite) && values[2] > 0 && values[3] > 0) {
      return { width: values[2], height: values[3] }
    }
  }
  const root = svg.match(/<svg\b[^>]*>/i)?.[0] ?? ''
  const width = Number.parseFloat(root.match(/\bwidth\s*=\s*["']([\d.]+)/i)?.[1] ?? '')
  const height = Number.parseFloat(root.match(/\bheight\s*=\s*["']([\d.]+)/i)?.[1] ?? '')
  if (Number.isFinite(width) && width > 0 && Number.isFinite(height) && height > 0) return { width, height }
  throw new Error('The SVG must declare a positive viewBox or width and height.')
}

async function getSvgSizeFromUrl(url: string) {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Could not read the floor-plan SVG.')
  return parseSvgSize(await response.text())
}

function scaleElements(elements: EditorElement[], from: { width: number; height: number }, to: { width: number; height: number }) {
  const scaleX = to.width / from.width
  const scaleY = to.height / from.height
  return elements.map(element => ({
    ...element,
    x: roundToTenth(element.x * scaleX),
    y: roundToTenth(element.y * scaleY),
    w: roundToTenth(element.w * scaleX),
    h: roundToTenth(element.h * scaleY),
  }))
}

export async function loadFloorPlanDraft(locationId: string, floorFolder: string): Promise<FloorPlanDraft | null> {
  const response = await fetch('/__debug/floor-plan/load', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ locationId, floorFolder }),
  })
  const result = await response.json() as { draft?: FloorPlanDraft | null; error?: string }
  if (!response.ok) throw new Error(result.error || 'Could not load the saved floor-plan draft.')
  return result.draft ?? null
}

export async function saveFloorPlanDraft(locationId: string, floorFolder: string, draft: FloorPlanDraft, svg: string | null = null): Promise<void> {
  const response = await fetch('/__debug/floor-plan/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ locationId, floorFolder, draft, svg }),
  })
  const result = await response.json() as { error?: string }
  if (!response.ok) throw new Error(result.error || 'Could not save floor-plan data.')
}

function pictureDirections(url: string) {
  return { N: url, E: url, S: url, W: url }
}

function getPointerPosition(svg: SVGSVGElement | null, clientX: number, clientY: number, size: { width: number; height: number }) {
  if (!svg) return null
  const matrix = svg.getScreenCTM()
  if (!matrix) return null
  const point = svg.createSVGPoint()
  point.x = clientX
  point.y = clientY
  const transformed = point.matrixTransform(matrix.inverse())
  return {
    x: Math.round(Math.max(0, Math.min(size.width, transformed.x)) * 10) / 10,
    y: Math.round(Math.max(0, Math.min(size.height, transformed.y)) * 10) / 10,
  }
}

function escapeXml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
}

function roomColor(room: EditorRoom) {
  if (room.type === 'hallway') return { fill: '#e2e8f0', stroke: '#64748b' }
  if (room.type === 'stairwell') return { fill: '#dbeafe', stroke: '#2563eb' }
  return { fill: '#e0f2fe', stroke: '#0284c7' }
}

function elementSvg(element: EditorElement) {
  if (element.kind === 'door') {
    const horizontal = element.w >= element.h
    const radius = Math.max(4, Math.min(element.w, element.h, 18))
    const path = horizontal
      ? `M ${element.x} ${element.y + element.h / 2} H ${element.x + element.w} M ${element.x} ${element.y + element.h / 2} A ${radius} ${radius} 0 0 1 ${element.x + radius} ${element.y + element.h / 2 - radius}`
      : `M ${element.x + element.w / 2} ${element.y} V ${element.y + element.h} M ${element.x + element.w / 2} ${element.y} A ${radius} ${radius} 0 0 1 ${element.x + element.w / 2 + radius} ${element.y + radius}`
    return `<path d="${path}" fill="none" stroke="#d97706" stroke-width="4" stroke-linecap="round"/><text x="${element.x + element.w / 2}" y="${element.y + element.h / 2 + 3}" text-anchor="middle" fill="#92400e" font-size="8">Door</text>`
  }

  const colors = roomColor(element)
  const label = escapeXml(element.name)
  const stairs = element.type === 'stairwell'
    ? Array.from({ length: Math.max(2, Math.floor(element.h / 14)) }, (_, index) => {
      const y = element.y + (index + 1) * element.h / (Math.max(2, Math.floor(element.h / 14)) + 1)
      return `<path d="M ${element.x + 5} ${y} H ${element.x + element.w - 5}" stroke="${colors.stroke}" stroke-width="1"/>`
    }).join('')
    : ''

  return `<rect x="${element.x}" y="${element.y}" width="${element.w}" height="${element.h}" rx="2" fill="${colors.fill}" stroke="${colors.stroke}" stroke-width="2"/>${stairs}<text x="${element.x + element.w / 2}" y="${element.y + element.h / 2 + 4}" text-anchor="middle" fill="#0f172a" font-family="Arial, sans-serif" font-size="12">${label}</text>`
}

function fileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => typeof reader.result === 'string'
      ? resolve(reader.result)
      : reject(new Error('Could not read the selected image.'))
    reader.onerror = () => reject(new Error('Could not read the selected image.'))
    reader.readAsDataURL(file)
  })
}

function downloadText(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  URL.revokeObjectURL(url)
}

export default function FloorPlanEditor({ open, location, floor, initialRooms, backgroundImage, onDraftChange, onClose }: Props) {
  const [elements, setElements] = useState<EditorElement[]>(() => makeInitialElements(initialRooms))
  const [canvasSize, setCanvasSize] = useState({ width: DEFAULT_WIDTH, height: DEFAULT_HEIGHT })
  const [activeBackground, setActiveBackground] = useState<string | null>(backgroundImage)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [tool, setTool] = useState<Tool>('select')
  const [roomType, setRoomType] = useState<RoomType>('classroom')
  const [showBackground, setShowBackground] = useState(Boolean(backgroundImage))
  const [drawingRect, setDrawingRect] = useState<EditorDoor | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const svgRef = useRef<SVGSVGElement>(null)
  const drawingRef = useRef<{ tool: Tool; x: number; y: number } | null>(null)
  const movingRef = useRef<{ id: string; x: number; y: number; originX: number; originY: number } | null>(null)
  const editorCanvas = useMemo(() => ({ width: canvasSize.width, height: canvasSize.height }), [canvasSize])

  useEffect(() => {
    setElements(scaleElements(makeInitialElements(initialRooms), { width: 720, height: 480 }, { width: DEFAULT_WIDTH, height: DEFAULT_HEIGHT }))
    setSelectedId(null)
    setCanvasSize({ width: DEFAULT_WIDTH, height: DEFAULT_HEIGHT })
    setActiveBackground(backgroundImage)
    setShowBackground(Boolean(backgroundImage))
    setError('')
    let disposed = false
    void loadFloorPlanDraft(location.id, slug(floor.label)).then(async draft => {
      if (!disposed && draft) {
        let size = { width: draft.width || DEFAULT_WIDTH, height: draft.height || DEFAULT_HEIGHT }
        let loadedElements = elementsFromDraft(draft, initialRooms)
        if (!draft.backgroundSvg && backgroundImage) {
          const svgSize = await getSvgSizeFromUrl(backgroundImage)
          loadedElements = scaleElements(loadedElements, size, svgSize)
          size = svgSize
        }
        if (disposed) return
        setElements(loadedElements)
        setCanvasSize(size)
        setActiveBackground(draft.backgroundSvg ?? backgroundImage)
        setShowBackground(Boolean(draft.backgroundSvg ?? backgroundImage))
      } else if (!disposed && backgroundImage) {
        const size = await getSvgSizeFromUrl(backgroundImage)
        if (!disposed) {
          setElements(current => scaleElements(current, { width: DEFAULT_WIDTH, height: DEFAULT_HEIGHT }, size))
          setCanvasSize(size)
        }
      }
    }).catch(cause => {
      if (!disposed) setError(cause instanceof Error ? cause.message : 'Could not load the saved floor-plan draft.')
    })
    return () => { disposed = true }
  }, [location.id, floor.id])

  const selectedElement = elements.find(element => element.id === selectedId)
  const selectedRoom = selectedElement?.kind === 'room' ? selectedElement : null
  const draftPath = `src/assets/floor-plans/${location.id}/${slug(floor.label)}/plan.debug.json`
  const svgPath = `src/assets/floor-plans/${location.id}/${slug(floor.label)}/floor-plan.debug.svg`

  const updateRoom = (roomId: string, update: Partial<EditorRoom>) => {
    setElements(current => current.map(element => element.id === roomId && element.kind === 'room'
      ? { ...element, ...update }
      : element))
  }

  const startDrawing = (event: PointerEvent<SVGSVGElement>) => {
    if (tool === 'select' || event.button !== 0) return
    const point = getPointerPosition(event.currentTarget, event.clientX, event.clientY, editorCanvas)
    if (!point) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drawingRef.current = { tool, x: point.x, y: point.y }
    setDrawingRect({ kind: 'door', id: 'drawing-preview', x: point.x, y: point.y, w: 0, h: 0 })
    setSelectedId(null)
  }

  const startMoving = (event: PointerEvent<SVGGElement>, element: EditorElement) => {
    if (tool !== 'select' || event.button !== 0) return
    event.stopPropagation()
    const point = getPointerPosition(svgRef.current, event.clientX, event.clientY, editorCanvas)
    if (!point) return
    svgRef.current?.setPointerCapture(event.pointerId)
    movingRef.current = { id: element.id, x: point.x, y: point.y, originX: element.x, originY: element.y }
    setSelectedId(element.id)
  }

  const movePointer = (event: PointerEvent<SVGSVGElement>) => {
    const point = getPointerPosition(svgRef.current, event.clientX, event.clientY, editorCanvas)
    if (!point) return
    const drawing = drawingRef.current
    if (drawing) {
      setDrawingRect({
        kind: 'door',
        id: 'drawing-preview',
        x: Math.min(drawing.x, point.x),
        y: Math.min(drawing.y, point.y),
        w: roundToTenth(Math.abs(point.x - drawing.x)),
        h: roundToTenth(Math.abs(point.y - drawing.y)),
      })
      return
    }

    const moving = movingRef.current
    if (moving) {
      const dx = point.x - moving.x
      const dy = point.y - moving.y
      setElements(current => current.map(element => element.id === moving.id
        ? {
          ...element,
          x: roundToTenth(Math.max(0, Math.min(canvasSize.width - element.w, moving.originX + dx))),
          y: roundToTenth(Math.max(0, Math.min(canvasSize.height - element.h, moving.originY + dy))),
        }
        : element))
    }
  }

  const finishPointer = (event: PointerEvent<SVGSVGElement>) => {
    const drawing = drawingRef.current
    if (drawing && drawingRect && drawingRect.w >= 5 && drawingRect.h >= 5) {
      let index = elements.length + 1
      let id = `${slug(floor.id)}-${drawing.tool}-${index}`
      while (elements.some(element => element.id === id)) {
        index += 1
        id = `${slug(floor.id)}-${drawing.tool}-${index}`
      }
      if (drawing.tool === 'door') {
        const door = { ...drawingRect, id }
        setElements(current => [...current, door])
        setSelectedId(id)
      } else {
        const type = drawing.tool === 'hallway' ? 'hallway' : drawing.tool === 'stairwell' ? 'stairwell' : roomType
        const nameIndex = elements.filter(element => element.kind === 'room').length + 1
        const name = drawing.tool === 'hallway' ? `Hallway ${nameIndex}` : drawing.tool === 'stairwell' ? `Stairs ${nameIndex}` : `Room ${nameIndex}`
        const room: EditorRoom = {
          kind: 'room',
          id,
          name,
          type,
          x: drawingRect.x,
          y: drawingRect.y,
          w: drawingRect.w,
          h: drawingRect.h,
          hasStreetView: false,
          panoramaHotspots: [],
        }
        setElements(current => [...current, room])
        setSelectedId(id)
        setTool('select')
      }
    }
    drawingRef.current = null
    movingRef.current = null
    setDrawingRect(null)
    if (svgRef.current?.hasPointerCapture(event.pointerId)) svgRef.current.releasePointerCapture(event.pointerId)
  }

  const changeGeometry = (field: 'x' | 'y' | 'w' | 'h', value: string) => {
    if (!selectedElement) return
    const number = Number(value)
    if (!Number.isFinite(number)) return
    const max = field === 'x' ? canvasSize.width - selectedElement.w
      : field === 'w' ? canvasSize.width - selectedElement.x
        : field === 'y' ? canvasSize.height - selectedElement.h
          : canvasSize.height - selectedElement.y
    const bounded = roundToTenth(Math.max(field === 'w' || field === 'h' ? 5 : 0, Math.min(max, number)))
    setElements(current => current.map(element => element.id === selectedElement.id
      ? { ...element, [field]: bounded }
      : element))
  }

  const uploadRoomImage = async (file: File, kind: 'preview' | 'panorama') => {
    if (!selectedRoom) return
    const extensionByMime: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    }
    const extension = extensionByMime[file.type]
    if (!extension) {
      setError('Choose a JPEG, PNG, or WebP image.')
      return
    }
    if (file.size > 18 * 1024 * 1024) {
      setError('Images must be smaller than 18 MB.')
      return
    }

    setBusy(true)
    setError('')
    try {
      const safeRoomId = slug(selectedRoom.id)
      const dataUrl = await fileAsDataUrl(file)
      const response = await fetch('/__debug/floor-plan/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locationId: location.id,
          floorFolder: slug(floor.label),
          fileName: `${safeRoomId}-${kind}.${extension}`,
          dataUrl,
        }),
      })
      const result = await response.json() as { path?: string; error?: string }
      if (!response.ok || !result.path) throw new Error(result.error || 'Could not save this image.')
      if (kind === 'preview') {
        updateRoom(selectedRoom.id, { previewImage: result.path, photos: pictureDirections(result.path) })
        setMessage('Preview picture imported.')
      } else {
        const previewImage = selectedRoom.previewImage ?? result.path
        updateRoom(selectedRoom.id, {
          panorama: result.path,
          hasStreetView: true,
          previewImage,
          photos: selectedRoom.photos ?? pictureDirections(previewImage),
        })
        setMessage('Panorama imported. This room now has a panorama.')
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save this image.')
    } finally {
      setBusy(false)
    }
  }

  const importFloorPlanSvg = async (file: File) => {
    if (file.size > 18 * 1024 * 1024) {
      setError('SVG floor plans must be smaller than 18 MB.')
      return
    }

    setBusy(true)
    setError('')
    try {
      const svgText = await file.text()
      const size = parseSvgSize(svgText)
      if (!/<svg\b/i.test(svgText) || !/<\/svg>/i.test(svgText)) {
        throw new Error('Choose a valid SVG document.')
      }
      const response = await fetch('/__debug/floor-plan/svg', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locationId: location.id,
          floorFolder: slug(floor.label),
          fileName: 'floor-plan-background.svg',
          svg: svgText,
        }),
      })
      const result = await response.json() as { path?: string; error?: string }
      if (!response.ok || !result.path) throw new Error(result.error || 'Could not import this SVG.')
      setElements(current => scaleElements(current, canvasSize, size))
      setCanvasSize(size)
      setActiveBackground(result.path)
      setShowBackground(true)
      setMessage(`Imported SVG at ${size.width} × ${size.height}.`)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not import this SVG.')
    } finally {
      setBusy(false)
    }
  }

  const buildSvg = async () => {
    let background = ''
    if (showBackground && activeBackground) {
      const response = await fetch(activeBackground)
      if (!response.ok) throw new Error('Could not read the existing floor-plan background.')
      const dataUrl = await fileAsDataUrl(new File([await response.blob()], 'background.svg', { type: 'image/svg+xml' }))
      background = `<image href="${dataUrl}" x="0" y="0" width="${canvasSize.width}" height="${canvasSize.height}" preserveAspectRatio="none"/>`
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${canvasSize.width}" height="${canvasSize.height}" viewBox="0 0 ${canvasSize.width} ${canvasSize.height}"><rect width="${canvasSize.width}" height="${canvasSize.height}" fill="#f8fafc"/>${background}${elements.map(elementSvg).join('')}</svg>`
  }

  const saveDraft = async (includeSvg: boolean) => {
    const draft: FloorPlanDraft = {
      version: 2,
      locationId: location.id,
      floorId: floor.id,
      width: canvasSize.width,
      height: canvasSize.height,
      backgroundSvg: activeBackground ?? undefined,
      rooms: roomsForDraft(elements),
      doors: elements.filter((element): element is EditorDoor => element.kind === 'door'),
    }
    const svg = includeSvg ? await buildSvg() : null
    await saveFloorPlanDraft(location.id, slug(floor.label), draft, svg)
    onDraftChange(draft)
    return svg
  }

  const handleSave = async (includeSvg: boolean) => {
    setBusy(true)
    setError('')
    try {
      const svg = await saveDraft(includeSvg)
      if (svg) {
        downloadText('floor-plan.svg', svg, 'image/svg+xml')
        setMessage(`Draft saved to ${draftPath}; SVG exported and saved to ${svgPath}.`)
      } else {
        setMessage(`Draft saved to ${draftPath}.`)
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save floor plan.')
    } finally {
      setBusy(false)
    }
  }

  const addHotspot = () => {
    if (!selectedRoom) return
    updateRoom(selectedRoom.id, {
      panoramaHotspots: [
        ...(selectedRoom.panoramaHotspots ?? []),
        { id: `${slug(selectedRoom.id)}-link-${(selectedRoom.panoramaHotspots?.length ?? 0) + 1}`, label: 'Hallway', targetRoomId: '', yaw: 0, pitch: 0 },
      ],
    })
  }

  const updateHotspot = (index: number, patch: Partial<PanoramaHotspot>) => {
    if (!selectedRoom) return
    updateRoom(selectedRoom.id, {
      panoramaHotspots: (selectedRoom.panoramaHotspots ?? []).map((hotspot, itemIndex) => itemIndex === index
        ? { ...hotspot, ...patch }
        : hotspot),
    })
  }

  const fieldClass = 'mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-white outline-none focus:border-sky-400'
  const labelClass = 'block text-[11px] font-medium text-slate-300'

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-slate-950 text-white" role="dialog" aria-modal="true" aria-label="Floor plan editor">
      <header className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-2">
        <div className="min-w-0">
          <h1 className="truncate text-sm font-bold">{location.name} · {floor.label}</h1>
          <p className="text-[10px] text-slate-400">Room data stays separate from campus.ts · SVG-sized coordinates</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {TOOLS.map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTool(item.id)}
              aria-pressed={tool === item.id}
              className={`rounded-md px-2.5 py-1.5 text-xs ${tool === item.id ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
            >
              {item.label}
            </button>
          ))}
          {tool === 'room' && (
            <select aria-label="New room type" value={roomType} onChange={event => setRoomType(event.target.value as RoomType)} className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs">
              {ROOM_TYPES.filter(type => type !== 'hallway' && type !== 'stairwell').map(type => <option key={type}>{type}</option>)}
            </select>
          )}
          <label className="cursor-pointer rounded-md bg-slate-800 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-700">
            Import floor SVG
            <input
              type="file"
              accept=".svg,image/svg+xml"
              disabled={busy}
              onChange={event => {
                const file = event.currentTarget.files?.[0]
                if (file) void importFloorPlanSvg(file)
                event.currentTarget.value = ''
              }}
              className="sr-only"
            />
          </label>
          {activeBackground && (
            <label className="flex items-center gap-1.5 px-2 text-[10px] text-slate-300">
              <input type="checkbox" checked={showBackground} onChange={event => setShowBackground(event.target.checked)} />
              Show plan
            </label>
          )}
          <button type="button" disabled={busy} onClick={() => void handleSave(false)} className="rounded-md bg-slate-700 px-3 py-1.5 text-xs font-semibold hover:bg-slate-600 disabled:opacity-50">
            Save draft
          </button>
          <button type="button" disabled={busy} onClick={() => void handleSave(true)} className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold hover:bg-emerald-500 disabled:opacity-50">
            Export SVG
          </button>
          <button type="button" onClick={onClose} className="rounded-md border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800">
            Done
          </button>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px]">
        <main className="flex min-h-[50vh] min-w-0 flex-col items-center justify-center gap-2 overflow-auto bg-slate-900 p-4">
          <p className="text-[10px] text-slate-400">
            {tool === 'select' ? 'Select and drag shapes to move them.' : `Drag on the plan to draw a ${tool}.`}
          </p>
          <svg
            ref={svgRef}
            viewBox={`0 0 ${canvasSize.width} ${canvasSize.height}`}
            className={`max-h-full w-full max-w-[960px] border border-slate-600 bg-white shadow-xl ${tool === 'select' ? 'cursor-default' : 'cursor-crosshair'}`}
            style={{ touchAction: 'none' }}
            onPointerDown={startDrawing}
            onPointerMove={movePointer}
            onPointerUp={finishPointer}
            onPointerCancel={event => {
              drawingRef.current = null
              movingRef.current = null
              setDrawingRect(null)
              if (svgRef.current?.hasPointerCapture(event.pointerId)) svgRef.current.releasePointerCapture(event.pointerId)
            }}
          >
            <defs>
              <pattern id="editor-grid" width={Math.max(canvasSize.width, canvasSize.height) / 35} height={Math.max(canvasSize.width, canvasSize.height) / 35} patternUnits="userSpaceOnUse">
                <path d={`M ${Math.max(canvasSize.width, canvasSize.height) / 35} 0 L 0 0 0 ${Math.max(canvasSize.width, canvasSize.height) / 35}`} fill="none" stroke="#cbd5e1" strokeWidth={Math.max(canvasSize.width, canvasSize.height) / 1400} />
              </pattern>
            </defs>
            <rect width={canvasSize.width} height={canvasSize.height} fill="#f8fafc" />
            {showBackground && activeBackground && <image href={activeBackground} width={canvasSize.width} height={canvasSize.height} preserveAspectRatio="none" />}
            <rect width={canvasSize.width} height={canvasSize.height} fill="url(#editor-grid)" pointerEvents="none" />
            {elements.map(element => {
              const isSelected = element.id === selectedId
              if (element.kind === 'door') {
                return (
                  <g key={element.id} onPointerDown={event => startMoving(event, element)} className={tool === 'select' ? 'cursor-move' : ''}>
                    <path d={doorPath(element)} fill="none" stroke={isSelected ? '#ef4444' : '#d97706'} strokeWidth={isSelected ? 5 : 3} strokeLinecap="round" />
                    <text x={element.x + element.w / 2} y={element.y + element.h / 2 + 3} textAnchor="middle" fill="#92400e" fontSize="8" pointerEvents="none">Door</text>
                  </g>
                )
              }
              const colors = roomColor(element)
              return (
                <g key={element.id} onPointerDown={event => startMoving(event, element)} className={tool === 'select' ? 'cursor-move' : ''}>
                  <rect
                    x={element.x}
                    y={element.y}
                    width={element.w}
                    height={element.h}
                    rx="2"
                    fill={isSelected ? '#bae6fd' : colors.fill}
                    fillOpacity={showBackground && activeBackground ? 0.82 : 1}
                    stroke={isSelected ? '#ef4444' : colors.stroke}
                    strokeWidth={isSelected ? 3 : 2}
                  />
                  {element.type === 'stairwell' && Array.from({ length: Math.max(2, Math.floor(element.h / 14)) }, (_, index) => {
                    const y = element.y + (index + 1) * element.h / (Math.max(2, Math.floor(element.h / 14)) + 1)
                    return <path key={index} d={`M ${element.x + 5} ${y} H ${element.x + element.w - 5}`} stroke={colors.stroke} strokeWidth="1" pointerEvents="none" />
                  })}
                  <text x={element.x + element.w / 2} y={element.y + element.h / 2 + 4} textAnchor="middle" fill="#0f172a" fontSize="12" pointerEvents="none">{element.name}</text>
                  {element.hasStreetView && <circle cx={element.x + element.w - 8} cy={element.y + 8} r="4" fill="#f59e0b" pointerEvents="none" />}
                </g>
              )
            })}
            <rect width={canvasSize.width} height={canvasSize.height} fill="url(#editor-grid)" pointerEvents="none" />
            {drawingRect && (
              drawingRef.current?.tool === 'door'
                ? <path d={doorPath(drawingRect)} fill="none" stroke="#d97706" strokeWidth="3" strokeDasharray="5 3" pointerEvents="none" />
                : <rect x={drawingRect.x} y={drawingRect.y} width={drawingRect.w} height={drawingRect.h} fill="#38bdf8" fillOpacity="0.25" stroke="#0284c7" strokeWidth="2" strokeDasharray="5 3" pointerEvents="none" />
            )}
          </svg>
          <p className="text-[10px] text-slate-500">{elements.filter(element => element.kind === 'room').length} rooms/hallways/stairs · {elements.filter(element => element.kind === 'door').length} doors</p>
        </main>

        <aside className="min-h-0 overflow-y-auto border-l border-slate-800 bg-slate-950 p-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold">{selectedElement ? selectedRoom ? selectedRoom.name : 'Door' : 'Floor elements'}</h2>
            {selectedElement && <button type="button" onClick={() => {
              setElements(current => current.filter(element => element.id !== selectedElement.id))
              setSelectedId(null)
            }} className="text-[10px] text-red-300 hover:text-red-200">Delete</button>}
          </div>

          {!selectedElement ? (
            <div className="space-y-3 text-xs text-slate-400">
              <p>Draw a room, hallway, stairwell, or door. Select a room to edit its details and attach images or panorama hotspots.</p>
              <p>Export creates an SVG and saves the separate room data next to it:</p>
              <code className="block break-all rounded bg-slate-900 p-2 text-[10px] text-slate-300">{draftPath}</code>
            </div>
          ) : selectedRoom ? (
            <div className="space-y-3">
              <label className={labelClass}>Room ID<input readOnly value={selectedRoom.id} className={`${fieldClass} opacity-60`} /></label>
              <label className={labelClass}>Name<input value={selectedRoom.name} onChange={event => updateRoom(selectedRoom.id, { name: event.target.value })} className={fieldClass} /></label>
              <label className={labelClass}>Description<textarea rows={3} value={selectedRoom.description ?? ''} onChange={event => updateRoom(selectedRoom.id, { description: event.target.value })} className={fieldClass} /></label>
              <label className={labelClass}>Room type
                <select value={selectedRoom.type} onChange={event => updateRoom(selectedRoom.id, { type: event.target.value as RoomType })} className={fieldClass}>
                  {ROOM_TYPES.map(type => <option key={type}>{type}</option>)}
                </select>
              </label>
              <GeometryFields element={selectedRoom} size={canvasSize} className={fieldClass} labelClass={labelClass} onChange={changeGeometry} />
              <label className="block text-[11px] font-medium text-slate-300">
                Preview picture
                <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={event => {
                  const file = event.currentTarget.files?.[0]
                  if (file) void uploadRoomImage(file, 'preview')
                  event.currentTarget.value = ''
                }} className="mt-1 block w-full text-[10px] text-slate-400 file:mr-2 file:rounded file:border-0 file:bg-slate-800 file:px-2 file:py-1.5 file:text-[10px] file:text-white" />
              </label>
              {(selectedRoom.photos?.N ?? selectedRoom.previewImage) && <img src={selectedRoom.photos?.N ?? selectedRoom.previewImage} alt={`Preview of ${selectedRoom.name}`} className="h-28 w-full rounded-md border border-slate-800 object-cover" />}

              <label className="block text-[11px] font-medium text-slate-300">
                Panorama picture
                <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={event => {
                  const file = event.currentTarget.files?.[0]
                  if (file) void uploadRoomImage(file, 'panorama')
                  event.currentTarget.value = ''
                }} className="mt-1 block w-full text-[10px] text-slate-400 file:mr-2 file:rounded file:border-0 file:bg-slate-800 file:px-2 file:py-1.5 file:text-[10px] file:text-white" />
              </label>
              {selectedRoom.panorama && <p className="break-all text-[9px] text-emerald-300">Panorama: {selectedRoom.panorama}</p>}

              <section className="border-t border-slate-800 pt-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold">Panorama hotspots</h3>
                  <button type="button" onClick={addHotspot} className="rounded bg-slate-800 px-2 py-1 text-[10px] text-sky-200 hover:bg-slate-700">Add hotspot</button>
                </div>
                {(selectedRoom.panoramaHotspots ?? []).map((hotspot, index) => (
                  <div key={`${selectedRoom.id}-${index}`} className="mb-3 space-y-2 rounded-md border border-slate-800 p-2">
                    <label className={labelClass}>ID<input value={hotspot.id} onChange={event => updateHotspot(index, { id: event.target.value })} className={fieldClass} /></label>
                    <label className={labelClass}>Label<input value={hotspot.label} onChange={event => updateHotspot(index, { label: event.target.value })} className={fieldClass} /></label>
                    <label className={labelClass}>Target room ID<input list="floor-editor-room-ids" value={hotspot.targetRoomId} onChange={event => updateHotspot(index, { targetRoomId: event.target.value })} className={fieldClass} /></label>
                    <div className="grid grid-cols-2 gap-2">
                      <label className={labelClass}>Yaw<input type="number" step="0.1" value={hotspot.yaw} onChange={event => updateHotspot(index, { yaw: Number(event.target.value) })} className={fieldClass} /></label>
                      <label className={labelClass}>Pitch<input type="number" step="0.1" value={hotspot.pitch} onChange={event => updateHotspot(index, { pitch: Number(event.target.value) })} className={fieldClass} /></label>
                    </div>
                    <button type="button" onClick={() => updateRoom(selectedRoom.id, { panoramaHotspots: selectedRoom.panoramaHotspots?.filter((_, itemIndex) => itemIndex !== index) })} className="text-[10px] text-red-300">Remove hotspot</button>
                  </div>
                ))}
                <datalist id="floor-editor-room-ids">
                  {elements.filter((element): element is EditorRoom => element.kind === 'room').map(room => <option key={room.id} value={room.id}>{room.name}</option>)}
                </datalist>
              </section>
              {busy && <p role="status" className="text-[10px] text-sky-300">Importing image…</p>}
            </div>
          ) : (
            <GeometryFields element={selectedElement} size={canvasSize} className={fieldClass} labelClass={labelClass} onChange={changeGeometry} />
          )}

          {(message || error) && (
            <p role={error ? 'alert' : 'status'} className={`mt-4 text-[10px] ${error ? 'text-red-300' : 'text-emerald-300'}`}>
              {error || message}
            </p>
          )}
        </aside>
      </div>
    </div>
  )
}

function doorPath(door: EditorDoor) {
  const horizontal = door.w >= door.h
  const radius = Math.max(4, Math.min(door.w, door.h, 18))
  return horizontal
    ? `M ${door.x} ${door.y + door.h / 2} H ${door.x + door.w} M ${door.x} ${door.y + door.h / 2} A ${radius} ${radius} 0 0 1 ${door.x + radius} ${door.y + door.h / 2 - radius}`
    : `M ${door.x + door.w / 2} ${door.y} V ${door.y + door.h} M ${door.x + door.w / 2} ${door.y} A ${radius} ${radius} 0 0 1 ${door.x + door.w / 2 + radius} ${door.y + radius}`
}

function GeometryFields({ element, size, className, labelClass, onChange }: {
  element: EditorRoom | EditorDoor
  size: { width: number; height: number }
  className: string
  labelClass: string
  onChange: (field: 'x' | 'y' | 'w' | 'h', value: string) => void
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {(['x', 'y', 'w', 'h'] as const).map(field => (
        <label key={field} className={labelClass}>{field.toUpperCase()}
          <input type="number" min={field === 'w' || field === 'h' ? 5 : 0} max={field === 'x' || field === 'w' ? size.width : size.height} value={element[field]} onChange={event => onChange(field, event.target.value)} className={className} />
        </label>
      ))}
    </div>
  )
}
