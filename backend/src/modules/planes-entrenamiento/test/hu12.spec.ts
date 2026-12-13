jest.mock('@nestjs/typeorm', () => ({
  InjectRepository: () => () => {},
}));

jest.mock('@nestjs/schedule', () => ({
  Cron: () => () => {},
  CronExpression: { EVERY_HOUR: '0 0-23/1 * * *' },
}));

import { PlanEntrenamiento } from '../domain/entities/plan-entrenamiento.entity';
import { Rutina } from '../domain/entities/rutina.entity';
import { ItemRutina } from '../domain/entities/item-rutina.entity';
import { EstadoPlan } from '../domain/enums/estado-plan.enum';
import { NumeroPlan } from '../domain/value-objects/numero-plan.vo';
import { NumeroRutina } from '../domain/value-objects/numero-rutina.vo';
import { PeriodoPlan } from '../domain/value-objects/periodo-plan.vo';
import { Pausa } from '../domain/value-objects/pausa.vo';
import { PlanEntrenamientoRepository } from '../domain/repositories/plan-entrenamiento.repository';
import { InactivarPlanesVencidosUseCase } from '../application/use-cases/inactivar-planes-vencidos/inactivar-planes-vencidos.use-case';
// AJUSTAR la ruta del cron si es distinta.
import { InactivarPlanesCron } from '../infrastructure/cron/inactivar-planes.cron';
import { ObtenerPlanActivoUseCase } from '../application/use-cases/obtener-plan-activo/obtener-plan-activo.use-case';
import { ObtenerPlanActivoQuery } from '../application/use-cases/obtener-plan-activo/obtener-plan-activo.query';
import { EjercicioConsultaPort } from '../application/ports/ejercicio-consulta.port';
import { SesionConsultaPort } from '../application/ports/sesion-consulta.port';
import { TipoEjercicio } from '../../../shared/domain/enums/tipo-ejercicio.enum';
import { RelojPort } from '../../../shared/application/ports/reloj.port';

class InMemoryPlanEntrenamientoRepository implements PlanEntrenamientoRepository {
  private readonly planes = new Map<number, PlanEntrenamiento>();
  private secuencia = 1;
  public guardarCalls = 0;

  seed(plan: PlanEntrenamiento): PlanEntrenamiento {
    const id = plan.getId() ?? this.secuencia++;
    if (plan.getId() === null) {
      plan.asignarId(id);
    } else if (id >= this.secuencia) {
      this.secuencia = id + 1;
    }
    this.planes.set(id, plan);
    return plan;
  }

  async guardar(plan: PlanEntrenamiento): Promise<PlanEntrenamiento> {
    this.guardarCalls += 1;
    return this.seed(plan);
  }

  async buscarPorId(id: number): Promise<PlanEntrenamiento | null> {
    return this.planes.get(id) ?? null;
  }

  async buscarActivoPorAlumno(alumnoId: number): Promise<PlanEntrenamiento | null> {
    return (
      Array.from(this.planes.values()).find(
        (p) => p.getAlumnoId() === alumnoId && p.getEstado() === EstadoPlan.ACTIVO,
      ) ?? null
    );
  }

  async buscarHistorialPorAlumno(alumnoId: number): Promise<PlanEntrenamiento[]> {
    return Array.from(this.planes.values()).filter((p) => p.getAlumnoId() === alumnoId);
  }

  async findHistorialByAlumno(alumnoId: number): Promise<PlanEntrenamiento[]> {
    return this.buscarHistorialPorAlumno(alumnoId);
  }

  // Igual que el repo TypeORM: LessThan(fechaActual).
  async buscarPlanesActivosVencidos(fechaActual: Date): Promise<PlanEntrenamiento[]> {
    return Array.from(this.planes.values()).filter(
      (p) =>
        p.getEstado() === EstadoPlan.ACTIVO && p.getPeriodo().getFin() < fechaActual,
    );
  }

  async buscarTodosActivos(): Promise<PlanEntrenamiento[]> {
    return Array.from(this.planes.values()).filter((p) => p.getEstado() === EstadoPlan.ACTIVO);
  }

  async buscarTodosInactivos(): Promise<PlanEntrenamiento[]> {
    return Array.from(this.planes.values()).filter((p) => p.getEstado() === EstadoPlan.INACTIVO);
  }
}

function construirRutinas(baseId: number): Rutina[] {
  const ejercicios = [
    { ejercicioId: 101, tipo: TipoEjercicio.CORE, pesoInicial: 15 },
    { ejercicioId: 102, tipo: TipoEjercicio.CORE, pesoInicial: 10 },
    { ejercicioId: 201, tipo: TipoEjercicio.FUERZA, pesoInicial: 60 },
  ];

  return [1, 2, 3].map((numero) =>
    Rutina.reconstituir({
      id: baseId * 10 + numero,
      numero: NumeroRutina.crear(numero),
      items: ejercicios.map((ejercicio, i) =>
        ItemRutina.reconstituir({
          ...ejercicio,
          id: baseId * 100 + numero * 10 + i + 1,
          observacion: null,
          series: 3,
          repeticiones: 12,
          orden: i + 1,
        }),
      ),
    }),
  );
}

function construirPlan(params: {
  id: number;
  alumnoId: number;
  inicio?: string;
  fin?: string;
}): PlanEntrenamiento {
  return PlanEntrenamiento.reconstituir({
    id: params.id,
    alumnoId: params.alumnoId,
    nombre: `Plan ${params.id}`,
    numero: NumeroPlan.crear(1),
    periodo: PeriodoPlan.reconstituir(
      new Date(params.inicio ?? '2026-04-01T00:00:00.000Z'),
      new Date(params.fin ?? '2026-04-29T00:00:00.000Z'),
    ),
    microPausa: Pausa.crear({ minutos: 1, segundos: 30 }),
    macroPausa: Pausa.crear({ minutos: 3, segundos: 0 }),
    rutinas: construirRutinas(params.id),
    estado: EstadoPlan.ACTIVO,
    calentamiento: 'Movilidad articular 10 min',
    estiramiento: 'Elongación general 10 min',
    cardio: 'Caminata 15 min',
  });
}

describe('HU 12 - Inactivación automática de un plan de entrenamiento', () => {
  let repo: InMemoryPlanEntrenamientoRepository;
  let inactivarVencidos: InactivarPlanesVencidosUseCase;
  let obtenerPlanActivo: ObtenerPlanActivoUseCase;
  let ahora: Date;

  const ANTES_DEL_FIN = new Date('2026-04-28T23:00:00.000Z');
  const DESPUES_DEL_FIN = new Date('2026-04-29T00:05:00.000Z');

  beforeEach(() => {
    repo = new InMemoryPlanEntrenamientoRepository();
    ahora = DESPUES_DEL_FIN;
    const reloj: RelojPort = { ahora: () => ahora };
    const ejercicios: EjercicioConsultaPort = {
      obtenerPorIds: jest.fn(async (ids: number[]) =>
        ids.map((id) => ({ id, nombre: `Ejercicio ${id}`, tipo: TipoEjercicio.FUERZA, activo: true })),
      ),
    };
    const sesiones: SesionConsultaPort = { obtenerPesoAnterior: jest.fn(async () => null) };

    // AJUSTAR si el constructor del use case recibe otras dependencias.
    inactivarVencidos = new InactivarPlanesVencidosUseCase(repo, reloj);
    obtenerPlanActivo = new ObtenerPlanActivoUseCase(repo, ejercicios, sesiones, reloj);
  });

  const estadoDe = async (id: number) => (await repo.buscarPorId(id))?.getEstado();

  it('CP-012-01: antes de la fecha y hora de fin el plan sigue ACTIVO', async () => {
    ahora = ANTES_DEL_FIN;
    repo.seed(construirPlan({ id: 1, alumnoId: 10 }));

    await expect(inactivarVencidos.execute()).resolves.toBe(0);
    expect(await estadoDe(1)).toBe(EstadoPlan.ACTIVO);
  });

  it('CP-012-02: superada la fecha y hora de fin pasa a INACTIVO', async () => {
    repo.seed(construirPlan({ id: 2, alumnoId: 20 }));

    await expect(inactivarVencidos.execute()).resolves.toBe(1);
    expect(await estadoDe(2)).toBe(EstadoPlan.INACTIVO);
  });

  it('CP-012-03: el cron ejecuta la inactivación', async () => {
    repo.seed(construirPlan({ id: 3, alumnoId: 30 }));

    await new InactivarPlanesCron(inactivarVencidos).handleCron();

    expect(await estadoDe(3)).toBe(EstadoPlan.INACTIVO);
  });

  it('CP-012-04: solo inactiva los planes vencidos', async () => {
    repo.seed(construirPlan({ id: 4, alumnoId: 40 }));
    repo.seed(
      construirPlan({
        id: 5,
        alumnoId: 50,
        inicio: '2026-04-15T00:00:00.000Z',
        fin: '2026-05-13T00:00:00.000Z',
      }),
    );

    await expect(inactivarVencidos.execute()).resolves.toBe(1);
    expect(await estadoDe(4)).toBe(EstadoPlan.INACTIVO);
    expect(await estadoDe(5)).toBe(EstadoPlan.ACTIVO);
  });

  it('CP-012-05: una segunda ejecución no modifica nada', async () => {
    repo.seed(construirPlan({ id: 6, alumnoId: 60 }));

    await inactivarVencidos.execute();

    await expect(inactivarVencidos.execute()).resolves.toBe(0);
    expect(repo.guardarCalls).toBe(1);
  });

  it('CP-012-06: el alumno no ve el plan inactivo como vigente', async () => {
    repo.seed(construirPlan({ id: 7, alumnoId: 70 }));

    await inactivarVencidos.execute();

    await expect(obtenerPlanActivo.execute(new ObtenerPlanActivoQuery(70))).resolves.toBeNull();
  });

  it('CP-012-07: el plan inactivo conserva sus rutinas en el historial', async () => {
    repo.seed(construirPlan({ id: 8, alumnoId: 80 }));

    await inactivarVencidos.execute();
    const historial = await repo.buscarHistorialPorAlumno(80);

    expect(historial).toHaveLength(1);
    expect(historial[0].getRutinas()).toHaveLength(3);
    expect(historial[0].getRutinas()[0].getItems()).toHaveLength(3);
  });

  // Dependen del módulo de sesiones de entrenamiento.
  it.todo('CP-012-06: no permite iniciar una sesión con un plan inactivo');
  it.todo('CP-012-07: conserva sesiones y evolución del plan inactivo');
});