import type { EjercicioPlan } from "../../../../../types/planForm";

interface Props {
  ejercicios: EjercicioPlan[];
}

const MIN_CORE = 2;
const MIN_FUERZA = 5;

export default function RutinaRequisitos({ ejercicios }: Props) {
  const core = ejercicios.filter((e) => e.tipo === "CORE").length;
  const fuerza = ejercicios.filter((e) => e.tipo === "FUERZA").length;

  const clase = (ok: boolean) => (ok ? "requisito requisito--ok" : "requisito");

  return (
    <div className="rutina-footer-info">
      <span className={clase(core >= MIN_CORE)}>Core {core}/{MIN_CORE}</span>
      <span className={clase(fuerza >= MIN_FUERZA)}>Fuerza {fuerza}/{MIN_FUERZA}</span>
    </div>
  );
}