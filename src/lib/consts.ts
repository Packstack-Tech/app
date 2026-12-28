export type SYSTEM_UNIT = 'METRIC' | 'IMPERIAL'

export enum DISTANCE {
  Miles = 'MI',
  Kilometers = 'KM',
}

export enum DISTANCE_LABEL {
  MI = 'Miles',
  KM = 'km',
}

export enum TEMP {
  Fahrenheit = 'F',
  Celsius = 'C',
}

export enum TRIP_STATUS {
  PLANNING = 'Planning',
  IN_PROGRESS = 'In Progress',
  COMPLETED = 'Completed',
}

export const DATE_SHORT = 'MMM D'
export const DATE_FULL = DATE_SHORT + ', YYYY'

export const distances = [
  {
    label: 'Miles',
    value: DISTANCE.Miles,
  },
  {
    label: 'Kilometers',
    value: DISTANCE.Kilometers,
  },
]

export const temps = [
  {
    label: 'F',
    value: TEMP.Fahrenheit,
  },
  {
    label: 'C',
    value: TEMP.Celsius,
  },
]

export const weightUnits = [
  {
    label: 'Metric',
    value: 'METRIC',
  },
  {
    label: 'Imperial',
    value: 'IMPERIAL',
  },
]

export const DraggableTypes = {
  PHOTO: 'photo',
}

// RevenueCat entitlement that unlocks premium access. This is the shared
// entitlement identifier across every platform product (Apple/Google/Web),
// not a per-store product ID.
export const ENTITLEMENT_ID = 'Full Access'

// The offering the paywall presents (monthly, annual and one-time Pro). Asked
// for by ID, same as mobile (mobile/src/lib/consts.ts). Once it's set as the
// default offering in RevenueCat, both apps could go back to following
// `current`.
export const PAYWALL_OFFERING_ID = 'tiered_offerings'

// Used only if PAYWALL_OFFERING_ID is missing or has no web-purchasable
// packages AND the dashboard's "current" pointer is unset.
export const FALLBACK_OFFERING_ID = 'web_full_access'

// Number of active (non-removed) trips a non-subscribed user may have.
export const FREE_TRIP_LIMIT = 3
export const FREE_KIT_LIMIT = 1

// Number of packs a non-subscribed user may have within a single trip. Note
// this is separate from FREE_TRIP_LIMIT: that one caps the trips listed on the
// Packs tab, this one caps the pack variants inside one trip.
export const FREE_PACKS_PER_TRIP = 1

// The "finish your profile" card and the "make this public" nudge on the Packs
// page. They point people at their public profile page on packstack.io.
export const SOCIAL_PROMPTS_ENABLED: boolean = true

// Mobile app store listings. Used by the "Get the app" bar shown to
// phone-sized browsers in the web app and by the iOS Smart App Banner in
// index.html (app-id below must match APP_STORE_URL).
export const APP_STORE_ID = '6760873801'
export const APP_STORE_URL = `https://apps.apple.com/us/app/packstack-app/id${APP_STORE_ID}`
export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=io.packstack.mobile'
