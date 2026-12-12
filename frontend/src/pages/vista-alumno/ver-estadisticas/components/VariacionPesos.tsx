
import type { EvolucionEjercicio } from "../../../../types/evolucion";
import DatoPeso from "./DatoPeso";
import  { UNIDAD_PESO } from "../../../../types/evolucion";


interface Props {
  evolucion: EvolucionEjercicio;
}

const redondear = (n: number) => Number(n.toFixed(1));
const conSigno = (n: number) => `${n > 0 ? "+" : ""}${redondear(n)}`;

export default function VariacionPesos({ evolucion }: Props) {
  const { pesoAnterior, pesoReciente, variacionPeso, variacionPorcentual } = evolucion;

  // El PR puede venir de planes viejos y no haber cargas en el plan actual
  if (pesoReciente === null) {
    return (
      <p className="estadisticas__sin-registros">
        Todavía no registraste cargas de este ejercicio en el plan actual.
      </p>
    );
  }

  const hayVariacion = pesoAnterior !== null && variacionPeso !== null;

  return (
    <div className="estadisticas__grafico-resumen">
      {hayVariacion && <DatoPeso etiqueta="Carga anterior" valor={`${pesoAnterior} ${UNIDAD_PESO}`} />}

      <DatoPeso etiqueta="Carga reciente" valor={`${pesoReciente} ${UNIDAD_PESO}`} tono="verde" />

      {hayVariacion ? (
        <DatoPeso
          etiqueta="Variación"
          tono={variacionPeso >= 0 ? "verde" : "neutro"}
          valor={
            `${conSigno(variacionPeso)} ${UNIDAD_PESO}` +
            (variacionPorcentual !== null ? ` (${conSigno(variacionPorcentual)}%)` : "")
          }
        />
      ) : (
        <DatoPeso etiqueta="Variación" valor="Se calcula desde la 2.ª sesión" />
      )}
    </div>
  );
}