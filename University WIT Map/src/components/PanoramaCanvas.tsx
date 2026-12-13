import { useEffect, useMemo, useRef, useState, type ComponentType } from 'react'
import type { PanoramaHotspot } from '../data/campus'

interface DebugHotspotEntry {
  roomId: string
  hotspot: PanoramaHotspot
}

interface HotspotDebugProps {
  open: boolean
  roomId: string
  yaw: number
  pitch: number
  onClose: () => void
  onSaved: (hotspot: PanoramaHotspot) => void
}

const debugUiModules = import.meta.env.DEV
  ? import.meta.glob<{ default: ComponentType<HotspotDebugProps> }>('./HotspotDebug.tsx', { eager: true })
  : {}
const HotspotDebug = Object.values(debugUiModules)[0]?.default

const debugDataModules = import.meta.env.DEV
  ? import.meta.glob<{ debugHotspots: DebugHotspotEntry[] }>('../data/hotspots.debug.ts', { eager: true })
  : {}
const savedDebugHotspots = Object.values(debugDataModules)[0]?.debugHotspots ?? []

interface Props {
  src?: string
  projection: 'dual-fisheye' | 'photo'
  roomId: string
  northYaw: number
  hotspots: PanoramaHotspot[]
  onNavigate: (targetRoomId: string) => void
  onNorthYawChange: (yaw: number) => void
  northYawFileStatus: NorthYawFileStatus
  onExportNorthYawCalibrations: () => void
  onImportNorthYawCalibrations: (file: File) => Promise<void>
}

interface ViewState {
  yaw: number
  pitch: number
  fov: number
}

interface NorthYawFileStatus {
  message: string
  error: boolean
}

const normalizeYaw = (yaw: number) => {
  const wrappedYaw = ((yaw + 180) % 360 + 360) % 360 - 180
  const roundedYaw = Number(wrappedYaw.toFixed(1))
  return roundedYaw === 180 ? -180 : roundedYaw
}

const VERTEX_SHADER = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`

const FRAGMENT_SHADER = `
precision highp float;
uniform sampler2D u_panorama;
uniform vec2 u_resolution;
uniform float u_yaw;
uniform float u_pitch;
uniform float u_fov;

const float PI = 3.141592653589793;
const float LENS_FOV = 1.7016960206944713;

void main() {
  vec2 screen = (gl_FragCoord.xy / u_resolution) * 2.0 - 1.0;
  float aspect = u_resolution.x / u_resolution.y;
  float halfFov = tan(u_fov * 0.5);
  vec3 forward = vec3(sin(u_yaw) * cos(u_pitch), sin(u_pitch), cos(u_yaw) * cos(u_pitch));
  vec3 right = vec3(cos(u_yaw), 0.0, -sin(u_yaw));
  vec3 up = cross(forward, right);
  vec3 ray = normalize(forward + right * screen.x * halfFov * aspect + up * screen.y * halfFov);

  float thetaFront = acos(clamp(ray.z, -1.0, 1.0));
  float thetaBack = acos(clamp(-ray.z, -1.0, 1.0));
  float radiusFront = thetaFront / LENS_FOV * 0.5;
  float radiusBack = thetaBack / LENS_FOV * 0.5;
  float sinFront = max(sin(thetaFront), 0.0001);
  float sinBack = max(sin(thetaBack), 0.0001);

  vec2 frontUv = vec2(
    0.25 + (ray.x / sinFront) * radiusFront * 0.5,
    0.5 + (ray.y / sinFront) * radiusFront
  );
  vec2 backUv = vec2(
    0.75 - (ray.x / sinBack) * radiusBack * 0.5,
    0.5 + (ray.y / sinBack) * radiusBack
  );
  vec4 frontColor = texture2D(u_panorama, frontUv);
  vec4 backColor = texture2D(u_panorama, backUv);
  float frontWeight = smoothstep(-0.12, 0.12, ray.z);
  gl_FragColor = mix(backColor, frontColor, frontWeight);
}
`

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) throw new Error('Could not create panorama shader.')
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) || 'Unknown shader compilation error.'
    gl.deleteShader(shader)
    throw new Error(message)
  }
  return shader
}

function hotspotPosition(hotspot: PanoramaHotspot, view: ViewState, width: number, height: number) {
  if (width <= 0 || height <= 0) return null
  const yaw = hotspot.yaw * Math.PI / 180
  const pitch = hotspot.pitch * Math.PI / 180
  const cameraYaw = view.yaw * Math.PI / 180
  const cameraPitch = view.pitch * Math.PI / 180
  const point = {
    x: Math.sin(yaw) * Math.cos(pitch),
    y: Math.sin(pitch),
    z: Math.cos(yaw) * Math.cos(pitch),
  }
  const forward = {
    x: Math.sin(cameraYaw) * Math.cos(cameraPitch),
    y: Math.sin(cameraPitch),
    z: Math.cos(cameraYaw) * Math.cos(cameraPitch),
  }
  const right = { x: Math.cos(cameraYaw), y: 0, z: -Math.sin(cameraYaw) }
  const up = {
    x: -Math.sin(cameraYaw) * Math.sin(cameraPitch),
    y: Math.cos(cameraPitch),
    z: -Math.cos(cameraYaw) * Math.sin(cameraPitch),
  }
  const depth = point.x * forward.x + point.y * forward.y + point.z * forward.z
  if (depth <= 0) return null

  const halfFov = Math.tan(view.fov * Math.PI / 360)
  const aspect = width / height
  const screenX = (point.x * right.x + point.y * right.y + point.z * right.z) / depth
  const screenY = (point.x * up.x + point.y * up.y + point.z * up.z) / depth
  const x = (screenX / (halfFov * aspect) + 1) * width / 2
  const y = (1 - screenY / halfFov) * height / 2
  if (x < 0 || x > width || y < 0 || y > height) return null
  return { x, y }
}

export default function PanoramaCanvas({
  src,
  projection,
  roomId,
  northYaw,
  hotspots,
  onNavigate,
  onNorthYawChange,
  northYawFileStatus,
  onExportNorthYawCalibrations,
  onImportNorthYawCalibrations,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const northYawFileInputRef = useRef<HTMLInputElement>(null)
  const viewRef = useRef<ViewState>({ yaw: northYaw, pitch: 0, fov: 105 })
  const previousSrcRef = useRef(src)
  const previousRoomRef = useRef({ roomId, northYaw })
  const dragRef = useRef<{ pointerId: number; x: number; y: number; moved: boolean } | null>(null)
  const [view, setView] = useState<ViewState>(viewRef.current)
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 })
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(Boolean(src))
  const [debugOpen, setDebugOpen] = useState(false)
  const [recentDebugHotspots, setRecentDebugHotspots] = useState<DebugHotspotEntry[]>([])
  const [yawInput, setYawInput] = useState(viewRef.current.yaw.toFixed(1))
  const [pitchInput, setPitchInput] = useState(viewRef.current.pitch.toFixed(1))
  const [directionInputError, setDirectionInputError] = useState('')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !src) return
    if (previousSrcRef.current !== src) {
      previousSrcRef.current = src
      const nextView = { ...viewRef.current, fov: 105 }
      viewRef.current = nextView
      setView(nextView)
    }
    const gl = canvas.getContext('webgl', { antialias: true, alpha: false })
    if (!gl) {
      setError('WebGL is unavailable in this browser, so the 360° panorama cannot be displayed.')
      return
    }

    let program: WebGLProgram | null = null
    let buffer: WebGLBuffer | null = null
    let texture: WebGLTexture | null = null
    let animationFrame = 0
    let disposed = false
    const image = new Image()
    setError(null)
    setLoading(true)

    try {
      const vertexShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
      const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER)
      const rendererProgram = gl.createProgram()
      if (!rendererProgram) throw new Error('Could not create panorama renderer.')
      program = rendererProgram
      gl.attachShader(rendererProgram, vertexShader)
      gl.attachShader(rendererProgram, fragmentShader)
      gl.linkProgram(rendererProgram)
      gl.deleteShader(vertexShader)
      gl.deleteShader(fragmentShader)
      if (!gl.getProgramParameter(rendererProgram, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(rendererProgram) || 'Could not link panorama renderer.')
      }

      buffer = gl.createBuffer()
      texture = gl.createTexture()
      if (!buffer || !texture) throw new Error('Could not allocate panorama rendering resources.')

      gl.useProgram(rendererProgram)
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW)
      const position = gl.getAttribLocation(rendererProgram, 'a_position')
      gl.enableVertexAttribArray(position)
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.uniform1i(gl.getUniformLocation(rendererProgram, 'u_panorama'), 0)

      const render = () => {
        if (disposed) return
        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        const width = Math.max(1, Math.round(canvas.clientWidth * dpr))
        const height = Math.max(1, Math.round(canvas.clientHeight * dpr))
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width
          canvas.height = height
          setCanvasSize({ width: canvas.clientWidth, height: canvas.clientHeight })
        }
        gl.viewport(0, 0, width, height)
        gl.uniform2f(gl.getUniformLocation(rendererProgram, 'u_resolution'), width, height)
        gl.uniform1f(gl.getUniformLocation(rendererProgram, 'u_yaw'), viewRef.current.yaw * Math.PI / 180)
        gl.uniform1f(gl.getUniformLocation(rendererProgram, 'u_pitch'), viewRef.current.pitch * Math.PI / 180)
        gl.uniform1f(gl.getUniformLocation(rendererProgram, 'u_fov'), viewRef.current.fov * Math.PI / 180)
        gl.drawArrays(gl.TRIANGLES, 0, 6)
        animationFrame = window.requestAnimationFrame(render)
      }

      image.onload = () => {
        if (disposed) return
        const textureLimit = gl.getParameter(gl.MAX_TEXTURE_SIZE)
        if (image.naturalWidth > textureLimit || image.naturalHeight > textureLimit) {
          setLoading(false)
          setError(`Panorama dimensions ${image.naturalWidth}×${image.naturalHeight}px exceed this device's WebGL texture limit.`)
          return
        }
        gl.bindTexture(gl.TEXTURE_2D, texture)
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image)
        setLoading(false)
        render()
      }
      image.onerror = () => {
        setLoading(false)
        setError('Could not load this panorama image.')
      }
      image.src = src
    } catch (cause) {
      setLoading(false)
      setError(cause instanceof Error ? cause.message : 'Could not initialize the panorama renderer.')
    }

    return () => {
      disposed = true
      window.cancelAnimationFrame(animationFrame)
      image.onload = null
      image.onerror = null
      if (buffer) gl.deleteBuffer(buffer)
      if (texture) gl.deleteTexture(texture)
      if (program) gl.deleteProgram(program)
    }
  }, [src])

  useEffect(() => {
    const previous = previousRoomRef.current
    if (previous.roomId !== roomId) {
      const nextView = {
        ...viewRef.current,
        yaw: normalizeYaw(viewRef.current.yaw - previous.northYaw + northYaw),
        fov: 105,
      }
      viewRef.current = nextView
      setView(nextView)
    }
    previousRoomRef.current = { roomId, northYaw }
  }, [roomId, northYaw])

  useEffect(() => {
    setYawInput(view.yaw.toFixed(1))
    setPitchInput(view.pitch.toFixed(1))
  }, [view.yaw, view.pitch])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const handleWheel = (event: WheelEvent) => {
      event.preventDefault()
      const next = {
        ...viewRef.current,
        fov: Math.max(42, Math.min(105, viewRef.current.fov + Math.sign(event.deltaY) * 4)),
      }
      viewRef.current = next
      setView(next)
    }
    canvas.addEventListener('wheel', handleWheel, { passive: false })
    return () => canvas.removeEventListener('wheel', handleWheel)
  }, [])

  useEffect(() => {
    if (!import.meta.env.DEV || projection !== 'dual-fisheye' || !src) return
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target
      if (
        !event.ctrlKey &&
        !event.altKey &&
        !event.metaKey &&
        event.key.toLowerCase() === 't' &&
        !(target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)))
      ) {
        event.preventDefault()
        setDebugOpen(true)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [projection, src])

  useEffect(() => setDebugOpen(false), [roomId])

  const renderedHotspots = useMemo(() => {
    const byId = new Map(hotspots.map(hotspot => [hotspot.id, { hotspot, debug: false }]))
    const roomDebugHotspots = [...savedDebugHotspots, ...recentDebugHotspots]
      .filter(entry => entry.roomId === roomId)
    for (const { hotspot } of roomDebugHotspots) {
      byId.set(hotspot.id, { hotspot, debug: true })
    }
    return [...byId.values()]
  }, [hotspots, recentDebugHotspots, roomId])

  const updateView = (next: ViewState) => {
    viewRef.current = next
    setView(next)
  }

  const applyManualDirection = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const yaw = Number(yawInput)
    const pitch = Number(pitchInput)
    if (
      !yawInput.trim() ||
      !pitchInput.trim() ||
      !Number.isFinite(yaw) ||
      !Number.isFinite(pitch) ||
      pitch < -85 ||
      pitch > 85
    ) {
      setDirectionInputError('Enter a valid yaw and a pitch between -85° and 85°.')
      return
    }

    updateView({ ...viewRef.current, yaw: normalizeYaw(yaw), pitch })
    setDirectionInputError('')
  }

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, moved: false }
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const dx = event.clientX - drag.x
    const dy = event.clientY - drag.y
    drag.x = event.clientX
    drag.y = event.clientY
    if (Math.abs(dx) + Math.abs(dy) > 1) drag.moved = true
    const rect = event.currentTarget.getBoundingClientRect()
    updateView({
      ...viewRef.current,
      yaw: viewRef.current.yaw - dx / rect.width * viewRef.current.fov * rect.width / rect.height,
      pitch: Math.max(-85, Math.min(85, viewRef.current.pitch + dy / rect.height * viewRef.current.fov)),
    })
  }

  const hotspotYaw = normalizeYaw(view.yaw)

  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      {src && projection === 'dual-fisheye' ? (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full cursor-grab touch-none active:cursor-grabbing"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={event => {
            if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null
          }}
          onPointerCancel={() => { dragRef.current = null }}
          aria-label="360-degree panorama. Drag to look around and scroll to zoom."
        />
      ) : src ? (
        <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <div className="absolute inset-0 grid place-items-center px-8 text-center text-sm text-white/70">
          No 360° panorama is configured for this viewpoint yet.
        </div>
      )}

      {loading && !error && src && projection === 'dual-fisheye' && (
        <div className="absolute inset-0 grid place-items-center text-sm text-white/75">Loading 360° panorama…</div>
      )}

      {error && (
        <div role="alert" className="absolute inset-x-5 top-24 z-10 mx-auto max-w-xl rounded-xl border border-red-300/30 bg-red-950/80 px-4 py-3 text-sm text-red-100">
          {error}
        </div>
      )}

      {renderedHotspots.map(({ hotspot, debug }) => {
        const position = hotspotPosition(hotspot, view, canvasSize.width, canvasSize.height)
        return position ? (
          <button
            key={hotspot.id}
            type="button"
            className={`absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full border px-3 py-2 text-xs font-semibold text-white shadow-lg transition-transform hover:scale-105 ${
              debug ? 'border-amber-100 bg-amber-500/95' : 'border-white/70 bg-sky-500/90'
            }`}
            style={{ left: position.x, top: position.y }}
            onClick={() => onNavigate(hotspot.targetRoomId)}
          >
            <span aria-hidden="true" className="mr-1.5">➜</span>{hotspot.label}
          </button>
        ) : null
      })}

      {src && projection === 'dual-fisheye' && !error && (
        <div className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full border border-white/10 bg-slate-950/65 px-4 py-2 text-xs text-white/80 backdrop-blur">
          Drag to look around · Scroll to zoom
        </div>
      )}
      {src && projection === 'dual-fisheye' && !error && (
        <div className="absolute bottom-16 right-5 rounded-xl border border-white/10 bg-slate-950/75 px-3 py-2 text-xs text-white/85 backdrop-blur">
          <div className="font-semibold text-white">Viewing direction</div>
          <code className="mt-1 block">roomId: {roomId}</code>
          <form className="mt-1 flex items-center gap-2 font-mono text-[10px]" onSubmit={applyManualDirection}>
            <label className="flex items-center gap-1">
              <span>yaw:</span>
              <input
                aria-label="Yaw"
                type="number"
                step="0.1"
                value={yawInput}
                onChange={event => setYawInput(event.target.value)}
                className="w-14 rounded bg-slate-900 px-1 py-0.5 text-right text-xs text-white focus:outline-none focus:ring-1 focus:ring-sky-300"
              />
              <span>°</span>
            </label>
            <label className="flex items-center gap-1">
              <span>pitch:</span>
              <input
                aria-label="Pitch"
                type="number"
                min="-85"
                max="85"
                step="0.1"
                value={pitchInput}
                onChange={event => setPitchInput(event.target.value)}
                className="w-14 rounded bg-slate-900 px-1 py-0.5 text-right text-xs text-white focus:outline-none focus:ring-1 focus:ring-sky-300"
              />
              <span>°</span>
            </label>
            <button type="submit" className="rounded border border-white/15 bg-white/10 px-2 py-1 text-[10px] hover:bg-white/15">
              Apply
            </button>
          </form>
          {directionInputError && <p role="alert" className="mt-1 text-[10px] text-red-200">{directionInputError}</p>}
          <div className="mt-1 text-[10px] text-white/60">Enter angles or drag to look around</div>
          <code className="mt-1 block">north yaw: {northYaw.toFixed(1)}°</code>
          <button
            type="button"
            className="mt-2 w-full rounded-md border border-white/15 bg-white/10 px-2 py-1.5 text-[10px] font-semibold text-white hover:bg-white/15"
            onClick={() => onNorthYawChange(hotspotYaw)}
          >
            Set current view as North
          </button>
          <div className="mt-1 text-[9px] text-white/50">Saved for this room in this browser</div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              className="rounded-md border border-white/15 bg-white/10 px-2 py-1.5 text-[10px] font-semibold text-white hover:bg-white/15"
              onClick={onExportNorthYawCalibrations}
            >
              Export calibrations
            </button>
            <button
              type="button"
              className="rounded-md border border-white/15 bg-white/10 px-2 py-1.5 text-[10px] font-semibold text-white hover:bg-white/15"
              onClick={() => northYawFileInputRef.current?.click()}
            >
              Import file
            </button>
            <input
              ref={northYawFileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={event => {
                const file = event.currentTarget.files?.[0]
                event.currentTarget.value = ''
                if (file) void onImportNorthYawCalibrations(file)
              }}
            />
          </div>
          {northYawFileStatus.message && (
            <p
              role={northYawFileStatus.error ? 'alert' : 'status'}
              className={`mt-1 text-[9px] ${northYawFileStatus.error ? 'text-red-200' : 'text-white/70'}`}
            >
              {northYawFileStatus.message}
            </p>
          )}
        </div>
      )}
      {import.meta.env.DEV && HotspotDebug && src && projection === 'dual-fisheye' && (
        <>
          <button
            type="button"
            onClick={() => setDebugOpen(true)}
            className="absolute bottom-5 right-5 z-20 rounded-lg border border-white/15 bg-slate-950/85 px-3 py-2 text-xs text-white shadow-lg hover:bg-slate-800"
          >
            Add hotspot <span className="text-white/50">(T)</span>
          </button>
          <HotspotDebug
            open={debugOpen}
            roomId={roomId}
            yaw={hotspotYaw}
            pitch={view.pitch}
            onClose={() => setDebugOpen(false)}
            onSaved={hotspot => setRecentDebugHotspots(entries => [...entries, { roomId, hotspot }])}
          />
        </>
      )}
    </div>
  )
}
