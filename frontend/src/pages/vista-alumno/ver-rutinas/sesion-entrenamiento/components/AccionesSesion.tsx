// Botones del final de la sesión: finalizar, guardar avance y cancelar, con los mensajes de estado
import { Button } from "../../../../../components/Button/Button";
import { CheckIcon } from "../../../../../components/Icons";
import { BusinessRuleAlert } from "../../../../../components/BusinessRuleAlert/businessRuleAlert";

export type EstadoGuardado = "inactivo" | "guardando" | "guardado" | "error";

const TEXTO_GUARDADO: Record<EstadoGuardado, string> = {
  inactivo: "",
  guardando: "Guardando avance...",
  guardado: "Avance guardado",
  error: "No se pudo guardar el último cambio. Intentá de nuevo.",
};

// Arma la aclaración solo con los bloques opcionales que tiene la rutina
const textoOpcionales = (opcionales: string[]) => {
  if (opcionales.length === 0) return "";
  if (opcionales.length === 1) return ` ${opcionales[0]} es opcional.`;
  return ` ${opcionales.join(" y ")} son opcionales.`;
};

interface AccionesSesionProps {
  pendientes: string[];
  opcionales: string[];
  finalizando: boolean;
  estadoGuardado: EstadoGuardado;
  onFinalizar: () => void;
  onGuardar: () => void;
  onCancelar: () => void;
}

export default function AccionesSesion({
  pendientes,
  opcionales,
  finalizando,
  estadoGuardado,
  onFinalizar,
  onGuardar,
  onCancelar,
}: AccionesSesionProps) {
  const puedeFinalizar = pendientes.length === 0;
  const textoGuardado = TEXTO_GUARDADO[estadoGuardado];

  return (
    <div className="sesion__acciones">
      {!puedeFinalizar && (
        <BusinessRuleAlert
          variante="informacion"
          titulo="Para finalizar falta completar"
          mensaje={`${pendientes.join(", ")}.${textoOpcionales(opcionales)}`}
        />
      )}


      <Button
        variante="confirmar"
        disabled={!puedeFinalizar}
        cargando={finalizando}
        icono={<CheckIcon size={18} aria-hidden="true" />}
        onClick={onFinalizar}
      >
        {finalizando ? "Finalizando..." : "Finalizar"}
      </Button>
      <Button variante="secundario" onClick={onGuardar}>
        Guardar avance
      </Button>
      <Button variante="cancelar" onClick={onCancelar}>
        Cancelar
      </Button>

      {textoGuardado && (
        <p className="sesion__estado-guardado" role="status">
          {textoGuardado}
        </p>
      )}
    </div>
  );
}