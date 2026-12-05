export interface ProductReceipt {
  product_kind?: 'mini_program' | 'life_product'
  product_date?: string
  product_link?: string | null
  product_title?: string | null
  product_stage?: string | null
  product_observed?: string | null
  product_work_url?: string | null
}

export interface ProductDraft {
  link: string
  title: string
}
