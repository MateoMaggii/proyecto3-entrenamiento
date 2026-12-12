interface Props {
  fechaInicio: string;
  fechaFin: string;
  errorInicio?: string;
  onCambiarInicio: (iso: string) => void;
}

const abrirCalendario = (e: React.MouseEvent<HTMLInputElement>) => e.currentTarget.showPicker?.();

export default function FechasPlanCard({ fechaInicio, fechaFin, errorInicio, onCambiarInicio }: Props) {
  return (
    <section className="plan-card">
      <h2 className="plan-card__titulo">Período del plan</h2>
      <div className="plan-card__grid-2">
        <label className="plan-campo">
          <span className="plan-card__etiqueta">Fecha de inicio</span>
          <input type="date" className="plan-input" value={fechaInicio}
            onClick={abrirCalendario} onChange={(e) => onCambiarInicio(e.target.value)} />
          {errorInicio && <span className="plan-card__error">{errorInicio}</span>}
        </label>

        <label className="plan-campo">
          <span className="plan-card__etiqueta">Fecha de fin (4 semanas)</span>
          <input type="date" className="plan-input" value={fechaFin} disabled />
        </label>
      </div>
    </section>
  );
}