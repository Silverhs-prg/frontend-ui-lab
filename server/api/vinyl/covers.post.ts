import { requireVinylAdmin } from '../../utils/vinyl-auth'
import type { VinylCoverUploadResult } from '../../../shared/types/vinyl'
import { getSupabaseServerClient } from '../../utils/supabase'
import { parseVinylId, vinylFailure } from '../../utils/vinyl'

const extensions: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
const signatures: Record<string, (data: Uint8Array) => boolean> = {
  'image/jpeg': data => data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff,
  'image/png': data => data.slice(0, 8).join(',') === '137,80,78,71,13,10,26,10',
  'image/webp': data => String.fromCharCode(...data.slice(0, 4)) === 'RIFF' && String.fromCharCode(...data.slice(8, 12)) === 'WEBP',
}

export default defineEventHandler(async (event): Promise<VinylCoverUploadResult> => {
  await requireVinylAdmin(event)
  const parts = await readMultipartFormData(event)
  const file = parts?.find(part => part.name === 'file' && part.filename)
  const titlePart = parts?.find(part => part.name === 'title' && !part.filename)
  const idPart = parts?.find(part => part.name === 'recordId' && !part.filename)
  const recordId = parseVinylId(idPart ? new TextDecoder().decode(idPart.data).trim() : undefined)
  const title = titlePart ? new TextDecoder().decode(titlePart.data).trim() : ''
  if (!title || title.length > 200) {
    throw createError({ statusCode: 400, statusMessage: 'Album title is required' })
  }
  if (!file || !extensions[file.type ?? ''] || !file.data?.length || file.data.length > 5 * 1024 * 1024 || !signatures[file.type ?? '']?.(file.data)) {
    throw createError({ statusCode: 400, statusMessage: 'Upload a JPEG, PNG or WebP image up to 5 MB' })
  }
  const slug = title.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80).replace(/-$/g, '') || 'album'
  try {
    const db = getSupabaseServerClient()
    const { data: record, error: lookupError } = await db.from('vinyl_records').select('id').eq('id', recordId).maybeSingle()
    if (lookupError) throw lookupError
    if (!record) throw createError({ statusCode: 404, statusMessage: 'Record not found' })

    const bucket = db.storage.from('vinyl-covers')
    for (let version = 1; version <= 100; version++) {
      const suffix = version === 1 ? '' : `_${version}`
      const path = `${recordId}_${slug}_cover${suffix}.${extensions[file.type!]}`
      const { error } = await bucket.upload(path, file.data, { contentType: file.type, upsert: false })
      if (!error) {
        setResponseStatus(event, 201)
        return { path, url: bucket.getPublicUrl(path).data.publicUrl }
      }
      if (String(error.statusCode) !== '409') throw error
    }
    throw createError({ statusCode: 409, statusMessage: 'Too many covers with the same album name' })
  } catch (error) { return vinylFailure(error, 'Upload cover') }
})
