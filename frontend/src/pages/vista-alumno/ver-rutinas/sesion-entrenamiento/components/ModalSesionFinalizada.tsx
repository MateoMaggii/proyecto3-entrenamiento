// Modal que se muestra al finalizar la sesión de entrenamiento
import { Modal } from "../../../../../components/Modal/Modal";
import { Button } from "../../../../../components/Button/Button";
import { CheckCircleIcon, CheckIcon } from "../../../../../components/Icons";

interface ModalSesionFinalizadaProps {
  abierto: boolean;
  rutinaNumero: number;
  onVolver: () => void;
}

export default function ModalSesionFinalizada({
  abierto,
  rutinaNumero,
  onVolver,
}: ModalSesionFinalizadaProps) {
  return (
    <Modal
      abierto={abierto}
      titulo="¡Sesión finalizada!"
      onCerrar={onVolver}
      pie={
        <Button onClick={onVolver} icono={<CheckIcon size={18} />}>
          Volver a rutinas
        </Button>
      }
    >
      <div className="sesion__modal-finalizada">
        <CheckCircleIcon className="sesion__modal-icono" aria-hidden="true" />
        <p className="sesion__modal-texto">
          ¡Excelente entrenamiento! Completaste la Rutina N° {rutinaNumero} y tus
          datos quedaron guardados en tu historial.
        </p>
      </div>
    </Modal>
  );
}