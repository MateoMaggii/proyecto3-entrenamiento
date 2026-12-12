import { BusinessRuleAlert } from "../../../../../components/BusinessRuleAlert/businessRuleAlert";
import type { Plan } from "../../../../../types/plan";


interface Props {
  errorNegocio: string | null;
  planCreado: Plan | null;
  nombreAlumno?: string;
  onCerrarError: () => void;
  onCerrarExito: () => void;
}

export default function AlertasCrearPlan({
  errorNegocio,
  planCreado,
  nombreAlumno,
  onCerrarError,
  onCerrarExito,
}: Props) {
  return (
    <>
      {errorNegocio && (
        <BusinessRuleAlert
          modal
          variante="aviso"
          titulo="No se pudo crear el plan"
          mensaje={errorNegocio}
          onCerrar={onCerrarError}
        />
      )}

      {planCreado && (
        <BusinessRuleAlert
          modal
          variante="informacion"
          titulo="Plan creado"
          mensaje={
            nombreAlumno
              ? `El plan "${planCreado.nombre}" se creó correctamente para ${nombreAlumno}.`
              : `El plan "${planCreado.nombre}" se creó correctamente.`
          }
          onCerrar={onCerrarExito}
          cerrarAlClickFuera={false}
        />
      )}
    </>
  );
}