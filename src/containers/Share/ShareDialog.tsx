import { FC, useState } from 'react'
import { Copy } from 'lucide-react'

import { Button, Input } from '@/components/ui'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { useToast } from '@/hooks/useToast'
import { useUser } from '@/hooks/useUser'
import { Mixpanel } from '@/lib/mixpanel'
import { cn } from '@/lib/utils'
import { hasGonePublic, shareUrl, VISIBILITY_OPTIONS } from '@/lib/visibility'
import { useUpdateTripVisibility } from '@/queries/trip'
import { Trip, Visibility } from '@/types/trip'

import { FirstPublish } from './FirstPublish'

interface Props {
  trip: Trip
  onClose: () => void
  /** Go straight to making the trip public. */
  publish?: boolean
}

/** Mount to open: it starts from the trip's saved visibility each time. */
export const ShareDialog: FC<Props> = ({ trip, onClose, publish }) => {
  const user = useUser()
  const { toast } = useToast()
  const updateVisibility = useUpdateTripVisibility()
  const needsConfirming = !hasGonePublic(user)
  const [confirming, setConfirming] = useState(!!publish && needsConfirming)

  // Shown at once; falls back to the saved value if the save fails.
  const selected = updateVisibility.isPending
    ? updateVisibility.variables.visibility
    : trip.visibility
  const isPrivate = selected === 'private'

  const save = async (visibility: Visibility) => {
    try {
      await updateVisibility.mutateAsync({ id: trip.id, visibility })
      Mixpanel.track('Trip:Visibility changed', {
        id: trip.uuid,
        from: trip.visibility,
        to: visibility,
      })
      return true
    } catch {
      toast({
        title: "Couldn't change who can see this trip",
        description: 'Please try again in a moment.',
      })
      return false
    }
  }

  const onSelect = (visibility: Visibility) => {
    if (visibility === trip.visibility) return
    if (visibility === 'public' && needsConfirming) setConfirming(true)
    else save(visibility)
  }

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl(trip))
      Mixpanel.track('Trip:Copy shareable link', { id: trip.uuid })
      toast({ title: 'Link copied', duration: 1000 })
    } catch {
      toast({ title: "Couldn't copy the link" })
    }
  }

  if (confirming) {
    return (
      <FirstPublish
        trip={trip}
        onBack={() => setConfirming(false)}
        onClose={onClose}
        onConfirm={async () => {
          if (await save('public')) setConfirming(false)
        }}
      />
    )
  }

  return (
    <Dialog open onOpenChange={open => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share trip</DialogTitle>
          <DialogDescription className="truncate pr-6">
            {trip.title}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-5 px-6 py-5">
          <fieldset
            className="flex flex-col gap-2"
            disabled={updateVisibility.isPending}
          >
            <legend className="sr-only">Who can see this trip</legend>
            {VISIBILITY_OPTIONS.map(({ value, label, description, icon: Icon }) => (
              <label
                key={value}
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-md border p-3 transition-colors hover:bg-accent/40',
                  'has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50',
                  selected === value && 'border-primary bg-primary/5'
                )}
              >
                <input
                  type="radio"
                  name="visibility"
                  value={value}
                  checked={selected === value}
                  onChange={() => onSelect(value)}
                  className="sr-only"
                />
                <Icon
                  size={16}
                  aria-hidden
                  className={cn(
                    'mt-0.5 shrink-0 text-muted-foreground',
                    selected === value && 'text-primary'
                  )}
                />
                <span>
                  <span className="block text-sm font-medium text-foreground">
                    {label}
                  </span>
                  <span className="mt-0.5 block font-sans text-xs text-muted-foreground">
                    {description}
                  </span>
                </span>
              </label>
            ))}
          </fieldset>

          {isPrivate ? (
            <p className="text-xs text-muted-foreground">
              There is no link to share while this trip is private. If you just
              changed it, copies of the page can stay up for about a minute.
            </p>
          ) : (
            <div className="flex gap-2">
              <Input
                readOnly
                aria-label="Link to this trip"
                value={shareUrl(trip)}
                onFocus={e => e.target.select()}
              />
              <Button type="button" onClick={onCopy}>
                <Copy />
                Copy link
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
