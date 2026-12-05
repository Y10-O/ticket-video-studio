/** Local Douyin video attachments for 看个比赛. Each draft has one active target. */
export interface DouyinTicket {
  kind: 'mini_program' | 'life_product'
  target: string
  match: string
  date: string
}

export function pastedTicketTarget(text: string) {
  const links = text.match(/https?:\/\/[^\s<>，。！？；「」【】]+/gi)
  return links?.length === 1 ? links[0] : text.trim()
}

export function validTicket(ticket: DouyinTicket) {
  const { kind, target, match, date } = ticket
  if (kind !== 'mini_program' && kind !== 'life_product') return false
  if (!match.trim() || [...match.trim()].length > 100 || !/^\d{4}-\d{2}-\d{2}$/.test(date))
    return false
  const day = new Date(date + 'T00:00:00Z')
  if (Number.isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== date) return false
  if (kind === 'life_product' && /^\d{1,30}$/.test(target.trim())) return true
  try {
    const link = target.trim()
    const url = new URL(link)
    return /^https:\/\//i.test(link) && !/[\s\\]/.test(link) && link.length <= 2048
      && !url.username && !url.password && !url.port
      && /(?:^|\.)(douyin\.com|iesdouyin\.com)$/i.test(url.hostname)
  }
  catch { return false }
}

export function ticketFormValue(ticket: DouyinTicket) {
  return JSON.stringify({ kind: ticket.kind, target: ticket.target.trim(), match: ticket.match.trim(), date: ticket.date })
}
