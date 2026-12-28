import { format } from 'date-fns'
import { Globe, Link2, Lock, LucideIcon } from 'lucide-react'

import { Trip, Visibility } from '@/types/trip'
import { UserInfo } from '@/types/user'

type VisibilityOption = {
  value: Visibility
  label: string
  description: string
  icon: LucideIcon
}

export const VISIBILITY_OPTIONS: VisibilityOption[] = [
  {
    value: 'private',
    label: 'Private',
    description: 'Only you can open it. Links you already shared stop working.',
    icon: Lock,
  },
  {
    value: 'unlisted',
    label: 'Unlisted',
    description: "Anyone with the link can open it. It isn't listed anywhere.",
    icon: Link2,
  },
  {
    value: 'public',
    label: 'Public',
    description:
      'Anyone with the link can open it, and it will appear on your public profile.',
    icon: Globe,
  },
]

export const visibilityOption = (visibility: Visibility) =>
  VISIBILITY_OPTIONS.find(o => o.value === visibility) ?? VISIBILITY_OPTIONS[1]

export const shareUrl = (trip: Trip) => `https://packstack.io/pack/${trip.uuid}`

/** The user's page on the public site, or null while it doesn't exist: it is
 * live only as long as they have a public trip. */
export const publicProfileUrl = (user: UserInfo) =>
  user.trips.some(t => t.visibility === 'public' && !t.removed)
    ? `https://www.packstack.io/@${encodeURIComponent(user.username)}`
    : null

export const hasEnded = (trip: Trip) =>
  !!trip.end_date && trip.end_date < format(new Date(), 'yyyy-MM-dd')

/** Whether the user has confirmed what strangers will see: they do so before
 * their first public trip, or before new trips start public. Asking again after
 * they've taken it all back is fine; skipping it would not be. */
export const hasGonePublic = (user: UserInfo) =>
  user.default_trip_visibility === 'public' ||
  user.trips.some(t => t.visibility === 'public')
