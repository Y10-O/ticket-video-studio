'use client'

import type { ConfigPath, ConfigValue } from '../../types'
import type { ModelTestPurpose } from '@/api/config-editor/config-editor.types'
import { Bot, Clapperboard, ImageIcon, MessagesSquare } from 'lucide-react'
import { useState } from 'react'
import { useTransClient } from '@/app/i18n/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getValueAtPath } from '../../utils/configPath'
import { getPurposeModels } from '../../utils/purposeModels'
import { TestModelButton } from '../TestModelButton'

const purposes = { chat: MessagesSquare, image: ImageIcon, video: Clapperboard, agent: Bot }

interface Props {
  config: Record<string, unknown>
  disabled: boolean
  onValueChange: (path: ConfigPath, value: ConfigValue) => void
}

export function PurposeConfigPanel({ config, disabled, onValueChange }: Props) {
  const { t } = useTransClient('configManager')
  const [purpose, setPurpose] = useState<ModelTestPurpose>()
  const [choice, setChoice] = useState('')
  const [reference, setReference] = useState('')
  const models = purpose ? getPurposeModels(config, purpose) : []
  const modelKey = (model: typeof models[number]) => `${model.provider}/${model.name}`
  const agentDefault = getValueAtPath(config, ['agent', 'defaultModel'])
  const selected = (purpose === 'agent'
    ? models.find(item => item.name === agentDefault)
    : models.find(item => modelKey(item) === choice)) ?? models[0]
  const providerPath = purpose === 'agent' ? ['agent'] : ['ai', selected?.provider ?? '']
  const field = (name: string) => {
    const value = getValueAtPath(config, [...providerPath, name])
    return typeof value === 'string' ? value : ''
  }
  const apiKey = field('apiKey')
  const baseUrl = field('baseUrl')
  return (
    <section className="mx-auto w-full max-w-2xl space-y-6 px-5 py-5 sm:px-8">
      <fieldset disabled={disabled} className="space-y-3">
        <legend className="text-base font-semibold">{t('guided.choose')}</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(Object.keys(purposes) as ModelTestPurpose[]).map((value) => {
            const Icon = purposes[value]
            return (
              <Button
                key={value}
                type="button"
                variant={value === purpose ? 'secondary' : 'outline'}
                aria-pressed={value === purpose}
                className="gap-2 aria-pressed:border-primary aria-pressed:ring-1 aria-pressed:ring-primary"
                onClick={() => {
                  if (purpose === value)
                    return
                  setPurpose(value)
                  setChoice('')
                  setReference('')
                }}
              >
                <Icon className="size-4" aria-hidden />
                {t(`guided.purposes.${value}`)}
              </Button>
            )
          })}
        </div>
      </fieldset>
      {purpose && !selected && <p role="status" className="text-sm text-muted-foreground">{t('guided.empty')}</p>}
      {purpose && selected && (
        <form key={purpose} onSubmit={event => event.preventDefault()}>
          <fieldset disabled={disabled} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="purpose-model">{t(purpose === 'agent' ? 'fields.defaultModel' : 'fields.model')}</Label>
              <Select
                value={modelKey(selected)}
                disabled={disabled}
                onValueChange={(key) => {
                  setChoice(key)
                  setReference('')
                  const model = models.find(item => modelKey(item) === key)
                  if (model && purpose === 'agent')
                    onValueChange(['agent', 'defaultModel'], model.name)
                }}
              >
                <SelectTrigger id="purpose-model"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {models.map(item => (
                    <SelectItem key={modelKey(item)} value={modelKey(item)}>
                      {item.name}
                      {' '}
                      ·
                      {' '}
                      {t(`fields.${item.provider}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="purpose-key">
                {t(`fields.${selected.provider}`)}
                {' '}
                API Key
              </Label>
              <Input
                id="purpose-key"
                type="password"
                autoComplete="off"
                spellCheck={false}
                value={apiKey}
                aria-describedby="purpose-key-help"
                onChange={e => onValueChange([...providerPath, 'apiKey'], e.target.value.trim())}
              />
              <p id="purpose-key-help" className="text-xs text-muted-foreground">{t(purpose === 'agent' ? 'guided.agentKey' : 'guided.sharedKey')}</p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="purpose-url">{t('fields.baseUrl')}</Label>
              <Input
                id="purpose-url"
                type="url"
                required
                pattern="https?://.+"
                autoComplete="off"
                spellCheck={false}
                value={baseUrl}
                onChange={e => onValueChange([...providerPath, 'baseUrl'], e.target.value.trim())}
              />
            </div>
            {selected.referenceRequired && (
              <div className="space-y-1.5">
                <Label htmlFor="purpose-reference">{t('guided.reference')}</Label>
                <Input id="purpose-reference" type="url" required pattern="https://.+" value={reference} placeholder="https://…" onChange={e => setReference(e.target.value)} />
              </div>
            )}
            <TestModelButton
              disabled={disabled || !apiKey.trim() || !baseUrl.trim() || (!!selected.referenceRequired && !reference.startsWith('https://'))}
              input={{ purpose, provider: selected.provider, model: selected.runtime, apiKey, baseUrl, resolution: selected.resolution, duration: selected.duration, referenceImage: selected.referenceRequired ? reference : undefined }}
            />
          </fieldset>
        </form>
      )}
    </section>
  )
}
