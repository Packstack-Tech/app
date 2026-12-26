import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import { useToast } from '@/hooks/useToast'
import { changedProfile, profileSchema, ProfileValues, profileValues } from '@/lib/profile'
import { handleException } from '@/lib/utils'
import { useSaveProfile } from '@/queries/user'
import { UserInfo } from '@/types/user'

/** The public profile form, and saving what changed in it. */
export const useProfileForm = (user: UserInfo) => {
  const { toast } = useToast()
  const saved = profileValues(user)
  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema(saved)),
    defaultValues: saved,
  })
  const saveProfile = useSaveProfile()

  /** Whether everything was saved. Shows the error itself when it wasn't. */
  const save = async (values: ProfileValues) => {
    try {
      const updated = await saveProfile.mutateAsync(changedProfile(values, saved))
      // The API tidies some values, so show what it kept.
      if (updated) form.reset(profileValues(updated))
      return true
    } catch (error) {
      const failed = (message = 'Please try again in a moment.') =>
        toast({ title: "Couldn't save your profile", description: message })
      handleException(error, {
        onHttpError: ({ response, config }) => {
          const message = response?.data?.detail
          if (message && config?.url === '/user/username') {
            form.setError('username', { message }, { shouldFocus: true })
          } else {
            failed(typeof message === 'string' ? message : undefined)
          }
        },
        onUnknownError: () => failed(),
      })
      return false
    }
  }

  return { form, save, saving: saveProfile.isPending }
}
