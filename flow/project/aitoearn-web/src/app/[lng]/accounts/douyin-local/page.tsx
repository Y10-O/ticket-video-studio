import { notFound } from 'next/navigation'
import Workbench from './Workbench'

export default function Page() {
  if (process.env.NEXT_PUBLIC_LOCAL_DOUYIN !== '1')
    notFound()
  return <Workbench />
}
