jest.mock('@nestjs/typeorm', () => ({
  InjectRepository: () => () => {},
}));

import { Repository } from 'typeorm';
import { SesionEntrenamiento } from '../domain/entities/sesion-entrenamiento.entity';
import { EstadoSesion } from '../domain/enums/estado-sesion.enum';
import { SesionIncompletaException } from '../domain/exceptions/sesion-incompleta.exception';
import { SesionYaFinalizadaException } from '../domain/exceptions/sesion-ya-finalizada.exception';
import { SesionEntrenamientoRepository } from '../domain/repositories/sesion-entrenamiento.repository';
import { SesionFinder } from '../application/finders/sesion.finder';
import { PlanConsultaPort, PlanParaSesion } from '../application/ports/plan-consulta.port';
import { RecordPesoResponse } from '../application/responses/record-peso.response';
import { HistorialPesoResponse } from '../application/responses/sesion-historial-peso.response';
import { HistorialSesionesPlanResponse } from '../application/responses/historial-sesiones-plan.response';
import { PesoPrevioResponse } from '../application/responses/peso-previo.response';
import { SesionResponse } from '../application/responses/sesion-entrenamiento.response';
import { ValidarPuedeIniciarSesionValidator } from '../application/validators/validar-puede-iniciar-sesion.validator';
import { IniciarSesionUseCase } from '../application/use-cases/iniciar-sesion/iniciar-sesion.use-case';
import { IniciarSesionCommand } from '../application/use-cases/iniciar-sesion/iniciar-sesion.command';
import { RegistrarAvanceSesionUseCase } from '../application/use-cases/registrar-avance-sesion/registrar-avance-sesion.use-case';
import {
  RegistrarAvanceSesionCommand,
  RegistrarBloquesCommand,
  RegistrarEjercicioCommand,
  RegistrarSerieCommand,
} from '../application/use-cases/registrar-avance-sesion/registrar-avance-sesion.command';
import { FinalizarSesionUseCase } from '../application/use-cases/finalizar-sesion/finalizar-sesion.use-case';
import { FinalizarSesionCommand } from '../application/use-cases/finalizar-sesion/finalizar-sesion.command';
import { ConsultarSesionEnCursoUseCase } from '../application/use-cases/consultar-sesion-en-curso/consultar-sesion-en-curso.use-case';
import { ConsultarSesionEnCursoQuery } from '../application/use-cases/consultar-sesion-en-curso/consultar-sesion-en-curso.query';
import { ConsultarHistorialSesionesPlanUseCase } from '../application/use-cases/consultar-historial-sesiones-plan/consultar-historial-sesiones-plan.use-case';
import { ConsultarHistorialSesionesPlanQuery } from '../application/use-cases/consultar-historial-sesiones-plan/consultar-historial-sesiones-plan.query';
import { SesionPersistenceMapper } from '../infrastructure/adapters/out/persistence/mappers/sesion.persistence-mapper';
import { SesionTypeOrmFinder } from '../infrastructure/adapters/out/persistence/sesion.typeorm.finder';
import { SesionOrmEntity } from '../infrastructure/adapters/out/persistence/orm-entities/sesion-entrenamiento.orm-entity';
import { TipoEjercicio } from '../../../shared/domain/enums/tipo-ejercicio.enum';
import { RelojPort } from '../../../shared/application/ports/reloj.port';

class InMemorySesionEntrenamientoRepository implements SesionEntrenamientoRepository {
  private readonly sesiones = new Map<number, SesionEntrenamiento>();
  private readonly sesionesOrm = new Map<number, SesionOrmEntity>();
  private secuenciaSesion = 1;
  private secuenciaEjercicio = 100;
  private secuenciaSerie = 1000;
  public guardarCalls = 0;

  async guardar(sesion: SesionEntrenamiento): Promise<SesionEntrenamiento> {
    this.guardarCalls += 1;
    const id = sesion.getId() ?? this.secuenciaSesion++;
    const orm = SesionPersistenceMapper.toOrm(sesion);
    orm.id = id;
    orm.ejercicios = orm.ejercicios.map((ej) => {
      if (!ej.id) ej.id = this.secuenciaEjercicio++;
      ej.series = ej.series.map((s) => {
        if (!s.id) s.id = this.secuenciaSerie++;
        return s;
      });
      return ej;
    });

    this.sesionesOrm.set(id, orm);
    const persistida = SesionPersistenceMapper.toDomain(orm);
    this.sesiones.set(id, persistida);
    if (id >= this.secuenciaSesion) this.secuenciaSesion = id + 1;
    return persistida;
  }

  async buscarPorId(id: number): Promise<SesionEntrenamiento | null> {
    return this.sesiones.get(id) ?? null;
  }

  async buscarEnCursoPorAlumno(alumnoId: number): Promise<SesionEntrenamiento | null> {
    for (const s of this.sesiones.values()) {
      if (s.getAlumnoId() === alumnoId && s.getEstado() === EstadoSesion.EN_CURSO) {
        return s;
      }
    }
    return null;
  }

  listarTodas(): SesionEntrenamiento[] {
    return Array.from(this.sesiones.values());
  }

  obtenerOrm(id: number): SesionOrmEntity | undefined {
    return this.sesionesOrm.get(id);
  }
}

class InMemorySesionFinder implements SesionFinder {
  constructor(private readonly repo: InMemorySesionEntrenamientoRepository) {}

  async buscarPorId(id: number): Promise<SesionResponse | null> {
    const s = await this.repo.buscarPorId(id);
    return s ? this.mapear(s) : null;
  }

  async buscarEnCursoPorAlumno(alumnoId: number): Promise<SesionResponse | null> {
    const s = await this.repo.buscarEnCursoPorAlumno(alumnoId);
    return s ? this.mapear(s) : null;
  }

  async buscarHistorialPorPlan(planId: number): Promise<SesionResponse[]> {
    return this.repo
      .listarTodas()
      .filter((s) => s.getPlanId() === planId && s.getEstado() === EstadoSesion.FINALIZADA)
      .sort((a, b) => (b.getFechaFin()?.getTime() ?? 0) - (a.getFechaFin()?.getTime() ?? 0))
      .map((s) => this.mapear(s));
  }

  async buscarUltimoPeso(): Promise<number | null> {
    return null;
  }

  async buscarRecordsPeso(): Promise<RecordPesoResponse[]> {
    return [];
  }

  async obtenerHistorialPesos(): Promise<HistorialPesoResponse[]> {
    return [];
  }

  async contarSesionesPorRutina(): Promise<Record<number, number>> {
    return {};
  }

  async buscarHistorialDeAlumnoPorPlan(
    _alumnoId: number,
    planId: number,
  ): Promise<HistorialSesionesPlanResponse> {
    return new HistorialSesionesPlanResponse(String(planId), 0, 0, []);
  }

  async buscarUltimoRegistroEjercicio(
    _alumnoId: number,
    ejercicioId: number,
  ): Promise<PesoPrevioResponse> {
    return { ejercicioId: String(ejercicioId), peso: null, repeticiones: null };
  }

  private mapear(s: SesionEntrenamiento): SesionResponse {
    return new SesionResponse(
      s.getId()!,
      s.getAlumnoId(),
      s.getPlanId(),
      s.getRutinaId(),
      s.getRutinaNumero(),
      s.getSemana(),
      s.getEstado(),
      s.getFechaInicio(),
      s.getFechaFin(),
      s.getEjercicios().map((e) => ({
        id: e.getId()!,
        ejercicioId: e.getEjercicioId(),
        nombre: e.getNombre(),
        tipo: e.getTipo(),
        orden: e.getOrden(),
        seriesPlanificadas: e.getSeriesPlanificadas(),
        pesoAnterior: e.getPesoAnterior(),
        completado: e.estaCompletado(),
        series: e.getSeries().map((sr) => ({
          numeroSerie: sr.getNumeroSerie(),
          peso: sr.getPesoValor(),
          repeticiones: sr.getRepeticionesValor(),
        })),
      })),
      s.isBloqueCalentamientoCompletado(),
      s.isBloqueCardioCompletado(),
      s.isBloqueEstiramientoCompletado(),
    );
  }
}

function construirPlanFake(): PlanParaSesion {
  return {
    id: 7,
    alumnoId: 10,
    estado: 'ACTIVO',
    semanaActual: 1,
    progresion: [{ semana: 1, series: 3, repeticiones: 12, rir: 3 }],
    cardio: "10' caminata",
    estiramiento: "Elongación de los grupos musculares durante 10'' cada uno desde abajo hacia arriba.",
    rutinas: [
      {
        id: 21,
        numero: 1,
        items: [
          {
            ejercicioId: 101,
            nombreEjercicio: 'Plancha abdominal',
            tipo: TipoEjercicio.CORE,
            pesoAnterior: null,
            observacion: null,
          },
          {
            ejercicioId: 201,
            nombreEjercicio: 'Press banca',
            tipo: TipoEjercicio.FUERZA,
            pesoAnterior: 60,
            observacion: null,
          },
        ],
      },
    ],
  };
}

describe('HU 2A - Finalización de Sesión de Entrenamiento', () => {
  let repo: InMemorySesionEntrenamientoRepository;
  let finder: InMemorySesionFinder;
  let relojActual: Date;
  let reloj: RelojPort;
  let iniciarSesionUseCase: IniciarSesionUseCase;
  let registrarAvanceUseCase: RegistrarAvanceSesionUseCase;
  let finalizarSesionUseCase: FinalizarSesionUseCase;
  let consultarSesionEnCursoUseCase: ConsultarSesionEnCursoUseCase;
  let consultarHistorialUseCase: ConsultarHistorialSesionesPlanUseCase;

  beforeEach(() => {
    repo = new InMemorySesionEntrenamientoRepository();
    finder = new InMemorySesionFinder(repo);
    relojActual = new Date('2026-04-20T18:00:00.000Z');
    reloj = { ahora: () => relojActual };

    const planConsultaFake: PlanConsultaPort = {
      obtenerPlanActivo: jest.fn(async () => construirPlanFake()),
    };

    const validator = new ValidarPuedeIniciarSesionValidator(repo, planConsultaFake);
    iniciarSesionUseCase = new IniciarSesionUseCase(repo, planConsultaFake, validator, reloj);
    registrarAvanceUseCase = new RegistrarAvanceSesionUseCase(repo);
    finalizarSesionUseCase = new FinalizarSesionUseCase(repo, reloj);
    consultarSesionEnCursoUseCase = new ConsultarSesionEnCursoUseCase(finder);
    consultarHistorialUseCase = new ConsultarHistorialSesionesPlanUseCase(finder);
  });

  async function iniciarYCompletarTodo(sesionId: number): Promise<void> {
    await registrarAvanceUseCase.execute(
      new RegistrarAvanceSesionCommand(
        sesionId,
        [
          new RegistrarEjercicioCommand(101, [
            new RegistrarSerieCommand(1, 0, 12),
            new RegistrarSerieCommand(2, 0, 12),
            new RegistrarSerieCommand(3, 0, 12),
          ]),
          new RegistrarEjercicioCommand(201, [
            new RegistrarSerieCommand(1, 65, 12),
            new RegistrarSerieCommand(2, 67.5, 10),
            new RegistrarSerieCommand(3, 67.5, 9),
          ]),
        ],
        new RegistrarBloquesCommand(true, undefined, true),
      ),
    );
  }

  it('CP-2A-01 (CA-2A.1): finalización exitosa con el 100% de ejercicios completados y guardado de fecha/hora de fin', async () => {
    const iniciada = await iniciarSesionUseCase.execute(new IniciarSesionCommand(10, 21));
    const sesionId = iniciada.getId()!;
    await iniciarYCompletarTodo(sesionId);

    const fechaCierre = new Date('2026-04-20T19:05:00.000Z');
    relojActual = fechaCierre;

    await finalizarSesionUseCase.execute(new FinalizarSesionCommand(sesionId));

    const finalizada = await repo.buscarPorId(sesionId);
    expect(finalizada).not.toBeNull();
    expect(finalizada?.getEstado()).toBe(EstadoSesion.FINALIZADA);
    expect(finalizada?.getFechaFin()).toEqual(fechaCierre);
  });

  it('CP-2A-02 (CA-2A.1): impide finalizar con ejercicios pendientes y advierte cuáles faltan completar', async () => {
    const iniciada = await iniciarSesionUseCase.execute(new IniciarSesionCommand(10, 21));
    const sesionId = iniciada.getId()!;

    // Falta calentamiento y todos los ejercicios
    const intentoSinCalentamiento = finalizarSesionUseCase.execute(new FinalizarSesionCommand(sesionId));
    await expect(intentoSinCalentamiento).rejects.toBeInstanceOf(SesionIncompletaException);
    await expect(intentoSinCalentamiento).rejects.toThrow(/Calentamiento/i);

    // Completamos calentamiento y Plancha abdominal, pero dejamos pendiente Press banca (solo 1 serie de 3)
    await registrarAvanceUseCase.execute(
      new RegistrarAvanceSesionCommand(
        sesionId,
        [
          new RegistrarEjercicioCommand(101, [
            new RegistrarSerieCommand(1, 0, 12),
            new RegistrarSerieCommand(2, 0, 12),
            new RegistrarSerieCommand(3, 0, 12),
          ]),
          new RegistrarEjercicioCommand(201, [new RegistrarSerieCommand(1, 60, 12)]),
        ],
        new RegistrarBloquesCommand(true, undefined, false),
      ),
    );

    const intentoConPendientes = finalizarSesionUseCase.execute(new FinalizarSesionCommand(sesionId));
    await expect(intentoConPendientes).rejects.toBeInstanceOf(SesionIncompletaException);
    await expect(intentoConPendientes).rejects.toThrow(/Press banca/i);

    const sesion = await repo.buscarPorId(sesionId);
    expect(sesion?.getEstado()).toBe(EstadoSesion.EN_CURSO);
    expect(sesion?.getFechaFin()).toBeNull();
  });

  it('CP-2A-03 (CA-2A.2): conserva íntegramente todos los pesos, repeticiones y ejercicios tras finalizar', async () => {
    const iniciada = await iniciarSesionUseCase.execute(new IniciarSesionCommand(10, 21));
    const sesionId = iniciada.getId()!;
    await iniciarYCompletarTodo(sesionId);

    relojActual = new Date('2026-04-20T19:10:00.000Z');
    await finalizarSesionUseCase.execute(new FinalizarSesionCommand(sesionId));

    const persistida = await repo.buscarPorId(sesionId);
    const core = persistida?.getEjercicios().find((e) => e.getEjercicioId() === 101);
    const fuerza = persistida?.getEjercicios().find((e) => e.getEjercicioId() === 201);

    expect(persistida?.getEjercicios()).toHaveLength(2);
    expect(core?.estaCompletado()).toBe(true);
    expect(core?.getSeries().map((s) => ({
      n: s.getNumeroSerie(),
      p: s.getPesoValor(),
      r: s.getRepeticionesValor(),
    }))).toEqual([
      { n: 1, p: 0, r: 12 },
      { n: 2, p: 0, r: 12 },
      { n: 3, p: 0, r: 12 },
    ]);

    expect(fuerza?.estaCompletado()).toBe(true);
    expect(fuerza?.getSeries().map((s) => ({
      n: s.getNumeroSerie(),
      p: s.getPesoValor(),
      r: s.getRepeticionesValor(),
    }))).toEqual([
      { n: 1, p: 65, r: 12 },
      { n: 2, p: 67.5, r: 10 },
      { n: 3, p: 67.5, r: 9 },
    ]);
  });

  it('CP-2A-04 (CA-2A.3): inmutabilidad tras finalizar la sesión (impide editar series, bloques o re-finalizar)', async () => {
    const iniciada = await iniciarSesionUseCase.execute(new IniciarSesionCommand(10, 21));
    const sesionId = iniciada.getId()!;
    await iniciarYCompletarTodo(sesionId);

    await finalizarSesionUseCase.execute(new FinalizarSesionCommand(sesionId));
    const guardarCallsAlFinalizar = repo.guardarCalls;

    await expect(
      registrarAvanceUseCase.execute(
        new RegistrarAvanceSesionCommand(sesionId, [
          new RegistrarEjercicioCommand(201, [new RegistrarSerieCommand(2, 100, 15)]),
        ]),
      ),
    ).rejects.toBeInstanceOf(SesionYaFinalizadaException);

    await expect(
      registrarAvanceUseCase.execute(
        new RegistrarAvanceSesionCommand(sesionId, [], new RegistrarBloquesCommand(false)),
      ),
    ).rejects.toBeInstanceOf(SesionYaFinalizadaException);

    await expect(
      finalizarSesionUseCase.execute(new FinalizarSesionCommand(sesionId)),
    ).rejects.toBeInstanceOf(SesionYaFinalizadaException);

    const intacta = await repo.buscarPorId(sesionId);
    expect(repo.guardarCalls).toBe(guardarCallsAlFinalizar);
    expect(
      intacta?.getEjercicios().find((e) => e.getEjercicioId() === 201)?.getSeries()[1].getPesoValor(),
    ).toBe(67.5);
  });

  it('CP-2A-05 (CA-2A.4): la sesión finalizada aparece inmediatamente en el historial del plan y deja de estar en curso', async () => {
    const iniciada = await iniciarSesionUseCase.execute(new IniciarSesionCommand(10, 21));
    const sesionId = iniciada.getId()!;
    await iniciarYCompletarTodo(sesionId);

    relojActual = new Date('2026-04-20T19:15:00.000Z');
    await finalizarSesionUseCase.execute(new FinalizarSesionCommand(sesionId));

    const enCurso = await consultarSesionEnCursoUseCase.execute(new ConsultarSesionEnCursoQuery(10));
    const historial = (await consultarHistorialUseCase.execute(
      new ConsultarHistorialSesionesPlanQuery(7),
    )) as SesionResponse[];

    expect(enCurso).toBeNull();
    expect(historial).toHaveLength(1);
    expect(historial[0].id).toBe(sesionId);
    expect(historial[0].estado).toBe(EstadoSesion.FINALIZADA);
    expect(historial[0].fechaFin).toEqual(new Date('2026-04-20T19:15:00.000Z'));

    // Verificación real sobre SesionTypeOrmFinder.buscarHistorialPorPlan
    const ormGuardada = repo.obtenerOrm(sesionId)!;
    const findMock = jest.fn(async () => [ormGuardada]);
    const ormRepoStub = { find: findMock } as unknown as Repository<SesionOrmEntity>;
    const typeOrmFinder = new SesionTypeOrmFinder(ormRepoStub);

    const historialOrm = await typeOrmFinder.buscarHistorialPorPlan(7);

    expect(findMock).toHaveBeenCalledWith({
      where: { planId: 7, estado: 'FINALIZADA' },
      relations: { ejercicios: { series: true } },
      order: { fechaFin: 'DESC' },
    });
    expect(historialOrm).toHaveLength(1);
    expect(historialOrm[0].id).toBe(sesionId);
    expect(historialOrm[0].ejercicios).toHaveLength(2);
  });

  it('CP-2A-06 (CA-2A.1): si no se confirma la finalización, la sesión permanece EN_CURSO y no pasa al historial', async () => {
    const iniciada = await iniciarSesionUseCase.execute(new IniciarSesionCommand(10, 21));
    const sesionId = iniciada.getId()!;
    await iniciarYCompletarTodo(sesionId);

    const guardarCallsAntes = repo.guardarCalls;
    const confirmada = false;

    if (confirmada) {
      await finalizarSesionUseCase.execute(new FinalizarSesionCommand(sesionId));
    }

    const sesion = await repo.buscarPorId(sesionId);
    const enCurso = await consultarSesionEnCursoUseCase.execute(new ConsultarSesionEnCursoQuery(10));
    const historial = await consultarHistorialUseCase.execute(new ConsultarHistorialSesionesPlanQuery(7));

    expect(repo.guardarCalls).toBe(guardarCallsAntes);
    expect(sesion?.getEstado()).toBe(EstadoSesion.EN_CURSO);
    expect(sesion?.getFechaFin()).toBeNull();
    expect(enCurso).not.toBeNull();
    expect(historial).toHaveLength(0);
  });
});
