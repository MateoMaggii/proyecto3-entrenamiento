import type { ProgresionSemana } from "../../../../vista-alumno/ver-rutinas/mockRutinas";


// ⚠️ Regla de dominio fija. Cuando el backend la exponga, se recibe por props.
const PROGRESION: ProgresionSemana[] = [
  { semana: 1, series: 3, repeticiones: 12, rir: 3 },
  { semana: 2, series: 3, repeticiones: 10, rir: 3 },
  { semana: 3, series: 4, repeticiones: 8, rir: 3 },
  { semana: 4, series: 3, repeticiones: 9, rir: 2 },
];

interface Props {
  progresiones?: ProgresionSemana[];
}

export default function ProgresionSemanalCard({ progresiones = PROGRESION }: Props) {
  return (
    <section className="plan-card plan-card--ancha">
      <h2 className="plan-card__titulo">Progresión semanal (Fuerza y Core)</h2>
      <p className="plan-card__descripcion">
        Series, repeticiones y RIR (repeticiones en reserva) para cada semana del plan.
      </p>
      <div className="progresion-grid">
        {progresiones.map((p) => (
          <div key={p.semana} className="progresion-item">
            <span className="plan-card__etiqueta">Semana {p.semana}</span>
            <strong>{p.series}x{p.repeticiones}</strong>
            <span className="progresion-item__rir">RIR {p.rir}</span>
          </div>
        ))}
      </div>
    </section>
  );
}