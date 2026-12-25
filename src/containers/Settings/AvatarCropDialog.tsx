import { FC, useState } from 'react'
import Cropper, { type Area } from 'react-easy-crop'
import { RotateCcw, RotateCw, ZoomIn } from 'lucide-react'

import { Button } from '@/components/ui'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { useToast } from '@/hooks/useToast'
import { cropToSquare } from '@/lib/cropImage'
import { Mixpanel } from '@/lib/mixpanel'
import { useUploadAvatar } from '@/queries/user'

interface Props {
  /** Object URL of the picked photo. */
  src: string
  onClose: () => void
}

/** Mount per photo: crop, zoom and rotation start fresh each time. */
export const AvatarCropDialog: FC<Props> = ({ src, onClose }) => {
  const { toast } = useToast()
  const upload = useUploadAvatar()
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [rotation, setRotation] = useState(0)
  const [area, setArea] = useState<Area | null>(null)
  const [saving, setSaving] = useState(false)

  const rotate = (degrees: number) => {
    setRotation(r => (r + degrees + 360) % 360)
    setCrop({ x: 0, y: 0 })
  }

  const onSave = async () => {
    if (!area) return
    setSaving(true)
    try {
      await upload.mutateAsync({ file: await cropToSquare(src, area, rotation) })
      Mixpanel.track('Avatar:Uploaded')
      onClose()
    } catch {
      toast({
        title: "Couldn't save your photo",
        description: 'Please try again in a moment.',
      })
      setSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={open => !open && !saving && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit photo</DialogTitle>
          <DialogDescription>Drag to position your photo.</DialogDescription>
        </DialogHeader>

        <div className="relative h-72 bg-black">
          <Cropper
            image={src}
            crop={crop}
            zoom={zoom}
            rotation={rotation}
            aspect={1}
            cropShape="round"
            showGrid={false}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={(_, pixels) => setArea(pixels)}
          />
        </div>

        <div className="flex items-center gap-3 px-6 py-4">
          <ZoomIn size={16} className="shrink-0 text-muted-foreground" />
          <input
            type="range"
            aria-label="Zoom"
            min={1}
            max={3}
            step={0.01}
            value={zoom}
            onChange={e => setZoom(Number(e.target.value))}
            className="min-w-0 flex-1 cursor-pointer accent-primary"
          />
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Rotate left"
            onClick={() => rotate(-90)}
          >
            <RotateCcw />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Rotate right"
            onClick={() => rotate(90)}
          >
            <RotateCw />
          </Button>
        </div>

        <DialogFooter className="flex justify-end gap-2">
          <Button type="button" variant="outline" disabled={saving} onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" disabled={saving || !area} onClick={onSave}>
            {saving ? 'Saving...' : 'Save photo'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
