import type { Plan } from "../../../../types/plan";
import  { formatearFecha } from "../../../vista-profesor/consulta-comun/formatearFecha";


interface Props {
  plan: Plan;
}

export default function ResumenPlanCard({ plan }: Props) {
  return (
    <section className="estadisticas__selector-plan-card">
      <div className="estadisticas__selector-plan-header">
        <span className="estadisticas__selector-plan-etiqueta">Estadísticas de tu plan:</span>
        <strong>{plan.nombre}</strong>
      </div>

      <div className="estadisticas__plan-fechas">
        <span>
          Período: <strong>{formatearFecha(plan.fechaInicio)}</strong> al{" "}
          <strong>{formatearFecha(plan.fechaFin)}</strong>
        </span>
        <span className="estadisticas__badge-activo">Plan Activo</span>
      </div>
    </section>
  );
}