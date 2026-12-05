import type { PubItem } from '@/components/PublishDialog/publishDialog.type'
import { Loader2 } from 'lucide-react'
import dynamic from 'next/dynamic'
import { useState } from 'react'
import { useTransClient } from '@/app/i18n/client'
import { buildChannelPublishBody } from '@/components/PublishDialog/PublishDialog.util'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { getOssProxyPath, getOssUrl } from '@/utils/oss'

const Workbench = dynamic(() => import('@/app/[lng]/accounts/douyin-local/Workbench'))

export function DouyinProductComposer({ item }: { item: PubItem }) {
  const { t } = useTransClient('douyinLocal')
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [media, setMedia] = useState<File | null>(null)
  const video = item.params.video
  async function openComposer() {
    if (!video || loading)
      return
    setLoading(true)
    try {
      let blob = video.file
      if (!(blob instanceof Blob) || !blob.size) {
        const response = await fetch(getOssProxyPath(getOssUrl(video.ossUrl || video.videoUrl)))
        if (!response.ok || response.headers.get('content-type')?.includes('text/html'))
          throw new Error('media unavailable')
        blob = await response.blob()
      }
      const extension = /\.(mp4|mov|webm|m4v)$/i
      const filename = video.filename || (blob instanceof File ? blob.name : '')
      const sourcePath = (video.ossUrl || video.videoUrl || '').split(/[?#]/)[0]
      const mimeExtensions: Record<string, string> = { 'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm', 'video/x-m4v': 'm4v' }
      const suffix = sourcePath.match(extension)?.[1] || mimeExtensions[blob.type]
      const name = extension.test(filename) ? filename : suffix ? `${filename || 'video'}.${suffix}` : ''
      setMedia(blob.size && name ? new File([blob], name, { type: blob.type }) : null)
    }
    catch {
      // The original file can still be selected in the composer if a stored asset has expired.
      setMedia(null)
    }
    finally {
      setLoading(false)
      setOpen(true)
    }
  }
  if (!video)
    return null
  return (
    <>
      <Button type="button" variant="outline" disabled={loading} onClick={openComposer}>
        {loading && <Loader2 aria-hidden className="size-4 animate-spin" />}
        {t('product.compose')}
      </Button>
      <Modal open={open} title={t('product.compose')} onCancel={() => setOpen(false)} footer={null} width={760}>
        {open && <Workbench composer={{ video: media, title: item.params.title ?? '', description: buildChannelPublishBody(item.params.des, item.params.topics) }} />}
      </Modal>
    </>
  )
}
