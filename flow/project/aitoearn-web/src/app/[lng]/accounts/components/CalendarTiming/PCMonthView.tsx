import dayGridPlugin from '@fullcalendar/daygrid'
import FullCalendar from '@fullcalendar/react'
import { useCallback, useEffect, useRef } from 'react'
import { DndProvider } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { useGetClientLng } from '@/hooks/useSystem'
import CalendarTimingItem from '../CalendarTimingItem'
import { getDays, getFullCalendarLang } from './calendarTiming.utils'
import { useCalendarTiming } from './useCalendarTiming'

interface Props {
  currentDate: Date
  loading: boolean
  onClickPub: (date: string) => void
}

export default function PCMonthView({ currentDate, loading, onClickPub }: Props) {
  const lng = useGetClientLng()
  const container = useRef<HTMLDivElement>(null)
  const calendar = useRef<FullCalendar | null>(null)
  const attachCalendar = useCallback((instance: FullCalendar | null) => {
    calendar.current = instance
    useCalendarTiming.getState().setCalendarRef(instance ?? undefined)
  }, [])

  useEffect(() => {
    const api = calendar.current?.getApi()
    if (api && !getDays(currentDate).isSame(api.getDate(), 'month'))
      api.gotoDate(currentDate)
  }, [currentDate])

  useEffect(() => {
    const root = container.current
    if (!root)
      return
    const observer = new ResizeObserver(() => {
      const cell = root.querySelector<HTMLElement>('.calendarTimingItem--js')
      if (cell) {
        const style = window.getComputedStyle(cell)
        const padding = Number.parseFloat(style.paddingLeft) + Number.parseFloat(style.paddingRight)
        useCalendarTiming.getState().setCalendarCallWidth(cell.clientWidth - padding)
      }
    })
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={container}>
      <DndProvider backend={HTML5Backend}>
        <FullCalendar
          ref={attachCalendar}
          locale={getFullCalendarLang(lng)}
          plugins={[dayGridPlugin]}
          initialView="dayGridMonth"
          initialDate={currentDate}
          headerToolbar={false}
          stickyFooterScrollbar
          dayCellContent={arg => (
            <CalendarTimingItem
              key={getDays(arg.date).format('YYYY-MM-DD')}
              arg={arg}
              loading={loading}
              onClickPub={onClickPub}
            />
          )}
        />
      </DndProvider>
    </div>
  )
}
