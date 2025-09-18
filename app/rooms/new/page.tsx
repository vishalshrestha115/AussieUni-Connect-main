"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ProtectedRoute } from "@/components/protected-route"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { ArrowLeft } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { createRoom } from "@/lib/api"
import { getCurrentUser } from "@/lib/auth"
import { supabase } from "@/lib/supabaseClient"
import Link from "next/link"

export default function NewRoomPage() {
  const [formData, setFormData] = useState({
    type: "",
    city: "",
    suburb: "",
    rentWeekly: "",
    bond: "",
    furnished: false,
    moveInDate: "",
    minStayWeeks: "",
    description: "",
    contact: "",
  })
  const [files, setFiles] = useState<File[]>([])
  const [uploading, setUploading] = useState(false)
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const router = useRouter()
  const { toast } = useToast()

  const requiredFields = ["type", "city", "rentWeekly", "description", "contact"]
  const isValid = requiredFields.every(f => formData[f as keyof typeof formData]) && formData.description.trim().length >= 10

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    // mark required touched
    const t: Record<string, boolean> = {}
    requiredFields.forEach(f => t[f] = true)
    setTouched(prev => ({ ...prev, ...t }))
    if (!isValid) return
    setIsLoading(true)

    try {
      const user = getCurrentUser()
      if (!user?.id) throw new Error('Not authenticated')

  // Upload images first (if any new files)
  if (files.length) {
        setUploading(true)
        const urls: string[] = []
        for (let i = 0; i < files.length; i++) {
          const file = files[i]
            const ext = file.name.split('.').pop() || 'jpg'
            const path = `rooms/${user.id}/${Date.now()}-${i}.${ext}`
            const { error: upErr } = await supabase.storage.from('post-images').upload(path, file, { upsert: false })
            if (upErr) {
              console.error('Upload error', upErr.message)
              throw new Error('Failed to upload images')
            }
            const { data: pub } = supabase.storage.from('post-images').getPublicUrl(path)
            if (pub?.publicUrl) urls.push(pub.publicUrl)
        }
        setUploadedUrls(urls)
        setUploading(false)
      }
      await createRoom({
        posterId: user.id,
        type: formData.type as "Room" | "EntirePlace",
        city: formData.city,
        suburb: formData.suburb || undefined,
        rentWeekly: Number(formData.rentWeekly),
        bond: formData.bond ? Number(formData.bond) : undefined,
        furnished: formData.furnished,
        moveInDate: formData.moveInDate || undefined,
        minStayWeeks: formData.minStayWeeks ? Number(formData.minStayWeeks) : undefined,
        description: formData.description,
        photos: uploadedUrls.length ? uploadedUrls : undefined,
        contact: formData.contact || undefined,
      })

      toast({
        title: "Room listed successfully!",
        description: "Your accommodation listing is now live and visible to students.",
      })

      router.push("/rooms")
    } catch (error) {
      const message = (error instanceof Error) ? error.message : 'Failed to list room. Please try again.'
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const updateFormData = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const fieldError = (field: string) => {
    if (!touched[field]) return ''
    const val = formData[field as keyof typeof formData]
    if (!val) return 'This field is required'
    if (field === 'description' && formData.description.trim().length < 10) return 'Provide at least 10 characters'
    if (field === 'rentWeekly' && Number(formData.rentWeekly) <= 0) return 'Enter a positive amount'
    return ''
  }

  const onFileSelect: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const list = e.target.files
    if (!list) return
    const arr = Array.from(list).slice(0, 5)
    setFiles(arr)
  }

  return (
    <ProtectedRoute>
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/rooms">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Rooms
            </Link>
          </Button>
        </div>

        <div>
          <h1 className="text-3xl font-bold">List a Room</h1>
          <p className="text-muted-foreground">Share your accommodation with fellow students</p>
        </div>

        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Room Details</CardTitle>
            <CardDescription>Fill in the information about your accommodation</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="type">Accommodation Type *</Label>
                  <Select value={formData.type} onValueChange={(value) => { updateFormData("type", value); setTouched(t => ({ ...t, type: true })) }}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Room">Room (in shared house/apartment)</SelectItem>
                      <SelectItem value="EntirePlace">Entire Place</SelectItem>
                    </SelectContent>
                  </Select>
                  {fieldError('type') && <p className="text-xs text-destructive mt-1">{fieldError('type')}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">City *</Label>
                  <Select value={formData.city} onValueChange={(value) => { updateFormData("city", value); setTouched(t => ({ ...t, city: true })) }}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select city" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Melbourne">Melbourne</SelectItem>
                      <SelectItem value="Sydney">Sydney</SelectItem>
                      <SelectItem value="Brisbane">Brisbane</SelectItem>
                      <SelectItem value="Perth">Perth</SelectItem>
                      <SelectItem value="Adelaide">Adelaide</SelectItem>
                    </SelectContent>
                  </Select>
                  {fieldError('city') && <p className="text-xs text-destructive mt-1">{fieldError('city')}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="suburb">Suburb</Label>
                <Input
                  id="suburb"
                  value={formData.suburb}
                  onChange={(e) => updateFormData("suburb", e.target.value)}
                  placeholder="e.g. Carlton, Newtown"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="rentWeekly">Weekly Rent (AUD) *</Label>
                  <Input
                    id="rentWeekly"
                    type="number"
                    value={formData.rentWeekly}
                    onChange={(e) => updateFormData("rentWeekly", e.target.value)}
                    onBlur={() => setTouched(t => ({ ...t, rentWeekly: true }))}
                    placeholder="280"
                    min="0"
                    required
                  />
                  {fieldError('rentWeekly') && <p className="text-xs text-destructive mt-1">{fieldError('rentWeekly')}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bond">Bond (AUD)</Label>
                  <Input
                    id="bond"
                    type="number"
                    value={formData.bond}
                    onChange={(e) => updateFormData("bond", e.target.value)}
                    placeholder="1120"
                    min="0"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="furnished"
                  checked={formData.furnished}
                  onCheckedChange={(checked) => updateFormData("furnished", checked as boolean)}
                />
                <Label htmlFor="furnished">Furnished</Label>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="moveInDate">Available From</Label>
                  <Input
                    id="moveInDate"
                    type="date"
                    value={formData.moveInDate}
                    onChange={(e) => updateFormData("moveInDate", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="minStayWeeks">Minimum Stay (weeks)</Label>
                  <Input
                    id="minStayWeeks"
                    type="number"
                    value={formData.minStayWeeks}
                    onChange={(e) => updateFormData("minStayWeeks", e.target.value)}
                    placeholder="12"
                    min="1"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => updateFormData("description", e.target.value)}
                  onBlur={() => setTouched(t => ({ ...t, description: true }))}
                  placeholder="Describe the room, location, housemates, nearby amenities..."
                  rows={4}
                  required
                />
                {fieldError('description') && <p className="text-xs text-destructive mt-1">{fieldError('description')}</p>}
              </div>

              <div className="space-y-3">
                <Label>Photos (up to 5)</Label>
                <Input type="file" accept="image/*" multiple onChange={onFileSelect} />
                {files.length > 0 && (
                  <div className="grid grid-cols-5 gap-2">
                    {files.map((f, i) => (
                      <div key={i} className="relative text-[10px] truncate">
                        <img
                          src={URL.createObjectURL(f)}
                          alt={f.name}
                          className="h-16 w-full object-cover rounded"
                        />
                      </div>
                    ))}
                  </div>
                )}
                {uploading && <p className="text-xs text-muted-foreground">Uploading images...</p>}
                {uploadedUrls.length > 0 && !uploading && (
                  <p className="text-xs text-green-600">Uploaded {uploadedUrls.length} image(s)</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact">Contact Information *</Label>
                <Input
                  id="contact"
                  value={formData.contact}
                  onChange={(e) => updateFormData("contact", e.target.value)}
                  onBlur={() => setTouched(t => ({ ...t, contact: true }))}
                  placeholder="email@example.com or +61 400 123 456"
                  required
                />
                {fieldError('contact') && <p className="text-xs text-destructive mt-1">{fieldError('contact')}</p>}
              </div>

              <div className="flex justify-end space-x-4">
                <Button type="button" variant="outline" asChild>
                  <Link href="/rooms">Cancel</Link>
                </Button>
                <Button type="submit" disabled={isLoading || uploading || !isValid}>
                  {isLoading ? "Listing..." : uploading ? "Uploading..." : !isValid ? "Complete required fields" : "List Room"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  )
}
