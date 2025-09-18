"use client"

import { supabase } from "./supabaseClient"

let currentUser: any = null
const authListeners = new Set<() => void>()

function notifyAuthListeners() {
  authListeners.forEach((cb) => { try { cb() } catch { } })
}

export function subscribeAuth(callback: () => void) {
  authListeners.add(callback)
  return () => authListeners.delete(callback)
}

export const getAuthState = () => !!currentUser
export const getCurrentUser = () => currentUser

export async function initSession() {
  const { data } = await supabase.auth.getSession()
  if (data.session) {
    const user = data.session.user
    currentUser = {
      id: user.id,
      email: user.email,
      name: user.user_metadata?.name || user.email?.split("@")[0],
      avatarUrl: user.user_metadata?.avatar_url || "/placeholder-user.jpg",
      username: user.user_metadata?.username,
      country: user.user_metadata?.country,
      city: user.user_metadata?.city,
      studyLevel: user.user_metadata?.studyLevel,
      interests: Array.isArray(user.user_metadata?.interests) ? user.user_metadata?.interests : undefined,
      bio: user.user_metadata?.bio,
    }
  } else {
    const { data: userData } = await supabase.auth.getUser()
    if (userData.user) {
      const user = userData.user
      currentUser = {
        id: user.id,
        email: user.email,
        name: user.user_metadata?.name || user.email?.split("@")[0],
        avatarUrl: user.user_metadata?.avatar_url || "/placeholder-user.jpg",
        username: user.user_metadata?.username,
        country: user.user_metadata?.country,
        city: user.user_metadata?.city,
        studyLevel: user.user_metadata?.studyLevel,
        interests: Array.isArray(user.user_metadata?.interests) ? user.user_metadata?.interests : undefined,
        bio: user.user_metadata?.bio,
      }
    } else currentUser = null
  }
  notifyAuthListeners()
  return currentUser
}

export const registerUser = async (name: string, username: string, email: string, password: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name, username } },
  })
  if (error) return { success: false, message: error.message }
  if (data.session) {
    const user = data.user!
    currentUser = {
      id: user.id,
      email: user.email,
      name,
      avatarUrl: user.user_metadata?.avatar_url || "/placeholder-user.jpg",
      username,
    }
    notifyAuthListeners()
  }
  return {
    success: true,
    message: data.session ? "Account created successfully!" : "Account created. Check your email to confirm.",
    user: { id: data.user?.id, name, username, email },
    requiresVerification: !data.session,
  }
}

export const validateCredentials = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) return null
  const user = data.user
  currentUser = {
    id: user?.id,
    email: user?.email,
    name: user?.user_metadata?.name || user?.email?.split("@")[0],
  username: user?.user_metadata?.username,
  avatarUrl: user?.user_metadata?.avatar_url || "/placeholder-user.jpg",
  country: user?.user_metadata?.country,
  city: user?.user_metadata?.city,
  studyLevel: user?.user_metadata?.studyLevel,
  interests: Array.isArray(user?.user_metadata?.interests) ? user?.user_metadata?.interests : undefined,
  bio: user?.user_metadata?.bio,
  }
  notifyAuthListeners()
  return { id: user?.id, name: currentUser.name, email: user?.email }
}

export const signIn = validateCredentials

export const signOut = async () => {
  await supabase.auth.signOut()
  currentUser = null
  notifyAuthListeners()
}

if (typeof window !== "undefined") {
  supabase.auth.onAuthStateChange((_event, session) => {
    if (!session) currentUser = null
    else
      currentUser = {
        id: session.user.id,
        email: session.user.email,
        name: session.user.user_metadata?.name || session.user.email?.split("@")[0],
  avatarUrl: session.user.user_metadata?.avatar_url || "/placeholder-user.jpg",
  username: session.user.user_metadata?.username,
  country: session.user.user_metadata?.country,
  city: session.user.user_metadata?.city,
  studyLevel: session.user.user_metadata?.studyLevel,
  interests: Array.isArray(session.user.user_metadata?.interests) ? session.user.user_metadata?.interests : undefined,
  bio: session.user.user_metadata?.bio,
      }
    notifyAuthListeners()
  })
  initSession()
}
