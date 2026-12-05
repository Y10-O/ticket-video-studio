'use client'

import type { LocalDashboard } from '@/api/accounts/douyin-local.api'
import type { DouyinTicket } from '@/api/accounts/douyin-ticket'
import { validTicket } from '@/api/accounts/douyin-ticket'
import { TicketFields } from '@/components/PublishDialog/TicketFields'
import { TicketReceipt } from '@/components/PublishDialog/TicketFields/TicketReceipt'
import type { ProductDraft } from '@/api/accounts/douyin-product.types'
import type { PromotionMaterial } from '@/api/materials/material.types'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { localDouyin, postLocalDouyinVideo, startDouyinLogin, startLocalChannelLogin } from '@/api/accounts/douyin-local.api'
import channels from '@/app/config/social-channels.json'
import { useTransClient } from '@/app/i18n/client'
import { appendMaterialTopicsToDescription } from '@/components/draft-box/components/CreateMaterialModal/utils'
import { attachLocalDraftFiles, getLocalDraftMode } from '@/components/draft-box/utils/localDraftMedia'
import { LocalAccountConnection } from '@/components/ChannelManager/components/LocalAccountConnection'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { usePlanDetailStore } from '@/store/draft-box/planDetailStore'
import { useUserStore } from '@/store/user'
import { confirm } from '@/utils/ui/confirm'
import { toast } from '@/utils/ui/toast'
import { DouyinLoginPanel } from '../douyin-local/DouyinLoginPanel'
import { ProductFields, ProductResult, validProduct } from '../douyin-local/ProductControls'

interface FormSchema {
  fields: { name: string, choices: string[], required: boolean, default: string | null }[]
  cover: string
  bodyRequired: boolean
}

const busyStates = new Set(['starting', 'scan', 'identifying', 'review', 'confirmed', 'receiving', 'uploading', 'submitting'])

export default function SocialWorkbench({ channel, initialJob = '', draft }: { channel: typeof channels[number], initialJob?: string, draft?: PromotionMaterial }) {
  const { t } = useTransClient('socialLocal')
  const { t: td } = useTransClient('douyinLocal')
  const { lng } = useParams<{ lng: string }>()
  const router = useRouter()
  const label = (c: typeof channel) => lng.startsWith('zh') ? c.zh : c.en
  const token = useUserStore(s => s.token)
  const [data, setData] = useState<LocalDashboard>({ accounts: [], jobs: [] })
  const [schemas, setSchemas] = useState<Record<string, FormSchema>>({})
  const [mode, setMode] = useState((draft && getLocalDraftMode(channel.modes, draft)) || channel.modes[0])
  const [selected, setSelected] = useState('')
  const [addingAccount, setAddingAccount] = useState(false)
  const [alias, setAlias] = useState('')
  const [loginJob, setLoginJob] = useState(initialJob)
  const isDouyin = channel.id === 'douyin'
  const [revision, setRevision] = useState(0)
  const [busy, setBusy] = useState(false)
  const [offline, setOffline] = useState(false)
  const [error, setError] = useState('')
  const locked = useRef(false)
  const jobsHeading = useRef<HTMLHeadingElement>(null)
  const requestIds = useRef<Partial<Record<'publish' | 'preview', string>>>({})
  const [ticket, setTicket] = useState<DouyinTicket | undefined>(() => {
    const current = usePlanDetailStore.getState().materials.find(m => m.id === draft?.id) ?? draft
    return current?.douyinTicket ?? undefined
  })
  const [previewId, setPreviewId] = useState('')
  const [product, setProduct] = useState<ProductDraft>()
  const isDouyinVideo = isDouyin && mode === 'video'
  const canAttachProduct = !!draft && isDouyinVideo
  const schema = schemas[mode]
  const account = data.accounts.find(a => a.id === selected)
  const occupied = (id: string) => data.jobs.some(j => j.account === id && busyStates.has(j.state))
  const disabled = !token || busy || offline
  const cannotSubmit = disabled || !account?.ready || occupied(selected) || (!!product && !validProduct(product)) || (!!ticket && isDouyinVideo && !validTicket(ticket))

  useEffect(() => {
    setData({ accounts: [], jobs: [] })
    setSelected('')
    setProduct(undefined)
    requestIds.current = {}
  }, [token])

  useEffect(() => {
    if (!token)
      return
    const controller = new AbortController()
    const options = { signal: controller.signal }
    let timer: ReturnType<typeof setTimeout>
    let formsLoaded = false
    async function loadForms() {
      const forms = await (await localDouyin(`/social/${channel.id}/forms`, options)).json()
      if (!controller.signal.aborted) {
        setSchemas(forms)
        formsLoaded = true
      }
    }
    async function loadDashboard() {
      const next = await (await localDouyin(`/state?platform=${channel.id}`, options)).json()
      if (!controller.signal.aborted)
        setData(next)
    }
    async function poll() {
      const reads = [loadDashboard()]
      if (!formsLoaded)
        reads.push(loadForms())
      const results = await Promise.allSettled(reads)
      if (!controller.signal.aborted) {
        setOffline(results.some(result => result.status === 'rejected'))
        timer = setTimeout(poll, 2500)
      }
    }
    void poll()
    return () => { controller.abort(); clearTimeout(timer) }
  }, [channel.id, token, revision])

  async function perform(fn: () => Promise<void>) {
    if (locked.current)
      return
    locked.current = true
    setBusy(true)
    setError('')
    try {
      await fn()
    }
    catch (e) {
      const code = e instanceof Error ? e.message : ''
      setError(['400', '401', '403', '404', '409', '413', 'draftMedia', 'productEndpoint', 'ticketEndpoint'].includes(code) ? code : 'network')
    }
    finally {
      locked.current = false
      setBusy(false)
      setRevision(v => v + 1)
    }
  }

  function login(id?: string) {
    return perform(async () => {
      if (isDouyin) {
        setLoginJob(await startDouyinLogin(id))
        return
      }
      await startLocalChannelLogin(channel.id, id, alias.trim())
      if (!id)
        setAlias('')
      toast.info(t('status.starting'))
      jobsHeading.current?.focus()
    })
  }

  function publish(form: HTMLFormElement, intent: 'publish' | 'preview' = 'publish') {
    const attachment = canAttachProduct && ticket ? { ticket, intent }
      : canAttachProduct && product ? { product, intent } : undefined
    if (!account || cannotSubmit || (intent === 'preview' && !attachment))
      return
    const owner = account
    const ids = requestIds.current
    const fields = new FormData(form)
    // Browsers send an empty placeholder File for optional file inputs.
    for (const field of ['media', 'cover']) {
      if (!fields.getAll(field).some(f => f instanceof File && f.name))
        fields.delete(field)
    }
    return perform(async () => {
      if (intent === 'publish' && !await confirm({
        title: td('publishTo', { alias: owner.alias }),
        content: (
          <span className="block break-all">
            {[label(channel), fields.get('title')].join(' · ')}
            {attachment?.ticket && <span className="mt-1 block">{[td(`ticket.${attachment.ticket.kind}`), attachment.ticket.match, attachment.ticket.date, attachment.ticket.target].join(' · ')}</span>}
            {attachment?.product && <span className="mt-1 block">{[td('product.item'), attachment.product.title.trim(), attachment.product.link.trim()].join(' · ')}</span>}
          </span>
        ),
        okText: t('publish'),
      })) {
        return
      }
      if (draft)
        await attachLocalDraftFiles(fields, draft, mode, !!schema.cover)
      const id = ids[intent] ??= crypto.randomUUID()
      if (isDouyinVideo) {
        const media = fields.get('media')
        if (!(media instanceof File))
          throw new Error('400')
        fields.set('description', String(fields.get('body') || ''))
        fields.set('video', media)
        fields.delete('media')
        await postLocalDouyinVideo(owner.id, id, fields, attachment)
        if (intent === 'preview' && attachment?.ticket && ids === requestIds.current) setPreviewId(id)
      }
      else {
        await localDouyin(`/accounts/${owner.id}/posts/${id}/${mode}`, { method: 'POST', body: fields })
      }
      toast.success(t('queued'))
      if (intent === 'preview')
        delete ids.preview
      if (!draft) {
        form.reset()
        requestIds.current = {}
      }
    })
  }

  return (
    <main className="mx-auto w-full max-w-3xl space-y-5 overflow-y-auto px-5 py-6">
      {!draft && (
        <>
          <Link className="text-sm underline" href={`/${lng}/accounts`}>{td('back')}</Link>
          <h1 className="text-2xl font-semibold">{t('nav')}</h1>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" aria-label={t('channel')}>
                {label(channel)}
                {' '}
                ▾
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="max-h-80 overflow-y-auto">
              {channels.map(c => (
                <DropdownMenuItem
                  key={c.id}
                  onSelect={() => {
                    if (c.id !== 'douyin')
                      router.push(`/${lng}/accounts/social-local?platform=${c.id}`)
                    else if (isDouyin)
                      void login()
                    else
                      void perform(async () => router.push(`/${lng}/accounts/social-local?platform=douyin&job=${await startDouyinLogin()}`))
                  }}
                >
                  {label(c)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          {!isDouyin && <p className="text-sm text-muted-foreground">{t(`loginHint.${channel.login}`)}</p>}
        </>
      )}
      {!token && <p role="status">{td('errors.401')}</p>}
      {offline && <p role="alert">{t('offline')}</p>}
      {error && <p role="alert">{error === 'draftMedia' ? t('draftMediaError') : error === '400' ? t('invalid') : td(`errors.${error}`)}</p>}
      {!draft && (
        <section className="space-y-2">
          <h2 className="font-semibold">{isDouyin ? td('accounts') : t('accounts')}</h2>
          {isDouyin
            ? <DouyinLoginPanel data={data} jobId={loginJob} onScan={() => login()} disabled={disabled} onConnected={setSelected} />
            : (
                <>
                  <p className="text-sm text-muted-foreground">{td('aliasHint')}</p>
                  <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); void login() }}>
                    <Input aria-label={td('alias')} placeholder={td('alias')} title={td('aliasHint')} required pattern={'.*\\S.*'} maxLength={60} disabled={disabled} value={alias} onChange={e => setAlias(e.target.value)} />
                    <Button disabled={disabled} type="submit">{t('add')}</Button>
                  </form>
                </>
              )}
          {data.accounts.map(a => (
            <div key={a.id} className="flex flex-wrap items-center gap-2 border-b py-2 text-sm">
              <strong className="mr-auto">{a.alias}</strong>
              <span>{a.ready ? td('ready') : t('needsLogin')}</span>
              <Button variant="outline" size="sm" disabled={disabled || occupied(a.id)} onClick={() => login(a.id)}>{t('relogin')}</Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={disabled || occupied(a.id)}
                onClick={() => perform(async () => {
                  if (await confirm({ title: td('removeTitle', { alias: a.alias }), content: td(process.env.NEXT_PUBLIC_LOCAL_CHANNEL_STORAGE === 'mongo' ? 'removeMongoHint' : 'removeHint'), okType: 'destructive' }))
                    await localDouyin(`/accounts/${a.id}`, { method: 'DELETE' })
                })}
              >
                {td('remove')}
              </Button>
            </div>
          ))}
        </section>
      )}
      <section className="space-y-3 rounded-lg border p-4">
        <h2 className="font-semibold">{t('publish')}</h2>
        <Select disabled={busy} value={selected} onValueChange={(id) => { setSelected(id); setProduct(undefined); setPreviewId(''); requestIds.current = {} }}>
          <SelectTrigger aria-label={td('choose')}><SelectValue placeholder={td('choose')} /></SelectTrigger>
          <SelectContent>{data.accounts.filter(a => a.ready).map(a => <SelectItem key={a.id} value={a.id}>{a.alias}</SelectItem>)}</SelectContent>
        </Select>
        {draft && account && occupied(account.id) && <p role="status" className="text-sm text-muted-foreground">{t('accountBusy')}</p>}
        {draft && !offline && (
          addingAccount
            ? <LocalAccountConnection channel={channel} onConnected={(id) => { setSelected(id); setAddingAccount(false); setRevision(v => v + 1) }} />
            : (
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  {!data.accounts.some(a => a.ready) && <span role="status">{t('noReadyAccount')}</span>}
                  <Button size="sm" type="button" variant="outline" onClick={() => setAddingAccount(true)}>{t('add')}</Button>
                </div>
              )
        )}
        <Select disabled={!!draft || busy} value={mode} onValueChange={(value) => { setMode(value); requestIds.current = {} }}>
          <SelectTrigger aria-label={t('format')}><SelectValue /></SelectTrigger>
          <SelectContent>{channel.modes.map(kind => <SelectItem key={kind} value={kind}>{t(kind)}</SelectItem>)}</SelectContent>
        </Select>
        {!draft && channel.id === 'douyin' && mode === 'video' && (
          <Link className="block text-sm underline" href={`/${lng}/accounts/douyin-local`}>{t('douyinTools')}</Link>
        )}
        {schema && (
          <form key={mode} className="space-y-3" onChange={() => { requestIds.current = {} }} onSubmit={(e) => { e.preventDefault(); void publish(e.currentTarget) }}>
            <Input required name="title" defaultValue={draft?.title} maxLength={channel.id === 'douyin' ? 30 : 150} aria-label={t('title')} placeholder={t('title')} />
            {channel.id !== 'tiktok' && <Textarea name="body" defaultValue={draft && appendMaterialTopicsToDescription(draft.desc || '', draft.topics)} required={schema.bodyRequired} aria-label={t(mode === 'article' ? 'body' : 'description')} placeholder={t(mode === 'article' ? 'body' : 'description')} />}
            {draft && <p className="text-sm text-muted-foreground">{t('draftFiles', { count: draft.mediaList?.filter(m => m.type === (mode === 'video' ? 'video' : 'img')).length ?? 0 })}</p>}
            <label className="block text-sm">
              {t(mode === 'video' ? 'videoFile' : mode === 'article' ? 'illustrations' : 'images')}
              <Input name="media" type="file" required={!draft && mode !== 'article'} multiple={mode !== 'video'} accept={mode === 'video' ? '.mp4,.mov,.m4v,.webm' : '.png,.jpg,.jpeg,.webp'} />
            </label>
            {schema.cover && (
              <label className="block text-sm">
                {t('cover')}
                <Input name="cover" type="file" required={schema.cover === 'required' && !draft?.coverUrl} accept=".png,.jpg,.jpeg,.webp" />
              </label>
            )}
            {schema.fields.map(f => (
              <label key={f.name} className="block text-sm">
                {t(`field.${f.name}`)}
                {' '}
                {f.required && '*'}
                {f.choices.length
                  ? (
                      <select className="block h-9 w-full rounded-md border bg-background px-2" name={f.name} required={f.required} defaultValue={f.default || ''}>
                        <option value="">{t('select')}</option>
                        {f.choices.map(value => <option key={value} value={value}>{value}</option>)}
                      </select>
                    )
                  : <Input name={f.name} required={f.required} />}
              </label>
            ))}
            {canAttachProduct && !!account?.ready && (
              <fieldset disabled={busy} className="space-y-2">
                <TicketFields draftId={draft?.id} value={ticket} onChange={(value) => { setTicket(value); setProduct(undefined); setPreviewId(''); requestIds.current = {} }} />
                {!ticket && <ProductFields draft={product} onChange={(value) => { setProduct(value); requestIds.current = {} }} />}
                {(product || ticket) && (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={cannotSubmit}
                    onClick={(e) => {
                      const form = e.currentTarget.form
                      if (form?.reportValidity())
                        void publish(form, 'preview')
                    }}
                  >
                    {td(ticket ? 'ticket.preview' : 'product.preview')}
                  </Button>
                )}
              </fieldset>
            )}
            <Button disabled={cannotSubmit} type="submit">{account ? td('publishTo', { alias: account.alias }) : t('publish')}</Button>
          </form>
        )}
      </section>
      <section className="space-y-2">
        <h2 ref={jobsHeading} tabIndex={-1} className="font-semibold">{td('jobs')}</h2>
        {isDouyin && <Link className="text-sm underline" href={`/${lng}/tasks-history?view=local-publish`}>{td('history.title')}</Link>}
        {data.jobs.length === 0 && <p className="text-sm text-muted-foreground">{td('empty')}</p>}
        {data.jobs.map(job => (
          <div key={job.id} className="space-y-1 border-b py-2 text-sm">
            <strong>{[data.accounts.find(a => a.id === job.account)?.alias, job.title || t(job.kind)].join(' · ')}</strong>
            <p role="status">{isDouyin ? td(job.kind === 'login' && job.state === 'failed' ? 'loginFailed' : `status.${job.state}`) : t(`status.${job.state}`, { defaultValue: td(`status.${job.state}`) })}</p>
            {canAttachProduct && job.account === selected && job.product_kind && job.id === previewId && <TicketReceipt job={job} />}
            {canAttachProduct && job.account === selected && !job.product_kind && job.product_stage && <ProductResult job={job} disabled={disabled} perform={perform} />}
            {!isDouyin && job.state === 'review' && (
              <Button
                size="sm"
                disabled={disabled}
                onClick={() => perform(async () => {
                  await localDouyin(`/jobs/${job.id}/confirm`, { method: 'POST' })
                })}
              >
                {t('confirm')}
              </Button>
            )}
          </div>
        ))}
      </section>
    </main>
  )
}
