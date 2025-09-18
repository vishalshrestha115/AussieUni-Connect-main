"use client"

import { useState, useEffect } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Edit, MapPin, GraduationCap, Heart } from "lucide-react"
import { getCurrentUser, initSession } from "@/lib/auth"
import { useToast } from "@/hooks/use-toast"
import { supabase } from "@/lib/supabaseClient"
import { POST_IMAGE_BUCKET } from "@/lib/storage"
import { useProfileContent } from "@/modules/profile/hooks/useProfileContent"
import { AvatarUploader } from "@/modules/profile/components/AvatarUploader"

export default function ProfilePage() {
  const currentUser = getCurrentUser()
  const { toast } = useToast()
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    name: currentUser?.name || "",
    username: currentUser?.username || "",
    country: currentUser?.country || "",
    city: currentUser?.city || "",
    studyLevel: currentUser?.studyLevel || "",
    interests: Array.isArray(currentUser?.interests) ? (currentUser?.interests as string[]).join(", ") : "",
    bio: currentUser?.bio || "",
    avatarUrl: currentUser?.avatarUrl || "",
  })
  const [loadingProfile, setLoadingProfile] = useState(true)
  // Load profile row from profiles table (if exists) and hydrate form
  useEffect(() => {
    let active = true
    async function loadProfile() {
      if (!currentUser?.id) { setLoadingProfile(false); return }
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('name, username, avatar_url, country, city, study_level, interests, bio')
          .eq('user_id', currentUser.id)
          .maybeSingle()
        if (!error && data && active) {
          setFormData({
            name: data.name || '',
            username: data.username || '',
            country: data.country || '',
            city: data.city || '',
            studyLevel: data.study_level || '',
            interests: Array.isArray(data.interests) ? data.interests.join(', ') : (data.interests || ''),
            bio: data.bio || '',
            avatarUrl: data.avatar_url || currentUser.avatarUrl || '',
          })
        }
      } catch (e) {
        // swallow; table might not exist yet
      } finally {
        if (active) setLoadingProfile(false)
      }
    }
    loadProfile()
    return () => { active = false }
  }, [currentUser?.id])
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const { posts: myPosts, jobs: myJobs, rooms: myRooms } = useProfileContent()

  const handleSave = async () => {
    if (!currentUser?.id) return
    setSaving(true)
    try {
      let uploadedUrl = formData.avatarUrl
      if (avatarFile) {
  const ext = avatarFile.name.split('.').pop() || 'jpg'
  // Store avatar inside a folder named by the user id so RLS policy (auth.uid() = split_part(name,'/',1)) passes
  const path = `${currentUser.id}/avatar.${ext}`
        const { error: upErr } = await supabase.storage.from(POST_IMAGE_BUCKET).upload(path, avatarFile, { upsert: true, cacheControl: '3600', contentType: avatarFile.type })
        if (upErr) throw upErr
        const { data: pub } = supabase.storage.from(POST_IMAGE_BUCKET).getPublicUrl(path)
        uploadedUrl = pub.publicUrl
      }
      // Persist all editable metadata fields onto the auth user (temporary until profiles table used)
  const interestsArray = formData.interests.split(',').map((i: string)=>i.trim()).filter(Boolean)
      await supabase.auth.updateUser({ data: { 
        name: formData.name,
        username: formData.username,
        avatar_url: uploadedUrl,
        country: formData.country || null,
        city: formData.city || null,
        studyLevel: formData.studyLevel || null,
        interests: interestsArray,
        bio: formData.bio || null,
      } })
      // Upsert into profiles table (ignore if table missing)
      try {
        await supabase.from('profiles').upsert({
          user_id: currentUser.id,
          name: formData.name || null,
          username: formData.username || null,
          avatar_url: uploadedUrl || null,
          country: formData.country || null,
          city: formData.city || null,
          study_level: formData.studyLevel || null,
          interests: interestsArray.length ? interestsArray : null,
          bio: formData.bio || null,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'user_id' })
      } catch (e) {
        // If RLS or table not created, we just rely on auth metadata; optionally surface minimal warning
        console.warn('[profile upsert skipped]', e)
      }
      // Refresh local auth cache so UI uses new values on this page & after refresh
      await initSession()
      setFormData(f => ({ ...f, avatarUrl: uploadedUrl }))
      toast({ title: 'Profile updated!', description: 'Your profile information has been saved.' })
      setIsEditing(false)
      setAvatarFile(null)
    } catch (e: any) {
      console.error(e)
      toast({ title: 'Error', description: e.message || 'Failed to update profile', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  const updateFormData = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <ProtectedRoute>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">My Profile</h1>
            <p className="text-muted-foreground">Manage your profile and view your activity</p>
          </div>
          <Button
            variant={isEditing ? "default" : "outline"}
            onClick={() => (isEditing ? handleSave() : setIsEditing(true))}
          >
            <Edit className="h-4 w-4 mr-2" />
            {isEditing ? "Save Changes" : "Edit Profile"}
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Profile Info */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader className="text-center">
                <Avatar className="h-24 w-24 mx-auto">
                  <AvatarImage src={formData.avatarUrl || currentUser?.avatarUrl || "/placeholder.svg"} />
                  <AvatarFallback className="text-2xl">{(formData.name || currentUser?.name || 'U').charAt(0)}</AvatarFallback>
                </Avatar>
                <CardTitle>{formData.name || currentUser?.name}</CardTitle>
                <CardDescription>{formData.username && `@${formData.username}`}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  {(formData.country || currentUser?.country) && (
                    <div className="flex items-center text-sm">
                      <MapPin className="h-4 w-4 mr-2 text-muted-foreground" />
                      {formData.city || currentUser?.city}{(formData.city || currentUser?.city) && (formData.country || currentUser?.country) && ', '}{formData.country || currentUser?.country}
                    </div>
                  )}
                  {(formData.studyLevel || currentUser?.studyLevel) && (
                    <div className="flex items-center text-sm">
                      <GraduationCap className="h-4 w-4 mr-2 text-muted-foreground" />
                      {formData.studyLevel || currentUser?.studyLevel}
                    </div>
                  )}
                </div>

                {(formData.interests || '').length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Interests</p>
                    <div className="flex flex-wrap gap-1">
                      {formData.interests.split(',').map(i => i.trim()).filter(Boolean).map((interest: string) => (
                        <Badge key={interest} variant="secondary" className="text-xs">{interest}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Posts:</span>
                  <span className="text-sm font-medium">{myPosts.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Jobs Posted:</span>
                  <span className="text-sm font-medium">{myJobs.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Rooms Listed:</span>
                  <span className="text-sm font-medium">{myRooms.length}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="edit" className="space-y-6">
              <TabsList>
                <TabsTrigger value="edit">Edit Profile</TabsTrigger>
                <TabsTrigger value="posts">My Posts</TabsTrigger>
                <TabsTrigger value="jobs">My Jobs</TabsTrigger>
                <TabsTrigger value="rooms">My Rooms</TabsTrigger>
              </TabsList>

              <TabsContent value="edit">
                <Card>
                  <CardHeader>
                    <CardTitle>Profile Information</CardTitle>
                    <CardDescription>Update your personal information and preferences</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input
                          id="name"
                          value={formData.name}
                          onChange={(e) => updateFormData("name", e.target.value)}
                          disabled={!isEditing}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="username">Username</Label>
                        <Input
                          id="username"
                          value={formData.username}
                          onChange={(e) => updateFormData("username", e.target.value)}
                          disabled={!isEditing}
                        />
                      </div>
                      <div className="space-y-2 col-span-2">
                        <Label>Avatar</Label>
                        <AvatarUploader currentUrl={formData.avatarUrl} disabled={!isEditing || saving} onUploaded={(url)=> setFormData(f=>({...f, avatarUrl: url}))} />
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="country">Country</Label>
                        <Input
                          id="country"
                          value={formData.country}
                          onChange={(e) => updateFormData("country", e.target.value)}
                          disabled={!isEditing}
                          placeholder="e.g. Singapore"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="city">City</Label>
                        <Select
                          value={formData.city}
                          onValueChange={(value) => updateFormData("city", value)}
                          disabled={!isEditing}
                        >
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
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="studyLevel">Study Level</Label>
                      <Select
                        value={formData.studyLevel}
                        onValueChange={(value) => updateFormData("studyLevel", value)}
                        disabled={!isEditing}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select study level" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Bachelor">Bachelor's Degree</SelectItem>
                          <SelectItem value="Masters">Master's Degree</SelectItem>
                          <SelectItem value="PhD">PhD</SelectItem>
                          <SelectItem value="Diploma">Diploma</SelectItem>
                          <SelectItem value="Certificate">Certificate</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="interests">Interests</Label>
                      <Input
                        id="interests"
                        value={formData.interests}
                        onChange={(e) => updateFormData("interests", e.target.value)}
                        disabled={!isEditing}
                        placeholder="e.g. Computer Science, Photography, Hiking"
                      />
                      <p className="text-xs text-muted-foreground">Separate interests with commas</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea
                        id="bio"
                        value={formData.bio}
                        onChange={(e) => updateFormData("bio", e.target.value)}
                        disabled={!isEditing}
                        placeholder="Tell us about yourself..."
                        rows={3}
                      />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="posts">
                <Card>
                  <CardHeader>
                    <CardTitle>My Posts</CardTitle>
                    <CardDescription>Your recent posts in the community feed</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {myPosts.length === 0 ? (
                      <div className="text-center py-8">
                        <Heart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">Your posts will appear here</p>
                      </div>
                    ) : (
                      <ul className="space-y-4">
                        {myPosts.map(p => (
                          <li key={p.id} className="p-3 border rounded-md text-sm flex justify-between items-start">
                            <div>
                              <p className="font-medium">{p.category}</p>
                              <p className="text-muted-foreground mt-1 line-clamp-2">{p.text}</p>
                            </div>
                            <span className="text-xs text-muted-foreground ml-4 whitespace-nowrap">{new Date(p.createdAt).toLocaleDateString()}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="jobs">
                <Card>
                  <CardHeader>
                    <CardTitle>My Job Listings</CardTitle>
                    <CardDescription>Jobs you've posted for other students</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {myJobs.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">Your job listings will appear here</p>
                      </div>
                    ) : (
                      <ul className="space-y-4 text-sm">
                        {myJobs.map(j => (
                          <li key={j.id} className="p-3 border rounded-md flex justify-between">
                            <div>
                              <p className="font-medium">{j.title}</p>
                              <p className="text-muted-foreground">{j.company} • {j.city}</p>
                            </div>
                            <span className="text-xs text-muted-foreground ml-4 whitespace-nowrap">{new Date(j.createdAt).toLocaleDateString()}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="rooms">
                <Card>
                  <CardHeader>
                    <CardTitle>My Room Listings</CardTitle>
                    <CardDescription>Accommodation you've listed for other students</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {myRooms.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">Your room listings will appear here</p>
                      </div>
                    ) : (
                      <ul className="space-y-4 text-sm">
                        {myRooms.map(r => (
                          <li key={r.id} className="p-3 border rounded-md flex justify-between">
                            <div>
                              <p className="font-medium">{r.type}</p>
                              <p className="text-muted-foreground">{r.city} {r.suburb && `• ${r.suburb}`}</p>
                            </div>
                            <span className="text-xs text-muted-foreground ml-4 whitespace-nowrap">{new Date(r.createdAt).toLocaleDateString()}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}
