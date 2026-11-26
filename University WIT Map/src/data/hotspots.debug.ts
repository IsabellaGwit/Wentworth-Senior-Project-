import type { PanoramaHotspot } from './campus'

interface DebugHotspotEntry {
  roomId: string
  hotspot: PanoramaHotspot
}

// Copy each nested hotspot object into its room's panoramaHotspots array in campus.ts.
export const debugHotspots: DebugHotspotEntry[] = [
  {
    roomId: 'dobbs-3-310',
    hotspot: { id: "dobbs-310-to-hallway", label: "Hallway", targetRoomId: "dobbs-3-310-hallway", yaw: -151.7, pitch: -0.4 },
  },
]
