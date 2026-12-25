import { ChangeEvent, FC, useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui'
import { UserAvatar } from '@/components/UserAvatar'
import { useToast } from '@/hooks/useToast'
import { useUser } from '@/hooks/useUser'
import { loadImage } from '@/lib/cropImage'
import { Mixpanel } from '@/lib/mixpanel'
import { useDeleteAvatar } from '@/queries/user'

import { AvatarCropDialog } from './AvatarCropDialog'

export const AvatarSettings: FC = () => {
  const user = useUser()
  const { toast } = useToast()
  const deleteAvatar = useDeleteAvatar()
  const inputRef = useRef<HTMLInputElement>(null)
  const [src, setSrc] = useState<string | null>(null)

  useEffect(() => {
    if (!src) return
    return () => URL.revokeObjectURL(src)
  }, [src])

  const onPick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    // Lets the same file be picked again after a cancel.
    e.target.value = ''
    if (!file) return

    const url = URL.createObjectURL(file)
    try {
      await loadImage(url)
      setSrc(url)
    } catch {
      URL.revokeObjectURL(url)
      toast({
        title: "Couldn't open that photo",
        description: 'Try a JPEG, PNG or WebP image.',
      })
    }
  }

  const onRemove = () =>
    deleteAvatar.mutate(undefined, {
      onSuccess: () => Mixpanel.track('Avatar:Removed'),
      onError: () =>
        toast({
          title: "Couldn't remove your photo",
          description: 'Please try again in a moment.',
        }),
    })

  return (
    <section className="flex flex-col gap-4">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Photo
      </h3>
      <div className="flex items-center gap-4">
        <UserAvatar user={user} />
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={() => inputRef.current?.click()}>
            {user.avatar ? 'Change photo' : 'Add photo'}
          </Button>
          {user.avatar && (
            <Button
              type="button"
              variant="ghost"
              disabled={deleteAvatar.isPending}
              onClick={onRemove}
            >
              Remove
            </Button>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          aria-label="Choose a profile photo"
          className="hidden"
          onChange={onPick}
        />
      </div>
      {src && <AvatarCropDialog key={src} src={src} onClose={() => setSrc(null)} />}
    </section>
  )
}
