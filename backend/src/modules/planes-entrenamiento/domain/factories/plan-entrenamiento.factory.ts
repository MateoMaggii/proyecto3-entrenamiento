import { PlanEntrenamiento } from '../entities/plan-entrenamiento.entity';
import { Rutina } from '../entities/rutina.entity';
import { ItemRutina } from '../entities/item-rutina.entity';
import { NumeroPlan } from '../value-objects/numero-plan.vo';
import { NumeroRutina } from '../value-objects/numero-rutina.vo';
import { PeriodoPlan } from '../value-objects/periodo-plan.vo';
import { Pausa } from '../value-objects/pausa.vo';
import { TipoEjercicio } from '../../../../shared/domain/enums/tipo-ejercicio.enum';

export class PlanEntrenamientoFactory {
  crear(input: {
    alumnoId: number;
    nombre: string;
    fechaInicio: Date;
    numeroPlan: number;
    microPausa: Pausa;
    macroPausa: Pausa;
    rutinas: { 
      items: { 
        ejercicioId: number; 
        tipo: TipoEjercicio; 
        pesoInicial: number | null; 
        observacion: string | null; 
        // 👇 YA NO VAN SERIES NI REPETICIONES ACÁ
      }[] 
    }[];
    calentamiento: string;
    cardio: string | null;          // 👈 string | null
    estiramiento: string | null; 
  }): PlanEntrenamiento {
    
    const rutinas = input.rutinas.map((r, idx) => 
      Rutina.crear(
        NumeroRutina.crear(idx + 1), 
        r.items.map((i, iIdx) => 
          ItemRutina.crear({ 
            ejercicioId: i.ejercicioId, 
            tipo: i.tipo, 
            pesoInicial: i.pesoInicial, 
            observacion: i.observacion,
            orden: iIdx + 1 
          })
        )
      )
    );

    return PlanEntrenamiento.crear({
      alumnoId: input.alumnoId,
      nombre: input.nombre,
      numero: NumeroPlan.crear(input.numeroPlan),
      periodo: PeriodoPlan.desdeInicio(input.fechaInicio),
      microPausa: input.microPausa,
      macroPausa: input.macroPausa,
      rutinas,
      calentamiento: input.calentamiento,
      estiramiento: input.estiramiento,
      cardio: input.cardio,
    });
  }
}