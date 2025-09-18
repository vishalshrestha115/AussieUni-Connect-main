"use client"

import { useState, useEffect, useRef } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Heart, MessageCircle, Share2, ImageIcon, X } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import { getFeed, createPost, likePost } from "@/lib/api"
import { uploadPostImage } from "@/lib/storage"
import { formatRelativeTime } from "@/lib/format"
import { mockUsers } from "@/app/_mock/users"
import { getCurrentUser } from "@/lib/auth"
import { useToast } from "@/hooks/use-toast"
import { PostSkeleton } from "@/components/skeletons"
import { ReportButton } from "@/components/report-button"
import { EmptyState } from "@/components/empty-state"
import type { Post } from "@/types"

export default function FeedPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [newPostText, setNewPostText] = useState("")
  const [newPostCategory, setNewPostCategory] = useState("General")
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [isUploadingImage, setIsUploadingImage] = useState(false)
  const [isPosting, setIsPosting] = useState(false)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const currentUser = getCurrentUser()
  const { toast } = useToast()

  useEffect(() => {
    loadFeed()
  }, [])

  const loadFeed = async () => {
    try {
      const feedData = await getFeed()
      setPosts(feedData)
    } catch (error) {
      console.error("Failed to load feed:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreatePost = async () => {
    if (!newPostText.trim() || isPosting) return

    setIsPosting(true)
    let imageUrl: string | undefined
    try {
      if (imageFile && currentUser?.id) {
        setIsUploadingImage(true)
        imageUrl = await uploadPostImage(imageFile, currentUser.id)
      }
      if (!currentUser?.id) {
        toast({ title: "Not signed in", description: "Please sign in again before posting.", variant: "destructive" })
        return
      }
      const newPost = await createPost({
        authorId: currentUser.id,
        category: newPostCategory as "General" | "StudyTips" | "Events" | "BuySell",
        text: newPostText.trim(),
        imageUrl,
      })
      setPosts((prev) => [newPost, ...prev])
      setNewPostText("")
      setImageFile(null)
      setImagePreview(null)
      toast({
        title: "Post created!",
        description: "Your post has been shared with the community.",
      })
    } catch (error: any) {
      console.error(error)
      toast({
        title: "Error",
        description: error?.message || "Failed to create post. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsUploadingImage(false)
      setIsPosting(false)
    }
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid file", description: "Please select an image file." })
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "Too large", description: "Image must be under 5MB." })
      return
    }
    setImageFile(file)
    const reader = new FileReader()
    reader.onload = (ev) => setImagePreview(ev.target?.result as string)
    reader.readAsDataURL(file)
  }

  const removeImage = () => {
    setImageFile(null)
    setImagePreview(null)
  }

  const handleLikePost = async (postId: string) => {
    const ok = await likePost(postId)
  if (ok) setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, likesCount: p.likesCount + 1, liked: true } : p))
  }

  const filteredPosts = (category: string) => {
    if (category === "all") return posts
    return posts.filter((post) => post.category === category)
  }

  return (
    <ProtectedRoute>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Student Feed</h1>
          <p className="text-muted-foreground">Connect with fellow international students</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-4">
          <div className="lg:col-span-3 space-y-6">
            {/* Post Composer */}
            <Card>
              <CardHeader>
                <CardTitle>Share with the community</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="What's on your mind? Share tips, ask questions, or connect with others..."
                  value={newPostText}
                  onChange={(e) => setNewPostText(e.target.value)}
                  rows={3}
                />
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="flex items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageChange}
                        disabled={isPosting || isUploadingImage}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isPosting || isUploadingImage}
                      >
                        <ImageIcon className="h-4 w-4 mr-2" />
                        {isUploadingImage ? "Uploading..." : "Photo"}
                      </Button>
                      {imagePreview && (
                        <div className="relative group">
                          <img
                            src={imagePreview}
                            alt="preview"
                            className="h-10 w-10 object-cover rounded border"
                          />
                          <button
                            type="button"
                            onClick={removeImage}
                            className="absolute -top-2 -right-2 bg-background border rounded-full p-0.5 shadow hover:bg-muted"
                            aria-label="Remove image"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </div>
                    
                  </div>
                  <Button onClick={handleCreatePost} disabled={!newPostText.trim() || isPosting || isUploadingImage}>
                    {isPosting ? "Posting..." : "Post"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Category Tabs */}
            <Tabs defaultValue="all" className="space-y-4">
              <TabsList>
                <TabsTrigger value="all">All Posts</TabsTrigger>
              
              </TabsList>

              {["all", "General", "StudyTips", "Events", "BuySell"].map((category) => (
                <TabsContent key={category} value={category} className="space-y-4">
                  {isLoading ? (
                    <>
                      <PostSkeleton />
                      <PostSkeleton />
                      <PostSkeleton />
                    </>
                  ) : filteredPosts(category).length === 0 ? (
                    <EmptyState
                      icon={<span className="text-4xl">📝</span>}
                      title="No posts yet"
                      description={
                        category === 'all'
                          ? 'Be the first to share something with the community.'
                          : `No posts in ${category === 'BuySell' ? 'Buy & Sell' : category} yet. Start the conversation!`
                      }
                      action={{
                        label: 'Create a Post',
                        onClick: () => {
                          const el = document.querySelector('textarea')
                          if (el) (el as HTMLTextAreaElement).focus()
                        }
                      }}
                    />
                  ) : (
                    filteredPosts(category).map((post) => {
                      const author = mockUsers.find((user) => user.id === post.authorId)
                      const displayName = post.authorName || author?.name || 'User'
                      const userNameTag = author?.username ? ` @${author.username}` : ''
                      const avatarSrc = post.authorAvatar || author?.avatarUrl || ""
                      return (
                        <Card key={post.id}>
                          <CardHeader className="pb-3">
                            <div className="flex items-start space-x-3">
                              <Avatar>
                                {avatarSrc ? <AvatarImage src={avatarSrc} /> : null}
                                <AvatarFallback>{displayName?.charAt(0)}</AvatarFallback>
                              </Avatar>
                              <div className="flex-1 space-y-1">
                                <div className="flex items-center space-x-2">
                                  <p className="font-medium">{displayName}<span className="text-muted-foreground font-normal">{userNameTag}</span></p>
                                  <Badge variant="secondary" className="text-xs">
                                    {post.category}
                                  </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground">{formatRelativeTime(post.createdAt)}</p>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <p className="leading-relaxed">{post.text}</p>
                            {post.imageUrl && (
                              <img
                                src={post.imageUrl || "/placeholder.svg"}
                                alt="Post image"
                                className="rounded-lg max-w-full h-auto"
                              />
                            )}
                            <div className="flex items-center justify-between pt-2">
                              <div className="flex items-center space-x-4">
                                <Button
                                  variant={post.liked ? "secondary" : "ghost"}
                                  size="sm"
                                  className={post.liked ? "text-primary" : "text-muted-foreground"}
                                  disabled={post.liked}
                                  onClick={() => handleLikePost(post.id)}
                                >
                                  <Heart className={"h-4 w-4 mr-1 " + (post.liked ? "fill-current" : "")} />
                                  {post.likesCount}
                                </Button>
                                <Button variant="ghost" size="sm" className="text-muted-foreground">
                                  <MessageCircle className="h-4 w-4 mr-1" />
                                  Comment
                                </Button>
                                <div className="flex gap-1">
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button variant="ghost" size="sm" className="text-muted-foreground">
                                        <Share2 className="h-4 w-4 mr-1" />
                                        Share
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                      <DropdownMenuItem onClick={async () => {
                                        const url = `${window.location.origin}/feed?post=${post.id}`
                                        const details = `Post by ${displayName}${userNameTag}\nCategory: ${post.category}\n${post.text}\n${post.imageUrl ? `Image: ${post.imageUrl}\n` : ''}Link: ${url}`
                                        try {
                                          await navigator.clipboard.writeText(details)
                                          toast({ title: "Copied!", description: "Post details copied. Paste in Facebook post." })
                                        } catch {
                                          toast({ title: "Copy failed", description: "Could not copy post details to clipboard.", variant: "destructive" })
                                        }
                                        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank')
                                      }}>
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="mr-2"><path d="M22.675 0h-21.35c-.733 0-1.325.592-1.325 1.326v21.348c0 .733.592 1.326 1.325 1.326h11.495v-9.294h-3.128v-3.622h3.128v-2.672c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.797.143v3.24l-1.918.001c-1.504 0-1.797.715-1.797 1.763v2.313h3.587l-.467 3.622h-3.12v9.294h6.116c.733 0 1.325-.593 1.325-1.326v-21.349c0-.734-.592-1.326-1.325-1.326z"/></svg>
                                        Facebook
                                      </DropdownMenuItem>
                                      <DropdownMenuItem onClick={async () => {
                                        const url = `${window.location.origin}/feed?post=${post.id}`
                                        const details = `Post by ${displayName}${userNameTag}\nCategory: ${post.category}\n${post.text}\n${post.imageUrl ? `Image: ${post.imageUrl}\n` : ''}Link: ${url}`
                                        try {
                                          await navigator.clipboard.writeText(details)
                                          toast({ title: "Copied!", description: "Post details copied. Paste in Instagram story or bio." })
                                        } catch {
                                          toast({ title: "Copy failed", description: "Could not copy post details to clipboard.", variant: "destructive" })
                                        }
                                      }}>
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="mr-2"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 1.366.062 2.633.334 3.608 1.308.974.974 1.246 2.241 1.308 3.608.058 1.266.07 1.646.07 4.85s-.012 3.584-.07 4.85c-.062 1.366-.334 2.633-1.308 3.608-.974.974-2.241 1.246-3.608 1.308-1.266.058-1.646.07-4.85.07s-3.584-.012-4.85-.07c-1.366-.062-2.633-.334-3.608-1.308-.974-.974-1.246-2.241-1.308-3.608-.058-1.266-.07-1.646-.07-4.85s.012-3.584.07-4.85c.062-1.366.334-2.633 1.308-3.608.974-.974 2.241-1.246 3.608-1.308 1.266-.058 1.646-.07 4.85-.07zm0-2.163c-3.259 0-3.667.012-4.947.072-1.276.06-2.687.334-3.678 1.325-.991.991-1.265 2.402-1.325 3.678-.06 1.28-.072 1.688-.072 4.947s.012 3.667.072 4.947c.06 1.276.334 2.687 1.325 3.678.991.991 2.402 1.265 3.678 1.325 1.28.06 1.688.072 4.947.072s3.667-.012 4.947-.072c1.276-.06 2.687-.334 3.678-1.325.991-.991 1.265-2.402 1.325-3.678.06-1.28.072-1.688.072-4.947s-.012-3.667-.072-4.947c-.06-1.276-.334-2.687-1.325-3.678-.991-.991-2.402-1.265-3.678-1.325-1.28-.06-1.688-.072-4.947-.072zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zm0 10.162a3.999 3.999 0 1 1 0-7.998 3.999 3.999 0 0 1 0 7.998zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>
                                        Instagram
                                      </DropdownMenuItem>
                                      <DropdownMenuItem onClick={async () => {
                                        const url = `${window.location.origin}/feed?post=${post.id}`
                                        const details = `Post by ${displayName}${userNameTag}\nCategory: ${post.category}\n${post.text}\n${post.imageUrl ? `Image: ${post.imageUrl}\n` : ''}Link: ${url}`
                                        try {
                                          await navigator.clipboard.writeText(details)
                                          toast({ title: "Copied!", description: "Post details copied. Paste in LinkedIn post." })
                                        } catch {
                                          toast({ title: "Copy failed", description: "Could not copy post details to clipboard.", variant: "destructive" })
                                        }
                                        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank')
                                      }}>
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="mr-2"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.761 0 5-2.239 5-5v-14c0-2.761-2.239-5-5-5zm-11 19h-3v-10h3v10zm-1.5-11.268c-.966 0-1.75-.784-1.75-1.75s.784-1.75 1.75-1.75 1.75.784 1.75 1.75-.784 1.75-1.75 1.75zm13.5 11.268h-3v-5.604c0-1.337-.026-3.063-1.868-3.063-1.868 0-2.156 1.459-2.156 2.968v5.699h-3v-10h2.881v1.367h.041c.401-.761 1.381-1.563 2.841-1.563 3.039 0 3.601 2.002 3.601 4.604v5.592z"/></svg>
                                        LinkedIn
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </div>
                              </div>
                              <ReportButton contentType="post" contentId={post.id} />
                            </div>
                          </CardContent>
                        </Card>
                      )
                    })
                  )}
                </TabsContent>
              ))}
            </Tabs>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Trending Topics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">#MelbourneLife</span>
                  <Badge variant="secondary">24 posts</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">#StudyTips</span>
                  <Badge variant="secondary">18 posts</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">#JobHunting</span>
                  <Badge variant="secondary">12 posts</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  Find Study Groups
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  Browse Events
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  Join Communities
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}
