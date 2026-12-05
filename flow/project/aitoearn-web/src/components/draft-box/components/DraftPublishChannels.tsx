import type { ReactNode } from 'react'
import type { PromotionMaterial } from '@/api/materials/material.types'
import dynamic from 'next/dynamic'
import { useState } from 'react'
import channels from '@/app/config/social-channels.json'
import { useTransClient } from '@/app/i18n/client'
import { Button } from '@/components/ui/button'
import { useGetClientLng } from '@/hooks/useSystem'
import { localDraftPlatform } from '@/store/platformMetadata/draftPlatforms'
import { getLocalDraftMode } from '../utils/localDraftMedia'

const SocialWorkbench = dynamic(() => import('@/app/[lng]/accounts/social-local/SocialWorkbench'))

export function DraftPublishChannels({ draft, children, onClose }: { draft?: PromotionMaterial | null, children: ReactNode, onClose: () => void }) {
  const { t } = useTransClient('socialLocal')
  const lng = useGetClientLng()
  const [local, setLocal] = useState(false)
  const [platform, setPlatform] = useState('')
  if (!draft || process.env.NEXT_PUBLIC_LOCAL_DOUYIN !== '1')
    return children

  const compatible = channels.filter(c => getLocalDraftMode(c.modes, draft))
  const channel = compatible.find(c => c.id === platform)
    ?? compatible.find(c => draft.accountTypes?.includes(localDraftPlatform(c))) ?? compatible[0]

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b px-3 py-2">
        <Button size="sm" variant={local ? 'ghost' : 'secondary'} aria-pressed={!local} onClick={() => setLocal(false)}>{t('publishEditor')}</Button>
        <Button size="sm" variant={local ? 'secondary' : 'ghost'} aria-pressed={local} onClick={() => setLocal(true)}>{t('localWorkbench')}</Button>
        {local && <Button size="sm" variant="ghost" className="ml-auto" onClick={onClose}>{t('close')}</Button>}
      </div>
      <div className="relative min-h-0 flex-1 overflow-y-auto">
        {local
          ? channel
            ? (
                <>
                  <label className="mx-auto flex max-w-3xl items-center gap-3 px-5 pt-4 text-sm">
                    {t('channel')}
                    <select aria-label={t('channel')} className="rounded-md border bg-background p-2" value={channel.id} onChange={e => setPlatform(e.target.value)}>
                      {compatible.map(c => <option key={c.id} value={c.id}>{lng.startsWith('zh') ? c.zh : c.en}</option>)}
                    </select>
                  </label>
                  <SocialWorkbench key={`${draft.id}-${channel.id}`} channel={channel} draft={draft} />
                </>
              )
            : <p className="p-4 text-sm">{t('noCompatibleChannel')}</p>
          : children}
      </div>
    </div>
  )
}
