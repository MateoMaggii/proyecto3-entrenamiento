import { useState } from 'react'
import type { Exercise } from '../../types/exercise'
import { useExercises } from '../../context/ExerciseContext'
import { LoadingSpinner } from '../../components/LoadingSpinner/LoadingSpinner'
import { ErrorMessage } from '../../components/ErrorMessage/ErrorMessage'
import { ExerciseEdit } from './gestionar-ejercicio/editar-ejercicio/components/ExerciseEdit'
import { DashboardProfesorPage } from './dashboard/dashboardProfesor'
import { CrearPlanEntrenamientoPage } from './gestionar-plan-entrenamiento/crear-plan-entrenamiento/CrearPlanEntrenamientoPage'
import { CrearAlumnoPage } from './gestionar-alumno/crear-alumno/CrearAlumnoPage'
import { ModificarAlumnoPage } from './gestionar-alumno/modificar-alumno/ModificarAlumnoPage'
import { CheckIcon, PlusIcon, SearchIcon, EditIcon } from '../../components/Icons'
import { UserPlusIcon, UserEditIcon } from './gestionar-alumno/components-comunes/Icons'
import { ConsultarPlanEntrenamiento } from './gestionar-plan-entrenamiento/consultar-plan-entrenamiento/ConsultarPlanEntrenamiento'
import { ConsultarEjercicio } from './gestionar-ejercicio/consultar-ejercicio/components/ExerciseConsult'
import { ConsultarAlumnos } from './gestionar-alumno/consultar-alumnos/ConsultarAlumnos'
import { CrearEjercicio } from './gestionar-ejercicio/crear-ejercicio/components/ExerciseCreate'

type TabId =
  | 'dashboard'
  | 'consulta'
  | 'registro'
  | 'edicion'
  | 'crear-plan'
  | 'consultar-plan'
  | 'crear-alumno'
  | 'modificar-alumno'
  | 'consultar-alumnos'

export default function VistaProfesor() {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard')
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null)
  const [prefillNombre, setPrefillNombre] = useState<string>('')
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [alumnoAEditarId, setAlumnoAEditarId] = useState<string>('')

  const {
    exercises,
    cargando,
    error,
    recargar,
    crearEjercicio,
    actualizarEjercicio,
    eliminarEjercicio,
  } = useExercises()

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3500)
  }

  const handleUpdateExercise = async (updatedExercise: Exercise) => {
    try {
      await actualizarEjercicio(Number(updatedExercise.id), updatedExercise)
      showToast(`¡Ejercicio "${updatedExercise.nombre}" actualizado con éxito!`)
      setEditingExercise(null)
      setActiveTab('consulta')
    } catch {
      showToast('Error al actualizar el ejercicio')
    }
  }

  const handleStartEdit = (exercise: Exercise) => {
    setEditingExercise(exercise)
    setActiveTab('edicion')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCancelEdit = () => {
    setEditingExercise(null)
    setActiveTab('consulta')
  }

  const handleDeleteExercise = async (id: number) => {
    try {
      const toDelete = exercises.find((e) =>Number(e.id) === id)
      await eliminarEjercicio(id)
      if (Number(editingExercise?.id) === id) {
        setEditingExercise(null)
        setActiveTab('consulta')
      }
      if (toDelete) showToast(`Ejercicio "${toDelete.nombre}" eliminado.`)
    } catch (err){
      throw err
    }
  }

  const handleNavigateToRegister = (initialName?: string) => {
    setPrefillNombre(initialName?.trim() ?? '')
    setEditingExercise(null)
    setActiveTab('registro')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="app-container">
      {/* Header (Siempre visible) */}
      <header className="app-header">
        <div className="header-content">
          <div className="header-brand">
            <span className="brand-badge">Grupo 12</span>
            <h1 className="brand-title font-colvetica">
              Tejo <span>gym</span>
            </h1>
          </div>

          <nav className="header-nav">
            <button
              type="button"
              className={`nav-tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              Dashboard
            </button>

            <button
              type="button"
              className={`nav-tab-btn ${activeTab === 'consultar-plan' ? 'active' : ''}`}
              onClick={() => setActiveTab('consultar-plan')}
            >
              <SearchIcon size={18} /> {}
              Consultar Planes
            </button>

            <button
              type="button"
              className={`nav-tab-btn ${activeTab === 'consulta' ? 'active' : ''}`}
              onClick={() => setActiveTab('consulta')}
            >
              <SearchIcon size={18} /> Consultar Ejercicios
            </button>

            <button
              type="button"
              className={`nav-tab-btn ${activeTab === 'registro' ? 'active' : ''}`}
              onClick={() => {
                setEditingExercise(null)
                setPrefillNombre('')
                setActiveTab('registro')
              }}
            >
              <PlusIcon size={18} /> Registrar Ejercicio
            </button>

            <button
              type="button"
              className={`nav-tab-btn ${activeTab === 'consultar-alumnos' ? 'active' : ''}`}
              onClick={() => setActiveTab('consultar-alumnos')}
              style={{ whiteSpace: 'nowrap' }}
            >
              <UserPlusIcon size={18} /> {/* Usá un icono acorde */}
              Consultar Alumnos
            </button>

            <button
              type="button"
              className={`nav-tab-btn ${activeTab === 'crear-alumno' ? 'active' : ''}`}
              onClick={() => setActiveTab('crear-alumno')}
            >
              <UserPlusIcon size={18} /> Registrar Alumno
            </button>

            <button
              type="button"
              className={`nav-tab-btn ${activeTab === 'modificar-alumno' ? 'active' : ''}`}
              onClick={() => {
                setAlumnoAEditarId('')
                setActiveTab('modificar-alumno')
              }}
            >
              <UserEditIcon size={18} /> Modificar Alumno
            </button>

            {editingExercise && (
              <button
                type="button"
                className={`nav-tab-btn ${activeTab === 'edicion' ? 'active' : ''}`}
                onClick={() => setActiveTab('edicion')}
                style={{ borderColor: 'var(--neon-green)' }}
              >
                <EditIcon size={16} /> Editar ({editingExercise.nombre.slice(0, 15)}...)
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* 1. DASHBOARD */}
      {activeTab === 'dashboard' && (
        <DashboardProfesorPage
          onNavigateToRegister={() => handleNavigateToRegister()}
          onNavigateToConsulta={() => setActiveTab('consulta')}
          onNavigateToCrearPlan={() => setActiveTab('crear-plan')}
          onNavigateToModificar={(id) => {
            setAlumnoAEditarId(id)
            setActiveTab('modificar-alumno')
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        />
      )}

      {activeTab === 'crear-plan' && (
        <CrearPlanEntrenamientoPage onFinalizar={() => setActiveTab('dashboard')} />
      )}
      {activeTab === 'consultar-plan' && <ConsultarPlanEntrenamiento />}

      {/* 2. CONSULTA DE EJERCICIOS */}
      {activeTab === 'consulta' && (
        <>
          {cargando ? (
            <div style={{ padding: '2rem' }}>
              <LoadingSpinner mensaje="Cargando ejercicios..." />
            </div>
          ) : error ? (
            <div style={{ padding: '2rem' }}>
              <ErrorMessage mensaje={error} onReintentar={recargar} />
            </div>
          ) : (
            <ConsultarEjercicio
              onDeleteExercise={handleDeleteExercise}
              onSelectForEdit={handleStartEdit}
              onNavigateToRegister={handleNavigateToRegister}
            />
          )}
        </>
      )}

      {/* 3. EDITAR EJERCICIO */}
      {activeTab === 'edicion' && editingExercise && (
        <ExerciseEdit
          exercise={editingExercise}
          onUpdateExercise={handleUpdateExercise}
          onCancel={handleCancelEdit}
          onDelete={handleDeleteExercise}
        />
      )}

      {/* 4. REGISTRAR EJERCICIO — CrearEjercicio maneja form, preview y BusinessRuleAlert */}
      {activeTab === 'registro' && (
        <CrearEjercicio
          key={prefillNombre || 'nuevo'}
          onSaveExercise={async (newExercise) => {
            await crearEjercicio(newExercise)
            showToast(`¡Ejercicio "${newExercise.nombre}" registrado exitosamente!`)
            setPrefillNombre('')
            setActiveTab('consulta')
          }}
          onCancel={() => {
            setPrefillNombre('')
            setActiveTab('consulta')
          }}
        />
      )}

      {/* 5. ALUMNOS */}
      {activeTab === 'crear-alumno' && <CrearAlumnoPage />}
      {activeTab === 'modificar-alumno' && <ModificarAlumnoPage alumnoIdInicial={alumnoAEditarId} />}
      {activeTab === 'consultar-alumnos' && <ConsultarAlumnos />}

      {/* TOAST (Siempre visible) */}
      {toastMessage && (
        <div className="toast-notification">
          <div
            style={{
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              backgroundColor: 'var(--neon-green)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#000000',
            }}
          >
            <CheckIcon size={16} />
          </div>
          <span style={{ fontSize: '0.92rem', fontWeight: 600 }}>{toastMessage}</span>
        </div>
      )}
    </div>
  )
}