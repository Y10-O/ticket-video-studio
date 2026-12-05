import type { PlatType } from '@/app/config/platConfig'
import { OssImage } from '@/components/common/OssImage'
import { getDraftPlatformInfoSync } from '@/store/platformMetadata'
import { cn } from '@/utils/className'

export function DraftPlatformIcon({ platform, size, className }: { platform: PlatType, size: number, className?: string }) {
  const info = getDraftPlatformInfoSync(platform)
  const name = info?.name ?? platform
  if (info?.icon)
    return <OssImage src={info.icon} alt={name} title={name} width={size} height={size} className={className} unoptimized />

  return (
    <span
      role="img"
      aria-label={name}
      title={name}
      className={cn('inline-flex shrink-0 items-center justify-center rounded-full bg-muted font-medium text-foreground', className)}
      style={{ width: size, height: size, fontSize: Math.max(9, size / 3) }}
    >
      {name.slice(0, size > 20 ? 2 : 1)}
    </span>
  )
}
