'use client'

import type { ModelTestInput, ModelTestResult } from '@/api/config-editor/config-editor.types'
import { Loader2, Play } from 'lucide-react'
import { useRef, useState } from 'react'
import { testConfigModelApi } from '@/api/config-editor/config-editor.api'
import { useTransClient } from '@/app/i18n/client'
import { Button } from '@/components/ui/button'

export function TestModelButton({ input, disabled }: { input: ModelTestInput, disabled: boolean }) {
  const { t } = useTransClient('configManager')
  const inFlight = useRef(false)
  const [pending, setPending] = useState(false)
  const [last, setLast] = useState<{ input: ModelTestInput, result: ModelTestResult }>()
  const result = last && (Object.keys(input) as (keyof ModelTestInput)[]).every(key => input[key] === last.input[key]) ? last.result : undefined

  async function test() {
    if (inFlight.current)
      return
    inFlight.current = true
    setPending(true)
    setLast(undefined)
    try {
      const response = await testConfigModelApi(input)
      setLast({ input, result: response?.code === 0 && response.data?.outcome ? response.data : { outcome: 'unavailable' } })
    }
    catch {
      setLast({ input, result: { outcome: 'unavailable' } })
    }
    finally {
      inFlight.current = false
      setPending(false)
    }
  }

  return (
    <div className="space-y-2 border-t border-border pt-4">
      <p className="text-xs text-muted-foreground">{t('guided.testHint')}</p>
      <Button
        type="button"
        variant="outline"
        disabled={disabled || pending}
        onClick={(event) => {
          if (event.currentTarget.form?.reportValidity())
            void test()
        }}
      >
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Play className="size-4" />}
        {t(pending ? 'guided.testing' : 'guided.test')}
      </Button>
      <div role="status" aria-live="polite" className="text-sm">
        {result && (
          <p className={result.outcome === 'completed' || result.outcome === 'accepted' ? 'text-success' : 'text-destructive'}>
            {t(`guided.results.${result.outcome}`, { model: input.model, id: result.taskId })}
          </p>
        )}
      </div>
    </div>
  )
}
