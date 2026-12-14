import { useToast } from './hooks/useToast'
import { useNavegacionProfesor } from './hooks/useNavegacionProfesor'
import { useGestionEjercicios } from './hooks/useGestionEjercicios'
import HeaderProfesor from './components/HeaderProfesor'
import ConsultaEjerciciosSeccion from './components/ConsultaEjerciciosSeccion'
import ToastNotificacion from './components/ToastNotificacion'
import { DashboardProfesorPage } from './dashboard/dashboardProfesor'
import { CrearPlanEntrenamientoPage } from './gestionar-plan-entrenamiento/crear-plan-entrenamiento/CrearPlanEntrenamientoPage'
import { ConsultarPlanEntrenamiento } from './gestionar-plan-entrenamiento/consultar-plan-entrenamiento/ConsultarPlanEntrenamiento'
import { CrearAlumnoPage } from './gestionar-alumno/crear-alumno/CrearAlumnoPage'
import { ModificarAlumnoPage } from './gestionar-alumno/modificar-alumno/ModificarAlumnoPage'
import { ConsultarAlumnos } from './gestionar-alumno/consultar-alumnos/ConsultarAlumnos'
import { ExerciseEdit } from './gestionar-ejercicio/editar-ejercicio/components/ExerciseEdit'
import { CrearEjercicio } from './gestionar-ejercicio/crear-ejercicio/components/ExerciseCreate'
import './vista-profesor.css'

export default function VistaProfesor() {
  const nav = useNavegacionProfesor()
  const toast = useToast()
  const ejercicios = useGestionEjercicios({ nav, mostrarToast: toast.mostrar })

  return (
    <div className="app-container">
      <HeaderProfesor
        tabActiva={nav.tabActiva}
        ejercicioEnEdicion={nav.ejercicioEnEdicion}
        onSeleccionar={nav.seleccionarTab}
      />

      {nav.tabActiva === 'dashboard' && (
        <DashboardProfesorPage
          onNavigateToRegister={() => nav.irA('crear-alumno')}
          onNavigateToConsulta={() => nav.irA('consulta')}
          onNavigateToCrearPlan={() => nav.irA('crear-plan')}
          onNavigateToModificar={nav.irAModificarAlumno}
        />
      )}

      {nav.tabActiva === 'crear-plan' && (
        <CrearPlanEntrenamientoPage onFinalizar={() => nav.irA('dashboard')} />
      )}
      {nav.tabActiva === 'consultar-plan' && <ConsultarPlanEntrenamiento />}

      {nav.tabActiva === 'consulta' && (
        <ConsultaEjerciciosSeccion
          onEliminar={ejercicios.eliminar}
          onEditar={nav.iniciarEdicion}
          onRegistrar={nav.irARegistrarEjercicio}
        />
      )}

      {nav.tabActiva === 'edicion' && nav.ejercicioEnEdicion && (
        <ExerciseEdit
          exercise={nav.ejercicioEnEdicion}
          onUpdateExercise={ejercicios.actualizar}
          onCancel={nav.volverAConsulta}
          onDelete={ejercicios.eliminar}
        />
      )}

      {/* CrearEjercicio maneja form, preview y BusinessRuleAlert */}
      {nav.tabActiva === 'registro' && (
        <CrearEjercicio
          key={nav.nombrePrecargado || 'nuevo'}
          onSaveExercise={ejercicios.crear}
          onCancel={nav.volverAConsulta}
        />
      )}

      {nav.tabActiva === 'crear-alumno' && (
        <CrearAlumnoPage onCancelar={() => nav.irA('dashboard')} />
      )}
      {nav.tabActiva === 'modificar-alumno' && (
        <ModificarAlumnoPage alumnoIdInicial={nav.alumnoAEditarId} />
      )}
      {nav.tabActiva === 'consultar-alumnos' && <ConsultarAlumnos />}

      <ToastNotificacion mensaje={toast.mensaje} />
    </div>
  )
}