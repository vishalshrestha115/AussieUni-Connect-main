export type User = {
  id: string
  name: string
  username: string
  avatarUrl?: string
  country?: string
  city?: string
  universityId?: string
  studyLevel?: string
  interests?: string[]
}

export type University = {
  id: string
  name: string
  state: string
  city: string
  iconUrl?: string
  overview: string
  intlSupportNotes?: string
  website?: string
}

export type City = {
  id: string
  name: string
  state: string
  avgRentWeekly?: number
  transportNotes?: string
  safetyNotes?: string
  intlCommunities?: string[]
}

export type Resource = {
  id: string
  title: string
  slug: string
  category: "study-abroad" | "internships" | "visa-basics"
  excerpt: string
  body: string
  publishedAt: string
}

export type Post = {
  id: string
  authorId: string
  category: "General" | "StudyTips" | "Events" | "BuySell"
  text: string
  imageUrl?: string
  likesCount: number
  liked?: boolean
  createdAt: string
  isHidden?: boolean
  authorName?: string
  authorAvatar?: string
  authorUsername?: string
}

export type Comment = {
  id: string
  postId: string
  authorId: string
  text: string
  createdAt: string
  isHidden?: boolean
}

export type Job = {
  id: string
  posterId: string
  title: string
  company: string
  city: string
  suburb?: string
  payMin?: number
  payMax?: number
  payCurrency?: "AUD"
  type: "Casual" | "Part-time"
  description: string
  applyUrl?: string
  contact?: string
  status: "active" | "closed"
  createdAt: string
  posterName?: string
  posterAvatar?: string
  posterUsername?: string
}

export type Room = {
  id: string
  posterId: string
  type: "Room" | "EntirePlace"
  city: string
  suburb?: string
  rentWeekly: number
  bond?: number
  furnished?: boolean
  moveInDate?: string
  minStayWeeks?: number
  description: string
  photos?: string[]
  contact?: string
  status: "active" | "closed"
  createdAt: string
  posterName?: string
  posterAvatar?: string
  posterUsername?: string
}

export type ChatMessage = {
  id: string
  userId: string
  text: string
  createdAt: string
  authorName?: string
  authorAvatar?: string
  authorUsername?: string
}
