import { FC } from 'react'

import { cn } from '@/lib/utils'
import { visibilityOption } from '@/lib/visibility'
import { Visibility } from '@/types/trip'

interface Props {
  visibility: Visibility
  className?: string
}

export const VisibilityBadge: FC<Props> = ({ visibility, className }) => {
  const { icon: Icon, label } = visibilityOption(visibility)

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground',
        visibility === 'public' && 'bg-primary/10 text-primary',
        className
      )}
    >
      <Icon size={11} aria-hidden />
      {label}
    </span>
  )
}
