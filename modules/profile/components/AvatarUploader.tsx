"use client"
import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { supabase } from '@/lib/supabaseClient'
import { uploadAvatarImage } from '@/lib/storage'
import { useToast } from '@/hooks/use-toast'

interface Props {
  currentUrl?: string
  disabled?: boolean
  onUploaded: (url: string) => void
}

export function AvatarUploader({ currentUrl, disabled, onUploaded }: Props) {
  const [uploading, setUploading] = useState(false)
  const { toast } = useToast()

  const handleChange: React.ChangeEventHandler<HTMLInputElement> = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast({ title: 'Invalid file', description: 'Please select an image.' }); return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: 'Too large', description: 'Max size 5MB.' }); return
    }
    setUploading(true)
    try {
      const { data: session } = await supabase.auth.getSession()
      const uid = session.session?.user.id
      if (!uid) throw new Error('Not signed in')
  const url = await uploadAvatarImage(file)
  onUploaded(url)
      toast({ title: 'Avatar updated' })
    } catch (e: any) {
      console.error(e); toast({ title: 'Upload failed', description: e.message, variant: 'destructive' })
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-2">
      <Input type="file" accept="image/*" onChange={handleChange} disabled={disabled || uploading} />
      {currentUrl && (
        <img src={currentUrl} alt="avatar" className="h-16 w-16 rounded-full object-cover border" />
      )}
    </div>
  )
}
