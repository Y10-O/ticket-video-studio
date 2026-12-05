'use client'

import type { FormEvent } from 'react'
import type { PresenterSettings } from '@/api/accounts/live.types'
import { useEffect, useRef, useState } from 'react'
import { getPresenterSettings, savePresenterSettings } from '@/api/accounts/live.api'
import { useTransClient } from '@/app/i18n/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function PresenterForm() {
  const { t } = useTransClient('account')
  const [settings, setSettings] = useState<PresenterSettings>()
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const password = useRef<HTMLInputElement>(null)
  useEffect(() => {
    let mounted = true
    getPresenterSettings().then(res => {
      if (!mounted) return
      if (res?.code === 0 && res.data) setSettings(res.data)
      else setStatus('live.loadError')
    }).catch(() => { if (mounted) setStatus('live.loadError') })
    return () => { mounted = false }
  }, [])
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!settings || busy) return
    setBusy(true)
    setStatus('')
    try {
      const { endpoint, model, defaultVoice, version } = settings
      const apiKey = password.current?.value.trim()
      const res = await savePresenterSettings({ endpoint: endpoint.trim(), model: model.trim(), defaultVoice: defaultVoice.trim(),
        version, ...(apiKey ? { apiKey } : {}) })
      if (res?.code !== 0 || !res.data) throw new Error()
      setSettings(res.data)
      setStatus('live.saved')
    }
    catch { setStatus('live.settingsError') }
    finally { if (password.current) password.current.value = ''; setBusy(false) }
  }
  return <details className="rounded-md border p-4">
    <summary className="cursor-pointer font-medium">{t('live.presenter')}</summary>
    {settings && <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={save} onChange={() => setStatus('')}>
      <label>{t('live.endpoint')}<Input required type="url" value={settings.endpoint} onChange={e => setSettings({ ...settings, endpoint: e.target.value })} /></label>
      <label>{t('live.model')}<Input required maxLength={128} value={settings.model} onChange={e => setSettings({ ...settings, model: e.target.value })} /></label>
      <label>{t('live.apiKey')}<Input ref={password} type="password" autoComplete="new-password" maxLength={4096}
        required={!settings.configured} placeholder={settings.configured ? t('live.keySaved') : undefined} /></label>
      <label>{t('live.defaultVoice')}<Input required list="presenter-voices" maxLength={80} value={settings.defaultVoice}
        onChange={e => setSettings({ ...settings, defaultVoice: e.target.value })} /></label>
      <Button type="submit" disabled={busy} className="justify-self-start">{t('live.save')}</Button>
    </form>}
    {status && <p role="status" className="mt-2 text-sm">{t(status)}</p>}
  </details>
}
