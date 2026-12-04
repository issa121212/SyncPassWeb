import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AuthProvider } from 'react-oidc-context'
import { authConfig } from './auth/config'
import App from './App'
import AppErrorBoundary from './components/templates/AppErrorBoundary'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppErrorBoundary>
      <AuthProvider {...authConfig}>
        <App />
      </AuthProvider>
    </AppErrorBoundary>
  </StrictMode>,
)
