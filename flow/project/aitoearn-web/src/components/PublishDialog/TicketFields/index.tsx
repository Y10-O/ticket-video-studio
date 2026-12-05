'use client'

import type { DouyinTicket } from '@/api/accounts/douyin-ticket'
import { useState } from 'react'
import { pastedTicketTarget, ticketFormValue, validTicket } from '@/api/accounts/douyin-ticket'
import { apiSaveDraftTicket } from '@/api/materials/material.api'
import { usePlanDetailStore } from '@/store/draft-box/planDetailStore'
import { usePublishDialog } from '../usePublishDialog'
import { Button } from '@/components/ui/button'
import { toast } from '@/utils/ui/toast'
import { useTransClient } from '@/app/i18n/client'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export function TicketFields({ value, onChange, draftId }: {
  draftId?: string
  value?: DouyinTicket | null
  onChange: (ticket?: DouyinTicket) => void
}) {
  const { t } = useTransClient('douyinLocal')
  const [saving, setSaving] = useState(false)
  async function save() {
    if (!draftId || saving || (value && !validTicket(value))) return
    setSaving(true)
    try {
      const douyinTicket = value ? { ...value, match: value.match.trim(), target: value.target.trim() } : null
      const res = await apiSaveDraftTicket(draftId, douyinTicket)
      if (!res || res.code !== 0 || !res.data) throw new Error('save')
      const plans = usePlanDetailStore.getState()
      const previous = (plans.materials.find(m => m.id === draftId) ?? plans.publishingDraft)?.douyinTicket
      const previousKey = previous && ticketFormValue(previous)
      const editor = usePublishDialog.getState()
      for (const item of editor.pubList) {
        const old = item.params.localTicket
        if (item.account.localBinding?.platform === 'douyin' && item.params.localTicketDraftId === draftId
          && !item.params.localProduct && (old ? ticketFormValue(old) : null) === (previousKey ?? null))
          editor.setOnePubParams({ localTicket: douyinTicket ?? undefined }, item.account.id)
      }
      if (editor.commonPubParams.localTicketDraftId === draftId)
        usePublishDialog.setState({ commonPubParams: { ...editor.commonPubParams, localTicket: douyinTicket ?? undefined } })
      usePlanDetailStore.setState(state => ({
        materials: state.materials.map(m => m.id === draftId ? { ...m, douyinTicket } : m),
        selectedDraft: state.selectedDraft?.id === draftId ? { ...state.selectedDraft, douyinTicket } : state.selectedDraft,
      }))
      toast.success(t('ticket.saved'))
    }
    catch { toast.error(t('ticket.saveFailed')) }
    finally { setSaving(false) }
  }
  return (
    <fieldset className="space-y-2 text-sm">
      <legend>{t('ticket.label')}</legend>
      <Select value={value?.kind ?? 'none'} onValueChange={(kind) => {
        if (kind === 'mini_program' || kind === 'life_product')
          onChange({ kind, target: '', match: value?.match ?? '', date: value?.date ?? '' })
        else onChange(undefined)
      }}>
        <SelectTrigger aria-label={t('ticket.label')}><SelectValue /></SelectTrigger>
        <SelectContent>
          {(['none', 'mini_program', 'life_product'] as const).map(kind => (
            <SelectItem key={kind} value={kind}>{t(`ticket.${kind}`)}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      {value && <>
        <label className="block">{t(value.kind === 'mini_program' ? 'ticket.miniTarget' : 'ticket.goodsTarget')}
          <Input value={value.target} maxLength={2048} onPaste={(e) => {
            const pasted = e.clipboardData.getData('text').trim()
            const target = pastedTicketTarget(pasted)
            if (target !== pasted) { e.preventDefault(); onChange({ ...value, target }) }
          }} onChange={e => onChange({ ...value, target: e.target.value.trim() })} />
        </label>
        <label className="block">{t('ticket.match')}
          <Input value={value.match} maxLength={100} onChange={e => onChange({ ...value, match: e.target.value })} />
        </label>
        <label className="block">{t('ticket.date')}
          <Input type="date" value={value.date} onChange={e => onChange({ ...value, date: e.target.value })} />
        </label>
      </>}
      {draftId && <Button type="button" variant="outline" disabled={saving || (!!value && !validTicket(value))} onClick={() => void save()}>{t('ticket.save')}</Button>}
    </fieldset>
  )
}
