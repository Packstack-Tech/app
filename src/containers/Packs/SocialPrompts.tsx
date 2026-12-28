import { FC, ReactNode, useEffect, useRef, useState } from 'react'
import { differenceInCalendarDays, parseISO } from 'date-fns'
import { XIcon } from 'lucide-react'
import { useNavigate } from '@tanstack/react-router'

import { Button } from '@/components/ui'
import { ShareDialog } from '@/containers/Share/ShareDialog'
import { useUser } from '@/hooks/useUser'
import { Mixpanel } from '@/lib/mixpanel'
import { dismissPrompt, isPromptDismissed } from '@/lib/preferences'
import { LINK_FIELDS } from '@/lib/profile'
import { hasEnded } from '@/lib/visibility'
import { Trip } from '@/types/trip'
import { UserInfo } from '@/types/user'

/** How long after a trip ends it's still worth asking about. */
const PUBLISH_PROMPT_DAYS = 60

const missingFromProfile = (user: UserInfo) =>
  [
    !user.avatar && 'a photo',
    !user.display_name && 'a display name',
    !user.bio && 'a bio',
    !LINK_FIELDS.some(({ name }) => user[name]) && 'a link',
  ].filter(part => !!part)

/** The latest trip that ended recently and is still unlisted. A private one was
 * made private on purpose, so it's left alone. */
const tripToPublish = (trips: Trip[], isDismissed: (id: number) => boolean) =>
  trips
    .filter(
      trip =>
        trip.visibility === 'unlisted' &&
        hasEnded(trip) &&
        differenceInCalendarDays(new Date(), parseISO(trip.end_date!)) <=
          PUBLISH_PROMPT_DAYS &&
        !isDismissed(trip.id)
    )
    .sort((a, b) => b.end_date!.localeCompare(a.end_date!))[0]

/** Render only behind SOCIAL_PROMPTS_ENABLED. */
export const SocialPrompts: FC = () => {
  const user = useUser()
  const navigate = useNavigate()
  const [, refresh] = useState(0)
  const [publishing, setPublishing] = useState<number | null>(null)

  const profileKey = `profile.${user.id}`
  const tripKey = (id: number) => `publish.${user.id}.${id}`
  const dismiss = (key: string) => {
    dismissPrompt(key)
    refresh(n => n + 1)
  }

  const missing = missingFromProfile(user)
  const showProfile = missing.length > 0 && !isPromptDismissed(profileKey)
  const trip = tripToPublish(user.trips, id => isPromptDismissed(tripKey(id)))
  // Looked up by id, so the dialog stays open once the trip is public and no
  // longer the one to ask about.
  const publishingTrip = user.trips.find(t => t.id === publishing)

  return (
    <>
      {(showProfile || trip) && (
        <div className="grid gap-3 sm:grid-cols-2">
          {showProfile && (
            <PromptCard
              event="ProfilePrompt"
              props={{ missing: missing.length }}
              title="Finish your public profile"
              action="Edit profile"
              onAction={() => navigate({ to: '/settings/profile' })}
              onDismiss={() => dismiss(profileKey)}
            >
              Still to add: {missing.join(', ')}.
            </PromptCard>
          )}
          {trip && (
            <PromptCard
              key={trip.id}
              event="PublishPrompt"
              props={{ id: trip.uuid }}
              title={`How was ${trip.title}?`}
              action="Make it public"
              onAction={() => setPublishing(trip.id)}
              onDismiss={() => dismiss(tripKey(trip.id))}
            >
              Share your gear list on your public profile to help others plan.
            </PromptCard>
          )}
        </div>
      )}
      {publishingTrip && (
        <ShareDialog
          publish
          trip={publishingTrip}
          onClose={() => setPublishing(null)}
        />
      )}
    </>
  )
}

interface PromptCardProps {
  /** Mixpanel prefix: `<event>:Shown`, `:Clicked` and `:Dismissed`. */
  event: string
  props: object
  title: string
  action: string
  onAction: () => void
  onDismiss: () => void
  children: ReactNode
}

const PromptCard: FC<PromptCardProps> = ({
  event,
  props,
  title,
  action,
  onAction,
  onDismiss,
  children,
}) => {
  const tracked = useRef(false)
  useEffect(() => {
    if (tracked.current) return
    tracked.current = true
    Mixpanel.track(`${event}:Shown`, props)
  }, [event, props])

  return (
    <section className="relative flex flex-col items-start gap-2 rounded-lg border border-primary/40 bg-card p-4">
      <h2 className="pr-8 text-base font-semibold">{title}</h2>
      <p className="text-sm">{children}</p>
      <Button
        size="sm"
        className="mt-1"
        onClick={() => {
          Mixpanel.track(`${event}:Clicked`, props)
          onAction()
        }}
      >
        {action}
      </Button>
      <Button
        variant="ghost"
        size="icon-xs"
        className="absolute right-3 top-3"
        aria-label={`Dismiss: ${title}`}
        onClick={() => {
          Mixpanel.track(`${event}:Dismissed`, props)
          onDismiss()
        }}
      >
        <XIcon />
      </Button>
    </section>
  )
}
