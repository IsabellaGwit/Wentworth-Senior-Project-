// Dobbs Hall 2nd Floor
import dobbs202Panorama from '../assets/floor-plans/dobbs-hall/panorama/classrooms/Dobbs201.jpg?url'

// DobbsHall 3rd Floor
import dobbs306Panorama from '../assets/floor-plans/dobbs-hall/panorama/classrooms/Dobbs306.JPG?url'
import dobbs307Panorama from '../assets/floor-plans/dobbs-hall/panorama/classrooms/Dobbs307.JPG?url'
import dobbs308Panorama from '../assets/floor-plans/dobbs-hall/panorama/classrooms/Dobbs308.JPG?url'
import dobbs310Panorama from '../assets/floor-plans/dobbs-hall/panorama/classrooms/Dobbs310.JPG?url'
import dobbs306HallwayPanorama from '../assets/floor-plans/dobbs-hall/panorama/hallways/360_0097.JPG?url'
import dobbs306HallwayStartPanorama from '../assets/floor-plans/dobbs-hall/panorama/hallways/360_0095.JPG?url'
import dobbs307HallwayPanorama from '../assets/floor-plans/dobbs-hall/panorama/hallways/360_0098.JPG?url'
import dobbsCornerHallwayPanorama from '../assets/floor-plans/dobbs-hall/panorama/hallways/360_0099.JPG?url'
import dobbs310HallwayPanorama from '../assets/floor-plans/dobbs-hall/panorama/hallways/360_0101.JPG?url'
import dobbs302Panorama from '../assets/floor-plans/dobbs-hall/panorama/classrooms/Dobbs302.JPG?url'
import dobbs302HallwayPanorama from '../assets/floor-plans/dobbs-hall/panorama/hallways/Dobbs302Hallway.JPG?url'

// DobbsHall 4th Floor
import dobbs400HallwayPanorama from '../assets/floor-plans/dobbs-hall/panorama/hallways/Dobbs400Hallway.JPG?url'

// Williston 2nd Floor
import williston200HallwayPanorama from '../assets/floor-plans/williston-hall/panorama/hallways/wst-2-hallway.JPG?url'
import williston201Panorama from '../assets/floor-plans/williston-hall/panorama/classrooms/wst-2-201.JPG?url'

// Williston 3rd Floor
import willistonInstitutionalPanorama from '../assets/floor-plans/williston-hall/panorama/classrooms/wst-3-inst.JPG?url'
import willistonFinancePanorama from '../assets/floor-plans/williston-hall/panorama/classrooms/wst-3-fiance.JPG?url'
import willistonHallFloor3Panorama from '../assets/floor-plans/williston-hall/panorama/hallways/wst-3-hallway.JPG?url'

// Wentworth Hall 3rd Floor
import wentworthHallFloor3_096 from '../assets/floor-plans/wentworth-hall/panorama/hallways/360_0096.JPG?url'
import wentworthHallFloor3_102 from '../assets/floor-plans/wentworth-hall/panorama/hallways/360_0102.JPG?url'
import wentworthHallFloor3_104 from '../assets/floor-plans/wentworth-hall/panorama/hallways/360_0104.JPG?url'
import wentworthHallFloor3_105 from '../assets/floor-plans/wentworth-hall/panorama/hallways/360_0105.JPG?url'
import wentworthHallFloor3_106 from '../assets/floor-plans/wentworth-hall/panorama/hallways/360_0106.JPG?url'
import wentworthHallFloor3_107 from '../assets/floor-plans/wentworth-hall/panorama/hallways/360_0107.JPG?url'
import wentworthHallFloor3_108 from '../assets/floor-plans/wentworth-hall/panorama/hallways/360_0108.JPG?url'
import wentworthHallFloor3_109 from '../assets/floor-plans/wentworth-hall/panorama/hallways/360_0109.JPG?url'
import wentworthHallFloor3_110 from '../assets/floor-plans/wentworth-hall/panorama/hallways/360_0110.JPG?url'


export type Direction = 'N' | 'E' | 'S' | 'W'
export type Category = 'academic' | 'dining' | 'library' | 'sports' | 'admin' | 'outdoors' | 'fields' | 'parking'
export type RoomType = 'lobby' | 'classroom' | 'lab' | 'dining' | 'study' | 'office' | 'hallway' | 'bathroom' | 'stairwell' | 'lounge' | 'storage' | 'pool' | 'arena'

export const TURN_RIGHT: Record<Direction, Direction> = { N: 'E', E: 'S', S: 'W', W: 'N' }
export const TURN_LEFT:  Record<Direction, Direction> = { N: 'W', W: 'S', S: 'E', E: 'N' }
export const DIR_ARROW: Record<Direction, string> = { N: '↑', E: '→', S: '↓', W: '←' }
export const DIR_LABEL: Record<Direction, string> = { N: 'North', E: 'East', S: 'South', W: 'West' }

export const CAT_STYLE: Record<Category, { color: string; dim: string; label: string }> = {
  academic:  { color: '#4f9cf9', dim: '#0f2040', label: 'Academic'  },
  dining:    { color: '#f97316', dim: '#3a1600', label: 'Dining'    },
  library:   { color: '#a855f7', dim: '#250f40', label: 'Library'   },
  sports:    { color: '#22d3ee', dim: '#052530', label: 'Sports'    },
  admin:     { color: '#fbbf24', dim: '#2a1e00', label: 'Admin'     },
  outdoors:  { color: '#4ade80', dim: '#062210', label: 'Outdoors'  },
  fields:    { color: '#79A684', dim: '#062210', label: 'Fields'    },
  parking:    { color: '#B0A5A4', dim: '#062210', label: 'Parking'   },
}

export interface Room {
  id: string
  name: string
  type: RoomType
  x: number; y: number; w: number; h: number
  hasStreetView: boolean
  panorama?: string
  panoramaNorthYaw?: number
  panoramaHotspots?: PanoramaHotspot[]
  photos?: Record<Direction, string>
  description?: string
}

export interface PanoramaHotspot {
  id: string
  label: string
  targetRoomId: string
  yaw: number
  pitch: number
}

export interface FloorConnection {
  id: string
  label: string
  x: number
  y: number
  targetLocationId: string
  targetFloorId: string
}

export interface Floor {
  id: string
  label: string
  rooms: Room[]
  connections?: FloorConnection[]
  connectionCoordinateSize?: { width: number; height: number }
}

export interface CampusLocation {
  id: string
  name: string
  short: string
  category: Category
  building: string
  description: string
  hours: string
  amenities: string[]
  mx: number; my: number; mw: number; mh: number
  neighbors: Partial<Record<Direction, string>>
  photos: Record<Direction, string>
  floors: Floor[]
}

const img = (id: string) =>
  `https://images.unsplash.com/${id}?w=1800&h=1000&fit=crop&auto=format&q=80`

// Photo pool by room type
const P = {
  library:  img('photo-1507842217343-583bb7270b66'),
  hallway:  img('photo-1541178735493-479c1a27ed24'),
  lecture:  img('photo-1580582932707-520aed937b7b'),
  lab:      img('photo-1532094349884-32a9a71bf4bb'),
  dining:   img('photo-1567521464027-f127ff144326'),
  sports:   img('photo-1571019613454-1cb2f99b2d8b'),
  office:   img('photo-1486325212027-8081e485255e'),
  cafe:     img('photo-1521017432531-fbd92d768814'),
  lounge:   img('photo-1497366754035-f200968a6e72'),
  outdoors: img('photo-1562774053-701939374585'),
}

const p4 = (url: string): Record<Direction, string> => ({ N: url, E: url, S: url, W: url })

// Room builder helper
const rm = (
  id: string, name: string, type: RoomType,
  x: number, y: number, w: number, h: number,
  sv: boolean, photoKey?: keyof typeof P, description?: string
): Room => ({
  id, name, type, x, y, w, h,
  hasStreetView: sv,
  photos: sv && photoKey ? p4(P[photoKey]) : undefined,
  description,
})

// Standard canvas 720×480, horizontal corridor at y=205, h=35
// Stairwells: left (0,0,30,480), right (690,0,30,480)
// Upper rooms: 30,0 to 690,205 — 3 slots of 220×205 each (x=30,250,470)
// Lower rooms: 30,240 to 690,480 — 3 slots of 220×240 each

const STAIR_L: Room = rm('stair-l','Stairwell','stairwell', 0,0,30,480, false)
const STAIR_R: Room = rm('stair-r','Stairwell','stairwell', 690,0,30,480, false)
const CORRIDOR = (id: string): Room => rm(id,'Corridor','hallway', 0,205,720,35, false)

const simpleCampusLocation = (
  id: string,
  name: string,
  short: string,
  category: Category,
  floors: Floor[] = [{
    id: `${id}-g`,
    label: 'Ground Floor',
    rooms: [],
  }],
): CampusLocation => {
  const photoKey: keyof typeof P =
    category === 'dining' ? 'dining' :
    category === 'academic' ? 'lecture' :
    category === 'sports' ? 'sports' :
    'office'

  return {
    id,
    name,
    short,
    category,
    building: 'Wentworth Campus',
    description: `Floor plans and room details for ${name} have not been added yet.`,
    hours: 'Mon–Fri 7 am – 10 pm · Weekend hours vary',
    amenities: ['Campus Access', 'Study & Work Areas', 'Accessible Entrance'],
    mx: 0, my: 0, mw: 0, mh: 0,
    neighbors: {},
    photos: p4(P[photoKey]),
    floors,
  }
}

export const CAMPUS: CampusLocation[] = [
  // ─────────────────────────────────────────────────────────── LIBRARY
  {
    id: 'library', name: 'Willson Hall', short: 'Willson',
    category: 'academic', building: 'Wentworth Campus',
    description: 'A building containing a handful of classes and faculty offices, as well as a constantly full unisex bathroom.',
    hours: 'Mon–Thu 7 am – 2 am · Fri 7 am – 10 pm · Sat–Sun 9 am – 10 pm',
    amenities: ['classrooms','faculty offices', 'unisex bathroom'],
    mx: 55, my: 55, mw: 165, mh: 110,
    neighbors: { E: 'main-hall', S: 'watson' },
    photos: { N: P.library, E: P.hallway, S: P.hallway, W: P.library },
    floors: [
      {
        id: 'lib-1', label: 'Floor 1',
        rooms: [
        ],
      },
      {
        id: 'lib-2', label: 'Floor 2',
        rooms: [
        
        ],
      },
      
    ],
  },

  // ─────────────────────────────────────────────────────── MAIN HALL
  {
    id: 'main-hall', name: 'Wentworth Hall', short: 'Wentworth',
    category: 'academic', building: 'Wentworth Campus',
    description: 'The historic heart of campus. Home to the College of Arts & Sciences with 40 lecture halls, faculty offices, and the main auditorium.',
    hours: 'Mon–Fri 7 am – 10 pm · Sat 8 am – 6 pm · Sun Closed',
    amenities: ['Lecture Halls','Main Auditorium','Seminar Rooms','Faculty Offices','Student Lounge'],
    mx: 305, my: 45, mw: 205, mh: 130,
    neighbors: { W: 'library', E: 'science', S: 'ruben' },
    photos: { N: P.lecture, E: P.hallway, S: P.lecture, W: P.hallway },
    floors: [
      {
        id: 'mh-g', label: 'Ground Floor',
        rooms: [
          STAIR_L, STAIR_R, CORRIDOR('mh-g-hall'),
          rm('mh-g-lobby',   'Main Lobby',        'lobby',   30, 0,220,205, true,  'hallway',  'Grand central lobby with university crest mosaic floor.'),
          rm('mh-g-lh101',   'Lecture Hall 101',  'classroom',250, 0,440,205, true, 'lecture',  '400-seat tiered lecture hall with full AV and live-stream capability.'),
          rm('mh-g-lounge',  'Student Lounge',    'lounge',  30,240,220,240, true,  'lounge',   'Open student gathering space with seating and vending.'),
          rm('mh-g-lh102',   'Lecture Hall 102',  'classroom',250,240,220,240, true, 'lecture', '120-seat lecture hall with whiteboard and projector.'),
          rm('mh-g-admin',   'Building Admin',    'office',  470,240,110,240, false),
          rm('mh-g-bath',    'Restrooms',         'bathroom', 580,240,110,240, false),
        ],
      },
      {
        id: 'mh-1', label: 'Floor 1',
        connectionCoordinateSize: { width: 720, height: 480 },
        connections: [
          { 
          id: 'wentworth-1-to-williston-1',
          label: 'Williston Floor 1',
          x: 82.0,
          y: 270.0,
          targetLocationId: 'admin',
          targetFloorId: 'wst-1',
          },
          { 
          id: 'wentworth-1-to-dobbs-1',
          label: 'Dobbs Floor 1',
          x: 642.0,
          y: 270.0,
          targetLocationId: 'dobbs-hall',
          targetFloorId: 'dobbs-1',
          },
          { 
          id: 'wentworth-1-to-wentworth-2-west',
          label: 'Wentworth Floor 2',
          x: 205.0,
          y: 330.0,
          targetLocationId: 'main-hall',
          targetFloorId: 'mh-2',
          },
          { 
          id: 'wentworth-1-to-wentworth-2-east',
          label: 'Wentworth Floor 2',
          x: 495.0,
          y: 330.0,
          targetLocationId: 'main-hall',
          targetFloorId: 'mh-2',
          },
        ],
        rooms: [
        ],
      },
      {
        id: 'mh-2', label: 'Floor 2',
        connections: [
        {
          id: 'wentworth-2-to-dobbs-2',
          label: 'Dobbs Floor 2',
          x: 695.5,
          y: 210.5,
          targetLocationId: 'dobbs-hall',
          targetFloorId: 'dobbs-2',
        },
        {
          id: 'wentworth-2-to-williston-2',
          label: 'Williston Floor 2',
          x: 33.7,
          y: 210.5,
          targetLocationId: 'admin',
          targetFloorId: 'wst-2',
        },
      ],
        rooms: [
          
        ],
      },
      {
        id: 'mh-3', label: 'Floor 3',
        connections: [
        {
          id: 'wentworth-3-to-dobbs-3',
          label: 'Dobbs Floor 3',
          x: 695.5,
          y: 210.5,
          targetLocationId: 'dobbs-hall',
          targetFloorId: 'dobbs-3',
        },
        {
          id: 'wentworth-3-to-williston-3',
          label: 'Williston Floor 3',
          x: 33.7,
          y: 210.5,
          targetLocationId: 'admin',
          targetFloorId: 'wst-3',
        },
      ],
        rooms: [
         {
          ...rm('wentworth-3-from-dobbs-3', 'Wentworth Hall Floor 3 Hallway', 'hallway', 0,0,0,0, true),
          panorama: wentworthHallFloor3_096,
          panoramaHotspots: [
            { id: 'wentw-3-hallway-to-dobbs-302-hallway', label: 'Dobbs 3 Hallway', targetRoomId: 'dobbs-3-hallway-start', yaw: 159.3, pitch: -0.0 },
            { id: 'wentw-3-096-to-102', label: 'Hallway', targetRoomId: 'wentworth-3-102', yaw: 68.6, pitch: 0.0},
            { id: 'wentw-3-096-to-dobbs-302-hallway', label: 'Dobbs Floor 3', targetRoomId: 'dobbs-3-302-hallway', yaw: -99.1, pitch: -10.2},
          ],
        },

        {
          ...rm('wentworth-3-102', 'Wentworth Hall', 'hallway', 0,0,0,0, true),
          panorama: wentworthHallFloor3_102,
          panoramaHotspots: [
            { id: 'went-3-102-to-104', label: 'Hallway', targetRoomId: 'wentworth-3-104', yaw: 174.3, pitch: -0.7},
            { id: 'went-3-102-to-096', label: 'Hallway', targetRoomId: 'wentworth-3-from-dobbs-3', yaw: -4.0, pitch: 0.0},
          ],
        },

        {
          ...rm('wentworth-3-104', 'Wentworth Hall', 'hallway', 0,0,0,0, true),
          panorama: wentworthHallFloor3_104,
          panoramaHotspots: [
            { id: 'went-3-104-to-105', label: 'Hallway', targetRoomId: 'wentworth-3-105', yaw: -22.4, pitch: -0.2},
            { id: 'went-3-104-to-102', label: 'Hallway', targetRoomId: 'wentworth-3-102', yaw: 158.3, pitch: -0.7},
          ],
        },

        {
          ...rm('wentworth-3-105', 'Wentworth Hall', 'hallway', 0,0,0,0, true),
          panorama: wentworthHallFloor3_105,
          panoramaHotspots: [
            { id: 'went-3-105-to-104', label: 'Hallway', targetRoomId: 'wentworth-3-104', yaw: 155.9, pitch: 0.2},
            { id: 'went-3-105-to-106', label: 'Hallway', targetRoomId: 'wentworth-3-106', yaw: -25.1, pitch: 0.2},
          ],
        },

        {
          ...rm('wentworth-3-106', 'Wentworth Hall', 'hallway', 0,0,0,0, true),
          panorama: wentworthHallFloor3_106,
          panoramaHotspots: [
            { id: 'went-3-106-to-107', label: "Hallway", targetRoomId: 'wentworth-3-107', yaw: 88.9, pitch: 1.5},
            { id: 'went-3-106-to-105', label: "Hallway", targetRoomId: 'wentworth-3-105', yaw: -91.1, pitch: -1.3}
          ],
        },

        {
          ...rm('wentworth-3-107', 'Wentworth Hall', 'hallway', 0,0,0,0, true),
          panorama: wentworthHallFloor3_107,
          panoramaHotspots: [
            { id: 'went-3-107-to-106', label: 'Hallway', targetRoomId: 'wentworth-3-106', yaw: 156.1 , pitch: 0.2 },
            { id: 'went-3-107-to-109', label: 'Hallway', targetRoomId: 'wentworth-3-109', yaw: -25.3, pitch: -0.3}
          ],
        },

        {
          ...rm('wentworth-3-109', 'Wentworth Hall', 'hallway', 0,0,0,0, true),
          panorama: wentworthHallFloor3_109,
          panoramaHotspots: [
            { id: 'went-3-109-to-107', label: 'Hallway', targetRoomId: 'wentworth-3-107', yaw: -88.0, pitch: -0.8},
            { id: 'went-3-109-to-wst-3-hallway', label: 'Hallway', targetRoomId: 'wst-3-hallway', yaw: 90.4, pitch: 1.0}
          ],
        },
        
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────────────── SCIENCE
  {
    id: 'science', name: 'Center for Engineering, Innovation & Sciences', short: 'CEIS',
    category: 'academic', building: 'Wentworth Campus',
    description: 'State-of-the-art STEM research facility with wet labs, particle physics suite, robotics workshop, and rooftop observatory.',
    hours: 'Mon–Fri 6 am – 11 pm · Sat 8 am – 8 pm · Sun 10 am – 6 pm',
    amenities: ['Research Labs','Clean Room','Robotics Lab','Observatory Deck','3D Fabrication'],
    mx: 595, my: 55, mw: 180, mh: 120,
    neighbors: { W: 'main-hall', S: 'sports' },
    photos: { N: P.lab, E: P.lab, S: P.hallway, W: P.hallway },
    floors: [
      {
        id: 'sci-g', label: 'Ground Floor',
        rooms: [
          STAIR_L, STAIR_R, CORRIDOR('sci-g-hall'),
          rm('sci-g-lobby',  'Atrium Lobby',     'lobby',     30, 0,220,205, true,  'hallway',  'Three-story glass atrium with the university\'s particle model installation.'),
          rm('sci-g-safety', 'Safety Equipment', 'storage',  250, 0,110,205, false),
          rm('sci-g-recep',  'Lab Reception',    'office',   360, 0,330,205, false),
          rm('sci-g-chem1',  'Chem Lab 001',     'lab',       30,240,330,240, true,  'lab',      'Introductory chemistry teaching lab with 30 individual benches.'),
          rm('sci-g-phys1',  'Physics Lab 001',  'lab',      360,240,330,240, true,  'lab',      'Optics and mechanics lab for undergraduate experiments.'),
        ],
      },
      {
        id: 'sci-1', label: 'Floor 1',
        rooms: [
          STAIR_L, STAIR_R, CORRIDOR('sci-1-hall'),
          rm('sci-1-bio',    'Biology Lab',      'lab',       30, 0,330,205, true,  'lab',       'Molecular biology and cell culture laboratory.'),
          rm('sci-1-clean',  'Clean Room',       'lab',      360, 0,330,205, false),
          rm('sci-1-robot',  'Robotics Lab',     'lab',       30,240,330,240, true,  'lab',       'Large-format robotics and automation workshop.'),
          rm('sci-1-fab',    '3D Fabrication',   'lab',      360,240,220,240, true,  'lab',       'Metal printing, laser cutting, and CNC fabrication.'),
          rm('sci-1-store',  'Materials Store',  'storage',  580,240,110,240, false),
        ],
      },
      {
        id: 'sci-roof', label: 'Roof / Observatory',
        rooms: [
          STAIR_L, STAIR_R,
          rm('sci-roof-obs', 'Observatory Deck', 'lab',       30, 0,660,480, true,  'outdoors',  'Rooftop observatory with two 24-inch reflecting telescopes open to students Fri–Sun nights.'),
        ],
      },
    ],
  },

  // ────────────────────────────────────────────────────── CAFETERIA
  {
    id: 'watson', name: 'Watson Hall', short: 'Watson',
    category: 'dining', building: 'Wentworth Campus',
    description: 'The main dining hall featuring 8 live cooking stations, international cuisines, an allergen-free kitchen, and an outdoor terrace.',
    hours: 'Daily 7 am – 10 pm · Late-Night Kitchen 10 pm – 1 am',
    amenities: ['8 Live Stations','International Cuisine','Salad & Grain Bar','Allergen-Free Zone','Outdoor Terrace'],
    mx: 55, my: 385, mw: 165, mh: 115,
    neighbors: { N: 'library', E: 'ruben' },
    photos: { N: P.dining, E: P.dining, S: P.outdoors, W: P.dining },
    floors: [
      {
        id: 'wat-g', label: 'Ground Floor',
        connections: [
          {
          id: 'watson-g-to-watson-1-left',
          label: 'Watson Floor 1',
          x: 623.0,
          y: 874.0,
          targetLocationId: 'watson',
          targetFloorId: 'wat-1',
        },
        {
          id: 'watson-g-to-watson-1-right',
          label: 'Watson Floor 1',
          x: 903.0,
          y: 874.0,
          targetLocationId: 'watson',
          targetFloorId: 'wat-1',
        },
        ],
        rooms: [],
      },
      {
        id: 'wat-1', label: 'First Floor',
        connections: [
        {
          id: 'watson-1-to-dobbs-1',
          label: 'Dobbs Floor 1',
          x: 143.0,
          y: 507.0,
          targetLocationId: 'dobbs-hall',
          targetFloorId: 'dobbs-1',
        },
        {
          id: 'watson-1-to-watson-g-right',
          label: 'Watson Floor Ground',
          x: 657.0,
          y: 589.0,
          targetLocationId: 'watson',
          targetFloorId: 'wat-g',
        },
        {
          id: 'watson-1-to-watson-g-right',
          label: 'Watson Floor Ground',
          x: 946.0,
          y: 589.0,
          targetLocationId: 'watson',
          targetFloorId: 'wat-g',
        },
        
      ],
        rooms: [
          
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────────── CAMPUS CENTER
  {
    id: 'ruben', name: 'Rubenstein Hall', short: 'Rubenstein',
    category: 'outdoors', building: 'Wentworth Campus',
    description: 'The social core of campus. Houses the student union, event spaces, bookstore, counseling center, and an open-air amphitheater.',
    hours: 'Mon–Fri 7 am – Midnight · Sat–Sun 9 am – Midnight',
    amenities: ['Student Union','Event Hall','Bookstore','Health & Counseling','Amphitheater'],
    mx: 310, my: 370, mw: 200, mh: 120,
    neighbors: { N: 'main-hall', W: 'watson', E: 'sports', S: 'admin' },
    photos: { N: P.outdoors, E: P.outdoors, S: P.outdoors, W: P.outdoors },
    floors: [
      {
        id: 'rb-g', label: 'Ground Floor',
        rooms: [
          STAIR_L, STAIR_R, CORRIDOR('cc-g-hall'),
          rm('cc-g-lobby',   'Central Atrium',   'lobby',     30, 0,220,205, true,  'hallway',  'Open atrium connecting all wings, with campus info kiosks.'),
          rm('cc-g-book',    'Bookstore',        'office',   250, 0,220,205, true,  'lounge',   'Full university bookstore with textbooks, apparel, and supplies.'),
          rm('cc-g-event',   'Event Hall',       'arena',    470, 0,220,205, true,  'lounge',   'Flexible event space hosting concerts, career fairs, and exhibitions.'),
          rm('cc-g-union',   'Student Union',    'lounge',    30,240,330,240, true,  'lounge',   'Main student union with game tables, lounge seating, and student org desks.'),
          rm('cc-g-health',  'Health Center',    'office',   360,240,220,240, false),
          rm('cc-g-counsel', 'Counseling',       'office',   580,240,110,240, false),
        ],
      },
      {
        id: 'rb-1', label: 'Floor 1',
        connections: [
          {
          id: 'rubenstein-1-to-williston-1',
          label: 'Williston Floor 1',
          x: 389.0,
          y: 85.0,
          targetLocationId: 'admin',
          targetFloorId: 'wst-1',
          },
          {
          id: 'rubenstein-1-to-rubenstein-2',
          label: 'Rubenstein Floor 2',
          x: 510.0,
          y: 791.0,
          targetLocationId: 'ruben',
          targetFloorId: 'rb-2',
          },
        ],
        rooms: [
          rm('rb-103',   'Rubenstein 103',     'classroom',     292, 262, 73, 73, false,  'lecture', 'Classroom located in Rubenstein 103.'),
          rm('rb-104',   'Rubenstein 104',     'classroom',     409, 104, 56, 64, false,  'lecture', 'Classroom located in Rubenstein 104.'),
        ],
      },
      {
        id: 'rb-2', label: 'Floor 2',
        connections: [
          {
          id: 'rubenstein-2-to-rubenstein-1',
          label: 'Rubenstein Floor 1',
          x: 500.0,
          y: 128.0,
          targetLocationId: 'ruben',
          targetFloorId: 'rb-1',
          },
        ],
        rooms: [
          STAIR_L, STAIR_R, CORRIDOR('cc-2-hall'),
          rm('cc-2-orgs',    'Student Org Offices','office',  30, 0,330,205, false),
        ],
      },
    ],
  },

  // ──────────────────────────────────────────────────────── SPORTS
  {
    id: 'sports', name: 'Tansey Gym & Nelson Recreation Center', short: 'Tansey Gym',
    category: 'sports', building: 'Wentworth Campus',
    description: 'Olympic-grade athletic facilities: indoor arena (8,000 seats), 50m competition pool, fitness center, climbing wall, and squash courts.',
    hours: 'Mon–Fri 6 am – 11 pm · Sat–Sun 7 am – 9 pm',
    amenities: ['Indoor Arena','Olympic Pool','Fitness Center','Climbing Wall','Squash Courts'],
    mx: 610, my: 368, mw: 175, mh: 125,
    neighbors: { N: 'science', W: 'ruben' },
    photos: { N: P.sports, E: P.sports, S: P.sports, W: P.sports },
    floors: [
      {
        id: 'sp-g', label: 'Ground Floor',
        rooms: [
          STAIR_L, STAIR_R, CORRIDOR('sp-g-hall'),
          rm('sp-g-lobby',   'Atrium Lobby',     'lobby',     30, 0,220,205, true,  'hallway',  'Sports complex entrance with team trophy displays and ticketing.'),
          rm('sp-g-shop',    'Pro Shop',         'office',   250, 0,220,205, false),
          rm('sp-g-lock1',   'Locker Room A',    'bathroom', 470, 0,220,205, false),
          rm('sp-g-fitness', 'Fitness Center',   'arena',     30,240,440,240, true,  'sports',   '10,000 sq ft fitness center with free weights, cardio machines, and group class studio.'),
          rm('sp-g-lock2',   'Locker Room B',    'bathroom', 470,240,220,240, false),
        ],
      },
      {
        id: 'sp-1', label: 'Floor 1',
        rooms: [
          STAIR_L, STAIR_R, CORRIDOR('sp-1-hall'),
          rm('sp-1-arena',   'Main Arena',       'arena',     30, 0,440,205, true,  'sports',   '8,000-seat multi-use indoor arena for Wentworth basketball and volleyball teams.'),
          rm('sp-1-court',   'Squash Courts',    'arena',    470, 0,220,205, true,  'sports',   '6 glass-backed squash courts available for student reservation.'),
          rm('sp-1-pool',    'Olympic Pool',     'pool',      30,240,440,240, true,  'sports',   '50m competition pool with 10 lanes. Hosts intercollegiate swim meets.'),
          rm('sp-1-climb',   'Climbing Wall',    'arena',    470,240,220,240, true,  'sports',   '40-foot indoor climbing wall with bouldering cave. All levels welcome.'),
        ],
      },
    ],
  },

  // ────────────────────────────────────────────────────────── ADMIN
  // DO NOT TRY TO CHANGE THE ID. IT BREAKS EVERYTHING!!!!!!!!
  // Idk why it's called admin when its only the ground floor that contains the admin offices, but don't change it. It will break the map!!
  // UPDATE: IF YOU CHANGE THE ID, YOU'LL HAVE TO CHANGE THE NEIGHBORS SECTION TOO; MIGHT BE BETTER TO JUST REMOVE IT!!
  {
    id: 'admin', name: 'Williston Hall', short: 'Williston',
    category: 'admin', building: 'Wentworth Campus',
    description: 'The administrative hub: Registrar, Financial Aid, Dean\'s offices, and the historic President\'s Hall dating back to 1892.',
    hours: 'Mon–Fri 8 am – 5 pm · Sat–Sun Closed',
    amenities: ['Registrar','Financial Aid','Dean\'s Office','President\'s Hall','IT Help Desk'],
    mx: 310, my: 507, mw: 200, mh: 85,
    neighbors: { N: 'ruben' },
    photos: { N: P.office, E: P.office, S: P.hallway, W: P.hallway },
    floors: [
      {
        id: 'adm-g', label: 'Ground Floor',
        rooms: [
          STAIR_L, STAIR_R, CORRIDOR('adm-g-hall'),
          rm('adm-g-lobby',  'Reception Lobby',  'lobby',     30, 0,220,205, true,  'office',   'Main administrative reception with directory and waiting area.'),
          rm('adm-g-reg',    'Registrar',        'office',   250, 0,220,205, true,  'office',   'Course registration, transcripts, enrollment verification, and degree audits.'),
          rm('adm-g-fin',    'Financial Aid',    'office',   470, 0,220,205, false),
          rm('adm-g-it',     'IT Help Desk',     'office',    30,240,220,240, false),
          rm('adm-g-mail',   'Campus Mail',      'storage',  250,240,220,240, false),
          rm('adm-g-bath',   'Restrooms',        'bathroom', 470,240,220,240, false),
        ],
      },
      {
        id: 'wst-1', label: 'Floor 1',
        connections: [
          {
            id: 'williston-1-to-rubenstein-1',
            label: 'Rubenstein Floor 1',
            x: 344.0,
            y: 403.0,
            targetLocationId: 'ruben',
            targetFloorId: 'rb-1',
          },
          {
            id: 'williston-1-to-williston-g',
            label: 'Williston Floor Ground',
            x: 493.0,
            y: 407.0,
            targetLocationId: 'admin',
            targetFloorId: 'adm-g',
          },
          {
            id: 'williston-1-to-williston-2',
            label: 'Williston Floor 2',
            x: 626.0,
            y: 407.0,
            targetLocationId: 'admin',
            targetFloorId: 'wst-2',
          },
          {
            id: 'williston-1-to-wentworth-1',
            label: 'Wentworth Floor 1',
            x: 826.0,
            y: 243.0,
            targetLocationId: 'main-hall',
            targetFloorId: 'mh-1',
          },
        ],
        rooms: [
        ],
      },
      {
        id: 'wst-2', label: 'Floor 2',
        connections: [
          {
            id: 'williston-2-to-williston-3',
            label: 'Williston Floor 3',
            x: 364.0,
            y: 418.4,
            targetLocationId: 'admin',
            targetFloorId: 'wst-3',
          },
          {
            id: 'williston-2-to-williston-1',
            label: 'Williston Floor 1',
            x: 491.5,
            y: 418.4,
            targetLocationId: 'admin',
            targetFloorId: 'wst-1',
          },
          {
            id: 'williston-2-to-wentworth-2',
            label: 'Wentworth Floor 2',
            x: 489.1,
            y: 240.4,
            targetLocationId: 'main-hall',
            targetFloorId: 'mh-2',
          },
        ],
        rooms: [
          { ...rm('wst-2-202',   'Health Department',    'office',   415, 2, 125, 139, true),
            panorama: williston200HallwayPanorama,
            panoramaHotspots: [
              { id: 'wst-2-hallway-to-201', label: 'Williston 201', targetRoomId: 'wst-2-201', yaw: 67.1, pitch: -0.4 },
            ],
          },
          {
            ...rm('wst-2-201',  'Health Department',    'office',   174, 141, 126, 139, true),
            panorama: williston201Panorama,
            panoramaHotspots: [
              { id: 'wst-2-201-to-hallway', label: 'Hallway', targetRoomId: 'wst-2-202', yaw: -140.4, pitch: -3.2 },
            ],
          }
        ],
      },
      {
        id: 'wst-3', label: 'Floor 3',
        connections: [
          {
          id: 'williston-3-to-wentworth-3',
          label: 'Wentworth Floor 3',
          x: 639.0,
          y: 234.0,
          targetLocationId: 'main-hall',
          targetFloorId: 'mh-3',
          },
          {
            id: 'williston-3-to-williston-2',
            label: 'Williston Floor 2',
            x: 491.5,
            y: 418.4,
            targetLocationId: 'admin',
            targetFloorId: 'wst-2',
          },
          {
            id: 'williston-3-to-williston-4',
            label: 'Williston Floor 4',
            x: 364.0,
            y: 418.4,
            targetLocationId: 'admin',
            targetFloorId: 'wst-4',
          }
        ],
        rooms: [
          { ...rm('wst-3-ia',   'Institutional Advancement', 'office',    174, 141, 126, 139, true,  'office',   'The Institutional Advancement office, responsible for alumni relations and fundraising.'),
            panorama: willistonInstitutionalPanorama,
            panoramaHotspots: [
              { id: 'wst-3-ia-to-hallway', label: 'Hallway', targetRoomId: 'wst-3-hallway', yaw: -139.4, pitch: -4.2 },
            ],
           },

          { ...rm('wst-3-finance',   'Finance Department',    'office',   415, 2, 125, 139, true,  'office',   'The Finance Department office, handling budgeting and financial planning for the university.'),
            panorama: willistonFinancePanorama,
            panoramaHotspots: [
              { id: 'wst-3-finance-to-hallway', label: 'Hallway', targetRoomId: 'wst-3-hallway', yaw: -139.4, pitch: -4.2 },
            ],
          },

          { ...rm('wst-3-hallway',   'Williston Hall Floor 3 Hallway', 'hallway',    0, 0, 0, 0, true),
            panorama: willistonHallFloor3Panorama,
            panoramaHotspots: [
              { id: 'wst-3-hallway-to-ia', label: 'Institutional Advancement', targetRoomId: 'wst-3-ia', yaw: -27.2, pitch: -2.8 },
              { id: 'wst-3-hallway-to-finance', label: 'Finance Department', targetRoomId: 'wst-3-finance', yaw: 43.2, pitch: -1.7 },
              { id: 'wst-3-hallway-to-wentworth-3', label: 'Wentworth Hall Floor 3', targetRoomId: 'wentworth-3-109', yaw: 128.9, pitch: -0.0 },
            ]
          }
        ],
      },
      {
        id: 'wst-4', label: 'Floor 4',
        rooms: [
          
        ],
      },
    ],
  },

  {
    id: 'kingman-hall',
    name: 'Kingman Hall',
    short: 'Kingman',
    category: 'academic',
    building: 'Wentworth Campus',
    description: `Academic building that hosts welding and metalworking classes. Second floor contains a single classroom and faculty offices.`,
    hours: 'Mon–Fri 7 am – 10 pm · Weekend hours vary',
    amenities: ['Campus Access', 'Study & Work Areas', 'Accessible Entrance'],
    mx: 0, my: 0, mw: 0, mh: 0,
    neighbors: {},
    photos: p4(P['lecture']),
    floors: [

    ],
  },

  {
    id: 'dobbs-hall',
    name: 'Dobbs Hall',
    short: 'Dobbs',
    category: 'academic',
    building: 'Wentworth Campus',
    description: `Dobbs, Academic building Feautres vertans lounge and unisex bathroom`,
    hours: 'Mon–Fri 7 am – 10 pm · Weekend hours vary',
    amenities: ['Campus Access', 'Study & Work Areas', 'Accessible Entrance'],
    mx: 0, my: 0, mw: 0, mh: 0,
    neighbors: {},
    photos: p4(P['lecture']),
    floors: [
    { id: 'dobbs-g', label: 'Ground Floor', rooms: [] },
    { id: 'dobbs-1', 
      label: 'Floor 1', 
      connections: [
        {
           id: 'dobbs-1-to-wentworth-1',
          label: 'Wentworth Floor 1',
          x: 80.5,
          y: 495.1,
          targetLocationId: 'main-hall',
          targetFloorId: 'mh-1',
        },
        {
           id: 'dobbs-1-to-watson-1',
          label: 'Watson Floor 1',
          x: 146.0,
          y: 638.0,
          targetLocationId: 'watson',
          targetFloorId: 'wat-1',
        },
        {
          id: 'dobbs-1-to-dobbs-2',
          label: 'Dobbs Floor 2',
          x: 269.0,
          y: 685.5,
          targetLocationId: 'dobbs-hall',
          targetFloorId: 'dobbs-2',
        },
        {
          id: 'dobbs-1-to-dobbs-g',
          label: 'Dobbs Floor Ground',
          x: 389.0,
          y: 685.5,
          targetLocationId: 'dobbs-hall',
          targetFloorId: 'dobbs-g',
        },
      ],
      rooms: [] },

    { id: 'dobbs-2', 
      label: 'Floor 2', 
      connections: [
        {
          id: 'dobbs-2-to-wentworth-2',
          label: 'Wentworth Floor 2',
          x: 80.5,
          y: 515.1,
          targetLocationId: 'main-hall',
          targetFloorId: 'mh-2',
        },
        {
          id: 'dobbs-2-to-dobbs-3',
          label: 'Dobbs Floor 3',
          x: 80.2,
          y: 685.5,
          targetLocationId: 'dobbs-hall',
          targetFloorId: 'dobbs-3',
        },
        {
          id: 'dobbs-2-to-dobbs-1',
          label: 'Dobbs Floor 1',
          x: 200.2,
          y: 685.5,
          targetLocationId: 'dobbs-hall',
          targetFloorId: 'dobbs-1',
        },
      ],
      rooms: [
        {
        ...rm('dobbs-202', 'Dobbs 202', 'classroom', 239.1, 477.0, 88.0, 180.0, true, 'lecture', 'A large classroom with a projecter and a creaky wooden floor'),
        panorama: dobbs202Panorama,
        panoramaHotspots: [
          { id: 'dobbs-202-to-hallway', label: 'Hallway', targetRoomId: 'dobbs-2-hallway', yaw: -90.0, pitch: 0.0 },
        ],
        }
      ]
    },
    {
      id: 'dobbs-3',
      label: 'Floor 3',
      connections: [
        {
          id: 'dobbs-3-to-wentworth-3',
          label: 'Wentworth Floor 3',
          x: 80.5,
          y: 515.1,
          targetLocationId: 'main-hall',
          targetFloorId: 'mh-3',
        },
        {
          id: 'dobbs-3-to-dobbs-4',
          label: 'Dobbs Floor 4',
          x: 80.2,
          y: 685.5,
          targetLocationId: 'dobbs-hall',
          targetFloorId: 'dobbs-4',
        },
        {
          id: 'dobbs-3-to-dobbs-2',
          label: 'Dobbs Floor 2',
          x: 200.2,
          y: 685.5,
          targetLocationId: 'dobbs-hall',
          targetFloorId: 'dobbs-2',
        },
      ],
      // Hitbox coordinates account for the 321×455 SVG being centered in the 720×480 viewer.
      rooms: [

        rm('dobbs-3-305', 'Dobbs 305', 'classroom', 441.27, 395.60, 86.56, 83.34, false, 'lecture', "A labatory that's closed off to the public for safety reasons."),
        
        {
          ...rm('dobbs-3-302', 'Dobbs 302', 'classroom', 414.3, 324.5, 56, 124, true),
          panorama: dobbs302Panorama,
          panoramaHotspots: [
            { id: 'dobbs-3-302-to-hallway', label: 'Hallway', targetRoomId: 'dobbs-3-302-hallway', yaw: -48.8, pitch: -1.3 },
          ],
        },

        {
          ...rm('dobbs-3-302-hallway', 'Dobbs 302 Hallway', 'hallway', 0,0,0,0, true),
          panorama: dobbs302HallwayPanorama,
          panoramaHotspots: [
            { id: 'dobbs-3-302-hallway-to-302', label: 'Dobbs 302', targetRoomId: 'dobbs-3-302', yaw: -132.0, pitch: -1.1 },
            { id: 'dobbs-3-302-hallway-to-306', label: 'Hallway', targetRoomId: 'dobbs-3-hallway-start', yaw: 178.6, pitch: -0.4 },
            { id: "dobbs-3-302-hallway-to-wentworth-3", label: "Wentworth Hall Floor 3", targetRoomId: "wentworth-3-from-dobbs-3", yaw: 73.6, pitch: -3.2 },
            { id: "dobbs-3-302-hallway-to-dobbs-4", label: "Dobbs Floor 4", targetRoomId: "dobbs-4-401", yaw: -3.0, pitch: -3.5}
          ],
        },

        {
          ...rm('dobbs-3-306', 'Dobbs 306', 'classroom', 234.99, 288.79, 205.71, 106.68, true, 'lecture'),
          panorama: dobbs306Panorama,
          panoramaHotspots: [
            { id: 'dobbs-3-306-to-hallway', label: 'Hallway', targetRoomId: 'dobbs-3-hallway-0098', yaw: 25, pitch: 0 },
            { id: 'dobbs-3-306-to-start', label: 'Hallway', targetRoomId:'dobbs-3-hallway-start', yaw: -56, pitch: 0 },
          ],
        },

        { ...rm('dobbs-3-307', 'Dobbs 307', 'classroom', 234.77, 160.35, 97.48, 109.71, true), 
          panorama: dobbs307Panorama,
          panoramaHotspots: [
            { id: 'dobbs-3-307-to-hallway', label: 'Hallway', targetRoomId: 'dobbs-3-307-hallway', yaw: -50, pitch: 0 },
          ]},

        { ...rm('dobbs-3-308', 'Dobbs 308', 'classroom', 191.74, 40.09, 205.71, 81.13, true), 
          panorama: dobbs308Panorama,
          panoramaHotspots: [
            { id: 'dobbs-3-308-to-hallway', label: 'Hallway', targetRoomId: 'dobbs-3-corner-hallway', yaw: 65, pitch: 0 },
      ]},

        rm('dobbs-3-309', 'Dobbs 309', 'classroom', 440.22, 79.12, 86.56, 83.34, false, 'office', "Someone's office."),
        { ...rm('dobbs-3-310', 'Dobbs 310', 'classroom', 352.47, 160.35, 87.91, 109.71, true), panorama: dobbs310Panorama },

        // Hallways
        {
          ...rm('dobbs-3-hallway-start', 'Dobbs 306 Hallway', 'hallway', 0,0,0,0, true),
            panorama: dobbs306HallwayStartPanorama,
            panoramaHotspots: [
              { id: 'dobbs-3-hallway-start-to-306', label: 'Dobbs 306', targetRoomId: 'dobbs-3-306', yaw: 205, pitch: 0 },
              { id: 'dobbs-307-hallway-to-306-hallway', label: 'Hallway', targetRoomId: 'dobbs-3-hallway-0098', yaw: 153.9, pitch: -3.6},
              { id: 'dobbs-3-hallway-start-to-302-hallway', label: 'Hallway', targetRoomId: 'dobbs-3-302-hallway', yaw: -28.1, pitch: -2.7 },
              { id: "dobbs-3-302-hallway-to-wentworth-3", label: "Wentworth Hall Floor 3", targetRoomId: "wentworth-3-from-dobbs-3", yaw: 46.1, pitch: -0.0 },
            ],
        },

        {
          ...rm('dobbs-3-hallway-0098', 'Dobbs 306 Hallway', 'hallway', 0,0,0,0, true),
          panorama: dobbs306HallwayPanorama,
          panoramaHotspots: [
            { id: 'dobbs-306-hallway-to-306', label: 'Dobbs 306', targetRoomId: 'dobbs-3-306', yaw: 10, pitch: 0 },
            { id: 'dobbs-306-hallway-to-start', label: 'Hallway', targetRoomId: 'dobbs-3-hallway-start', yaw: 95, pitch: 0 },
            { id: 'dobbs-306-hallway-to-307-hallway', label: 'Hallway', targetRoomId: 'dobbs-3-307-hallway', yaw: -85, pitch: 0 },
          ],
        },

        {
          ...rm('dobbs-3-307-hallway', 'Dobbs 307 Hallway', 'hallway', 0,0,0,0, true),
          panorama: dobbs307HallwayPanorama,
          panoramaHotspots: [
            { id: 'dobbs-307-hallway-to-307', label: 'Dobbs 307', targetRoomId: 'dobbs-3-307', yaw: 10, pitch: 0 },
            { id: 'dobbs-307-hallway-to-306-hallway', label: 'Hallway', targetRoomId: 'dobbs-3-hallway-0098', yaw: 97, pitch: 0 },
            { id: 'dobbs-307-hallway-to-corner', label: 'Dobbs Corner Hallway', targetRoomId: 'dobbs-3-corner-hallway', yaw: -75, pitch: 0 },
          ],
        },

        {
          ...rm('dobbs-3-corner-hallway', 'Dobbs Corner Hallway', 'hallway', 0,0,0,0, true),
            panorama: dobbsCornerHallwayPanorama,
            panoramaHotspots: [
              { id: 'dobbs-corner-hallway-to-308', label: 'Dobbs 308', targetRoomId: 'dobbs-3-308', yaw: 85, pitch: 0 },
              { id: 'dobbs-corner-hallway-to-307', label: 'Hallway', targetRoomId: 'dobbs-3-307-hallway', yaw: -90, pitch: 0 },
              { id: 'dobbs-corner-hallway-to-310', label: 'Hallway', targetRoomId: 'dobbs-3-310-hallway', yaw: 180, pitch: 0 },
            ],
        },

        {
          ...rm('dobbs-3-310-hallway', 'Dobbs 310 Hallway', 'hallway', 0,0,0,0, true),
          panorama: dobbs310HallwayPanorama,
          panoramaHotspots: [
            { id: 'dobbs-310-hallway-to-310', label: 'Dobbs 310', targetRoomId: 'dobbs-3-310', yaw: 55, pitch: 0 },
            { id: 'dobbs-310-hallway-to-corner', label: 'Dobbs Corner Hallway', targetRoomId: 'dobbs-3-corner-hallway', yaw: 100, pitch: 0 },
          ],
        }
      ],
    },
    {
      id: 'dobbs-4', 
      label: 'Floor 4', 
      connections: [
        {
          id: 'dobbs-4-to-dobbs-3',
          label: 'Dobbs Floor 3',
          x: 403.3,
          y: 376.7,
          targetLocationId: 'dobbs-hall',
          targetFloorId: 'dobbs-3',
        }
      ],
      rooms: [
        {
          ...rm('dobbs-4-hallway', 'Dobbs 4 Hallway', 'hallway', 317.4, 11.4, 350, 170, true, 'hallway', 'The main hallway on the fourth floor of Dobbs Hall.'),
          panorama: dobbs400HallwayPanorama,
          panoramaHotspots: [
            { id: 'dobbs-4-hallway-to-dobbs-3-hallway', label: 'Dobbs Third Floor Hallway', targetRoomId: 'dobbs-3-302-hallway', yaw: -175.7, pitch: -1.2 },
          ],
        },

        {
          ...rm('dobbs-4-401', 'IEEE', 'lobby', 541.2, 12.7, 154, 172, true, 'hallway', 'The IEEE student chapter office and meeting space.'),
          panorama: dobbs400HallwayPanorama,
          panoramaHotspots: [
            { id: 'dobbs-4-hallway-to-dobbs-3-hallway', label: 'Dobbs Third Floor Hallway', targetRoomId: 'dobbs-3-302-hallway', yaw: -175.7, pitch: -1.2 },
          ]
        },
      ]
    }
  ],
},

  simpleCampusLocation('power-plant', 'Power Plant', 'Power Plant', 'admin'),
  simpleCampusLocation('beatty-hall', 'Beatty Hall', 'Beatty', 'dining'),
  simpleCampusLocation('ira-allen', 'Iran Allan Building', 'Iran Allan', 'academic'),
  simpleCampusLocation('annex-central', 'Annex Central', 'Annex Central', 'academic'),
  simpleCampusLocation('annex-service', 'Annex Service Building', 'Annex Service', 'admin'),
  simpleCampusLocation('annex-south', 'Annex South', 'Annex South', 'academic'),
  simpleCampusLocation('annex-north', 'Annex North', 'Annex North', 'academic'),
  simpleCampusLocation('annex-east', 'Annex East', 'Annex East', 'academic'),
  simpleCampusLocation('parking-lot-1', 'Annex Parking Lot', 'Annex Parking Lot', 'parking'),
  simpleCampusLocation('parking-lot-2', 'East Lot', 'East Lot', 'parking'),
  simpleCampusLocation('parking-lot-3', 'Halleck Street Lot', 'Halleck Street Lot', 'parking'),
  simpleCampusLocation('sweeny-field', 'Sweeny Field', 'Sweeny Field', 'parking'),
]

export const CAMPUS_MAP = Object.fromEntries(CAMPUS.map(l => [l.id, l]))
