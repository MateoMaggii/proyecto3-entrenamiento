import type { Pausa } from "../../../../../types/planForm";


interface Props {
  etiqueta: string;
  valor: Pausa;
  error?: string;
  deshabilitado?: boolean;
  onChange: (valor: Pausa) => void;
}

export default function PausaInput({
  etiqueta, valor, error, deshabilitado = false, onChange,
}: Props) {
  const num = (v: string, max: number) => Math.min(max, Math.max(0, Number(v) || 0));

  return (
    <div className="plan-campo">
      <span className="plan-card__etiqueta">{etiqueta}</span>
      <div className="pausa-input">
        <input type="number" min={0} max={59} className="plan-input"
    value={valor.minutos} aria-label={`${etiqueta} minutos`} disabled={deshabilitado}
    onChange={(e) => onChange({ ...valor, minutos: num(e.target.value, 59) })} />
  <span>min</span>
  <input type="number" min={0} max={59} className="plan-input"
    value={valor.segundos} aria-label={`${etiqueta} segundos`} disabled={deshabilitado}
    onChange={(e) => onChange({ ...valor, segundos: num(e.target.value, 59) })} />
  <span>seg</span>
      </div>
      {error && <span className="plan-card__error">{error}</span>}
    </div>
  );
}