import { SesionEntrenamiento } from '../../../../../domain/entities/sesion-entrenamiento.entity';
import { EjercicioSesion } from '../../../../../domain/entities/ejercicio-sesion.entity';
import { SerieEjercicio } from '../../../../../domain/value-objects/serie-ejercicio.vo';
import { EstadoSesion } from '../../../../../domain/enums/estado-sesion.enum';
import { TipoEjercicio } from '../../../../../../../shared/domain/enums/tipo-ejercicio.enum';
import { SesionOrmEntity } from '../orm-entities/sesion-entrenamiento.orm-entity';
import { EjercicioSesionOrmEntity } from '../orm-entities/ejercicio-sesion.orm-entity';
import { SerieEjercicioOrmEntity } from '../orm-entities/serie-ejercicio.orm-entity';

export class SesionPersistenceMapper {
  static toDomain(orm: SesionOrmEntity): SesionEntrenamiento {
    return SesionEntrenamiento.reconstituir({
      id: orm.id,
      alumnoId: orm.alumnoId,
      planId: orm.planId,
      rutinaId: orm.rutinaId,
      rutinaNumero: orm.rutinaNumero,
      semana: orm.semana,
      estado: orm.estado as EstadoSesion,
      fechaInicio: orm.fechaInicio,
      fechaFin: orm.fechaFin,
      bloqueCalentamientoCompletado: orm.bloqueCalentamientoCompletado,
      bloqueCardioCompletado: orm.bloqueCardioCompletado,
      bloqueEstiramientoCompletado: orm.bloqueEstiramientoCompletado,
      ejercicios: orm.ejercicios.map(e => EjercicioSesion.reconstituir({
        id: e.id,
        ejercicioId: e.ejercicioId,
        nombre: e.nombre,
        tipo: e.tipo as TipoEjercicio,
        orden: e.orden,
        seriesPlanificadas: e.seriesPlanificadas,
        repeticionesPlanificadas: e.repeticionesPlanificadas, // 👈 AGREGADO
        pesoAnterior: e.pesoAnterior,
        completado: e.completado,
        series: e.series.map(s => SerieEjercicio.crear({ 
          numeroSerie: s.numeroSerie, 
          peso: s.peso, 
          repeticiones: s.repeticiones 
        })),
      })),
    });
  }

  static toOrm(domain: SesionEntrenamiento): SesionOrmEntity {
    const orm = new SesionOrmEntity();
    if (domain.getId() !== null) orm.id = domain.getId()!;
    
    orm.alumnoId = domain.getAlumnoId();
    orm.planId = domain.getPlanId();
    orm.rutinaId = domain.getRutinaId();
    orm.rutinaNumero = domain.getRutinaNumero();
    orm.semana = domain.getSemana();
    orm.estado = domain.getEstado();
    orm.fechaInicio = domain.getFechaInicio();
    orm.fechaFin = domain.getFechaFin();
    orm.bloqueCalentamientoCompletado = domain.isBloqueCalentamientoCompletado();
    orm.bloqueCardioCompletado = domain.isBloqueCardioCompletado();
    orm.bloqueEstiramientoCompletado = domain.isBloqueEstiramientoCompletado();

    orm.ejercicios = domain.getEjercicios().map(ej => {
      const ejOrm = new EjercicioSesionOrmEntity();
      if (ej.getId() !== null) ejOrm.id = ej.getId()!;
      ejOrm.ejercicioId = ej.getEjercicioId();
      ejOrm.nombre = ej.getNombre();
      ejOrm.tipo = ej.getTipo();
      ejOrm.orden = ej.getOrden();
      ejOrm.seriesPlanificadas = ej.getSeriesPlanificadas();
      ejOrm.repeticionesPlanificadas = ej.getRepeticionesPlanificadas(); // 👈 AGREGADO
      ejOrm.pesoAnterior = ej.getPesoAnterior();
      ejOrm.completado = ej.estaCompletado();
      ejOrm.sesion = orm;

      ejOrm.series = ej.getSeries().map((s) => {
        const sOrm = new SerieEjercicioOrmEntity();
        sOrm.numeroSerie = s.getNumeroSerie();
        sOrm.peso = s.getPeso().getValor();
        sOrm.repeticiones = s.getRepeticiones().getValor();
        sOrm.ejercicio = ejOrm;
        return sOrm;
      });
      return ejOrm;
    });

    return orm;
  }
}