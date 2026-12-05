'use client'

import type { PubItem } from '../../publishDialog.type'
import { useEffect, useState } from 'react'
import { localDouyin } from '@/api/accounts/douyin-local.api'
import { ProductFields } from '@/app/[lng]/accounts/douyin-local/ProductControls'
import { useTransClient } from '@/app/i18n/client'
import { Input } from '@/components/ui/input'
import { TicketFields } from '../../TicketFields'
import { TicketPreview } from '../../TicketFields/TicketPreview'
import { localMode } from '../../localPublish'
import { usePublishDialog } from '../../usePublishDialog'

interface Field { name: string, required: boolean, choices: string[], default: string | null }

export function LocalChannelFields({ item }: { item: PubItem }) {
  const { t } = useTransClient('socialLocal')
  const [fields, setFields] = useState<Field[]>([])
  const [error, setError] = useState(false)
  const platform = item.account.localBinding!.platform
  const mode = localMode(item)
  const update = usePublishDialog(s => s.setOnePubParams)
  useEffect(() => {
    const controller = new AbortController()
    setError(false)
    setFields([])
    localDouyin(`/social/${platform}/forms`, { signal: controller.signal }).then(r => r.json()).then(forms => {
      if (!controller.signal.aborted) setFields(forms[mode]?.fields || [])
    }).catch(() => { if (!controller.signal.aborted) setError(true) })
    return () => controller.abort()
  }, [platform, mode])
  return (
    <div className="space-y-2">
      {error && <p role="alert">{t('errors.network', { defaultValue: t('localChannels') })}</p>}
      {platform === 'douyin' && mode === 'video' && (
        <>
          <TicketFields draftId={item.params.localTicketDraftId} value={item.params.localTicket} onChange={localTicket => update({ localTicket, localProduct: undefined }, item.account.id)} />
          {item.params.localTicket
            ? <TicketPreview key={JSON.stringify([item.account.id, item.params.localTicket])} item={item} />
            : <ProductFields draft={item.params.localProduct} onChange={localProduct => update({ localProduct }, item.account.id)} />}
        </>
      )}
      {fields.map(f => <label key={f.name} className="block text-sm">
        {t(`field.${f.name}`, { defaultValue: f.name })}{f.required && ' *'}
        {f.choices.length
          ? <select className="block w-full rounded border bg-background p-2" value={item.params.localFields?.[f.name] ?? ''}
              onChange={e => update({ localFields: { ...item.params.localFields, [f.name]: e.target.value } }, item.account.id)}>
              <option value="">{f.default || '—'}</option>
              {f.choices.map(choice => <option key={choice} value={choice}>{choice}</option>)}
            </select>
          : <Input required={f.required} value={item.params.localFields?.[f.name] || ''}
              onChange={e => update({ localFields: { ...item.params.localFields, [f.name]: e.target.value } }, item.account.id)} />}
      </label>)}
    </div>
  )
}
