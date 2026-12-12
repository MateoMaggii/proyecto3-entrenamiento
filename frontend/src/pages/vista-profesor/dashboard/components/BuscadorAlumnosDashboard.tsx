import React from 'react'

interface Props {
  valor: string
  onChange: (texto: string) => void
}

const BuscadorAlumnosDashboard: React.FC<Props> = ({ valor, onChange }) => (
  <div className="dash-buscador">
    <input
      type="text"
      className="dash-buscador__input"
      placeholder="Buscar por nombre, apellido o DNI..."
      value={valor}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Buscar alumno"
    />
    <span className="dash-buscador__icono">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    </span>
  </div>
)

export default BuscadorAlumnosDashboard