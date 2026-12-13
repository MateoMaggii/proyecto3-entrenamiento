import { CheckIcon } from '../../../components/Icons'

interface Props {
  mensaje: string | null
}

export default function ToastNotificacion({ mensaje }: Props) {
  if (!mensaje) return null

  return (
    <div className="toast-notification" role="status">
      <div className="toast-notification__icono">
        <CheckIcon size={16} />
      </div>
      <span className="toast-notification__texto">{mensaje}</span>
    </div>
  )
}