import { useState } from 'react'
import MapView from './components/MapView'
import FloorPlan from './components/FloorPlan'
import StreetView from './components/StreetView'
import type { CampusLocation, Floor, Room } from './data/campus'

type AppView = 'map' | 'floorplan' | 'streetview'

export default function App() {
  const [view, setView] = useState<AppView>('map')
  const [activeBuilding, setActiveBuilding] = useState<CampusLocation | null>(null)
  const [activeFloor, setActiveFloor] = useState<Floor | null>(null)
  const [activeRoom, setActiveRoom] = useState<Room | null>(null)
  const [initialFloorId, setInitialFloorId] = useState<string | undefined>()

  const goToFloorPlan = (building: CampusLocation, floorId?: string) => {
    setActiveBuilding(building)
    setInitialFloorId(floorId ?? building.floors[0].id)
    setActiveRoom(null)
    setView('floorplan')
  }

  const goToStreetView = (room: Room, floor: Floor) => {
    setActiveFloor(floor)
    setActiveRoom(room)
    setView('streetview')
  }

  if (view === 'streetview' && activeBuilding && activeFloor && activeRoom) {
    return (
      <StreetView
        building={activeBuilding}
        floor={activeFloor}
        room={activeRoom}
        onBack={() => { setActiveRoom(null); setView('floorplan') }}
      />
    )
  }

  if (view === 'floorplan' && activeBuilding) {
    return (
      <FloorPlan
        location={activeBuilding}
        initialFloorId={initialFloorId}
        onEnterRoom={goToStreetView}
        onBack={() => { setActiveBuilding(null); setView('map') }}
      />
    )
  }

  return (
    <MapView onViewFloorPlan={goToFloorPlan} />
  )
}
