import type { VinylAdminRecord, VinylRecordInput } from '../../shared/types/vinyl'
import { getSupabaseServerClient } from './supabase'

export const vinylColumns = 'id,title,artists,year,genres,cover_path,purchase_date,purchase_price,note'

export interface VinylRow {
  id: number; title: string; artists: string[]; year: number; genres: string[];
  cover_path: string | null; purchase_date: string | null; purchase_price: number | null; note: string | null
}

export function mapVinyl(row: VinylRow, supabase = getSupabaseServerClient()): VinylAdminRecord {
  return {
    id: row.id, title: row.title, artists: row.artists, year: row.year,
    genres: row.genres, coverPath: row.cover_path,
    coverSrc: row.cover_path ? supabase.storage.from('vinyl-covers').getPublicUrl(row.cover_path).data.publicUrl : '',
    purchaseDate: row.purchase_date, purchasePrice: row.purchase_price, note: row.note,
  }
}

const invalid = (message: string) => { throw createError({ statusCode: 400, statusMessage: message }) }
const string = (value: unknown, name: string, max: number) => {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) invalid(`${name} is required and must be at most ${max} characters`)
  return (value as string).trim()
}
const stringList = (value: unknown, name: string) => {
  if (!Array.isArray(value) || !value.length || value.length > 20 || value.some(item => typeof item !== 'string' || !item.trim() || item.trim().length > 100)) invalid(`${name} must be a nonempty string array`)
  return [...new Set((value as string[]).map(item => item.trim()))]
}

export function parseRecord(body: unknown, requireCover = true): VinylRecordInput {
  if (!body || typeof body !== 'object' || Array.isArray(body)) invalid('Invalid record body')
  const b = body as Record<string, unknown>
  const year = b.year
  if (!Number.isInteger(year) || (year as number) < 1900 || (year as number) > new Date().getFullYear() + 1) invalid('Invalid release year')
  if (b.purchaseDate !== null && b.purchaseDate !== undefined) {
    if (typeof b.purchaseDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(b.purchaseDate)) invalid('Invalid purchase date')
    const date = new Date(`${b.purchaseDate}T00:00:00Z`)
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== b.purchaseDate) invalid('Invalid purchase date')
  }
  if (b.purchasePrice !== null && b.purchasePrice !== undefined && (typeof b.purchasePrice !== 'number' || !Number.isSafeInteger(b.purchasePrice) || b.purchasePrice < 0 || b.purchasePrice > 10000000)) invalid('Invalid purchase price')
  if (b.note !== null && b.note !== undefined && (typeof b.note !== 'string' || b.note.length > 2000)) invalid('Invalid note')
  if (requireCover && !b.coverPath) invalid('Cover image is required')
  if (b.coverPath !== null && b.coverPath !== undefined && (typeof b.coverPath !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,250}\.(?:jpe?g|png|webp)$/i.test(b.coverPath) || b.coverPath.includes('..'))) invalid('Invalid cover path')
  return {
    title: string(b.title, 'Title', 200), artists: stringList(b.artists, 'Artists'),
    year: year as number, genres: stringList(b.genres, 'Genres'),
    coverPath: typeof b.coverPath === 'string' ? b.coverPath.trim() : null,
    purchaseDate: (b.purchaseDate || null) as string | null,
    purchasePrice: (b.purchasePrice ?? null) as number | null,
    note: typeof b.note === 'string' ? b.note.trim() || null : null,
  }
}

export function recordDb(input: VinylRecordInput) {
  return { title: input.title, artists: input.artists, year: input.year, genres: input.genres,
    cover_path: input.coverPath, purchase_date: input.purchaseDate, purchase_price: input.purchasePrice, note: input.note }
}

export function parseVinylId(raw: string | undefined) {
  const id = Number(raw)
  if (!raw || !Number.isSafeInteger(id) || id < 1) invalid('Invalid ID')
  return id
}

export function vinylFailure(error: unknown, operation: string): never {
  if (error && typeof error === 'object' && 'statusCode' in error) throw error
  const code = error && typeof error === 'object' && 'code' in error ? String(error.code) : ''
  console.error(`[vinyl] ${operation} failed:`, error instanceof Error ? error.message : code || 'Unknown error')
  if (code === '23505') throw createError({ statusCode: 409, statusMessage: 'Name already exists' })
  throw createError({ statusCode: 502, statusMessage: `${operation} failed` })
}
