import dobbs306Panorama from '../assets/floor-plans/dobbs-hall/panorama/classrooms/Dobbs306.JPG?url'
import dobbs307Panorama from '../assets/floor-plans/dobbs-hall/panorama/classrooms/Dobbs307.JPG?url'
import dobbs308Panorama from '../assets/floor-plans/dobbs-hall/panorama/classrooms/Dobbs308.JPG?url'
import dobbs310Panorama from '../assets/floor-plans/dobbs-hall/panorama/classrooms/Dobbs310.JPG?url'
import dobbs306HallwayPanorama from '../assets/floor-plans/dobbs-hall/panorama/hallways/360_0097.JPG?url'
import dobbs306HallwayStartPanorama from '../assets/floor-plans/dobbs-hall/panorama/hallways/360_0095.JPG?url'
import dobbs307HallwayPanorama from '../assets/floor-plans/dobbs-hall/panorama/hallways/360_0098.JPG?url'
import dobbsCornerHallwayPanorama from '../assets/floor-plans/dobbs-hall/panorama/hallways/360_0099.JPG?url'
import dobbs310HallwayPanorama from '../assets/floor-plans/dobbs-hall/panorama/hallways/360_0101.JPG?url'

export type Direction = 'N' | 'E' | 'S' | 'W'
export type Category = 'academic' | 'dining' | 'library' | 'sports' | 'admin' | 'outdoors' | 'fields' | 'parking' | 'studio' | 'office'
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
  studio :    { color: '#f43f5e', dim: '#2a0f10', label: 'Studio'    },
  office :   { color: '#9b8244', dim: '#2a1e00', label: 'Office'    },
}

export interface Room {
  id: string
  name: string        
  type: RoomType
  x: number; y: number; w: number; h: number
  hasStreetView: boolean
  panorama?: string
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

export interface Floor {
  id: string
  label: string
  rooms: Room[]
}

export interface CampusLocation {
  id: string
  name: string
  short: string
  category: [Category, ...Category[]]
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

export const CAMPUS: CampusLocation[] = [
  // ─────────────────────────────────────────────────────────── LIBRARY
  {
    id: 'library', name: 'Willson Hall', short: 'Willson',
    category: ['academic'], building: 'Wentworth Campus',
    description: 'A welcoming academic hub with classrooms, faculty offices, and meeting areas  and a veterans lounge.',
    hours: 'Mon–Thu 7 am – 2 am · Fri 7 am – 10 pm · Sat–Sun 9 am – 10 pm',
    amenities: ['classrooms','faculty offices',' labs'],
    mx: 55, my: 55, mw: 165, mh: 110,
    neighbors: { E: 'main-hall', S: 'cafeteria' },
    photos: { N: P.library, E: P.hallway, S: P.hallway, W: P.library },
    floors: [
      {
        id: 'academic-g', label: 'Ground Floor',
        rooms: [
          STAIR_L, STAIR_R, CORRIDOR('lib-g-hall'),
          rm('lib-g-lobby',   'Main Lobby',       'lobby',   30, 0,220,205, true,  'library',  'Grand entrance hall with information desk and welcome center.'),
          rm('lib-g-stacks',  'Open Stacks',      'study',  250, 0,220,205, true,  'hallway',  'Ground-floor open stacks with browsable general collections.'),
          rm('lib-g-desk',    'Research Desk',    'office', 470, 0,220,205, false, undefined,  'Staff-only research assistance and acquisitions area.'),
          rm('lib-g-cafe',    'Café Corner',      'dining',  30,240,220,240, true, 'cafe',     'Cozy in-library café serving coffee, pastries, and light meals.'),
          rm('lib-g-period',  'Periodicals',      'study',  250,240,220,240, true, 'library',  'Current journals, newspapers, and magazine archives.'),
          rm('lib-g-print',   'Print & Copy',     'office', 470,240,110,240, false),
          rm('lib-g-bath',    'Restrooms',        'bathroom',580,240,110,240, false),
        ],
      },
      {
        id: 'academic-2', label: 'Floor 2',
        rooms: [
          STAIR_L, STAIR_R, CORRIDOR('lib-2-hall'),
          rm('lib-2-silent',  'Silent Study',     'study',   30, 0,440,205, true,  'library',  'Absolute silence enforced. 200 individual carrels.'),
          rm('lib-2-complab', 'Computer Lab',     'lab',    470, 0,220,205, true,  'lab',      '80-seat computer lab with research software and printing.'),
          rm('lib-2-ga',      'Group Room A',     'study',   30,240,220,240, false),
          rm('lib-2-gb',      'Group Room B',     'study',  250,240,220,240, false),
          rm('lib-2-gc',      'Group Room C',     'study',  470,240,110,240, false),
          rm('lib-2-lounge',  'Study Lounge',     'lounge', 580,240,110,240, true,  'lounge',   'Casual study lounge with sofas and floor lamps.'),
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────────────── MAIN HALL
  {
    id: 'main-hall', name: 'Wentworth Hall', short: 'Wentworth',
    category: ['academic', 'admin', 'office'], building: 'Wentworth Campus',
    description: 'Main campus hall, home to the provost, copy center and mail room, Co-op office and more.',
    hours: 'Mon–Fri 7 am – 10 pm · Sat 8 am – 6 pm · Sun Closed',
    amenities: ['Lecture Halls','Main Auditorium','Seminar Rooms','Faculty Offices','Student Lounge'],
    mx: 305, my: 45, mw: 205, mh: 130,
    neighbors: { W: 'library', E: 'science', S: 'campus-center' },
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
        rooms: [
          STAIR_L, STAIR_R, CORRIDOR('mh-1-hall'),
          rm('mh-1-sem1',  'Seminar 201',  'classroom',  30, 0,110,205, false),
          rm('mh-1-sem2',  'Seminar 202',  'classroom', 140, 0,110,205, false),
          rm('mh-1-sem3',  'Seminar 203',  'classroom', 250, 0,110,205, false),
          rm('mh-1-lh201', 'Lecture 201',  'classroom', 360, 0,330,205, true,  'lecture', '200-seat lecture hall with updated AV system.'),
          rm('mh-1-fac1',  'Faculty Suite A','office',   30,240,330,240, false),
          rm('mh-1-fac2',  'Faculty Suite B','office',  360,240,330,240, false),
        ],
      },
      {
        id: 'mh-2', label: 'Floor 2',
        rooms: [
          STAIR_L, STAIR_R, CORRIDOR('mh-2-hall'),
          rm('mh-2-aud',   'Auditorium',   'classroom',  30, 0,440,205, true,  'lecture',  '1,200-seat grand auditorium used for commencements and public lectures.'),
          rm('mh-2-booth', 'Sound Booth',  'office',    470, 0,220,205, false),
          rm('mh-2-conf',  'Conference Room','office',   30,240,330,240, false),
          rm('mh-2-ev',    'Event Prep',   'storage',   360,240,330,240, false),
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────────────── SCIENCE
  {
    id: 'science', name: 'Center for Engineering, Innovation & Sciences', short: 'CEIS',
    category: ['academic', 'office'], building: 'Wentworth Campus',
    description: 'State-of-the-art STEM research facility with labs, robotics workshop, the Makerspace, and Offices.',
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
        id: 'sci-1', label: 'Floor 2',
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
        id: 'sci-2', label: 'Floor 3',
        rooms: [
          STAIR_L, STAIR_R,
          rm('sci-roof-obs', 'Observatory Deck', 'lab',       30, 0,660,480, true,  'outdoors',  'Rooftop observatory with two 24-inch reflecting telescopes open to students Fri–Sun nights.'),
        ],
      },
      {
        id: 'sci-3', label: 'Floor 4',
        rooms: [
          STAIR_L, STAIR_R,
          rm('sci-roof-obs', 'Observatory Deck', 'lab',       30, 0,660,480, true,  'outdoors',  'Rooftop observatory with two 24-inch reflecting telescopes open to students Fri–Sun nights.'),
        ],
      },
    ],
  },

  // ────────────────────────────────────────────────────── CAFETERIA
  {
    id: 'cafeteria', name: 'Watson Hall', short: 'Watson',
    category: ['admin', 'academic'], building: 'Wentworth Campus',
    description: 'Home to the Watson hall auditorium, as well as the locations of HR and some classrooms',
    hours: 'Daily 7 am – 10 pm',
    amenities: ['auditorium','Human resources','accessible entrance','classrooms'],
    mx: 55, my: 385, mw: 165, mh: 115,
    neighbors: { N: 'library', E: 'campus-center' },
    photos: { N: P.dining, E: P.dining, S: P.outdoors, W: P.dining },
    floors: [
      {
        id: 'wat-g', label: 'Ground Floor',
        rooms: [
          STAIR_L, STAIR_R, CORRIDOR('caf-g-hall'),
          rm('caf-g-entry',  'Main Entrance',    'lobby',     30, 0,220,205, true,  'hallway',  'Entrance hall with tray return, hand sanitizer stations, and display boards.'),
          rm('caf-g-grill',  'Grill & Burger',   'dining',   250, 0,220,205, true,  'dining',   'Live grill station serving burgers, sandwiches, and wraps daily.'),
          rm('caf-g-intl',   'International',    'dining',   470, 0,220,205, true,  'dining',   'Weekly rotating international cuisine station.'),
          rm('caf-g-main',   'Main Dining Hall', 'dining',    30,240,440,240, true,  'dining',   'Primary seating area with 400 covers, natural light, and a view of the terrace.'),
          rm('caf-g-allergy','Allergen-Free',    'dining',   470,240,110,240, false),
          rm('caf-g-kitchen','Kitchen',          'storage',  580,240,110,240, false),
        ],
      },
        {
        id: 'wat-1', label: 'Floor1',
        rooms: [
          STAIR_L, STAIR_R, CORRIDOR('caf-g-hall'),
          rm('caf-g-entry',  'Main Entrance',    'lobby',     30, 0,220,205, true,  'hallway',  'Entrance hall with tray return, hand sanitizer stations, and display boards.'),
          rm('caf-g-grill',  'Grill & Burger',   'dining',   250, 0,220,205, true,  'dining',   'Live grill station serving burgers, sandwiches, and wraps daily.'),
          rm('caf-g-intl',   'International',    'dining',   470, 0,220,205, true,  'dining',   'Weekly rotating international cuisine station.'),
          rm('caf-g-main',   'Main Dining Hall', 'dining',    30,240,440,240, true,  'dining',   'Primary seating area with 400 covers, natural light, and a view of the terrace.'),
          rm('caf-g-allergy','Allergen-Free',    'dining',   470,240,110,240, false),
          rm('caf-g-kitchen','Kitchen',          'storage',  580,240,110,240, false),
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────────── CAMPUS CENTER
  {
    id: 'campus-center', name: 'Rubenstein Hall', short: 'Rubenstein',
    category: ['academic'], building: 'Wentworth Campus',
    description: 'Home to engineering labs and classrooms.',
    hours: 'Mon–Fri 7 am – Midnight · Sat–Sun 9 am – Midnight',
    amenities: ['Vending machines'],
    mx: 310, my: 370, mw: 200, mh: 120,
    neighbors: { N: 'main-hall', W: 'cafeteria', E: 'sports', S: 'admin' },
    photos: { N: P.outdoors, E: P.outdoors, S: P.outdoors, W: P.outdoors },
    floors: [
      {
        id: 'cc-g', label: 'Ground Floor',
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
        id: 'cc-1', label: 'Floor 2',
        rooms: [
          STAIR_L, STAIR_R, CORRIDOR('cc-1-hall'),
          rm('cc-1-orgs',    'Student Org Offices','office',  30, 0,330,205, false),
          rm('cc-1-meet',    'Meeting Suite',    'office',   360, 0,330,205, false),
          rm('cc-1-amphi',   'Amphitheater',     'arena',     30,240,660,240, true,  'outdoors', 'Open-air amphitheater seating 500, used for outdoor concerts and film screenings.'),
        ],
      },
       {
        id: 'cc-1', label: 'Floor 3',
        rooms: [
          STAIR_L, STAIR_R, CORRIDOR('cc-1-hall'),
          rm('cc-1-orgs',    'Student Org Offices','office',  30, 0,330,205, false),
          rm('cc-1-meet',    'Meeting Suite',    'office',   360, 0,330,205, false),
          rm('cc-1-amphi',   'Amphitheater',     'arena',     30,240,660,240, true,  'outdoors', 'Open-air amphitheater seating 500, used for outdoor concerts and film screenings.'),
        ],
      },
    ],
  },

  // ──────────────────────────────────────────────────────── SPORTS
  {
    id: 'sports', name: 'Tansey Gym & Nelson Recreation Center', short: 'Tansey Gym',
    category: ['sports', 'office'], building: 'Wentworth Campus',
    description: 'Location for the Mens and womens basketball teams & volleyball team as well as the COFs recreational and intermural programs. can seat 1,000 and was built in 1969 with major renovations starting in the early 2000s.',
    hours: 'Mon–wen 9 am – 5 pm · Thus 9 am – 11 pm · Fri 9 am – 5 pm · Sat 12 pm – 4 pm · Sun 4 pm – 8 pm',
    amenities: ['Indoor Arena','baketball & Volleyball Courts',' Stands', 'locker Rooms','fitness Center', 'coaches Office'  ],
    mx: 610, my: 368, mw: 175, mh: 125,
    neighbors: { N: 'science', W: 'campus-center' },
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
        id: 'sp-1', label: 'Floor 2',
        rooms: [
          STAIR_L, STAIR_R, CORRIDOR('sp-1-hall'),
          rm('sp-1-arena',   'Main Arena',       'arena',     30, 0,440,205, true,  'sports',   '8,000-seat multi-use indoor arena for Wentworth basketball and volleyball teams.'),
          rm('sp-1-court',   'Squash Courts',    'arena',    470, 0,220,205, true,  'sports',   '6 glass-backed squash courts available for student reservation.'),
          rm('sp-1-pool',    'Olympic Pool',     'pool',      30,240,440,240, true,  'sports',   '50m competition pool with 10 lanes. Hosts intercollegiate swim meets.'),
          rm('sp-1-climb',   'Climbing Wall',    'arena',    470,240,220,240, true,  'sports',   '40-foot indoor climbing wall with bouldering cave. All levels welcome.'),
        ],
      },
       {
        id: 'sp-1', label: 'Floor 3',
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
  {
    id: 'admin', name: 'Williston Hall', short: 'Williston',
    category: ['admin'], building: 'Wentworth Campus',
    description: 'The administrative hub: Registrar, Financial Aid, Dean\'s offices, and the historic President\'s Hall dating back to 1910.',
    hours: 'Mon–Fri 8 am – 5 pm · Sat–Sun Closed',
    amenities: ['Registrar','Financial Aid','Dean\'s Office','President\'s Hall','IT Help Desk'],
    mx: 310, my: 507, mw: 200, mh: 85,
    neighbors: { N: 'campus-center' },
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
        id: 'adm-1', label: 'Floor 1',
        rooms: [
          STAIR_L, STAIR_R, CORRIDOR('adm-1-hall'),
          rm('adm-1-pres',   'President\'s Hall','office',    30, 0,440,205, true,  'office',   'Historic President\'s Hall, originally built in 1892. Features original hardwood and portraits of past presidents.'),
          rm('adm-1-dean',   'Dean\'s Suite',    'office',   470, 0,220,205, false),
          rm('adm-1-conf',   'Board Room',       'office',    30,240,440,240, false),
          rm('adm-1-store',  'Records',          'storage',  470,240,220,240, false),
        ],
      },
       {
        id: 'adm-2', label: 'Floor 2',
        rooms: [
          STAIR_L, STAIR_R, CORRIDOR('adm-2-hall'),
          rm('adm-2-pres',   'President\'s Hall','office',    30, 0,440,205, true,  'office',   'Historic President\'s Hall, originally built in 1892. Features original hardwood and portraits of past presidents.'),
          rm('adm-2-dean',   'Dean\'s Suite',    'office',   470, 0,220,205, false),
          rm('adm-2-conf',   'Board Room',       'office',    30,240,440,240, false),
          rm('adm-2-store',  'Records',          'storage',  470,240,220,240, false),
        ],
      },
       {
        id: 'adm-3', label: 'Floor 3',
        rooms: [
          STAIR_L, STAIR_R, CORRIDOR('adm-3-hall'),
          rm('adm-3-pres',   'President\'s Hall','office',    30, 0,440,205, true,  'office',   'Historic President\'s Hall, originally built in 1892. Features original hardwood and portraits of past presidents.'),
          rm('adm-3-dean',   'Dean\'s Suite',    'office',   470, 0,220,205, false),
          rm('adm-3-conf',   'Board Room',       'office',    30,240,440,240, false),
          rm('adm-3-store',  'Records',          'storage',  470,240,220,240, false),
        ],
      },
       {
        id: 'adm-4', label: 'Floor 4',
        rooms: [
          STAIR_L, STAIR_R, CORRIDOR('adm-4-hall'),
          rm('adm-4-pres',   'President\'s Hall','office',    30, 0,440,205, true,  'office',   'Historic President\'s Hall, originally built in 1892. Features original hardwood and portraits of past presidents.'),
          rm('adm-4-dean',   'Dean\'s Suite',    'office',   470, 0,220,205, false),
          rm('adm-4-conf',   'Board Room',       'office',    30,240,440,240, false),
          rm('adm-4-store',  'Records',          'storage',  470,240,220,240, false),
        ],
      },
    ],
    
  },
  {
    id: 'kingman-hall', name: 'Kingman Hall', short: 'Kingman',
    category: ['academic', 'office'], building: 'Wentworth Campus',
    description: 'Floor plans and room details for Kingman Hall have not been added yet.',
    hours: 'Mon–Fri 7 am – 10 pm · Weekend hours vary',
    amenities: ['Campus Access', 'Study & Work Areas', 'Accessible Entrance'],
    mx: 0, my: 0, mw: 0, mh: 0,
    neighbors: {},
    photos: p4(P.lecture),
    floors: [
      { id: 'kingman-hall-g', label: 'Ground Floor', rooms: [] },
    ],
  },
  
  {
    id: 'dobbs-hall', name: 'Dobbs Hall', short: 'Dobbs',
    category: ['academic'], building: 'Wentworth Campus',
    description: 'Floor plans and room details for Dobbs Hall have not been added yet.',
    hours: 'Mon–Fri 7 am – 10 pm · Weekend hours vary',
    amenities: ['Campus Access', 'Study & Work Areas', 'Accessible Entrance'],
    mx: 0, my: 0, mw: 0, mh: 0,
    neighbors: {},
    photos: p4(P.lecture),
    floors: [
      { id: 'dobbs-g', label: 'Ground Floor', rooms: [] },
      { id: 'dobbs-1', label: 'Floor 1', rooms: [] },
      { id: 'dobbs-2', label: 'Floor 2', rooms: [] },
      {
        id: 'dobbs-3',
        label: 'Floor 3',
        // Hitbox coordinates account for the 321×455 SVG being centered in the 720×480 viewer.
        rooms: [
          rm('dobbs-3-305', 'Dobbs 305', 'classroom', 441.27, 395.60, 86.56, 83.34, false, 'lecture', "A labatory that's closed off to the public for safety reasons."),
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
    ],
  },

  {
    id: 'power-plant', name: 'Power Plant', short: 'Power Plant',
    category: ['admin', 'office'], building: 'Wentworth Campus',
    description: 'Floor plans and room details for Power Plant have not been added yet.',
    hours: 'Mon–Fri 7 am – 10 pm · Weekend hours vary',
    amenities: ['Campus Access', 'Study & Work Areas', 'Accessible Entrance'],
    mx: 0, my: 0, mw: 0, mh: 0,
    neighbors: {},
    photos: p4(P.office),
    floors: [
      { id: 'power-plant-g', label: 'Ground Floor', rooms: [] },
    ],
  },
  {
    id: 'beatty-hall', name: 'Beatty Hall', short: 'Beatty',
    category: ['dining', 'library', 'office'], building: 'Wentworth Campus',
    description: 'Floor plans and room details for Beatty Hall have not been added yet.',
    hours: 'Mon–Fri 7 am – 10 pm · Weekend hours vary',
    amenities: ['Campus Access', 'Study & Work Areas', 'Accessible Entrance'],
    mx: 0, my: 0, mw: 0, mh: 0,
    neighbors: {},
    photos: p4(P.dining),
    floors: [
      { id: 'beatty-hall-g', label: 'Ground Floor', rooms: [] },
      { id: 'beatty-hall-1', label: 'Floor 1', rooms: [] },
      { id: 'beatty-hall-2', label: 'Floor 2', rooms: [] },
      { id: 'beatty-hall-3', label: 'Floor 3', rooms: [] },
      { id: 'beatty-hall-g', label: 'Floor 4', rooms: [] },
      { id: 'beatty-hall-g', label: 'Floor 5', rooms: [] },
      { id: 'beatty-hall-g', label: 'Floor 6', rooms: [] },
    ],
  },
  {
    id: 'ira-allen', name: 'Iran Allan Building', short: 'Iran Allan',
    category: ['academic', 'office'], building: 'Wentworth Campus',
    description: 'Floor plans and room details for Iran Allan Building have not been added yet.',
    hours: 'Mon–Fri 7 am – 10 pm · Weekend hours vary',
    amenities: ['Campus Access', 'Study & Work Areas', 'Accessible Entrance'],
    mx: 0, my: 0, mw: 0, mh: 0,
    neighbors: {},
    photos: p4(P.lecture),
    floors: [
      { id: 'ira-allen-g', label: 'Ground Floor', rooms: [] },
      { id: 'ira-allen-g', label: 'Floor 1', rooms: [] },
      { id: 'ira-allen-g', label: 'Floor 2', rooms: [] },
    ],
  },
  {
    id: 'annex-central', name: 'Annex Central', short: 'Annex Central',
    category: ['academic'], building: 'Wentworth Campus',
    description: 'Floor plans and room details for Annex Central have not been added yet.',
    hours: 'Mon–Fri 7 am – 10 pm · Weekend hours vary',
    amenities: ['Campus Access', 'Study & Work Areas', 'Accessible Entrance'],
    mx: 0, my: 0, mw: 0, mh: 0,
    neighbors: {},
    photos: p4(P.lecture),
    floors: [
      { id: 'annex-central-g', label: 'Ground Floor', rooms: [] },
      { id: 'annex-central-g', label: 'Floor 1', rooms: [] },
      { id: 'annex-central-g', label: 'Floor 2', rooms: [] },
    ],
  },
  {
    id: 'annex-service', name: 'Annex Service Building', short: 'Annex Service',
    category: ['admin'], building: 'Wentworth Campus',
    description: 'Floor plans and room details for Annex Service Building have not been added yet.',
    hours: 'Mon–Fri 7 am – 10 pm · Weekend hours vary',
    amenities: ['Campus Access', 'Study & Work Areas', 'Accessible Entrance'],
    mx: 0, my: 0, mw: 0, mh: 0,
    neighbors: {},
    photos: p4(P.office),
    floors: [
      { id: 'annex-service-g', label: 'Ground Floor', rooms: [] },
    ],
  },
  {
    id: 'annex-south', name: 'Annex South', short: 'Annex South',
    category: ['academic'], building: 'Wentworth Campus',
    description: 'Floor plans and room details for Annex South have not been added yet.',
    hours: 'Mon–Fri 7 am – 10 pm · Weekend hours vary',
    amenities: ['Campus Access', 'Study & Work Areas', 'Accessible Entrance'],
    mx: 0, my: 0, mw: 0, mh: 0,
    neighbors: {},
    photos: p4(P.lecture),
    floors: [
      { id: 'annex-south-g', label: 'Ground Floor', rooms: [] },
    ],
  },
  {
    id: 'annex-north', name: 'Annex North', short: 'Annex North',
    category: ['academic'], building: 'Wentworth Campus',
    description: 'Floor plans and room details for Annex North have not been added yet.',
    hours: 'Mon–Fri 7 am – 10 pm · Weekend hours vary',
    amenities: ['Campus Access', 'Study & Work Areas', 'Accessible Entrance'],
    mx: 0, my: 0, mw: 0, mh: 0,
    neighbors: {},
    photos: p4(P.lecture),
    floors: [
      { id: 'annex-north-g', label: 'Ground Floor', rooms: [] },
    ],
  },
  {
    id: 'annex-east', name: 'Annex East', short: 'Annex East',
    category: ['academic'], building: 'Wentworth Campus',
    description: 'Floor plans and room details for Annex East have not been added yet.',
    hours: 'Mon–Fri 7 am – 10 pm · Weekend hours vary',
    amenities: ['Campus Access', 'Study & Work Areas', 'Accessible Entrance'],
    mx: 0, my: 0, mw: 0, mh: 0,
    neighbors: {},
    photos: p4(P.lecture),
    floors: [
      { id: 'annex-east-g', label: 'Ground Floor', rooms: [] },
    ],
  },
  {
    id: 'parking-lot-1', name: 'Annex Parking Lot', short: 'Annex Parking Lot',
    category: ['parking'], building: 'Wentworth Campus',
    description: 'Floor plans and room details for Annex Parking Lot have not been added yet.',
    hours: 'Mon–Fri 7 am – 10 pm · Weekend hours vary',
    amenities: ['Parking', 'Accessible Entrance'],
    mx: 0, my: 0, mw: 0, mh: 0,
    neighbors: {},
    photos: p4(P.office),
    floors: [
      { id: 'parking-lot-1-g', label: 'Ground Floor', rooms: [] },
    ],
  },
  {
    id: 'parking-lot-2', name: 'East Lot', short: 'East Lot',
    category: ['parking'], building: 'Wentworth Campus',
    description: 'Floor plans and room details for East Lot have not been added yet.',
    hours: 'Mon–Fri 7 am – 10 pm · Weekend hours vary',
    amenities: ['Parking', 'Accessible Entrance'],
    mx: 0, my: 0, mw: 0, mh: 0,
    neighbors: {},
    photos: p4(P.office),
    floors: [
      { id: 'parking-lot-2-g', label: 'Ground Floor', rooms: [] },
    ],
  },
  {
    id: 'parking-lot-3', name: 'Halleck Street Lot', short: 'Halleck Street Lot',
    category: ['parking'], building: 'Wentworth Campus',
    description: 'Parking for communiting students as well as overnight parking.',
    hours: 'Mon–Fri 7 am – 10 pm · Weekend hours vary',
    amenities: ['Parking', 'Accessible Entrance'],
    mx: 0, my: 0, mw: 0, mh: 0,
    neighbors: {},
    photos: p4(P.office),
    floors: [
      { id: 'parking-lot-3-g', label: 'Ground Floor', rooms: [] },
    ],
  },
  {
    id: 'sweeny-field', name: 'Sweeny Field', short: 'Sweeny Field',
    category: ['outdoors','parking'], building: 'Wentworth Campus',
    description: 'Home to sweeny baseball field. Housed above a parking garage,that containes EV chargers and Facilclty parking. The field is used for intramural and club sports, as well as varsity baseball and softball.',
    hours: 'Mon–Fri 7 am – 10 pm · Weekend hours vary',
    amenities: ['baseball Diamond', 'parking ', 'EV Chargers', 'accessible Entrance'],
    mx: 0, my: 0, mw: 0, mh: 0,
    neighbors: {},
    photos: p4(P.office),
    floors: [
       {
        id: 'sp-g', label: 'Parking Garage',
        rooms: [
        ],
      },
         {
        id: 'sp-g', label: 'Field Floor',
        rooms: [
        ],
      },
    ],
  },
]

export const CAMPUS_MAP = Object.fromEntries(CAMPUS.map(l => [l.id, l]))
