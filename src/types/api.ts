import type { Attribution } from '@/lib/attribution'

import { SortOrder } from './image'
import { Visibility } from './trip'
import { OverpackMode, User } from './user'

export type SendOtpRequest = {
  email: string
  username?: string
  is_registration: boolean
}

export type VerifyOtpRequest = {
  email: string
  otp: string
  is_registration: boolean
  username?: string
  /** Ad click / UTM data, stored only if this creates the account. */
  attribution?: Attribution
}

export type AuthResponse = {
  user: User
  token: string
}

export type UploadAvatar = {
  file: File
}

export type UploadInventory = {
  file: File
}

export type UploadImage = {
  file: File
  entity_id: number
}

/** Omitted fields are left alone; an empty string clears a profile field. */
export type UpdateUser = {
  display_name?: string
  email?: string
  unit_weight?: string
  unit_temperature?: string
  unit_distance?: string
  bio?: string
  instagram_url?: string
  youtube_url?: string
  twitter_url?: string
  facebook_url?: string
  snap_url?: string
  personal_url?: string
  overpack_mode?: OverpackMode
  overpack_include_consumables?: boolean
  default_trip_visibility?: Visibility
}

export type SaveProfile = {
  /** Set only when it changed. */
  username?: string
  fields: UpdateUser
}

export type UsernameAvailability = {
  available: boolean
  /** Why not, in words for the user. */
  reason: string | null
}

export type UpdateTripPhotoOrder = {
  pack_id: number
  sort_order: SortOrder[]
}

export type UpdateTripImage = {
  pack_id: number
  image_id: number
  caption: string | null
}

export type DeleteTripImageResponse = {
  trip_id: string
  image_id: string
}

export type CreateCategory = {
  name: string
  consumable?: boolean
}

export type CreateBrand = {
  name: string
}

export type CreateProduct = {
  brand_id: number
  name: string
}

export type ItemSortOrder = {
  id: number
  sort_order: number
}

export type UpdateItemSortOrder = ItemSortOrder[]

type PackItem = {
  item_id: number
  quantity: number
  worn: boolean
  sort_order: number
}

export type PackPayload = {
  title: string
  trip_id?: number
  items: PackItem[]
  /** The pack version the edits were made against; the API 409s if stale. */
  version?: number
}

export type UpdatePackItemPayload = {
  checked: boolean
}

export type LineError = { line: number; error: string }

export type ImportInventoryResponse = {
  success: boolean
  errors: LineError[]
  count: number
}

