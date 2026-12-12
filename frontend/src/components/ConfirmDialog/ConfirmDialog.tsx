import type { ReactNode } from 'react';
import { Button } from '../Button/Button';
import { Modal } from '../Modal/Modal';

interface ConfirmDialogProps {
  abierto: boolean;
  titulo: string;
  mensaje?: ReactNode;
  textoConfirmar?: string; // nombrar la acción: "Eliminar", "Finalizar"
  textoCancelar?: string;
  variante?: 'confirmar' | 'eliminar';
  cargando?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}

export function ConfirmDialog({
  abierto,
  titulo,
  mensaje,
  textoConfirmar = 'Confirmar',
  textoCancelar = 'Cancelar',
  variante = 'confirmar',
  cargando = false,
  onConfirmar,
  onCancelar,
}: ConfirmDialogProps) {
  return (
    <Modal
      abierto={abierto}
      titulo={titulo}
      onCerrar={onCancelar}
      pie={
        <>
          <Button variante="cancelar" onClick={onCancelar} disabled={cargando}>
            {textoCancelar}
          </Button>
          <Button variante={variante} onClick={onConfirmar} cargando={cargando}>
            {textoConfirmar}
          </Button>
        </>
      }
    >
      {mensaje}
    </Modal>
  );
}