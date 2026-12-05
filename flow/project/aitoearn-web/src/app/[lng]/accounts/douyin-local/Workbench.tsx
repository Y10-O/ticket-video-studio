'use client'

import type { LocalAccount, LocalDashboard } from '@/api/accounts/douyin-local.api'
import type { ProductDraft } from '@/api/accounts/douyin-product.types'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { localDouyin, postLocalDouyinVideo, startDouyinLogin } from '@/api/accounts/douyin-local.api'
import { useTransClient } from '@/app/i18n/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useUserStore } from '@/store/user'
import { confirm } from '@/utils/ui/confirm'
import { DouyinLoginPanel } from './DouyinLoginPanel'
import { ProductFields, ProductResult, validProduct } from './ProductControls'

const active = new Set(['starting', 'scan', 'identifying', 'review', 'confirmed', 'receiving', 'uploading', 'submitting'])

export default function Workbench({ composer }: { composer?: { title: string, description: string, video: File | null } }) {
  const { t } = useTransClient('douyinLocal')
  const { lng } = useParams<{ lng: string }>()
  const token = useUserStore(state => state.token)
  const [data, setData] = useState<LocalDashboard>({ accounts: [], jobs: [] })
  const [loginJob, setLoginJob] = useState('')
  const [selected, setSelected] = useState('')
  const [title, setTitle] = useState(composer?.title ?? '')
  const [desc, setDesc] = useState(composer?.description ?? '')
  const [video, setVideo] = useState<File | null>(composer?.video ?? null)
  const fileInput = useRef<HTMLInputElement>(null)
  const requestId = useRef('')
  const productRequests = useRef(new Map<string, { file: File, signature: string, id: string }>())
  const [batchErrors, setBatchErrors] = useState<string[]>([])
  const [products, setProducts] = useState<Record<string, ProductDraft | undefined>>({})
  const product = products[selected] ?? (composer ? { link: '', title: '' } : undefined)
  const lock = useRef(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [offline, setOffline] = useState(false)
  const [revision, setRevision] = useState(0)
  const account = data.accounts.find(a => a.id === selected)
  const accountBusy = (id: string) => data.jobs.some(j => j.account === id && active.has(j.state))
  const refresh = useCallback(() => setRevision(n => n + 1), [])

  useEffect(() => {
    setData({ accounts: [], jobs: [] })
    setSelected('')
    setProducts({})
    setBatchErrors([])
    productRequests.current.clear()
    requestId.current = ''
  }, [token])

  useEffect(() => {
    if (!token)
      return
    const abort = new AbortController()
    let timer: ReturnType<typeof setTimeout>
    async function poll() {
      try {
        const res = await localDouyin('/state', { signal: abort.signal })
        const dashboard: LocalDashboard = await res.json()
        if (!abort.signal.aborted) {
          setData(dashboard)
          setOffline(false)
        }
      }
      catch {
        if (!abort.signal.aborted)
          setOffline(true)
      }
      if (!abort.signal.aborted)
        timer = setTimeout(poll, 3000)
    }
    void poll()
    return () => { abort.abort(); clearTimeout(timer) }
  }, [revision, token])

  async function perform(action: () => Promise<void>) {
    if (lock.current)
      return
    lock.current = true
    setBusy(true)
    setError('')
    try {
      await action()
    }
    catch (e) {
      const code = e instanceof Error ? e.message : ''
      setError(['400', '401', '403', '404', '409', '413', 'productEndpoint'].includes(code) ? code : 'network')
    }
    finally {
      lock.current = false
      setBusy(false)
      refresh()
    }
  }

  function login(existing?: LocalAccount) {
    return perform(async () => {
      setLoginJob(await startDouyinLogin(existing?.id))
    })
  }

  const configured = data.accounts.filter(a => products[a.id])

  function publish(preview = false, batch = false) {
    if (!video || (!batch && (!account || (product && !validProduct(product)) || (preview && !product))))
      return
    return perform(async () => {
      const targets = batch ? configured : account ? [account] : []
      if (!targets.length)
        return
      const details = targets.map(a => [a.alias, products[a.id]?.title, products[a.id]?.link].filter(Boolean).join(' · '))
      if (!preview && !await confirm({
        title: batch ? t('product.batch', { count: targets.length }) : t('publishTo', { alias: targets[0].alias }),
        content: (
          <div className="space-y-1 break-all">
            <p>{[title, video.name].join(' · ')}</p>
            {details.map(line => <p key={line}>{line}</p>)}
          </div>
        ),
        okText: t('publish'),
      })) {
        return
      }
      const failed: string[] = []
      setBatchErrors([])
      for (const target of targets) {
        const draft = products[target.id]
        const form = new FormData()
        form.append('title', title)
        form.append('description', desc)
        form.append('video', video)
        let id: string
        const key = target.id + (preview ? '/preview' : '/publish')
        if (draft) {
          const signature = JSON.stringify([title, desc, draft.link.trim(), draft.title.trim()])
          const previous = productRequests.current.get(key)
          id = previous?.file === video && previous.signature === signature ? previous.id : crypto.randomUUID()
          productRequests.current.set(key, { file: video, signature, id })
        }
        else {
          if (composer || batch || preview)
            throw new Error('400')
          requestId.current ||= crypto.randomUUID()
          id = requestId.current
        }
        try {
          await postLocalDouyinVideo(target.id, id, form, draft ? { product: draft, intent: preview ? 'preview' : 'publish' } : undefined)
        }
        catch (e) {
          if (!batch)
            throw e
          failed.push(target.alias)
          continue
        }
        productRequests.current.delete(key)
        if (!preview)
          setProducts(current => ({ ...current, [target.id]: undefined }))
      }
      setBatchErrors(failed)
      if (!preview && !failed.length) {
        setVideo(null)
        if (fileInput.current)
          fileInput.current.value = ''
      }
      requestId.current = ''
    })
  }

  const disabled = busy || !token || offline
  const invalidVideo = !video || !title.trim() || [...title.trim()].length > 30 || [...desc.trim()].length > 2000
  const cannotPublish = disabled || !account?.ready || accountBusy(selected) || invalidVideo || (!!product && !validProduct(product))
  return (
    <main className="mx-auto w-full max-w-3xl space-y-7 overflow-y-auto px-5 py-6">
      {!composer && (
        <header className="space-y-2">
          <Link href={`/${lng}/accounts`} className="text-sm text-muted-foreground underline">{t('back')}</Link>
          <h1 className="text-2xl font-semibold">{t('nav')}</h1>
          <p className="text-sm text-muted-foreground">{t('intro')}</p>
        </header>
      )}
      {!token && <p role="status">{t('errors.401')}</p>}
      {offline && <p role="alert">{t('errors.offline')}</p>}
      {error && <p role="alert">{t(`errors.${error}`)}</p>}
      {batchErrors.length > 0 && <p role="alert">{t('product.batchFailed', { accounts: batchErrors.join(', ') })}</p>}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{t('accounts')}</h2>
        <DouyinLoginPanel data={data} jobId={loginJob} onScan={() => login()} disabled={disabled} onConnected={setSelected} />
        {data.accounts.map(a => (
          <div key={a.id} className="flex flex-wrap items-center gap-2 border-b py-2">
            <span className="mr-auto font-medium">{a.alias}</span>
            <span className="text-sm text-muted-foreground">{a.ready ? t('ready') : t('needsLogin')}</span>
            <Button variant="outline" size="sm" disabled={disabled || accountBusy(a.id)} onClick={() => login(a)}>{t('scanAgain')}</Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={disabled || accountBusy(a.id)}
              onClick={() => perform(async () => {
                if (await confirm({ title: t('removeTitle', { alias: a.alias }), content: t(process.env.NEXT_PUBLIC_LOCAL_CHANNEL_STORAGE === 'mongo' ? 'removeMongoHint' : 'removeHint'), okType: 'destructive' }))
                  await localDouyin(`/accounts/${a.id}`, { method: 'DELETE' })
              })}
            >
              {t('remove')}
            </Button>
          </div>
        ))}
      </section>
      <fieldset disabled={disabled} className="space-y-3 rounded-lg border p-4" onChange={() => { requestId.current = '' }}>
        <legend className="px-1 text-lg font-semibold">{t('video')}</legend>
        <Select value={selected} onValueChange={(id) => { setSelected(id); requestId.current = '' }}>
          <SelectTrigger aria-label={t('choose')}><SelectValue placeholder={t('choose')} /></SelectTrigger>
          <SelectContent>{data.accounts.filter(a => a.ready).map(a => <SelectItem key={a.id} value={a.id}>{a.alias}</SelectItem>)}</SelectContent>
        </Select>
        <Input
          ref={fileInput}
          type="file"
          accept=".mp4,.mov,.m4v,.webm"
          aria-label={t('file')}
          onChange={(e) => {
            if (video) {
              setProducts({})
              productRequests.current.clear()
            }
            setVideo(e.target.files?.[0] ?? null)
          }}
        />
        {composer && video && <p className="text-sm text-muted-foreground">{video.name}</p>}
        {composer && !composer.video && !video && <p className="text-sm text-muted-foreground">{t('product.selectFile')}</p>}
        <Input aria-label={t('title')} placeholder={t('title')} maxLength={30} value={title} onChange={e => setTitle(e.target.value)} />
        <Textarea aria-label={t('description')} placeholder={t('description')} maxLength={2000} value={desc} onChange={e => setDesc(e.target.value)} />
        {account && (
          <ProductFields
            draft={product}
            required={!!composer}
            onChange={(value) => {
              setProducts(current => ({ ...current, [selected]: value }))
              requestId.current = ''
            }}
          />
        )}
        {product && <Button variant="outline" disabled={cannotPublish} onClick={() => publish(true)}>{t('product.preview')}</Button>}
        <Button disabled={cannotPublish} onClick={() => publish()}>
          {account ? t('publishTo', { alias: account.alias }) : t('publish')}
        </Button>
        {configured.length > 1 && (
          <Button variant="outline" disabled={disabled || invalidVideo || configured.some(a => !a.ready || accountBusy(a.id) || !validProduct(products[a.id]!))} onClick={() => publish(false, true)}>
            {t('product.batch', { count: configured.length })}
          </Button>
        )}
      </fieldset>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold">{t('jobs')}</h2>
        {data.jobs.length === 0 && <p className="text-sm text-muted-foreground">{t('empty')}</p>}
        {data.jobs.map(j => (
          <div key={j.id} className="space-y-1 border-b py-2 text-sm">
            <div className="font-medium">
              {data.accounts.find(a => a.id === j.account)?.alias}
              {' '}
              ·
              {' '}
              {j.title || t(j.kind)}
            </div>
            <time className="mr-2 text-muted-foreground">{new Date(j.created * 1000).toLocaleString(lng)}</time>
            <span role="status">{t(`status.${j.state}`)}</span>
            <ProductResult job={j} disabled={disabled} perform={perform} />
          </div>
        ))}
      </section>
    </main>
  )
}
