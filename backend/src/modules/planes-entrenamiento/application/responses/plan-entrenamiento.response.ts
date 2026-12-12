import { TipoEjercicio } from 'src/shared/domain/enums/tipo-ejercicio.enum';
import { PlanEntrenamiento } from '../../domain/entities/plan-entrenamiento.entity';
import { ProgresionSemanal } from '../../domain/value-objects/progresion-semanal.vo';

export class ItemRutinaResponse {
  constructor(
    public readonly id: number,
    public readonly ejercicioId: number,
    public readonly nombreEjercicio: string,
    public readonly tipo: string,
    public readonly pesoInicial: number | null, // 👈 AGREGAR
    public readonly pesoAnterior: number | null,
    public readonly observacion: string | null, 
  ) {}
}

export class RutinaResponse {
  constructor(
    public readonly id: number,
    public readonly numero: number,
    public readonly items: ItemRutinaResponse[],
  ) {}
}

export class ProgresionSemanalResponse {
  constructor(
    public readonly semana: number,
    public readonly series: number,
    public readonly repeticiones: number,
    public readonly rir: number,
  ) {}
}

export class PlanResponse {
  constructor(
    public readonly id: number,
    public readonly alumnoId: number,
    public readonly nombre: string,
    public readonly numeroPlan: number,
    public readonly fechaInicio: string,
    public readonly fechaFin: string,  
    public readonly semanaActual: number,
    public readonly microPausa: { minutos: number; segundos: number },
    public readonly macroPausa: { minutos: number; segundos: number },
    public readonly estado: string,
    public readonly rutinas: RutinaResponse[],
    public readonly progresionSemanal: ProgresionSemanalResponse[],
    public readonly calentamiento: string,
    public readonly estiramiento: string | null,
    public readonly cardio: string | null,
  ) {}

  static desdeDominio(
    plan: PlanEntrenamiento, 
    fechaActual: Date, 
    nombresMap: Map<number, string>,
    pesosMap: Map<number, number | null>
  ): PlanResponse {
    return new PlanResponse(
      plan.getId()!,
      plan.getAlumnoId(),
      plan.getNombre(),
      plan.getNumeroPlan(),
      plan.getPeriodo().getInicio().toISOString(),
      plan.getPeriodo().getFin().toISOString(), 
      plan.getPeriodo().semanaActual(fechaActual),
      { minutos: plan.getMicroPausa().getMinutos(), segundos: plan.getMicroPausa().getSegundos() },
      { minutos: plan.getMacroPausa().getMinutos(), segundos: plan.getMacroPausa().getSegundos() },
      plan.getEstado(),
      plan.getRutinas().map(r => new RutinaResponse(
        r.getId()!,
        r.getNumero(),
        r.getItems().map(i => new ItemRutinaResponse(
          i.getId()!,
          i.getEjercicioId(),
          nombresMap.get(i.getEjercicioId()) ?? 'Ejercicio Desconocido',
          i.getTipo(),
          i.getPesoInicial(),
          pesosMap.get(i.getEjercicioId()) ?? null,
          i.getObservacion(),
        ))
      )),
      ProgresionSemanal.obtener().map(p => new ProgresionSemanalResponse(
        p.semana,
        p.seriesRepeticiones.getSeries(),
        p.seriesRepeticiones.getRepeticiones(),
        p.rir, 
      )),
      plan.getCalentamiento(),
      plan.getEstiramiento(),
      plan.getCardio()
    );
  }
}

// Alias para mantener compatibilidad con los use cases de consulta
export class PlanResumenResponse extends PlanResponse {}