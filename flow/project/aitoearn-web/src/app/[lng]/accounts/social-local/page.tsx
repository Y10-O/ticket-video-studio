import { notFound } from 'next/navigation'
import channels from '@/app/config/social-channels.json'
import SocialWorkbench from './SocialWorkbench'

export default function Page({ searchParams }: { searchParams: { platform?: string, job?: string } }) {
  const channel = channels.find(item => item.id === (searchParams.platform ?? 'douyin'))
  if (!channel || process.env.NEXT_PUBLIC_LOCAL_DOUYIN !== '1')
    notFound()
  return <SocialWorkbench key={`${channel.id}-${searchParams.job ?? ''}`} channel={channel} initialJob={searchParams.job} />
}
