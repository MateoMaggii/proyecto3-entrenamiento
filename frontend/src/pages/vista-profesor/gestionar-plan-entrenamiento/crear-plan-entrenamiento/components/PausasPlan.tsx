
import type { Pausa } from "../../../../../types/planForm";
import PausaInput from "./PausaInput";

interface Props {
  microPausa: Pausa;
  macroPausa: Pausa;
  errorMicro?: string;
  errorMacro?: string;
  onCambiarMicro: (v: Pausa) => void;
  onCambiarMacro: (v: Pausa) => void;
}

export default function PausasPlanCard({
  microPausa, macroPausa, errorMicro, errorMacro, onCambiarMicro, onCambiarMacro,
}: Props) {
  return (
    <section className="plan-card">
      <h2 className="plan-card__titulo">Pausas</h2>
      <div className="plan-card__grid-2">
       <PausaInput
          etiqueta="Micropausa (entre series)"
          valor={microPausa}
          error={errorMicro}
          deshabilitado
          onChange={onCambiarMicro}
        />
        <PausaInput
          etiqueta="Macropausa (entre ejercicios)"
          valor={macroPausa}
          error={errorMacro}
          deshabilitado
          onChange={onCambiarMacro}
        />
      </div>
    </section>
  );
}