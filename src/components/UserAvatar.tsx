import { FC } from 'react'

import { cn } from '@/lib/utils'
import { User } from '@/types/user'

interface Props {
  user: Pick<User, 'avatar' | 'display_name' | 'username'>
  className?: string
}

/** The user's photo, or their initial when they haven't added one. */
export const UserAvatar: FC<Props> = ({ user, className }) => {
  const name = user.display_name?.trim() || user.username

  return (
    <span
      className={cn(
        'inline-flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-2xl font-semibold text-muted-foreground',
        className
      )}
    >
      {user.avatar ? (
        <img src={user.avatar.s3_url} alt={name} className="size-full object-cover" />
      ) : (
        <span aria-hidden>{name.charAt(0).toUpperCase()}</span>
      )}
    </span>
  )
}
