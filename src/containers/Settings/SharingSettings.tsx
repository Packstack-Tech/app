import { FC, useState } from 'react'

import { Label } from '@/components/ui/Label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import { FirstPublish } from '@/containers/Share/FirstPublish'
import { useToast } from '@/hooks/useToast'
import { useUser } from '@/hooks/useUser'
import { Mixpanel } from '@/lib/mixpanel'
import { hasGonePublic, VISIBILITY_OPTIONS } from '@/lib/visibility'
import { useUpdateUser } from '@/queries/user'
import { Visibility } from '@/types/trip'

const HELP: Record<Visibility, string> = {
  private: 'Only you can open them until you share them.',
  unlisted: "Anyone with the link can open them. They aren't listed anywhere.",
  public: 'They appear on your public profile as soon as you create them.',
}

/** Who can see new trips. Saved on change, like the over-packing settings. */
export const SharingSettings: FC = () => {
  const user = useUser()
  const { toast } = useToast()
  const updateUser = useUpdateUser()
  const [confirming, setConfirming] = useState(false)
  const saved = user.default_trip_visibility

  const save = async (visibility: Visibility) => {
    try {
      await updateUser.mutateAsync({ default_trip_visibility: visibility })
      Mixpanel.track('Settings:Default visibility changed', {
        from: saved,
        to: visibility,
      })
      return true
    } catch {
      toast({
        title: "Couldn't save your settings",
        description: 'Please try again in a moment.',
      })
      return false
    }
  }

  const onSelect = (visibility: Visibility) => {
    if (visibility === 'public' && !hasGonePublic(user)) setConfirming(true)
    else save(visibility)
  }

  return (
    <section className="flex flex-col gap-4">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Sharing
      </h3>
      <div className="flex items-center justify-between gap-4">
        <div>
          <Label htmlFor="default-visibility" className="text-sm">
            New trips start as
          </Label>
          <p className="text-xs text-muted-foreground">
            {HELP[saved]}{' '}
            Trips you already have won&apos;t change, and copies of a trip start
            unlisted.
          </p>
        </div>
        <Select
          value={saved}
          onValueChange={v => onSelect(v as Visibility)}
          disabled={updateUser.isPending}
        >
          <SelectTrigger id="default-visibility" className="w-28 shrink-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {VISIBILITY_OPTIONS.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {confirming && (
        <FirstPublish
          onClose={() => setConfirming(false)}
          onConfirm={async () => {
            if (await save('public')) setConfirming(false)
          }}
        />
      )}
    </section>
  )
}
