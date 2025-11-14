'use client'

import { usePathname } from 'next/navigation'
import { VisitorAssistant } from './VisitorAssistant'

export function VisitorAssistantWrapper() {
  const pathname = usePathname()
  if (pathname.startsWith('/admin')) {
    return null
  }
  return <VisitorAssistant />
}

export default VisitorAssistantWrapper
