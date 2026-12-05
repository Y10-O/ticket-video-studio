'use client'

import type { LiveAccount, LiveCatalog, LiveMode, LiveSession } from '@/api/accounts/live.types'
import { Loader2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { saveLiveProfile, startLiveSession, updateLiveSession } from '@/api/accounts/live.api'
import { useTransClient } from '@/app/i18n/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { confirm } from '@/utils/ui/confirm'

export function LiveAccountCard({ account, session, available, refresh }: {
  account: LiveAccount, session?: LiveSession, available: boolean, refresh: () => void
}) {
  const { t } = useTransClient('account')
  const [name, setName] = useState(account.profile.hostName)
  const [catalog, setCatalog] = useState<LiveCatalog>(account.profile.catalog)
  const [voice, setVoice] = useState(account.profile.voice ?? '')
  const [port, setPort] = useState(account.profile.obaPort?.toString() ?? '')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState(false)
  const [saved, setSaved] = useState(false)
  const request = useRef<Partial<Record<LiveMode, string>>>({})
  const locked = useRef(false)
  async function act(action: LiveMode | 'save' | 'stop' | 'confirm-ended') {
    if (locked.current) return
    locked.current = true
    setError(false)
    setSaved(false)
    try {
      if (action === 'stream' || action === 'confirm-ended' || (action === 'stop' && session?.mode === 'stream')) {
        if (!await confirm({ title: t(`live.${action}`), content: t('live.confirmAccount', { name: account.nickname, id: session?.id ?? account.id }) })) return
      }
      setBusy(action)
      if (action === 'stop' || action === 'confirm-ended') {
        if (!session) return
        if ((await updateLiveSession(account.id, session.id, action))?.code !== 0) throw new Error()
      }
      else {
        const obaPort = port ? Number(port) : null
        if (obaPort !== null && (!Number.isInteger(obaPort) || obaPort < 1 || obaPort > 65535)) throw new Error()
        if ((await saveLiveProfile(account.id, { hostName: name.trim(), catalog, voice: voice.trim() || null, obaPort }))?.code !== 0) throw new Error()
        if (action !== 'save') {
          const id = request.current[action] ?? crypto.randomUUID()
          request.current[action] = id
          if ((await startLiveSession(account.id, action, id))?.code !== 0) throw new Error()
          delete request.current[action]
        }
        else setSaved(true)
      }
      refresh()
    }
    catch { setError(true); refresh() }
    finally { locked.current = false; setBusy('') }
  }
  const button = (action: Parameters<typeof act>[0], disabled = false) => (
    <Button type="button" size="sm" variant={action === 'save' ? 'outline' : 'default'}
      disabled={disabled || Boolean(busy)} onClick={() => void act(action)}>
      {busy === action && <Loader2 className="size-4 animate-spin" />}{t(`live.${action}`)}
    </Button>
  )
  return <article className="space-y-3 rounded-lg border bg-card p-4 text-card-foreground">
    <h2 className="font-semibold">{account.nickname}</h2>
    <p className="select-all break-all font-mono text-xs text-muted-foreground">{account.id}</p>
    {session ? <>
      <p>{session.profile.hostName} · {t(`live.${session.phase}`)}</p>
      <p className="text-sm text-muted-foreground">{session.mode === 'stream' ? t('live.platformUnknown') : t('live.localOnly')}</p>
      <div className="flex flex-wrap items-center gap-3">
        {session.preview && <a href={session.preview} target="_blank" rel="noreferrer" className="underline">{t('live.preview')}</a>}
        {session.output && <a href={session.output} target="_blank" rel="noreferrer" className="underline">{t('live.output')}</a>}
        {session.desk && <a href={session.desk} target="_blank" rel="noreferrer" className="underline">{t('live.desk')}</a>}
        {session.phase === 'verify' ? button('confirm-ended') : button('stop', session.phase === 'stopping')}
      </div>
    </> : <>
      <label className="block text-sm">{t('live.host')}<Input maxLength={50} value={name} onChange={e => { setName(e.target.value); setSaved(false) }} /></label>
      <label className="block text-sm">{t('live.roomVoice')}<Input list="presenter-voices" maxLength={80} value={voice}
        placeholder={t('live.inheritVoice')} onChange={e => { setVoice(e.target.value); setSaved(false) }} /></label>
      <label className="block text-sm">{t('live.obaPort')}<Input type="number" min={1} max={65535} value={port}
        placeholder={t('live.manualInput')} onChange={e => { setPort(e.target.value); setSaved(false) }} /></label>
      <label className="block text-sm">{t('live.catalog')}
        <select className="ml-2 rounded border bg-background p-1" value={catalog} onChange={e => { setCatalog(e.target.value as LiveCatalog); setSaved(false) }}>
          {(['products', 'tickets', 'badminton', 'workroom'] as const).map(c => <option key={c} value={c}>{t(`live.${c}`)}</option>)}
        </select>
      </label>
      <div className="flex flex-wrap gap-2">{button('rehearsal', !available || !name.trim())}{button('save', !name.trim())}
        {(account.stream || catalog === 'workroom') && button('stream', catalog === 'workroom' || !available || !name.trim())}</div>
      {saved && <p role="status" className="text-sm">{t('live.saved')}</p>}
    </>}
    {error && <p role="alert" className="text-sm text-destructive">{t('live.actionError')}</p>}
  </article>
}
