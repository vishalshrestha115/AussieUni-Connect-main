import { mockUsers } from "@/app/_mock/users"
import { mockUniversities } from "@/app/_mock/universities"
import { mockCities } from "@/app/_mock/cities"
import { mockResources } from "@/app/_mock/resources"
import { mockPosts } from "@/app/_mock/posts"
import { supabase } from "./supabaseClient"
import { getCurrentUser } from "./auth"
import { mockJobs } from "@/app/_mock/jobs"
import { mockRooms } from "@/app/_mock/rooms"
import { mockChatMessages } from "@/app/_mock/chat"
import type { User, University, City, Resource, Post, Comment, Job, Room, ChatMessage } from "@/types"

// ---- Profile / identity enrichment helpers ----
async function enrichProfilesForIds(ids: string[]): Promise<Record<string, { name?: string; username?: string; avatar?: string }>> {
  const unique = Array.from(new Set(ids.filter(Boolean)))
  if (!unique.length) return {}
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('user_id, name, username, avatar_url')
      .in('user_id', unique)
    if (error || !data) return {}
    const map: Record<string, { name?: string; username?: string; avatar?: string }> = {}
    for (const row of data as any[]) {
      map[row.user_id] = { name: row.name || undefined, username: row.username || undefined, avatar: row.avatar_url || undefined }
    }
    return map
  } catch (e) {
    console.warn('[enrichProfilesForIds] failed', e)
    return {}
  }
}

async function enrichChat(messages: ChatMessage[]): Promise<ChatMessage[]> {
  const ids = messages.map(m => m.userId)
  const profileMap = await enrichProfilesForIds(ids)
  const current = getCurrentUser()
  return messages.map(m => {
    if (m.userId === current?.id) {
      return { ...m, authorName: current.name, authorAvatar: current.avatarUrl, authorUsername: current.username }
    }
    const prof = profileMap[m.userId]
    if (prof) return { ...m, authorName: prof.name, authorAvatar: prof.avatar, authorUsername: prof.username }
    return m
  })
}

// Simulate API delay
const delay = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms))

// Users
export const getUsers = async (): Promise<User[]> => {
  await delay()
  return mockUsers
}

export const getUser = async (id: string): Promise<User | null> => {
  await delay()
  return mockUsers.find((user) => user.id === id) || null
}

export const getUserByUsername = async (username: string): Promise<User | null> => {
  await delay()
  return mockUsers.find((user) => user.username === username) || null
}

// Universities
export const getUniversities = async (): Promise<University[]> => {
  await delay()
  return mockUniversities
}

export const getUniversity = async (id: string): Promise<University | null> => {
  await delay()
  return mockUniversities.find((uni) => uni.id === id) || null
}

// Cities
export const getCities = async (): Promise<City[]> => {
  await delay()
  return mockCities
}

export const getCity = async (id: string): Promise<City | null> => {
  await delay()
  return mockCities.find((city) => city.id === id) || null
}

// Resources
export const getResources = async (): Promise<Resource[]> => {
  await delay()
  return mockResources
}

export const getResource = async (slug: string): Promise<Resource | null> => {
  await delay()
  return mockResources.find((resource) => resource.slug === slug) || null
}

// Posts & Feed
// In-memory mutable posts list (will be replaced by real backend later)
const localPosts = [...mockPosts]

export const getFeed = async ({ cursor }: { cursor?: string } = {}): Promise<Post[]> => {
  const { data, error } = await supabase
    .from('posts')
  .select('id, author_id, text, category, image_url, likes, created_at, author_id')
    .order('created_at', { ascending: false })
    .limit(50)
  if (!error && data) {
    // Enrich with profiles table for display names / avatars / usernames
    try {
      const ids = data.map((r: any) => r.author_id)
      const profileMap = await enrichProfilesForIds(ids)
      const current = getCurrentUser()
      return data.map((row: any) => {
        const prof = profileMap[row.author_id]
        const isCurrent = current?.id === row.author_id
        return {
          id: row.id,
          authorId: row.author_id,
          text: row.text,
          category: row.category,
          imageUrl: row.image_url || undefined,
          likesCount: row.likes ?? 0,
          createdAt: row.created_at,
          liked: false,
          authorName: isCurrent ? current?.name : prof?.name,
          authorAvatar: isCurrent ? current?.avatarUrl : prof?.avatar,
          authorUsername: isCurrent ? current?.username : prof?.username,
        }
      })
    } catch (e) {
      console.warn('[getFeed] enrichment failed, returning basic rows', e)
      return data.map((row: any) => ({
        id: row.id,
        authorId: row.author_id,
        text: row.text,
        category: row.category,
        imageUrl: row.image_url || undefined,
        likesCount: row.likes ?? 0,
        createdAt: row.created_at,
        liked: false,
      }))
    }
  }
  await delay()
  return localPosts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export const createPost = async (input: Omit<Post, "id" | "createdAt" | "likesCount">): Promise<Post> => {
  const { data, error } = await supabase
    .from('posts')
    .insert({
      author_id: input.authorId,
      text: input.text,
      category: input.category,
      image_url: input.imageUrl || null,
    })
    .select('id, author_id, text, category, image_url, likes, created_at')
    .single()
  if (!error && data) {
    return {
      id: data.id,
      authorId: data.author_id,
      text: data.text,
      category: data.category,
      imageUrl: data.image_url || undefined,
  likesCount: data.likes ?? 0,
  liked: false,
      createdAt: data.created_at,
  authorName: getCurrentUser()?.name,
  authorAvatar: getCurrentUser()?.avatarUrl,
    }
  }
  if (error && /row-level security/i.test(error.message)) {
    throw new Error('Post creation blocked by RLS. Ensure policy: USING (auth.uid() = author_id) WITH CHECK (auth.uid() = author_id).')
  }
  await delay(200)
  const newPost: Post = { ...input, id: crypto.randomUUID(), createdAt: new Date().toISOString(), likesCount: 0 }
  localPosts.unshift(newPost)
  return newPost
}

const likedCache = new Set<string>() // session-level simple prevention
export const likePost = async (id: string): Promise<boolean> => {
  if (likedCache.has(id)) return false
  likedCache.add(id)
  const { error } = await supabase.rpc('increment_post_likes', { p_post_id: id })
  if (!error) return true
  // fallback (non-atomic) if RPC not set up
  const { data: rows, error: selErr } = await supabase.from('posts').select('likes').eq('id', id).single()
  if (!selErr && rows) {
    const newLikes = (rows as any).likes + 1
    const { error: updErr } = await supabase.from('posts').update({ likes: newLikes }).eq('id', id)
    if (!updErr) return true
  }
  return false
}

// Current user scoped helpers (profile)
export const getCurrentUserPosts = async (): Promise<Post[]> => {
  const uid = getCurrentUser()?.id
  if (!uid) return []
  try {
    const { data, error } = await supabase
      .from('posts')
      .select('id, author_id, text, category, image_url, likes, created_at')
      .eq('author_id', uid)
      .order('created_at', { ascending: false })
      .limit(50)
    if (!error && data) {
      const current = getCurrentUser()
      return data.map((row: any) => ({
          id: row.id,
          authorId: row.author_id,
          text: row.text,
          category: row.category,
          imageUrl: row.image_url || undefined,
          likesCount: row.likes ?? 0,
          createdAt: row.created_at,
          liked: false,
          authorName: current?.name,
          authorAvatar: current?.avatarUrl,
          authorUsername: current?.username,
        }))
    }
  } catch (e) {
    console.error('[getCurrentUserPosts]', e)
  }
  // fallback filter local
  return localPosts.filter(p => p.authorId === uid).sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime())
}

export const getCurrentUserJobs = async (): Promise<Job[]> => {
  const uid = getCurrentUser()?.id
  if (!uid) return []
  try {
    const { data, error } = await supabase
      .from('jobs')
      .select('id, poster_id, title, company, city, suburb, pay_min, pay_max, pay_currency, type, description, apply_url, contact, status, created_at')
      .eq('poster_id', uid)
      .order('created_at', { ascending: false })
      .limit(100)
    if (!error && data) {
      return data.map((row: any) => ({
        id: row.id,
        posterId: row.poster_id,
        title: row.title,
        company: row.company,
        city: row.city,
        suburb: row.suburb || undefined,
        payMin: row.pay_min || undefined,
        payMax: row.pay_max || undefined,
        payCurrency: row.pay_currency || undefined,
        type: row.type,
        description: row.description,
        applyUrl: row.apply_url || undefined,
        contact: row.contact || undefined,
        status: row.status,
        createdAt: row.created_at,
      }))
    }
  } catch (e) {
    console.error('[getCurrentUserJobs]', e)
  }
  return localJobs.filter(j => j.posterId === uid).sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime())
}

export const getCurrentUserRooms = async (): Promise<Room[]> => {
  const uid = getCurrentUser()?.id
  if (!uid) return []
  try {
    const { data, error } = await supabase
      .from('rooms')
      .select('id, poster_id, type, city, suburb, rent_weekly, bond, furnished, move_in_date, min_stay_weeks, description, photos, contact, status, created_at')
      .eq('poster_id', uid)
      .order('created_at', { ascending: false })
      .limit(100)
    if (!error && data) {
      return data.map((r: any) => ({
        id: r.id,
        posterId: r.poster_id,
        type: r.type,
        city: r.city,
        suburb: r.suburb || undefined,
        rentWeekly: r.rent_weekly,
        bond: r.bond || undefined,
        furnished: r.furnished ?? false,
        moveInDate: r.move_in_date || undefined,
        minStayWeeks: r.min_stay_weeks || undefined,
        description: r.description,
        photos: r.photos || undefined,
        contact: r.contact || undefined,
        status: r.status,
        createdAt: r.created_at,
      }))
    }
  } catch (e) {
    console.error('[getCurrentUserRooms]', e)
  }
  return localRooms.filter(r => r.posterId === uid).sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime())
}

export const commentOnPost = async (id: string, text: string): Promise<Comment> => {
  await delay()
  const newComment: Comment = {
    id: Date.now().toString(),
    postId: id,
    authorId: "1", // Current user
    text,
    createdAt: new Date().toISOString(),
  }
  return newComment
}

// Jobs (Supabase first with mock fallback)
const localJobs = [...mockJobs]

export const getJobs = async (filters?: { city?: string; type?: string; q?: string; payRange?: { min?: number; max?: number } }): Promise<Job[]> => {
  // Try Supabase
  try {
    let query = supabase
      .from('jobs')
      .select('id, poster_id, title, company, city, suburb, pay_min, pay_max, pay_currency, type, description, apply_url, contact, status, created_at')
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(100)

    if (filters?.city) query = query.ilike('city', `%${filters.city}%`)
    if (filters?.type) query = query.eq('type', filters.type)
    if (filters?.q) {
      // Basic text match across title/company/description (needs appropriate indexes for scale)
      const term = filters.q.trim()
      if (term) {
        query = query.or(`title.ilike.%${term}%,company.ilike.%${term}%,description.ilike.%${term}%`)
      }
    }
    if (filters?.payRange) {
      const { min, max } = filters.payRange
      if (min !== undefined) query = query.gte('pay_min', min)
      if (max !== undefined) query = query.lte('pay_max', max)
    }

    const { data, error } = await query
    if (error) {
      console.error('[getJobs] Supabase error:', error.message)
    }
    if (!error && data) {
      return data.map((row: any) => ({
        id: row.id,
        posterId: row.poster_id,
        title: row.title,
        company: row.company,
        city: row.city,
        suburb: row.suburb || undefined,
        payMin: row.pay_min || undefined,
        payMax: row.pay_max || undefined,
        payCurrency: row.pay_currency || undefined,
        type: row.type,
        description: row.description,
        applyUrl: row.apply_url || undefined,
        contact: row.contact || undefined,
        status: row.status,
        createdAt: row.created_at,
        posterName: row.poster_id === getCurrentUser()?.id ? getCurrentUser()?.name : undefined,
        posterAvatar: row.poster_id === getCurrentUser()?.id ? getCurrentUser()?.avatarUrl : undefined,
      }))
    }
  } catch (err) {
    console.error('[getJobs] Unexpected failure, falling back to mock:', err)
  }

  // Fallback to mock/local
  await delay()
  let filteredJobs = localJobs.filter((job) => job.status === 'active')
  if (filters?.city) filteredJobs = filteredJobs.filter((job) => job.city.toLowerCase().includes(filters.city!.toLowerCase()))
  if (filters?.type) filteredJobs = filteredJobs.filter((job) => job.type === filters.type)
  if (filters?.q) {
    const term = filters.q.toLowerCase()
    filteredJobs = filteredJobs.filter(j =>
      j.title.toLowerCase().includes(term) ||
      j.company.toLowerCase().includes(term) ||
      j.description.toLowerCase().includes(term)
    )
  }
  if (filters?.payRange) {
    const { min, max } = filters.payRange
    filteredJobs = filteredJobs.filter(j => {
      const lowerOk = min === undefined || (j.payMin ?? 0) >= min
      const upperOk = max === undefined || (j.payMax ?? j.payMin ?? 0) <= max
      return lowerOk && upperOk
    })
  }
  return filteredJobs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export const createJob = async (input: Omit<Job, 'id' | 'createdAt' | 'status'>): Promise<Job> => {
  // Attempt Supabase insert
  try {
    const { data, error } = await supabase
      .from('jobs')
      .insert({
        poster_id: input.posterId,
        title: input.title,
        company: input.company,
        city: input.city,
        suburb: input.suburb || null,
        pay_min: input.payMin ?? null,
        pay_max: input.payMax ?? null,
        pay_currency: input.payCurrency || null,
        type: input.type,
        description: input.description,
        apply_url: input.applyUrl || null,
        contact: input.contact || null,
        status: 'active',
      })
      .select('id, poster_id, title, company, city, suburb, pay_min, pay_max, pay_currency, type, description, apply_url, contact, status, created_at')
      .single()
    if (error) {
      if (/row-level security/i.test(error.message)) {
        throw new Error('Job creation blocked by RLS. Policy needed: USING (auth.uid() = poster_id) WITH CHECK (auth.uid() = poster_id).')
      }
      throw error
    }
    if (data) {
      return {
        id: data.id,
        posterId: data.poster_id,
        title: data.title,
        company: data.company,
        city: data.city,
        suburb: data.suburb || undefined,
        payMin: data.pay_min || undefined,
        payMax: data.pay_max || undefined,
        payCurrency: data.pay_currency || undefined,
        type: data.type,
        description: data.description,
        applyUrl: data.apply_url || undefined,
        contact: data.contact || undefined,
        status: data.status,
        createdAt: data.created_at,
      }
    }
  } catch (e) {
    // fallback below
    if (e instanceof Error && e.message.includes('RLS')) throw e
  }

  // Fallback local (mock)
  await delay()
  const newJob: Job = {
    ...input,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    status: 'active',
  }
  localJobs.unshift(newJob)
  return newJob
}

// Rooms
const localRooms = [...mockRooms]

export const getRooms = async (filters?: { city?: string; maxRent?: number; furnished?: boolean; q?: string }): Promise<Room[]> => {
  // Try Supabase first
  try {
    let query = supabase
      .from('rooms')
      .select('id, poster_id, type, city, suburb, rent_weekly, bond, furnished, move_in_date, min_stay_weeks, description, photos, contact, status, created_at')
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(100)

    if (filters?.city) query = query.ilike('city', `%${filters.city}%`)
    if (filters?.maxRent !== undefined) query = query.lte('rent_weekly', filters.maxRent)
    if (filters?.furnished !== undefined) query = query.eq('furnished', filters.furnished)
    if (filters?.q) {
      const term = filters.q.trim()
      if (term) query = query.or(`city.ilike.%${term}%,suburb.ilike.%${term}%,description.ilike.%${term}%`)
    }
    const { data, error } = await query
    if (error) console.error('[getRooms] Supabase error:', error.message)
    if (!error && data) {
      return data.map((r: any) => ({
        id: r.id,
        posterId: r.poster_id,
        type: r.type,
        city: r.city,
        suburb: r.suburb || undefined,
        rentWeekly: r.rent_weekly,
        bond: r.bond || undefined,
        furnished: r.furnished ?? false,
        moveInDate: r.move_in_date || undefined,
        minStayWeeks: r.min_stay_weeks || undefined,
        description: r.description,
        photos: r.photos || undefined,
        contact: r.contact || undefined,
        status: r.status,
        createdAt: r.created_at,
        posterName: r.poster_id === getCurrentUser()?.id ? getCurrentUser()?.name : undefined,
        posterAvatar: r.poster_id === getCurrentUser()?.id ? getCurrentUser()?.avatarUrl : undefined,
      }))
    }
  } catch (err) {
    console.error('[getRooms] Unexpected failure, falling back to mock:', err)
  }

  // Fallback mock/local
  await delay()
  let filtered = localRooms.filter(r => r.status === 'active')
  if (filters?.city) filtered = filtered.filter(r => r.city.toLowerCase().includes(filters.city!.toLowerCase()))
  if (filters?.maxRent !== undefined) filtered = filtered.filter(r => r.rentWeekly <= filters.maxRent!)
  if (filters?.furnished !== undefined) filtered = filtered.filter(r => r.furnished === filters.furnished)
  if (filters?.q) {
    const term = filters.q.toLowerCase()
    filtered = filtered.filter(r =>
      r.city.toLowerCase().includes(term) ||
      (r.suburb?.toLowerCase().includes(term) ?? false) ||
      r.description.toLowerCase().includes(term)
    )
  }
  return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export const createRoom = async (input: Omit<Room, 'id' | 'createdAt' | 'status'>): Promise<Room> => {
  try {
    const { data, error } = await supabase
      .from('rooms')
      .insert({
        poster_id: input.posterId,
        type: input.type,
        city: input.city,
        suburb: input.suburb || null,
        rent_weekly: input.rentWeekly,
        bond: input.bond ?? null,
        furnished: input.furnished ?? false,
        move_in_date: input.moveInDate || null,
        min_stay_weeks: input.minStayWeeks ?? null,
        description: input.description,
        photos: input.photos || null,
        contact: input.contact || null,
        status: 'active',
      })
      .select('id, poster_id, type, city, suburb, rent_weekly, bond, furnished, move_in_date, min_stay_weeks, description, photos, contact, status, created_at')
      .single()
    if (error) {
      if (/row-level security/i.test(error.message)) {
        throw new Error('Room creation blocked by RLS. Policy needed: USING (auth.uid() = poster_id) WITH CHECK (auth.uid() = poster_id).')
      }
      throw error
    }
    if (data) {
      return {
        id: data.id,
        posterId: data.poster_id,
        type: data.type,
        city: data.city,
        suburb: data.suburb || undefined,
        rentWeekly: data.rent_weekly,
        bond: data.bond || undefined,
        furnished: data.furnished ?? false,
        moveInDate: data.move_in_date || undefined,
        minStayWeeks: data.min_stay_weeks || undefined,
        description: data.description,
        photos: data.photos || undefined,
        contact: data.contact || undefined,
        status: data.status,
        createdAt: data.created_at,
      }
    }
  } catch (e) {
    if (e instanceof Error && e.message.includes('RLS')) throw e
  }
  await delay()
  const newRoom: Room = {
    ...input,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    status: 'active',
  }
  localRooms.unshift(newRoom)
  return newRoom
}

// Chat (global channel)
const localChatMessages = [...mockChatMessages]

export const getChatHistory = async (): Promise<ChatMessage[]> => {
  try {
    const { data, error } = await supabase
      .from('messages')
      .select('id, user_id, text, created_at')
      .order('created_at', { ascending: true })
      .limit(200)
    if (!error && data) {
    const base = data.map((m: any) => ({ id: m.id, userId: m.user_id, text: m.text, createdAt: m.created_at }))
    return await enrichChat(base)
    }
    if (error) console.warn('[getChatHistory] Supabase error, falling back:', error.message)
  } catch (e) {
    console.warn('[getChatHistory] Unexpected failure, fallback to mock', e)
  }
  await delay(100)
  return await enrichChat(localChatMessages.sort((a,b)=> new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()))
}

export const sendChatMessage = async (text: string): Promise<ChatMessage> => {
  try {
    const { data: session } = await supabase.auth.getSession()
    const uid = session.session?.user.id
    if (!uid) throw new Error('Not authenticated')
  const { data, error } = await supabase
      .from('messages')
      .insert({ user_id: uid, text })
      .select('id, user_id, text, created_at')
      .single()
    if (error) throw error
  const current = getCurrentUser()
  const msg: ChatMessage = { id: data.id, userId: data.user_id, text: data.text, createdAt: data.created_at, authorName: current?.name, authorAvatar: current?.avatarUrl, authorUsername: current?.username }
  // Fire broadcast (ignore failure)
  try { (supabase as any).channel('global-chat').send({ type: 'broadcast', event: 'message', payload: msg }) } catch {}
  return msg
  } catch (e:any) {
    if (/row-level security/i.test(e.message)) {
      throw new Error('Chat message blocked by RLS. Policy needed: USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id).')
    }
    // fallback local (non-persistent)
  const cu = getCurrentUser()
  const fallback: ChatMessage = { id: Date.now().toString(), userId: cu?.id || 'local', text, createdAt: new Date().toISOString(), authorName: cu?.name, authorAvatar: cu?.avatarUrl, authorUsername: cu?.username }
    localChatMessages.push(fallback)
    return fallback
  }
}

// Realtime subscription (broadcast fallback when Postgres replication not enabled)
export function subscribeToChat(onNew: (msg: ChatMessage)=>void) {
  // Broadcast channel (doesn't require DB replication enabled)
  const channel = (supabase as any).channel('global-chat', { config: { broadcast: { self: false } } })
    .on('broadcast', { event: 'message' }, (payload: any) => {
      const m = payload.payload
      if (!m) return
      onNew(m as ChatMessage)
    })
    .subscribe()
  return () => { (supabase as any).removeChannel(channel) }
}
