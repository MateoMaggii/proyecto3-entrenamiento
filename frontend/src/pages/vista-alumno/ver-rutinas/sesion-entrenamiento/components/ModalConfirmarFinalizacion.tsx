// Pide confirmación antes de cerrar la sesión, porque después no se puede modificar (CP-2A-06)
import { ConfirmDialog } from "../../../../../components/ConfirmDialog/ConfirmDialog";

interface ModalConfirmarFinalizacionProps {
  abierto: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}

export default function ModalConfirmarFinalizacion({
  abierto,
  onConfirmar,
  onCancelar,
}: ModalConfirmarFinalizacionProps) {
  return (
    <ConfirmDialog
      abierto={abierto}
      titulo="¿Finalizar la sesión?"
      mensaje="Una vez finalizada no vas a poder modificar los pesos ni las repeticiones registradas."
      textoConfirmar="Finalizar"
      textoCancelar="Seguir entrenando"
      onConfirmar={onConfirmar}
      onCancelar={onCancelar}
    />
  );
}