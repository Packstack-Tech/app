import * as z from 'zod'

import { UpdateUser } from '@/types/api'
import { User } from '@/types/user'

export const DISPLAY_NAME_MAX = 50
export const BIO_MAX = 500
// Same as MAX_USERNAME_CHANGES in api/app/utils/username.py.
export const USERNAME_CHANGES_MAX = 3

// Same rules as api/app/utils/username.py, which has the final say.
const usernameSchema = z
  .string()
  .min(3, 'Use at least 3 characters')
  .max(15, 'Use at most 15 characters')
  .regex(
    /^[A-Za-z0-9]([A-Za-z0-9_-]*[A-Za-z0-9])?$/,
    'Use only letters, numbers, hyphens and underscores, starting and ending with a letter or number'
  )

export const usernameError = (username: string) => {
  const result = usernameSchema.safeParse(username)
  return result.success ? null : result.error.issues[0].message
}

export const LINK_FIELDS = [
  { name: 'personal_url', label: 'Website', placeholder: 'https://example.com' },
  { name: 'instagram_url', label: 'Instagram', placeholder: 'https://instagram.com/you' },
  { name: 'youtube_url', label: 'YouTube', placeholder: 'https://youtube.com/@you' },
  { name: 'twitter_url', label: 'X', placeholder: 'https://x.com/you' },
  { name: 'facebook_url', label: 'Facebook', placeholder: 'https://facebook.com/you' },
  { name: 'snap_url', label: 'Snapchat', placeholder: 'https://snapchat.com/add/you' },
] as const

type LinkField = (typeof LINK_FIELDS)[number]['name']

/** "instagram.com/you" is what people type; the API wants the full address. */
export const normalizeUrl = (value: string) => {
  const url = value.trim()
  return !url || /^[a-z][a-z0-9+.-]*:/i.test(url) ? url : `https://${url}`
}

export const isWebUrl = (value: string) => {
  try {
    const url = new URL(value)
    return (
      ['http:', 'https:'].includes(url.protocol) &&
      url.hostname.includes('.') &&
      !url.username &&
      !/\s/.test(value)
    )
  } catch {
    return false
  }
}

export type ProfileValues = Record<LinkField, string> & {
  username: string
  display_name: string
  bio: string
}

export const profileValues = (user: ProfileSource): ProfileValues => ({
  username: user.username,
  display_name: user.display_name ?? '',
  bio: user.bio ?? '',
  personal_url: user.personal_url ?? '',
  instagram_url: user.instagram_url ?? '',
  youtube_url: user.youtube_url ?? '',
  twitter_url: user.twitter_url ?? '',
  facebook_url: user.facebook_url ?? '',
  snap_url: user.snap_url ?? '',
})

type ProfileSource = Pick<
  User,
  'username' | 'display_name' | 'bio' | LinkField
>

/** Values saved before these rules existed may break them, and must not block
 * saving something else, so only changed ones are checked. */
export const profileSchema = (saved: ProfileValues) => {
  const link = (field: LinkField) =>
    z
      .string()
      .transform(value => (value === saved[field] ? value : normalizeUrl(value)))
      .refine(value => !value || value === saved[field] || isWebUrl(value), {
        message: 'Enter a full web address, like https://example.com',
      })

  return z.object({
    username: z
      .string()
      .trim()
      .superRefine((value, ctx) => {
        const message = value === saved.username ? null : usernameError(value)
        if (message) ctx.addIssue({ code: 'custom', message })
      }),
    display_name: z
      .string()
      .trim()
      .max(DISPLAY_NAME_MAX, `Use at most ${DISPLAY_NAME_MAX} characters`),
    bio: z.string().trim().max(BIO_MAX, `Use at most ${BIO_MAX} characters`),
    personal_url: link('personal_url'),
    instagram_url: link('instagram_url'),
    youtube_url: link('youtube_url'),
    twitter_url: link('twitter_url'),
    facebook_url: link('facebook_url'),
    snap_url: link('snap_url'),
  })
}

/** What differs from `saved`. An empty string clears the field. */
export const changedProfile = (values: ProfileValues, saved: ProfileValues) => {
  const { username, ...rest } = values
  const fields = Object.fromEntries(
    Object.entries(rest).filter(
      ([key, value]) => value !== saved[key as keyof ProfileValues]
    )
  ) as UpdateUser
  return {
    username: username !== saved.username ? username : undefined,
    fields,
  }
}
