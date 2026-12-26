import { TripImage } from './image'
import { User } from './user'

type BaseTrip = {
  title: string
  location?: string
  start_date?: string
  end_date?: string
  temp_min?: number
  temp_max?: number
  temp_category?: string
  distance?: number
  daily_elevation_gain?: number
  terrain?: string
  pace?: string
  notes?: string
  trail_system?: string | null
  enrich_status?: 'pending' | 'processing' | 'completed' | 'failed' | null
}

export type Visibility = 'private' | 'unlisted' | 'public'

export type CreateTrip = BaseTrip

export type TripFormProps = CreateTrip

export type EditTrip = CreateTrip & {
  id: number
  removed?: boolean
}

export type Trip = BaseTrip & {
  id: number
  uuid: string
  user_id: number
  visibility: Visibility
  removed: boolean
  created_at: string
  updated_at: string

  user: User
  images: TripImage[]
}
