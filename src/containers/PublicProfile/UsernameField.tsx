import { FC } from 'react'
import { UseFormReturn } from 'react-hook-form'

import { Input } from '@/components/ui'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/Form'
import { useDebounced } from '@/hooks/useDebounced'
import { ProfileValues, USERNAME_CHANGES_MAX, usernameError } from '@/lib/profile'
import { useUsernameAvailability } from '@/queries/user'
import { User } from '@/types/user'

interface Props {
  form: UseFormReturn<ProfileValues>
  user: Pick<User, 'username' | 'username_changes'>
}

export const UsernameField: FC<Props> = ({ form, user }) => {
  const current = user.username
  const left = Math.max(0, USERNAME_CHANGES_MAX - user.username_changes)
  const value = form.watch('username').trim()
  const settled = useDebounced(value)
  const changed = value !== current
  const problem = changed ? usernameError(value) : null
  const { data } = useUsernameAvailability(
    settled,
    changed && !problem && settled === value
  )
  const status = settled === value && !problem ? data : undefined

  return (
    <FormField
      control={form.control}
      name="username"
      render={({ field, fieldState }) => (
        <FormItem>
          <FormLabel>Username</FormLabel>
          <FormControl>
            <Input
              {...field}
              readOnly={left === 0}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
            />
          </FormControl>
          {!fieldState.error && (
            <FormDescription aria-live="polite">
              {!changed && left > 0 && (
                <>
                  Always shown on what you share. You can change it{' '}
                  {left === 1 ? 'once more' : `${left} more times`}.
                </>
              )}
              {!changed && left === 0 && (
                <>
                  You&apos;ve changed your username {USERNAME_CHANGES_MAX} times,
                  which is the limit. Need to change it again?{' '}
                  <a className="link" href="mailto:support@packstack.io">
                    Contact us
                  </a>
                  .
                </>
              )}
              {changed && !status && (problem ?? 'Checking…')}
              {changed && status?.available && (
                <span className="text-primary">
                  Available. Your old username stays reserved for you.
                </span>
              )}
              {changed && status && !status.available && (
                <span className="text-destructive">{status.reason}</span>
              )}
            </FormDescription>
          )}
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
