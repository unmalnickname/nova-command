/**
 * Tenor GIF API Service
 *
 * Provides functions for searching GIFs, getting trending GIFs,
 * and fetching categories from the Tenor API.
 */

const TENOR_API_URL = 'https://tenor.googleapis.com/v2'
const TENOR_API_KEY = 'AIzaSyAyimkuYQYF_FXVALexPuGQctUWRURdCYQ'
const DEFAULT_LIMIT = 20

export interface GifMedia {
  url: string
  dims: [number, number]
  size: number
}

export interface GifResult {
  id: string
  title: string
  content_description: string
  url: string
  preview: string
  width: number
  height: number
}

export interface Category {
  searchterm: string
  path: string
  image: string
  name: string
}

interface TenorMediaFormat {
  url: string
  dims: [number, number]
  size: number
}

interface TenorResult {
  id: string
  title: string
  content_description: string
  url: string
  media_formats: {
    gif: TenorMediaFormat
    tinygif: TenorMediaFormat
    nanogif: TenorMediaFormat
    mediumgif?: TenorMediaFormat
  }
}

interface TenorSearchResponse {
  results: TenorResult[]
  next: string
}

interface TenorCategoriesResponse {
  tags: Array<{
    searchterm: string
    path: string
    image: string
    name: string
  }>
}

/**
 * Transform Tenor API result to our GifResult format
 */
function transformResult(result: TenorResult): GifResult {
  const gif = result.media_formats.gif
  const preview = result.media_formats.nanogif || result.media_formats.tinygif

  return {
    id: result.id,
    title: result.title,
    content_description: result.content_description,
    url: gif.url,
    preview: preview.url,
    width: gif.dims[0],
    height: gif.dims[1],
  }
}

/**
 * Search for GIFs by query
 */
export async function searchGifs(
  query: string,
  limit: number = DEFAULT_LIMIT
): Promise<GifResult[]> {
  try {
    const params = new URLSearchParams({
      q: query,
      key: TENOR_API_KEY,
      limit: limit.toString(),
      media_filter: 'gif,tinygif,nanogif',
      contentfilter: 'medium',
    })

    const response = await fetch(`${TENOR_API_URL}/search?${params}`)

    if (!response.ok) {
      throw new Error(`Tenor search failed: ${response.statusText}`)
    }

    const data: TenorSearchResponse = await response.json()
    return data.results.map(transformResult)
  } catch (error) {
    console.error('Failed to search GIFs:', error)
    return []
  }
}

/**
 * Get trending GIFs
 */
export async function getTrending(limit: number = DEFAULT_LIMIT): Promise<GifResult[]> {
  try {
    const params = new URLSearchParams({
      key: TENOR_API_KEY,
      limit: limit.toString(),
      media_filter: 'gif,tinygif,nanogif',
      contentfilter: 'medium',
    })

    const response = await fetch(`${TENOR_API_URL}/featured?${params}`)

    if (!response.ok) {
      throw new Error(`Tenor trending failed: ${response.statusText}`)
    }

    const data: TenorSearchResponse = await response.json()
    return data.results.map(transformResult)
  } catch (error) {
    console.error('Failed to get trending GIFs:', error)
    return []
  }
}

/**
 * Get GIF categories
 */
export async function getCategories(): Promise<Category[]> {
  try {
    const params = new URLSearchParams({
      key: TENOR_API_KEY,
      type: 'featured',
    })

    const response = await fetch(`${TENOR_API_URL}/categories?${params}`)

    if (!response.ok) {
      throw new Error(`Tenor categories failed: ${response.statusText}`)
    }

    const data: TenorCategoriesResponse = await response.json()
    return data.tags.map((tag) => ({
      searchterm: tag.searchterm,
      path: tag.path,
      image: tag.image,
      name: tag.name,
    }))
  } catch (error) {
    console.error('Failed to get categories:', error)
    // Return default categories as fallback
    return [
      { searchterm: 'reactions', path: '#reactions', image: '', name: 'Reactions' },
      { searchterm: 'actions', path: '#actions', image: '', name: 'Actions' },
      { searchterm: 'happy', path: '#happy', image: '', name: 'Happy' },
      { searchterm: 'sad', path: '#sad', image: '', name: 'Sad' },
      { searchterm: 'love', path: '#love', image: '', name: 'Love' },
      { searchterm: 'angry', path: '#angry', image: '', name: 'Angry' },
    ]
  }
}

/**
 * Search GIFs by category
 */
export async function searchByCategory(
  category: string,
  limit: number = DEFAULT_LIMIT
): Promise<GifResult[]> {
  return searchGifs(category, limit)
}
