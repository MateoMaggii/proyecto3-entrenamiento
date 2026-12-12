import React, { useState } from 'react'
import { GrupoMuscular, TipoEjercicio, type Exercise } from '../../../../../types/exercise'
import { Button } from '../../../../../components/Button/Button'
import { Badge } from '../../../../../components/Badge/Badge'
import { EmptyState } from '../../../../../components/EmptyState/EmptyState'
import { Modal } from '../../../../../components/Modal/Modal'
import {SearchIcon, XIcon, EyeIcon, DumbbellIcon, ShieldZapIcon, PlusIcon, MoveIcon} from '../../../../../components/Icons'
import { ExerciseDeleteAction } from '../../eliminar-ejercicio/components/ExerciseDeleteAction'
import { useExercises } from '../../../../../context/ExerciseContext'
import { Pagination } from '../../../../../components/Pagination/Pagination'

const EJERCICIOS_POR_PAGINA = 9

interface ConsultarEjercicioProps {
  onDeleteExercise: (id: number) => void
  onSelectForEdit: (exercise: Exercise) => void
  onNavigateToRegister: (initialName?: string) => void
}

export const ConsultarEjercicio: React.FC<ConsultarEjercicioProps> = ({
  onDeleteExercise,
  onSelectForEdit,
  onNavigateToRegister,
}) => {
  const { exercises, buscarEjercicios, limpiarFiltros, filtros } = useExercises();

  const [searchTerm, setSearchTerm] = useState(filtros.nombre || '')
  
  const selectedType = filtros.tipoEjercicio || 'todos'
  const selectedMuscle = filtros.grupoMuscular || 'todos'

  const [activeModalExercise, setActiveModalExercise] = useState<Exercise | null>(null)
  const [buscando, setBuscando] = useState(false)
  const [errorBusqueda, setErrorBusqueda] = useState<string | null>(null)
  const [paginaActual, setPaginaActual] = useState(1)

  const hasActiveFilters =
    searchTerm.trim() !== '' || selectedMuscle !== 'todos' || selectedType !== 'todos'

  const totalPaginas: number = Math.max(1, Math.ceil(exercises.length / EJERCICIOS_POR_PAGINA))
  const paginaSegura = Math.min(paginaActual, totalPaginas)

  const resultadosPagina = exercises.slice(
    (paginaSegura - 1) * EJERCICIOS_POR_PAGINA,
    paginaSegura * EJERCICIOS_POR_PAGINA,
  )

  const cambiarPagina = (pagina: number) => {
    setPaginaActual(pagina)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const ejecutarBusqueda = async (texto: string, musculo: string, tipo: string) => {
    if (!texto.trim() && musculo === 'todos' && tipo === 'todos') {
      await handleClearFilters();
      return;
    }

    setBuscando(true);
    setErrorBusqueda(null);
    setPaginaActual(1);

    try {
      await buscarEjercicios({
        nombre: texto.trim() || undefined,
        grupoMuscular: musculo !== 'todos' ? musculo : undefined,
        tipoEjercicio: tipo !== 'todos' ? tipo : undefined,
      });
    } catch (err) {
      setErrorBusqueda('No se pudieron cargar los resultados.');
    } finally {
      setBuscando(false);
    }
  }

  const handleBuscarSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    ejecutarBusqueda(searchTerm, selectedMuscle, selectedType);
  }

  const handleTypeClick = (type: string) => {
    ejecutarBusqueda(searchTerm, selectedMuscle, type);
  }

  const handleMuscleClick = (muscle: string) => {
    ejecutarBusqueda(searchTerm, muscle, selectedType);
  }

  const handleClearFilters = async () => {
    setSearchTerm('')
    setPaginaActual(1)
    setErrorBusqueda(null)
    setBuscando(true)

    try {
      await limpiarFiltros();
    } catch (err) {
      setErrorBusqueda('Error al limpiar los filtros.');
    } finally {
      setBuscando(false);
    }
  }

  const getTypeIcon = (typeId: string) => {
    switch (typeId) {
      case 'FUERZA': return <DumbbellIcon size={16} />
      case 'CORE': return <ShieldZapIcon size={16} />
      default: return <DumbbellIcon size={16} />
    }
  }

  const selectedMuscleLabel =
    Object.values(GrupoMuscular).find((m) => m === selectedMuscle) || selectedMuscle
  const selectedTypeLabel =
    Object.values(TipoEjercicio).find((t) => t === selectedType) || selectedType

  return (
    <div className="search-page-container">
      <div className="search-control-card">
        <div className="search-header-row">
          <div>
            <h2 className="font-colvetica search-title">Consultar Ejercicios</h2>
            <p className="search-subtitle">
              Busca por nombre, filtra por grupo muscular o tipo de entrenamiento.
            </p>
          </div>
          {hasActiveFilters && (
            <Button
              type="button"
              variante="secundario"
              className="btn-clear-filters"
              onClick={handleClearFilters}
              icono={<XIcon size={16} />}
            >
              Limpiar Filtros
            </Button>
          )}
        </div>

        <form 
          onSubmit={handleBuscarSubmit} 
          style={{ display: 'flex', gap: '12px', alignItems: 'stretch', width: '100%', marginBottom: '1.5rem' }}
        >
          <div className="search-input-wrapper" style={{ flex: 1, margin: 0 }}>
            <input
              type="text"
              className="search-field-input"
              placeholder="Buscar por nombre (ej: Sentadilla, Press...)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '16px' }} 
            />
            {searchTerm && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => {
                  setSearchTerm('');
                  ejecutarBusqueda('', selectedMuscle, selectedType);
                }}
                title="Borrar texto"
                style={{ right: '16px' }}
              >
                <XIcon size={18} />
              </button>
            )}
          </div>
          
          <Button type="submit" variante="secundario" style={{ padding: '0 2rem', height: 'auto' }}>
            <SearchIcon size={18} color="white" />
          </Button>
        </form>

        <div className="filter-section">
          <span className="filter-section-title">Tipo de Ejercicio:</span>
          <div className="filter-pills-row">
            <button
              type="button"
              className={`filter-pill ${selectedType === 'todos' ? 'active' : ''}`}
              onClick={() => handleTypeClick('todos')}
            >
              Todos los tipos
            </button>
            {Object.values(TipoEjercicio).map((type) => (
              <button
                key={type}
                type="button"
                className={`filter-pill ${selectedType === type ? 'active' : ''}`}
                onClick={() => handleTypeClick(type)}
              >
                <span className="pill-icon">{getTypeIcon(type)}</span>
                <span>{type}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="filter-section" style={{ marginTop: '1rem' }}>
          <span className="filter-section-title">Grupo Muscular:</span>
          <div className="filter-pills-row">
            <button
              type="button"
              className={`filter-pill ${selectedMuscle === 'todos' ? 'active' : ''}`}
              onClick={() => handleMuscleClick('todos')}
            >
              Todos los grupos
            </button>
            {Object.values(GrupoMuscular).map((group) => (
              <button
                key={group}
                type="button"
                className={`filter-pill ${selectedMuscle === group ? 'active' : ''}`}
                onClick={() => handleMuscleClick(group)}
              >
                <span>{group}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="search-status-bar">
          <div className="status-count">
            {buscando ? (
              <>Buscando...</>
            ) : (
              <>
                Mostrando <strong>{exercises.length}</strong> ejercicios
              </>
            )}
          </div>
          {hasActiveFilters && (
            <div className="active-tags-list">
              {searchTerm && (
                <span className="active-tag">
                  Texto: "{searchTerm}"
                  <button type="button" onClick={() => { setSearchTerm(''); ejecutarBusqueda('', selectedMuscle, selectedType); }}>×</button>
                </span>
              )}
              {selectedType !== 'todos' && (
                <span className="active-tag">
                  Tipo: {selectedTypeLabel}
                  <button type="button" onClick={() => handleTypeClick('todos')}>×</button>
                </span>
              )}
              {selectedMuscle !== 'todos' && (
                <span className="active-tag">
                  Músculo: {selectedMuscleLabel}
                  <button type="button" onClick={() => handleMuscleClick('todos')}>×</button>
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {errorBusqueda && (
        <div style={{ padding: '1rem 0', color: 'var(--color-rojo-bordo)' }}>
          {errorBusqueda}
        </div>
      )}

      {!buscando && !errorBusqueda && exercises.length === 0 ? (
        <EmptyState
          titulo="No se encontraron ejercicios"
          descripcion="No se encontró ningún resultado que coincida con tus criterios actuales."
          accion={
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              {hasActiveFilters && (
                <Button type="button" variante="eliminar" onClick={handleClearFilters} icono={<XIcon size={18} />}>
                  Limpiar Criterios
                </Button>
              )}
              <Button
                type="button"
                variante="primario"
                onClick={() => onNavigateToRegister(searchTerm)}
                icono={<PlusIcon size={18} color="#000000" />}
              >
                Registrar {searchTerm ? `"${searchTerm}"` : 'Nuevo Ejercicio'}
              </Button>
            </div>
          }
        />
      ) : (
        <>
        <div className="results-grid" style={{ opacity: buscando ? 0.5 : 1, transition: 'opacity 0.15s' }}>
          {resultadosPagina.map((exercise) => (
            <div key={exercise.id} className="result-card">
              <div
                className="result-card-inner"
                onClick={() => setActiveModalExercise(exercise)}
                title="Haz clic para ver la ficha detallada"
              >
                <div className="result-card-white-box">
                  <div className="result-card-icon-top"><MoveIcon size={16} /></div>
                  <img
                    src={exercise.imagenUrl}
                    alt={exercise.nombre}
                    className="result-image"
                    onError={(e) => { e.currentTarget.src = '/exercise-example.png' }}
                  />
                  <div className="result-card-name font-colvetica">{exercise.nombre}</div>
                </div>
                <div className="result-meta-area">
                  <div className="result-tags-row">
                    <Badge variante="exito" tamano="chico" className="meta-badge-neon">
                      {exercise.tipoEjercicio}
                    </Badge>
                    {exercise.grupoMuscular && exercise.grupoMuscular.length > 0 ? (
                      exercise.grupoMuscular.map((g) => (
                        <Badge key={g} variante="neutral" tamano="chico">{g}</Badge>
                      ))
                    ) : (
                      <Badge variante="neutral" tamano="chico">Sin grupo</Badge>
                    )}
                  </div>
                  <p className={`result-observation-snippet ${!exercise.observacion ? 'muted' : ''}`}>
                    {exercise.observacion || 'Sin observación técnica registrada.'}
                  </p>
                </div>
              </div>

              <div className="result-card-actions">
                <Button
                  type="button"
                  variante="secundario"
                  className="action-btn-view"
                  onClick={() => setActiveModalExercise(exercise)}
                  icono={<EyeIcon size={16} />}
                >
                  Ver Ficha
                </Button>
                <Button
                  type="button"
                  variante="primario"
                  className="action-btn-edit"
                  onClick={() => onSelectForEdit(exercise)}
                >
                  Editar
                </Button>
                <ExerciseDeleteAction
                  exercise={exercise}
                  onConfirmDelete={onDeleteExercise}
                  variant="icon"
                  className="action-btn-delete"
                />
              </div>
            </div>
          ))}
        </div>
        {totalPaginas > 1 && (
            <div style={{ marginTop: '1.5rem' }}>
              <Pagination
                pagina={paginaSegura}
                totalPaginas={totalPaginas}
                onCambiarPagina={cambiarPagina}
              />
            </div>
          )}
        </>
      )}

      <Modal
        abierto={!!activeModalExercise}
        titulo="Ficha Técnica de Ejercicio"
        onCerrar={() => setActiveModalExercise(null)}
        pie={
          activeModalExercise && (
            <>
              <ExerciseDeleteAction
                exercise={activeModalExercise}
                onConfirmDelete={(id) => {
                  onDeleteExercise(id)
                  setActiveModalExercise(null)
                }}
                variant="text"
              />
              <Button
                type="button"
                variante="primario"
                onClick={() => {
                  onSelectForEdit(activeModalExercise)
                  setActiveModalExercise(null)
                }}
              >
                Editar Ejercicio
              </Button>
            </>
          )
        }
      >
        {activeModalExercise && (
          <div className="modal-body-custom">
            <div className="exercise-card-replica" style={{ margin: '0 auto 1.5rem' }}>
              <div className="card-icon-top-right"><MoveIcon size={18} /></div>
              <div className="card-image-container">
                <img
                  src={activeModalExercise.imagenUrl}
                  alt={activeModalExercise.nombre}
                  onError={(e) => { e.currentTarget.src = '/exercise-example.png' }}
                />
              </div>
              <div className="card-title font-colvetica">{activeModalExercise.nombre}</div>
            </div>

            <div className="preview-card-meta">
              <div className="meta-row">
                <span className="meta-label">Tipo de Ejercicio</span>
                <Badge variante="exito" className="meta-badge-neon">
                  {activeModalExercise.tipoEjercicio}
                </Badge>
              </div>
              <div className="meta-row">
                <span className="meta-label">Grupos Musculares</span>
                <span className="meta-value">
                  {activeModalExercise.grupoMuscular && activeModalExercise.grupoMuscular.length > 0
                    ? activeModalExercise.grupoMuscular.join(', ')
                    : 'Sin grupo asignado'}
                </span>
              </div>
              {activeModalExercise.observacion && (
                <div>
                  <span className="meta-label" style={{ display: 'block', marginTop: '0.8rem' }}>
                    Observaciones / Técnica:
                  </span>
                  <div className="observation-box" style={{ marginTop: '0.4rem' }}>
                    {activeModalExercise.observacion}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}