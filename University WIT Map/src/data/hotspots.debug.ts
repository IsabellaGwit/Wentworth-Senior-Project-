import type { PanoramaHotspot } from './campus'

interface DebugHotspotEntry {
  roomId: string
  hotspot: PanoramaHotspot
}

// Copy each nested hotspot object into its room's panoramaHotspots array in campus.ts.
export const debugHotspots: DebugHotspotEntry[] = [
  {
    //a
  },
]
