import { PlanEntrenamiento } from '../../../../../domain/entities/plan-entrenamiento.entity';
import { Rutina } from '../../../../../domain/entities/rutina.entity';
import { ItemRutina } from '../../../../../domain/entities/item-rutina.entity';
import { NumeroPlan } from '../../../../../domain/value-objects/numero-plan.vo';
import { NumeroRutina } from '../../../../../domain/value-objects/numero-rutina.vo';
import { PeriodoPlan } from '../../../../../domain/value-objects/periodo-plan.vo';
import { Pausa } from '../../../../../domain/value-objects/pausa.vo';
import { EstadoPlan } from '../../../../../domain/enums/estado-plan.enum';
import { TipoEjercicio } from '../../../../../../../shared/domain/enums/tipo-ejercicio.enum';
import { PlanEntrenamientoOrmEntity } from '../orm-entities/plan-entrenamiento.orm-entity';
import { RutinaOrmEntity } from '../orm-entities/rutina.orm-entity';
import { ItemRutinaOrmEntity } from '../orm-entities/item-rutina.orm-entity';
// 👈 BORRAMOS EL IMPORT DE SeriesRepeticiones (ya no se usa)

export class PlanPersistenceMapper {
  static toDomain(orm: PlanEntrenamientoOrmEntity): PlanEntrenamiento {
    return PlanEntrenamiento.reconstituir({
      id: orm.id,
      alumnoId: orm.alumnoId,
      nombre: orm.nombre,
      numero: NumeroPlan.crear(orm.numeroPlan),
      periodo: PeriodoPlan.reconstituir(orm.fechaInicio, orm.fechaFin),
      microPausa: Pausa.crear({ minutos: orm.microPausaMinutos, segundos: orm.microPausaSegundos }),
      macroPausa: Pausa.crear({ minutos: orm.macroPausaMinutos, segundos: orm.macroPausaSegundos }),
      estado: orm.estado as EstadoPlan,
      // 👇 AGREGAMOS LOS STRINGS
      calentamiento: orm.calentamiento ?? '',
      estiramiento: orm.estiramiento ?? '',
      cardio: orm.cardio ?? '',
      rutinas: (orm.rutinas || []).map(r => Rutina.reconstituir({
        id: r.id,
        numero: NumeroRutina.crear(r.numero),
        items: (r.items || []).map(i => ItemRutina.reconstituir({
          id: i.id,
          ejercicioId: i.ejercicioId,
          tipo: i.tipo as TipoEjercicio,
          pesoInicial: i.pesoInicial,
          observacion: i.observacion,
          orden: i.orden,
          series: i.series ?? null, 
          repeticiones: i.repeticiones ?? null,
        })),
      })),
    });
  }

  static toOrm(plan: PlanEntrenamiento): PlanEntrenamientoOrmEntity {
    const orm = new PlanEntrenamientoOrmEntity();
    if (plan.getId() !== null) orm.id = plan.getId()!;
    
    orm.alumnoId = plan.getAlumnoId();
    orm.nombre = plan.getNombre();
    orm.numeroPlan = plan.getNumeroPlan();
    orm.fechaInicio = plan.getPeriodo().getInicio();
    orm.fechaFin = plan.getPeriodo().getFin();
    orm.microPausaMinutos = plan.getMicroPausa().getMinutos();
    orm.microPausaSegundos = plan.getMicroPausa().getSegundos();
    orm.macroPausaMinutos = plan.getMacroPausa().getMinutos();
    orm.macroPausaSegundos = plan.getMacroPausa().getSegundos();
    orm.estado = plan.getEstado();
    orm.calentamiento = plan.getCalentamiento();
    orm.estiramiento = plan.getEstiramiento();
    orm.cardio = plan.getCardio();

    orm.rutinas = plan.getRutinas().map(r => {
      const rOrm = new RutinaOrmEntity();
      if (r.getId() !== null) rOrm.id = r.getId()!;
      rOrm.numero = r.getNumero();
      rOrm.plan = orm;
      
      rOrm.items = r.getItems().map(i => {
        const iOrm = new ItemRutinaOrmEntity();
        if (i.getId() !== null) iOrm.id = i.getId()!;
        iOrm.ejercicioId = i.getEjercicioId();
        iOrm.tipo = i.getTipo();
        iOrm.pesoInicial = i.getPesoInicial();
        iOrm.observacion = i.getObservacion();
        iOrm.orden = i.getOrden();
        iOrm.rutina = rOrm;
        iOrm.series = i.getSeries() ?? null;
        iOrm.repeticiones = i.getRepeticiones() ?? null;
        return iOrm;
      });
      return rOrm;
    });

    return orm;
  }
}