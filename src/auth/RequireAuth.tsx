import { useAuth } from 'react-oidc-context'
import type { ReactNode } from 'react'
import { Redirect, useLocation } from 'wouter'
import IdentityProvider from './IdentityProvider'
import QueryProvider from '../providers/QueryProvider'

export default function RequireAuth({ children }: { children: ReactNode }) {
  const auth = useAuth()
  const [location] = useLocation()
  if (!auth.isAuthenticated || auth.user?.expired) {
    return <Redirect to="/" replace state={{ returnTo: location }} />
  }
  return (
    <QueryProvider key={auth.user?.profile.sub}>
      <IdentityProvider>{children}</IdentityProvider>
    </QueryProvider>
  )
}
