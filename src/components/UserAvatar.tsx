import { FC, useState } from 'react'

import { cn } from '@/lib/utils'
import { User } from '@/types/user'

interface Props {
  user: Pick<User, 'avatar' | 'display_name' | 'username'>
  className?: string
}

/** The user's photo, or their initial when there is none or it won't load. */
export const UserAvatar: FC<Props> = ({ user, className }) => {
  const name = user.display_name?.trim() || user.username
  const url = user.avatar?.s3_url
  // Holds the URL, not a flag, so a new photo gets its own try.
  const [failedUrl, setFailedUrl] = useState<string>()

  return (
    <span
      className={cn(
        'inline-flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-2xl font-semibold text-muted-foreground',
        className
      )}
    >
      {url && url !== failedUrl ? (
        <img
          src={url}
          alt={name}
          className="size-full object-cover"
          onError={() => setFailedUrl(url)}
        />
      ) : (
        <span aria-hidden>{name.charAt(0).toUpperCase()}</span>
      )}
    </span>
  )
}
