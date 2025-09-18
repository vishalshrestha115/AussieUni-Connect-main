import { useEffect, useState } from 'react'
import { getCurrentUserPosts, getCurrentUserJobs, getCurrentUserRooms } from '@/lib/api'
import { getCurrentUser } from '@/lib/auth'

export function useProfileContent() {
  const user = getCurrentUser()
  const [loading, setLoading] = useState(true)
  const [posts, setPosts] = useState<any[]>([])
  const [jobs, setJobs] = useState<any[]>([])
  const [rooms, setRooms] = useState<any[]>([])

  useEffect(() => {
    let active = true
    if (!user?.id) { setLoading(false); return }
    Promise.all([
      getCurrentUserPosts(),
      getCurrentUserJobs(),
      getCurrentUserRooms(),
    ]).then(([p,j,r]) => {
      if (!active) return
      setPosts(p); setJobs(j); setRooms(r)
    }).finally(()=> active && setLoading(false))
    return () => { active = false }
  }, [user?.id])

  return { user, loading, posts, jobs, rooms }
}
