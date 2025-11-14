'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export function useAdminAuth(options: { redirectTo?: string; requireAuth?: boolean } = {}) {
  const { redirectTo = '/admin/login', requireAuth = true } = options
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const storedToken = typeof window !== 'undefined' ? localStorage.getItem('portfolio_admin_token') : null

    if (requireAuth && !storedToken) {
      router.push(redirectTo)
    }

    setToken(storedToken)
    setIsLoading(false)
  }, [redirectTo, requireAuth, router])

  const logout = () => {
    localStorage.removeItem('portfolio_admin_token')
    router.push('/admin/login')
  }

  return { token, isLoading, logout }
}
