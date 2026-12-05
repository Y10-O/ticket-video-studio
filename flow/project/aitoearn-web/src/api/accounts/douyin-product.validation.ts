import type { ProductDraft } from './douyin-product.types'

export function validProduct(draft: ProductDraft) {
  try {
    const url = new URL(draft.link.trim())
    return url.protocol === 'https:' && !url.username && !url.password && !url.port
      && /(?:^|\.)(?:douyin\.com|jinritemai\.com)$/i.test(url.hostname)
      && !/[\s\\]/.test(draft.link.trim()) && draft.link.trim().length <= 2048
      && [...draft.title.trim()].length > 0 && [...draft.title.trim()].length <= 10
  }
  catch {
    return false
  }
}
