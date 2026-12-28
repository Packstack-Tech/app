import { ExternalLink } from 'lucide-react'

import { Button, Input } from '@/components/ui'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/Form'
import { Textarea } from '@/components/ui/Textarea'
import { DisplayNameField } from '@/containers/PublicProfile/DisplayNameField'
import { ProfilePreview } from '@/containers/PublicProfile/ProfilePreview'
import { useProfileForm } from '@/containers/PublicProfile/useProfileForm'
import { UsernameField } from '@/containers/PublicProfile/UsernameField'
import { AvatarSettings } from '@/containers/Settings/AvatarSettings'
import { useToast } from '@/hooks/useToast'
import { useUser } from '@/hooks/useUser'
import { Mixpanel } from '@/lib/mixpanel'
import { BIO_MAX, LINK_FIELDS, ProfileValues } from '@/lib/profile'
import { publicProfileUrl } from '@/lib/visibility'

const SectionTitle = ({ children }: { children: string }) => (
  <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
    {children}
  </h3>
)

export const PublicProfile = () => {
  const user = useUser()
  const { toast } = useToast()
  const { form, save, saving } = useProfileForm(user)
  const values = form.watch()
  const profileUrl = publicProfileUrl(user)

  const onSubmit = async (data: ProfileValues) => {
    const changed = Object.keys(form.formState.dirtyFields)
    if (await save(data)) {
      Mixpanel.track('Profile:Updated', { fields: changed })
      toast({ title: 'Public profile saved' })
    }
  }

  return (
    <div className="mx-auto my-8 grid w-full max-w-4xl gap-8 px-4 md:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="md:col-span-2">
        <h2>Public profile</h2>
        <p className="text-sm">
          {profileUrl
            ? 'How you appear to other people. Changes can take about a minute to show.'
            : 'How you appear to other people. Your profile goes live when you make a trip public.'}
        </p>
        {profileUrl && (
          <a
            href={profileUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => Mixpanel.track('Profile:Viewed public page')}
            className="mt-2 inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
          >
            View your profile
            <ExternalLink size={14} aria-hidden />
          </a>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-8">
        <AvatarSettings />

        <hr className="border-border" />

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-8">
            <section className="flex flex-col gap-4">
              <SectionTitle>About you</SectionTitle>
              <DisplayNameField form={form} />
              <UsernameField form={form} user={user} />
              <FormField
                control={form.control}
                name="bio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bio</FormLabel>
                    <FormControl>
                      <Textarea {...field} maxLength={BIO_MAX} />
                    </FormControl>
                    <FormDescription>
                      {field.value.length}/{BIO_MAX}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </section>

            <hr className="border-border" />

            <section className="flex flex-col gap-4">
              <SectionTitle>Links</SectionTitle>
              {LINK_FIELDS.map(({ name, label, placeholder }) => (
                <FormField
                  key={name}
                  control={form.control}
                  name={name}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{label}</FormLabel>
                      <FormControl>
                        <Input {...field} inputMode="url" placeholder={placeholder} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
            </section>

            <div className="flex justify-end">
              <Button disabled={saving || !form.formState.isDirty}>Save</Button>
            </div>
          </form>
        </Form>
      </div>

      <aside className="flex flex-col gap-3 md:sticky md:top-8 md:self-start">
        <SectionTitle>Preview</SectionTitle>
        <ProfilePreview values={values} avatar={user.avatar} />
      </aside>
    </div>
  )
}
