import type { PubItem } from './publishDialog.type'
import { getLocalPublishJob, localDouyin, postLocalDouyinVideo } from '@/api/accounts/douyin-local.api'
import { ticketFormValue, validTicket } from '@/api/accounts/douyin-ticket'
import { validProduct } from '@/api/accounts/douyin-product.validation'
import channels from '@/app/config/social-channels.json'
import { sleep } from '@/utils/common'
import { getOssProxyPath, getOssUrl } from '@/utils/oss'

export function localMode(item: PubItem) {
  const channel = channels.find(c => c.id === item.account.localBinding?.platform)
  return item.params.video ? 'video' : channel?.modes.includes('note') ? 'note' : 'article'
}

async function mediaFile(file: Blob | undefined, url?: string) {
  if (file instanceof Blob && file.size) return file
  if (!url) throw new Error('media')
  const location = new URL(getOssUrl(url), window.location.href)
  if (!['blob:', 'https:', 'http:'].includes(location.protocol)) throw new Error('media')
  const response = await fetch(getOssProxyPath(location.href), { credentials: 'same-origin' })
  if (!response.ok || response.headers.get('content-type')?.includes('text/html')) throw new Error('media')
  return response.blob()
}

export async function submitLocalItem(item: PubItem, scheduledAt?: number, intent: 'preview' | 'publish' = 'publish') {
  const binding = item.account.localBinding!
  const mode = localMode(item)
  const channel = channels.find(c => c.id === binding.platform)
  if (!channel?.modes.includes(mode)) throw new Error('mode')
  const { des, video, images, title, localFields, topics } = item.params
  const form = new FormData()
  const douyin = binding.platform === 'douyin' && mode === 'video'
  const product = douyin ? item.params.localProduct : undefined
  const ticket = douyin ? item.params.localTicket : undefined
  if (ticket && (product || !validTicket(ticket))) throw new Error('400')
  if (intent === 'preview' && (!ticket || scheduledAt)) throw new Error('400')
  if (product && !validProduct(product)) throw new Error('product')
  const description = [des, topics?.map(t => '#' + t).join(' ')].filter(Boolean).join('\n')
  form.set('title', title?.trim() || des.trim().slice(0, douyin ? 30 : 150))
  form.set(douyin ? 'description' : 'body', description)
  for (const [name, value] of Object.entries(localFields || {})) if (value) form.set(name, value)
  if (video) {
    form.set(douyin ? 'video' : 'media', await mediaFile(video.file, video.ossUrl || video.videoUrl), video.filename || 'video.mp4')
    if (!douyin && video.cover && (video.cover.file?.size || video.cover.ossUrl || video.cover.imgUrl))
      form.set('cover', await mediaFile(video.cover.file, video.cover.ossUrl || video.cover.imgUrl), video.cover.filename || 'cover.jpg')
  } else {
    for (const img of images || [])
      form.append('media', await mediaFile(img.file, img.ossUrl || img.imgUrl), img.filename || 'image.jpg')
    if (mode === 'article' && images?.[0])
      form.set('cover', await mediaFile(images[0].file, images[0].ossUrl || images[0].imgUrl), images[0].filename || 'cover.jpg')
  }
  if (scheduledAt) form.set('scheduledAt', String(scheduledAt))
  if (product) {
    form.set('productLink', product.link.trim())
    form.set('productTitle', product.title.trim())
  }
  if (ticket) form.set('ticket', ticketFormValue(ticket))
  // Retain the request ID after a lost acknowledgement, including across a page refresh.
  const fields = Array.from(form.entries()).map(([key, value]) => [key, typeof value === 'string' ? value : [value.name, value.size]])
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify([binding.id, mode, intent, fields])))
  const key = 'local-publish:' + Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('')
  const requestId = sessionStorage.getItem(key) || crypto.randomUUID()
  sessionStorage.setItem(key, requestId)
  const response = douyin
    ? await postLocalDouyinVideo(binding.id, requestId, form, ticket ? { ticket, intent } : product ? { product, intent } : undefined)
    : await localDouyin(`/accounts/${binding.id}/${scheduledAt ? 'scheduled-posts' : 'posts'}/${requestId}/${mode}`, { method: 'POST', body: form })
  const result = await response.json()
  sessionStorage.removeItem(key)
  return result.id as string
}

export async function observeLocalPublish(id: string, platform: string, onJob: (job: NonNullable<Awaited<ReturnType<typeof getLocalPublishJob>>>) => void) {
  for (let attempt = 0; attempt < 120; attempt++) {
    try {
      const job = await getLocalPublishJob(id, platform, AbortSignal.timeout(5000))
      if (job) {
        onJob(job)
        if (!['receiving', 'uploading', 'submitting'].includes(job.state)) return job
      }
    }
    catch {
      // A missing read response does not tell us whether the platform got the video.
    }
    await sleep(3000)
  }
}
