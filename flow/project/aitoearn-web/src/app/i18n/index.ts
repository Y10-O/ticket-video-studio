import type { FlatNamespace, KeyPrefix, Namespace } from 'i18next'
import type { FallbackNs } from 'react-i18next'
import { createInstance } from 'i18next'
import resourcesToBackend from 'i18next-resources-to-backend'
import { initReactI18next } from 'react-i18next/initReactI18next'
import { getOptions } from './settings'

const serverI18nCache = new Map<string, Promise<ReturnType<typeof createInstance>>>()

async function initI18next(lng: string, ns: string | string[]) {
  const nsList = Array.isArray(ns) ? [...ns].sort() : [ns]
  const cacheKey = `${lng}:${nsList.join(',')}`
  const cached = serverI18nCache.get(cacheKey)
  if (cached) {
    return cached
  }

  const initPromise = (async () => {
    const i18nInstance = createInstance()
    await i18nInstance
      .use(initReactI18next)
      .use(
        resourcesToBackend(
          (language: string, namespace: string) => import(`./locales/${language}/${namespace}.json`),
        ),
      )
      .init(getOptions(lng, nsList))
    return i18nInstance
  })().catch((err) => {
    serverI18nCache.delete(cacheKey)
    throw err
  })

  serverI18nCache.set(cacheKey, initPromise)
  return initPromise
}

type $Tuple<T> = readonly [T?, ...T[]]
type $FirstNamespace<Ns extends Namespace> = Ns extends readonly any[] ? Ns[0] : Ns

export async function useTranslation<
  Ns extends FlatNamespace | $Tuple<FlatNamespace>,
  KPrefix extends KeyPrefix<
    FallbackNs<Ns extends FlatNamespace ? FlatNamespace : $FirstNamespace<FlatNamespace>>
  > = undefined,
>(lng: string, ns?: Ns, options: { keyPrefix?: KPrefix } = {}) {
  // @ts-ignore
  ns = ns || 'translation'
  const i18nextInstance = await initI18next(
    lng,
    Array.isArray(ns) ? (ns as string[]) : (ns as string),
  )
  return {
    t: Array.isArray(ns)
      ? i18nextInstance.getFixedT(lng, ns[0], options.keyPrefix)
      : i18nextInstance.getFixedT(lng, ns as FlatNamespace, options.keyPrefix),
    i18n: i18nextInstance,
  }
}
