'use client'

import type { IPublishDialogProps, IPublishDialogRef } from './index'
import { forwardRef, lazy, Suspense, useEffect, useImperativeHandle, useState } from 'react'
import { usePublishDialog } from './usePublishDialog'

const PublishDialog = lazy(() => import('./index'))

const LazyPublishDialog = forwardRef<IPublishDialogRef, IPublishDialogProps>((props, ref) => {
  const [hasOpened, setHasOpened] = useState(false)

  // 日历会在弹窗首次挂载前设置定时发布时间。
  useImperativeHandle(ref, () => ({ setPubTime: usePublishDialog.getState().setPubTime }), [])
  useEffect(() => {
    if (props.open)
      setHasOpened(true)
  }, [props.open])

  // 首次打开后保留实例，让关闭清理和发布结果弹窗走原有流程。
  if (!props.open && !hasOpened)
    return null

  const fallback = props.open && (
    <div role="status" aria-busy="true" className="fixed inset-0 z-50 grid place-items-center bg-black/30">
      <div className="size-8 animate-spin rounded-full border-2 border-background border-t-transparent" />
    </div>
  )
  return (
    <Suspense fallback={fallback}>
      <PublishDialog {...props} />
    </Suspense>
  )
})

export default LazyPublishDialog
