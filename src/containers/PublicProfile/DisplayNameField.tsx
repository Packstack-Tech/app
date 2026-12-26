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
import { DISPLAY_NAME_MAX, ProfileValues } from '@/lib/profile'

interface Props {
  form: UseFormReturn<ProfileValues>
}

export const DisplayNameField: FC<Props> = ({ form }) => (
  <FormField
    control={form.control}
    name="display_name"
    render={({ field }) => (
      <FormItem>
        <FormLabel>Display name</FormLabel>
        <FormControl>
          <Input {...field} maxLength={DISPLAY_NAME_MAX} autoComplete="off" />
        </FormControl>
        <FormDescription>
          If you signed up with Google or Apple, this may be your real name. Use
          a trail name, or leave it blank to show only your username.
        </FormDescription>
        <FormMessage />
      </FormItem>
    )}
  />
)
