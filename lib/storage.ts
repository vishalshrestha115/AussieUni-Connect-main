"use client"

import { supabase } from './supabaseClient'

export const POST_IMAGE_BUCKET = 'post-images'
export const AVATAR_BUCKET = process.env.NEXT_PUBLIC_AVATAR_BUCKET || 'avatar-images'

export async function uploadPostImage(file: File, userId: string): Promise<string> {
    if (!supabase) throw new Error('Supabase client not initialized')
    // Ensure we really have an auth session matching the provided userId
    const { data: sessionData } = await supabase.auth.getSession()
    const sessionUid = sessionData.session?.user.id
    if (!sessionUid) throw new Error('No active session – sign in again')
    if (sessionUid !== userId) {
        throw new Error('Session user mismatch – refresh and retry (auth.uid() must equal first path segment if using folder policy)')
    }
    if (!file.type.startsWith('image/')) throw new Error('File must be an image')
    const MAX_MB = 5
    if (file.size > MAX_MB * 1024 * 1024) throw new Error(`Image too large (max ${MAX_MB}MB)`)

    const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const path = `${userId}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}_${sanitizedName}`
    const { data, error } = await supabase.storage.from(POST_IMAGE_BUCKET).upload(path, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type,
    })
    console.log(data)
    if (error) {
        const base = `Upload failed: ${error.message}`
        if (/row-level security/i.test(error.message)) {
            // Provide actionable SQL examples – choose ONE variant
            const hint = [
                'Run one of the following SQL policy sets:',
                '-- (A) Simple: allow any authenticated user to upload to the bucket',
                "create policy \"post-images insert any\" on storage.objects for insert with check (bucket_id = 'post-images' and auth.role() = 'authenticated');",
                '-- (B) Safer: restrict to own user folder (object name first segment must equal auth.uid())',
                "create policy \"post-images insert own folder\" on storage.objects for insert with check (bucket_id = 'post-images' and auth.uid() = split_part(object_name,'/',1));",
                "create policy \"post-images read public\" on storage.objects for select using (bucket_id = 'post-images');"
            ].join('\n')
            throw new Error(base + '\nRLS hint ->\n' + hint)
        }
        if (/duplicate/i.test(error.message) || /already exists/i.test(error.message)) {
            throw new Error(base + ' (try again – filename collision).')
        }
        throw new Error(base)
    }
    const { data: publicData } = supabase.storage.from(POST_IMAGE_BUCKET).getPublicUrl(data.path)
    if (!publicData?.publicUrl) throw new Error('Could not obtain public URL')
    return publicData.publicUrl
}

export async function uploadAvatarImage(file: File): Promise<string> {
    const { data: sessionData } = await supabase.auth.getSession()
    const uid = sessionData.session?.user.id
    if (!uid) throw new Error('Not signed in')
    if (!file.type.startsWith('image/')) throw new Error('File must be an image')
    if (file.size > 5 * 1024 * 1024) throw new Error('Image too large (max 5MB)')
    const ext = file.name.split('.').pop() || 'jpg'
    const path = `${uid}/avatar.${ext}`
    // Try primary avatar bucket first
    const attempt = async (bucket: string) => {
        const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: true, cacheControl: '3600', contentType: file.type })
        if (error) throw error
        const { data } = supabase.storage.from(bucket).getPublicUrl(path)
        return data.publicUrl
    }
    try {
        return await attempt(AVATAR_BUCKET)
    } catch (e: any) {
        if (/(bucket).*not.*found/i.test(e?.message) || /Not Found/i.test(e?.message)) {
            // Fallback silently to post-images bucket to avoid blocking user
            try {
                return await attempt(POST_IMAGE_BUCKET)
            } catch (inner) {
                throw inner
            }
        }
        throw e
    }
}
