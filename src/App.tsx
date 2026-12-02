import { lazy, Suspense } from 'react'
import { Redirect, Route, Switch } from 'wouter'
import AuthBoundary from './auth/AuthBoundary'
import RequireAuth from './auth/RequireAuth'
import LoginPage from './pages/LoginPage'
import PageLoading from './components/atoms/PageLoading'

// The public login does not need the dashboard code until authentication succeeds.
const DashboardLayout = lazy(() => import('./components/templates/DashboardLayout'))
const DashboardEntry = lazy(() => import('./auth/DashboardEntry'))
const ModulePage = lazy(() => import('./pages/ModulePage'))
const EventsPage = lazy(() => import('./pages/EventsPage'))
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'))
const AttendancePage = lazy(() => import('./pages/AttendancePage'))
const RegistrationsPage = lazy(() => import('./pages/RegistrationsPage'))
const SurveysPage = lazy(() => import('./pages/SurveysPage'))

function AuthCallbackPage() {
  return <PageLoading fullScreen />
}

function PrivateRoutes() {
  return (
    <RequireAuth>
      <DashboardLayout>
        <Switch>
          <Route path="/app" component={DashboardEntry} />
          <Route path="/app/proyectos" component={ProjectsPage} />
          <Route path="/app/eventos" component={EventsPage} />
          <Route path="/app/inscripciones" component={RegistrationsPage} />
          <Route path="/app/encuestas" component={SurveysPage} />
          <Route path="/app/asistencias" component={AttendancePage} />
          <Route path="/app/:module" component={ModulePage} />
          <Redirect to="/app" replace />
        </Switch>
      </DashboardLayout>
    </RequireAuth>
  )
}

export default function App() {
  return (
    <Suspense fallback={<PageLoading fullScreen />}>
      <AuthBoundary>
        <Switch>
          <Route path="/" component={LoginPage} />
          <Route path="/auth/callback" component={AuthCallbackPage} />
          <Route path="/app" component={PrivateRoutes} />
          <Route path="/app/:rest*" component={PrivateRoutes} />
          <Redirect to="/" replace />
        </Switch>
      </AuthBoundary>
    </Suspense>
  )
}
