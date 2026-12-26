import { FC } from 'react'

import { UserAvatar } from '@/components/UserAvatar'
import { LINK_FIELDS, normalizeUrl, ProfileValues } from '@/lib/profile'
import { AvatarImage } from '@/types/image'

interface Props {
  values: ProfileValues
  avatar: AvatarImage | null
}

/** The profile as other people will see it. */
export const ProfilePreview: FC<Props> = ({ values, avatar }) => {
  const username = values.username.trim()
  const displayName = values.display_name.trim()
  const bio = values.bio.trim()
  const links = LINK_FIELDS.filter(({ name }) => normalizeUrl(values[name]))

  return (
    <div className="flex flex-col gap-3 rounded-lg border bg-card p-4">
      <div className="flex items-center gap-3">
        <UserAvatar
          user={{ avatar, username, display_name: displayName }}
          className="size-14 text-xl"
        />
        <div className="min-w-0">
          <p className="truncate font-semibold text-foreground">
            {displayName || `@${username}`}
          </p>
          {displayName && (
            <p className="truncate text-sm text-muted-foreground">@{username}</p>
          )}
        </div>
      </div>
      {bio && <p className="whitespace-pre-line break-words text-sm">{bio}</p>}
      {links.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {links.map(({ name, label }) => (
            <span
              key={name}
              className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground"
            >
              {label}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
