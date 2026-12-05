import type { LocalCalendarEntry } from '@/api/accounts/douyin-local.api'
import dayjs from 'dayjs'
import { cancelLocalSchedule } from '@/api/accounts/douyin-local.api'
import { useTransClient } from '@/app/i18n/client'
import { isChineseLanguage } from '@/app/i18n/languageConfig'
import { useGetClientLng } from '@/hooks/useSystem'
import { Button } from '@/components/ui/button'
import { confirm } from '@/utils/ui/confirm'
import { toast } from '@/utils/ui/toast'
import { useCalendarTiming } from './useCalendarTiming'

export default function LocalCalendarRecord({ record }: { record: LocalCalendarEntry }) {
  const { t } = useTransClient('socialLocal')
  const lng = useGetClientLng()
  const channel = isChineseLanguage(lng) ? record.channel.zh : record.channel.en
  const time = dayjs(record.publishTime)
  const status = t(`calendar.state.${record.platform_state ?? record.state}`)
  const timeLabel = t(`calendar.time.${record.time_source}`)

  return (
    <div data-testid="local-calendar-record" className="min-w-0 rounded-md border border-border bg-card px-2 py-1.5 text-xs">
      <div className="flex flex-wrap gap-x-1 text-muted-foreground">
        <time dateTime={record.publishTime.toISOString()} title={time.format('YYYY-MM-DD HH:mm:ss')}>
          {timeLabel}
          {' '}
          {time.format('HH:mm')}
        </time>
        <span>{status}</span>
      </div>
      <div className="truncate font-medium" title={record.title}>{record.title}</div>
      <div className="truncate text-muted-foreground" title={record.alias}>
        {t('calendar.account', { channel, account: record.alias })}
      </div>
      {record.state === 'scheduled' && (
        <Button size="sm" variant="ghost" className="mt-1 h-6 px-1 text-xs" onClick={event => {
          event.stopPropagation()
          confirm({ title: t('calendar.cancelSchedule'), okType: 'destructive', onOk: async () => {
            try { await cancelLocalSchedule(record.id.slice('local:'.length)) }
            catch { toast.error(t('calendar.cancelFailed')) }
            await useCalendarTiming.getState().refreshCurrentPubRecords()
          } })
        }}>{t('calendar.cancelSchedule')}</Button>
      )}
    </div>
  )
}
