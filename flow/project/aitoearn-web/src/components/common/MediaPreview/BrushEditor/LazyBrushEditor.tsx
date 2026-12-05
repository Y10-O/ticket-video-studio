'use client'

import type { BrushEditorProps } from './index'
import dynamic from 'next/dynamic'

const BrushEditor = dynamic(() => import('./index'), { ssr: false })

export default function LazyBrushEditor(props: BrushEditorProps) {
  return props.open ? <BrushEditor {...props} /> : null
}
