/**
 * AiBatchGenerateBar
 */

'use client'

import type { AiBatchGenerateBarProps } from './types'
import dynamic from 'next/dynamic'
import { memo } from 'react'
import { CaptionPromptField } from './components/CaptionPromptField'
import { DragUploadOverlay } from './components/DragUploadOverlay'
import { PromptComposer } from './components/PromptComposer'
import ToolBarInline from './components/ToolBarInline'
import { useAiBatchGenerateBarController } from './hooks/useAiBatchGenerateBarController'

const PromptEditorDialog = dynamic(() => import('./components/PromptEditorDialog'), { ssr: false })

const AiBatchGenerateBar = memo((props: AiBatchGenerateBarProps) => {
  const {
    containerProps,
    promptComposerProps,
    toolBarProps,
    captionPromptFieldProps,
    promptEditorDialogProps,
    dragUploadOverlayLabel,
  } = useAiBatchGenerateBarController(props)

  return (
    <div {...containerProps}>
      <PromptComposer {...promptComposerProps} />

      <div className="px-4 pb-3 pt-0">
        <ToolBarInline {...toolBarProps} />
      </div>

      {captionPromptFieldProps && <CaptionPromptField {...captionPromptFieldProps} />}

      {promptEditorDialogProps && <PromptEditorDialog {...promptEditorDialogProps} />}

      {dragUploadOverlayLabel && <DragUploadOverlay label={dragUploadOverlayLabel} />}
    </div>
  )
})

AiBatchGenerateBar.displayName = 'AiBatchGenerateBar'

export default AiBatchGenerateBar
