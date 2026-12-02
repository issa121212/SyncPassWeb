import { useIdentity } from '../auth/useIdentity'
import DashboardHeading from '../components/molecules/DashboardHeading'
import WelcomePanel from '../components/molecules/WelcomePanel'
import DashboardCards from '../components/organisms/dashboard/DashboardCards'

export default function DashboardEstudiante() {
  const { name } = useIdentity()
  return (
    <>
      <DashboardHeading
        roleLabel="Estudiante / Recepción"
        name={name}
        description="Acompaña a los participantes y colabora en las actividades de tu comunidad."
      />
      <WelcomePanel
        title="Cada encuentro cuenta"
        icon="✓"
        description="Desde este espacio podrás consultar los eventos y apoyar el registro de asistencia de los participantes."
      />
      <DashboardCards
        title="Recepción y actividades"
        sections={['eventos', 'asistencias', 'inscripciones', 'encuestas']}
      />
    </>
  )
}
