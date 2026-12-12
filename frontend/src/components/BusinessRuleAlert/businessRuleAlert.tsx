// components/BusinessRuleAlert/BusinessRuleAlert.tsx
import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AlertTriangleIcon, InfoIcon, XIcon } from '../Icons'
import './BusinessRuleAlert.css'

type VarianteAlerta = 'aviso' | 'informacion'

interface BusinessRuleAlertProps {
  titulo?: string
  mensaje: ReactNode
  variante?: VarianteAlerta
  onCerrar?: () => void
  /** Si true, se muestra como modal centrado con backdrop. Default: inline. */
  modal?: boolean
  /** Solo aplica en modo modal. Si se pasa, click en backdrop cierra. Default true. */
  cerrarAlClickFuera?: boolean
}

export function BusinessRuleAlert({
  titulo,
  mensaje,
  variante = 'aviso',
  onCerrar,
  modal = false,
  cerrarAlClickFuera = true,
}: BusinessRuleAlertProps) {
  // Escape + bloqueo de scroll solo en modo modal
  useEffect(() => {
    if (!modal) return

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onCerrar) onCerrar()
    }
    document.addEventListener('keydown', onKey)

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [modal, onCerrar])

  const alerta = (
    <div
      className={`alerta alerta--${variante}${modal ? ' alerta--modal' : ''}`}
      role={variante === 'aviso' ? 'alert' : 'status'}
      aria-live={variante === 'aviso' ? 'assertive' : 'polite'}
      onClick={(e) => e.stopPropagation()}
    >
      <span className="alerta__icono" aria-hidden="true">
        {variante === 'aviso' ? <AlertTriangleIcon size={22} /> : <InfoIcon size={22} />}
      </span>
      <div className="alerta__cuerpo">
        {titulo && <strong className="alerta__titulo">{titulo}</strong>}
        <div className="alerta__texto">{mensaje}</div>
      </div>
      {onCerrar && (
        <button
          type="button"
          className="alerta__cerrar"
          onClick={onCerrar}
          aria-label="Cerrar aviso"
        >
          <XIcon size={18} aria-hidden="true" />
        </button>
      )}
    </div>
  )

  if (!modal) return alerta

  return createPortal(
    <div
      className="alerta-backdrop"
      onClick={cerrarAlClickFuera && onCerrar ? onCerrar : undefined}
      role="presentation"
    >
      {alerta}
    </div>,
    document.body,
  )
}