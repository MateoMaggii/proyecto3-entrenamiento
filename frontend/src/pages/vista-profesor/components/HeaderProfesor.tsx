import type { ReactNode } from 'react'
import type { Exercise } from '../../../types/exercise'
import type { TabId } from '../types'
import { useCerrarSesion } from '../../../hooks/useCerrarSesion'
import { EditIcon, PlusIcon, SearchIcon } from '../../../components/Icons'
import { UserEditIcon, UserPlusIcon } from '../gestionar-alumno/components-comunes/Icons'
import MarcaTejoGym from './MarcaTejoGym'
import NavTabBtn from './NavTabBtn'
import BotonCerrarSesion from '../../../components/BotonCerrarSesion/BotonCerrarSesion'


interface Props {
  tabActiva: TabId
  ejercicioEnEdicion: Exercise | null
  onSeleccionar: (tab: TabId) => void
}

interface TabConfig {
  id: TabId
  texto: string
  icono?: ReactNode
  noWrap?: boolean
}

const TABS: TabConfig[] = [
  { id: 'dashboard', texto: 'Dashboard' },
  { id: 'consultar-plan', texto: 'Consultar Planes', icono: <SearchIcon size={18} /> },
  { id: 'consulta', texto: 'Consultar Ejercicios', icono: <SearchIcon size={18} /> },
  { id: 'registro', texto: 'Registrar Ejercicio', icono: <PlusIcon size={18} /> },
  { id: 'consultar-alumnos', texto: 'Consultar Alumnos', icono: <UserPlusIcon size={18} />, noWrap: true },
  { id: 'crear-alumno', texto: 'Registrar Alumno', icono: <UserPlusIcon size={18} /> },
  { id: 'modificar-alumno', texto: 'Modificar Alumno', icono: <UserEditIcon size={18} /> },
]

export default function HeaderProfesor({ tabActiva, ejercicioEnEdicion, onSeleccionar }: Props) {
  const cerrarSesion = useCerrarSesion()

  return (
    <header className="app-header">
      <div className="header-content">
        <MarcaTejoGym />

        <nav className="header-nav">
          {TABS.map((t) => (
            <NavTabBtn
              key={t.id}
              activo={tabActiva === t.id}
              noWrap={t.noWrap}
              onClick={() => onSeleccionar(t.id)}
            >
              {t.icono} {t.texto}
            </NavTabBtn>
          ))}

          {ejercicioEnEdicion && (
            <NavTabBtn activo={tabActiva === 'edicion'} destacado onClick={() => onSeleccionar('edicion')}>
              <EditIcon size={16} /> Editar ({ejercicioEnEdicion.nombre.slice(0, 15)}...)
            </NavTabBtn>
          )}

          <BotonCerrarSesion onClick={cerrarSesion} />
        </nav>
      </div>
    </header>
  )
}