import type { PromotionMaterial } from '@/api/materials/material.types'
import { getOssProxyPath, getOssUrl } from '@/utils/oss'

export function getLocalDraftMode(modes: string[], draft: PromotionMaterial) {
  if (draft.mediaList?.some(media => media.type === 'video'))
    return modes.includes('video') ? 'video' : undefined
  if (draft.mediaList?.some(media => media.type === 'img') && modes.includes('note'))
    return 'note'
  return modes.includes('article') ? 'article' : undefined
}

const extensions: Record<string, string> = {
  'video/mp4': 'mp4',
  'video/quicktime': 'mov',
  'video/webm': 'webm',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

async function readDraftFile(path: string, name: string) {
  const url = new URL(getOssProxyPath(getOssUrl(path)), window.location.href)
  if (!['http:', 'https:'].includes(url.protocol))
    throw new Error('draftMedia')
  const response = await fetch(url, { credentials: 'same-origin' }).catch(() => {
    throw new Error('draftMedia')
  })
  if (!response.ok)
    throw new Error('draftMedia')
  const blob = await response.blob()
  const ext = extensions[blob.type] || url.pathname.match(/\.(mp4|mov|m4v|webm|png|jpe?g|webp)$/i)?.[1]
  if (!blob.size || !ext)
    throw new Error('draftMedia')
  return new File([blob], `${name}.${ext}`, { type: blob.type })
}

export async function attachLocalDraftFiles(fields: FormData, draft: PromotionMaterial, mode: string, cover: boolean) {
  if (!fields.has('media')) {
    const media = (draft.mediaList ?? []).filter(item => item.type === (mode === 'video' ? 'video' : 'img'))
    for (const [index, item] of media.entries())
      fields.append('media', await readDraftFile(item.url, `media-${index + 1}`))
  }
  if (cover && !fields.has('cover') && draft.coverUrl)
    fields.set('cover', await readDraftFile(draft.coverUrl, 'cover'))
}
