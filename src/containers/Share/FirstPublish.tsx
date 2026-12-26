import { FC, useState } from 'react'

import { Button } from '@/components/ui'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { Form } from '@/components/ui/Form'
import { DisplayNameField } from '@/containers/PublicProfile/DisplayNameField'
import { ProfilePreview } from '@/containers/PublicProfile/ProfilePreview'
import { useProfileForm } from '@/containers/PublicProfile/useProfileForm'
import { UsernameField } from '@/containers/PublicProfile/UsernameField'
import { useUser } from '@/hooks/useUser'
import { ProfileValues } from '@/lib/profile'
import { formatDateRange } from '@/lib/tripDetails'
import { hasEnded } from '@/lib/visibility'
import { Trip } from '@/types/trip'

interface Props {
  /** The trip to make public. Without one, it's for the account setting that
   * starts new trips as public. */
  trip?: Trip
  /** Omit when there is no step to go back to; the button then closes. */
  onBack?: () => void
  onClose: () => void
  /** Makes the trip public, or saves the setting. */
  onConfirm: () => Promise<void>
}

/** Before anything of someone's is public: who they'll appear as, and what others
 * will see. */
export const FirstPublish: FC<Props> = ({ trip, onBack, onClose, onConfirm }) => {
  const user = useUser()
  const { form, save } = useProfileForm(user)
  const [busy, setBusy] = useState(false)

  const onSubmit = async (values: ProfileValues) => {
    setBusy(true)
    if (await save(values)) await onConfirm()
    setBusy(false)
  }

  return (
    <Dialog open onOpenChange={open => !open && !busy && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Before you go public</DialogTitle>
          <DialogDescription>
            {trip
              ? 'This is your first public trip.'
              : 'Every trip you create from now on will start public.'}{' '}
            Check how you will appear and what others will see.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="flex flex-col gap-5 px-6 py-5">
              <DisplayNameField form={form} />
              <UsernameField form={form} user={user} />

              <section className="flex flex-col gap-2">
                <h3 className="text-sm font-medium">What others will see</h3>
                <ProfilePreview values={form.watch()} avatar={user.avatar} />
                <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-muted-foreground">
                  <li>
                    {trip ? (
                      <>
                        <span className="font-medium text-foreground">{trip.title}</span>
                        {trip.location && trip.location !== trip.title && `, ${trip.location}`}
                      </>
                    ) : (
                      "Each new trip's name and location"
                    )}
                    , with its full gear list.
                  </li>
                  <li>Your trip notes and the notes on each item.</li>
                  <li>
                    {trip && hasEnded(trip)
                      ? `The trip dates (${formatDateRange(trip.start_date, trip.end_date)}).`
                      : 'The trip dates, once the trip is over. They stay hidden until then.'}
                  </li>
                </ul>
                <p className="text-sm text-muted-foreground">
                  {trip
                    ? 'The trip will appear on your public profile, and anyone with the link can open it. You can change this at any time.'
                    : 'New trips will appear on your public profile as soon as you create them. You can change any of them from its Share button.'}
                </p>
              </section>
            </div>

            <DialogFooter className="flex justify-end gap-2">
              <Button type="button" variant="outline" disabled={busy} onClick={onBack ?? onClose}>
                {onBack ? 'Back' : 'Cancel'}
              </Button>
              <Button disabled={busy}>
                {trip ? 'Make public' : 'Start trips as public'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
