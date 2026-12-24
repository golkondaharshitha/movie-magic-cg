export type SeatCategory = 'Recliner' | 'Prime' | 'Classic'

export type Theatre = {
  id: string
  name: string
  area: string
  cityId: string
  formats: string[]
  prices: Record<SeatCategory, number>
  amenities: string[]
}

export type City = {
  id: string
  name: string
  state: string
  areas: string[]
}

export const CITIES: City[] = [
  { id: 'hyderabad', name: 'Hyderabad', state: 'Telangana', areas: ['Gachibowli', 'Hitech City', 'Banjara Hills', 'Kukatpally', 'Ameerpet', 'Dilsukhnagar'] },
  { id: 'bengaluru', name: 'Bengaluru', state: 'Karnataka', areas: ['Whitefield', 'Koramangala', 'Malleshwaram', 'Electronic City', 'Indiranagar'] },
  { id: 'chennai', name: 'Chennai', state: 'Tamil Nadu', areas: ['Vadapalani', 'T. Nagar', 'Velachery', 'Royapettah', 'OMR'] },
  { id: 'mumbai', name: 'Mumbai', state: 'Maharashtra', areas: ['Andheri', 'Lower Parel', 'Bandra', 'Malad', 'Powai'] },
  { id: 'delhi', name: 'Delhi NCR', state: 'Delhi', areas: ['Saket', 'Connaught Place', 'Vasant Kunj', 'Gurugram', 'Noida'] },
  { id: 'kochi', name: 'Kochi', state: 'Kerala', areas: ['Edappally', 'Vyttila', 'MG Road', 'Kakkanad'] },
  { id: 'vijayawada', name: 'Vijayawada', state: 'Andhra Pradesh', areas: ['Benz Circle', 'MG Road', 'Governorpet'] },
  { id: 'visakhapatnam', name: 'Visakhapatnam', state: 'Andhra Pradesh', areas: ['Siripuram', 'Dwaraka Nagar', 'Gajuwaka'] },
]

type TheatreSeed = [name: string, area: string, formats: string[], base: number]

const SEEDS: Record<string, TheatreSeed[]> = {
  hyderabad: [
    ['AMB Cinemas', 'Gachibowli', ['Dolby Atmos', '4K'], 295],
    ['Prasads Multiplex', 'Banjara Hills', ['IMAX', 'Dolby Atmos'], 250],
    ['PVR Inorbit', 'Hitech City', ['Dolby Atmos', 'Recliner'], 270],
    ['INOX GVK One', 'Banjara Hills', ['Insignia', '4K'], 310],
    ['Asian Mukta A2', 'Kukatpally', ['Dolby 7.1'], 175],
    ['Cinepolis Manjeera Mall', 'Kukatpally', ['4DX', 'Dolby Atmos'], 240],
    ['PVR Ameerpet', 'Ameerpet', ['2K', 'Dolby 7.1'], 190],
    ['Sree Ramulu 70MM', 'Dilsukhnagar', ['70MM', 'Dolby Atmos'], 150],
  ],
  bengaluru: [
    ['PVR VR Bengaluru', 'Whitefield', ['IMAX', 'Dolby Atmos'], 320],
    ['INOX Forum Mall', 'Koramangala', ['Insignia', '4K'], 300],
    ['Cinepolis Orion Mall', 'Malleshwaram', ['4DX', 'Dolby Atmos'], 280],
    ['PVR Phoenix Marketcity', 'Whitefield', ['Gold', 'Dolby Atmos'], 290],
    ['Miraj Cinemas', 'Electronic City', ['2K'], 180],
    ['INOX Indiranagar', 'Indiranagar', ['Dolby 7.1'], 230],
  ],
  chennai: [
    ['PVR Palazzo', 'Vadapalani', ['IMAX', 'Dolby Atmos'], 250],
    ['AGS Cinemas', 'T. Nagar', ['Dolby Atmos'], 190],
    ['Rohini Silver Screens', 'Vadapalani', ['Dolby Atmos', '4K'], 180],
    ['PVR Grand Galada', 'Velachery', ['Gold', 'Recliner'], 270],
    ['Sathyam Cinemas', 'Royapettah', ['Dolby Atmos', 'Laser'], 220],
    ['INOX Marina Mall', 'OMR', ['Insignia', '4K'], 240],
  ],
  mumbai: [
    ['PVR Icon Infiniti', 'Andheri', ['IMAX', 'Dolby Atmos'], 380],
    ['INOX Atria Mall', 'Lower Parel', ['Insignia', 'Laser'], 420],
    ['Cinepolis Andheri', 'Andheri', ['4DX', 'Dolby Atmos'], 340],
    ['Gaiety Galaxy', 'Bandra', ['Dolby 7.1'], 200],
    ['PVR Infiniti Malad', 'Malad', ['Gold', 'Recliner'], 360],
    ['Carnival Powai', 'Powai', ['2K'], 260],
  ],
  delhi: [
    ['PVR Select Citywalk', 'Saket', ['IMAX', 'Dolby Atmos'], 400],
    ['PVR Plaza', 'Connaught Place', ['Dolby 7.1', 'Heritage'], 280],
    ['INOX Nehru Place', 'Vasant Kunj', ['Insignia', '4K'], 360],
    ['Cinepolis DLF Avenue', 'Saket', ['4DX', 'Dolby Atmos'], 350],
    ['PVR Ambience Mall', 'Gurugram', ['Gold', 'Recliner'], 420],
    ['INOX DLF Mall of India', 'Noida', ['Laser', 'Dolby Atmos'], 330],
  ],
  kochi: [
    ['PVR Lulu Mall', 'Edappally', ['IMAX', 'Dolby Atmos'], 260],
    ['Cinepolis Centre Square', 'MG Road', ['4K', 'Dolby Atmos'], 230],
    ['Vanitha Cineplex', 'Edappally', ['Dolby Atmos'], 180],
    ['Shenoys Cinemax', 'MG Road', ['Dolby 7.1'], 160],
    ['INOX Forum Kochi', 'Vyttila', ['Insignia', 'Laser'], 250],
    ['Kairali Sree', 'Kakkanad', ['2K'], 140],
  ],
  vijayawada: [
    ['PVR Ripples Mall', 'Benz Circle', ['Dolby Atmos'], 200],
    ['INOX LEPL Icon', 'MG Road', ['4K', 'Dolby Atmos'], 210],
    ['Trendset Mall Cinemas', 'Benz Circle', ['Recliner', '4K'], 230],
    ['Sri Raja Theatre', 'Governorpet', ['70MM'], 120],
  ],
  visakhapatnam: [
    ['INOX Varun Beach', 'Siripuram', ['Insignia', 'Dolby Atmos'], 230],
    ['CMR Central', 'Dwaraka Nagar', ['Dolby Atmos'], 180],
    ['Sri Kanya Theatre', 'Gajuwaka', ['70MM'], 120],
    ['Cinepolis CMR', 'Dwaraka Nagar', ['4DX'], 220],
  ],
}

function slug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export const THEATRES: Theatre[] = Object.entries(SEEDS).flatMap(([cityId, seeds]) =>
  seeds.map(([name, area, formats, base]) => ({
    id: `${cityId}-${slug(name)}`,
    name,
    area,
    cityId,
    formats,
    prices: {
      Classic: base,
      Prime: Math.round((base * 1.35) / 10) * 10,
      Recliner: Math.round((base * 2.1) / 10) * 10,
    },
    amenities: ['M-Ticket', 'Food & Beverage', ...(base > 250 ? ['Parking'] : [])],
  })),
)

export function getCity(id: string) {
  return CITIES.find((c) => c.id === id)
}

export function getTheatre(id: string) {
  return THEATRES.find((t) => t.id === id)
}

export function theatresInCity(cityId: string) {
  return THEATRES.filter((t) => t.cityId === cityId)
}
