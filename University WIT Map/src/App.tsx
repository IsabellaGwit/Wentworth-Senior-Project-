import { useEffect, useState } from 'react'
import MapView, { type ThemeMode } from './components/MapView'
import FloorPlan from './components/FloorPlan'
import StreetView from './components/StreetView'
import { CAMPUS, type CampusLocation, type Floor, type FloorConnection, type Room } from './data/campus'

type AppRoute =
  | { view: 'map'; selectedLocationId: string | null }
  | { view: 'floorplan'; locationId: string; floorId: string }
  | { view: 'streetview'; locationId: string; floorId: string; roomId: string; room?: Room }

const THEME_STORAGE_KEY = 'wentworth-map-theme'

function toSlug(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function locationPath(location: CampusLocation) {
  return `/${toSlug(location.name)}`
}

function floorPath(location: CampusLocation, floor: Floor) {
  return `${locationPath(location)}/${toSlug(floor.label)}`
}

function resolveRoute(pathname: string): AppRoute | null {
  const segments = pathname.split('/').filter(Boolean)
  if (segments.length === 0) return { view: 'map', selectedLocationId: null }

  const location = CAMPUS.find(candidate => toSlug(candidate.name) === segments[0])
  if (!location) return null
  if (segments.length === 1) return { view: 'map', selectedLocationId: location.id }

  const floor = location.floors.find(candidate => toSlug(candidate.label) === segments[1])
  if (!floor || segments.length > 2) return null
  return { view: 'floorplan', locationId: location.id, floorId: floor.id }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => resolveRoute(window.location.pathname) ?? { view: 'map', selectedLocationId: null })
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => window.localStorage.getItem(THEME_STORAGE_KEY) === 'light' ? 'light' : 'dark')
  const [sidePanelOpen, setSidePanelOpen] = useState(() => !window.matchMedia('(max-width: 639px)').matches)

  useEffect(() => {
    window.localStorage.setItem(THEME_STORAGE_KEY, themeMode)
  }, [themeMode])

  useEffect(() => {
    const handlePopState = () => {
      const nextRoute = resolveRoute(window.location.pathname)
      if (nextRoute) {
        setRoute(nextRoute)
      } else {
        window.history.replaceState(null, '', '/')
        setRoute({ view: 'map', selectedLocationId: null })
      }
    }

    if (!resolveRoute(window.location.pathname)) window.history.replaceState(null, '', '/')
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const selectLocation = (location: CampusLocation | null) => {
    if (location) {
      window.history.pushState(null, '', locationPath(location))
      setRoute({ view: 'map', selectedLocationId: location.id })
    } else {
      window.history.replaceState(null, '', '/')
      setRoute({ view: 'map', selectedLocationId: null })
    }
  }

  const goToFloorPlan = (location: CampusLocation, floorId?: string) => {
    const floor = location.floors.find(candidate => candidate.id === floorId) ?? location.floors[0]
    window.history.pushState(null, '', floorPath(location, floor))
    setRoute({ view: 'floorplan', locationId: location.id, floorId: floor.id })
  }

  const navigateToFloorConnection = (connection: FloorConnection) => {
    const targetLocation = CAMPUS.find(candidate => candidate.id === connection.targetLocationId)
    const targetFloor = targetLocation?.floors.find(candidate => candidate.id === connection.targetFloorId)
    if (!targetLocation || !targetFloor) {
      console.error(`Invalid floor connection target: ${connection.targetLocationId}/${connection.targetFloorId}`)
      return
    }
    goToFloorPlan(targetLocation, targetFloor.id)
  }

  const changeFloor = (floor: Floor) => {
    if (route.view !== 'floorplan') return
    const location = CAMPUS.find(candidate => candidate.id === route.locationId)
    if (!location) return
    window.history.replaceState(null, '', floorPath(location, floor))
    setRoute({ view: 'floorplan', locationId: location.id, floorId: floor.id })
  }

  const goToStreetView = (room: Room, floor: Floor) => {
    if (route.view !== 'floorplan') return
    setRoute({ view: 'streetview', locationId: route.locationId, floorId: floor.id, roomId: room.id, room })
  }

  const navigateToStreetViewRoom = (roomId: string) => {
    for (const location of CAMPUS) {
      for (const floor of location.floors) {
        const room = floor.rooms.find(candidate => candidate.id === roomId && candidate.panorama)
        if (!room) continue
        window.history.replaceState(null, '', floorPath(location, floor))
        setRoute({ view: 'streetview', locationId: location.id, floorId: floor.id, roomId: room.id, room })
        return
      }
    }
    console.error(`Invalid panorama hotspot target: ${roomId}`)
  }

  if (route.view === 'streetview') {
    const location = CAMPUS.find(candidate => candidate.id === route.locationId)
    const floor = location?.floors.find(candidate => candidate.id === route.floorId)
    const room = route.room?.id === route.roomId
      ? route.room
      : floor?.rooms.find(candidate => candidate.id === route.roomId)
    if (location && floor && room) {
      return (
        <StreetView
          building={location}
          floor={floor}
          room={room}
          sidePanelOpen={sidePanelOpen}
          onSidePanelOpenChange={setSidePanelOpen}
          onBack={() => setRoute({ view: 'floorplan', locationId: location.id, floorId: floor.id })}
          onNavigateToRoom={navigateToStreetViewRoom}
        />
      )
    }
  }

  if (route.view === 'floorplan') {
    const location = CAMPUS.find(candidate => candidate.id === route.locationId)
    if (location) {
      return (
        <FloorPlan
          location={location}
          initialFloorId={route.floorId}
          themeMode={themeMode}
          sidePanelOpen={sidePanelOpen}
          onSidePanelOpenChange={setSidePanelOpen}
          onEnterRoom={goToStreetView}
          onFloorChange={changeFloor}
          onNavigateToFloor={navigateToFloorConnection}
          onViewFloorPlan={goToFloorPlan}
          onBack={() => {
            window.history.replaceState(null, '', locationPath(location))
            setRoute({ view: 'map', selectedLocationId: location.id })
          }}
        />
      )
    }
  }

  return (
    <MapView
      selectedLocationId={route.view === 'map' ? route.selectedLocationId : null}
      onSelectLocation={selectLocation}
      onViewFloorPlan={goToFloorPlan}
      themeMode={themeMode}
      onThemeModeChange={setThemeMode}
      sidePanelOpen={sidePanelOpen}
      onSidePanelOpenChange={setSidePanelOpen}
    />
  )
}
