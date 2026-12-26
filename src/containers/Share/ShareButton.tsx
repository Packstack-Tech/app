import { FC, useState } from 'react'
import { Share2 } from 'lucide-react'

import { Button } from '@/components/ui'
import { Mixpanel } from '@/lib/mixpanel'
import { Trip } from '@/types/trip'

import { ShareDialog } from './ShareDialog'

interface Props {
  trip: Trip
}

export const ShareButton: FC<Props> = ({ trip }) => {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => {
          setOpen(true)
          Mixpanel.track('Trip:Share opened', { id: trip.uuid })
        }}
      >
        <Share2 size={14} />
        Share
      </Button>
      {open && <ShareDialog trip={trip} onClose={() => setOpen(false)} />}
    </>
  )
}
