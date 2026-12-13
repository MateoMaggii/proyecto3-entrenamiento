
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CrearPlanEntrenamientoCommand } from '../application/use-cases/crear-plan-entrenamiento/crear-plan-entrenamiento.command';
import { CrearPlanEntrenamientoUseCase } from '../application/use-cases/crear-plan-entrenamiento/crear-plan-entrenamiento.use-case';
import { ObtenerAlumnosConPlanQuery } from '../application/use-cases/obtener-alumnos-con-plan/obtener-alumnos-con-plan.query';
import { ObtenerAlumnosConPlanUseCase } from '../application/use-cases/obtener-alumnos-con-plan/obtener-alumnos-con-plan.use-case';
import { ObtenerPlanActivoQuery } from '../application/use-cases/obtener-plan-activo/obtener-plan-activo.query';
import { ObtenerPlanActivoUseCase } from '../application/use-cases/obtener-plan-activo/obtener-plan-activo.use-case';
import { AlumnoSinPlanActivoValidator } from '../application/validators/alumno-sin-plan-activo.validator';
import { EjerciciosDeRutinaValidosValidator } from '../application/validators/ejercicios-de-rutina-validos.validator';
import {
  DURACION_PLAN_EN_DIAS,
  TEXTO_CALENTAMIENTO_PREDEFINIDO,
  TEXTO_CARDIO_PREDEFINIDO,
  TEXTO_ESTIRAMIENTO_PREDEFINIDO,
} from '../domain/constants/reglas-plan.constants';
import { PlanEntrenamiento } from '../domain/entities/plan-entrenamiento.entity';
import { Rutina } from '../domain/entities/rutina.entity';
import { ItemRutina } from '../domain/entities/item-rutina.entity';
import { EstadoPlan } from '../domain/enums/estado-plan.enum';
import { PlanCreadoEvent } from '../domain/events/plan-creado.event';
import { PlanConRutinasInvalidasException } from '../domain/exceptions/plan-con-rutinas-invalidas.exception';
import { PlanEntrenamientoFactory } from '../domain/factories/plan-entrenamiento.factory';
import { NumeroPlan } from '../domain/value-objects/numero-plan.vo';
import { NumeroRutina } from '../domain/value-objects/numero-rutina.vo';
import { Pausa } from '../domain/value-objects/pausa.vo';
import { PeriodoPlan } from '../domain/value-objects/periodo-plan.vo';
import { CrearPlanEntrenamientoDto } from '../infrastructure/adapters/in/http/dtos/crear-plan-entrenamiento.dto';
import { ValidacionDeNegocioException } from '../../../shared/domain/exceptions/validacion-de-negocio.exception';
import { TipoEjercicio } from '../../../shared/domain/enums/tipo-ejercicio.enum';

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const reloj = { ahora: () => new Date('2026-12-09T12:00:00Z') };

const ejerciciosBase = [
  { id: 1, tipo: TipoEjercicio.CORE, nombre: 'Plancha', activo: true },
  { id: 2, tipo: TipoEjercicio.CORE, nombre: 'Crunch', activo: true },
  { id: 3, tipo: TipoEjercicio.FUERZA, nombre: 'Sentadilla', activo: true },
  { id: 4, tipo: TipoEjercicio.FUERZA, nombre: 'Press banca', activo: true },
  { id: 5, tipo: TipoEjercicio.FUERZA, nombre: 'Peso muerto', activo: true },
  { id: 6, tipo: TipoEjercicio.FUERZA, nombre: 'Remo con barra', activo: true },
  { id: 7, tipo: TipoEjercicio.FUERZA, nombre: 'Press militar', activo: true },
];

const crearItemsDto = () =>
  ejerciciosBase.map((e) => ({
    ejercicioId: e.id,
    tipo: e.tipo,
    pesoInicialRecomendado: 20,
    observacion: null,
  }));

const crearItemsCommand = () =>
  ejerciciosBase.map((e) => ({
    ejercicioId: e.id,
    tipo: e.tipo,
    pesoInicial: 20,
    observacion: null,
  }));

const crearRutinasCommand = (cantidad = 3) =>
  Array.from({ length: cantidad }, () => ({ items: crearItemsCommand() }));

const datosDtoValidos = () => ({
  alumnoId: 1,
  nombre: 'Plan Hipertrofia',
  fechaInicio: '2026-12-10',
  microPausa: { minutos: 1, segundos: 30 },
  macroPausa: { minutos: 2, segundos: 0 },
  rutinas: Array.from({ length: 3 }, () => ({ items: crearItemsDto() })),
  incluyeCardio: false,
  incluyeEstiramiento: false,
});

// Pausas predefinidas que el formulario de creación precarga (useCrearPlanForm)
const MICRO_PAUSA_PREDEFINIDA = { minutos: 1, segundos: 30 };
const MACRO_PAUSA_PREDEFINIDA = { minutos: 3, segundos: 0 };

const crearCommand = (
  overrides: Partial<{
    alumnoId: number;
    nombre: string;
    fechaInicio: Date;
    microPausa: { minutos: number; segundos: number };
    macroPausa: { minutos: number; segundos: number };
    rutinas: ReturnType<typeof crearRutinasCommand>;
    incluyeCardio: boolean;
    incluyeEstiramiento: boolean;
  }> = {},
) =>
  new CrearPlanEntrenamientoCommand(
    overrides.alumnoId ?? 1,
    overrides.nombre ?? 'Plan Hipertrofia',
    overrides.fechaInicio ?? new Date('2026-12-10T00:00:00Z'),
    overrides.microPausa ?? MICRO_PAUSA_PREDEFINIDA,
    overrides.macroPausa ?? MACRO_PAUSA_PREDEFINIDA,
    overrides.rutinas ?? crearRutinasCommand(3),
    overrides.incluyeCardio ?? false,
    overrides.incluyeEstiramiento ?? false,
  );

const crearPlanReconstituido = (params: {
  id?: number;
  alumnoId?: number;
  nombre?: string;
  numeroPlan?: number;
  estado?: EstadoPlan;
  fechaInicio?: Date;
  cardio?: string | null;
  estiramiento?: string | null;
}) => {
  const inicio = params.fechaInicio ?? new Date('2026-11-01T00:00:00Z');
  const rutinas = [1, 2, 3].map((n) =>
    Rutina.reconstituir({
      id: n,
      numero: NumeroRutina.crear(n),
      items: ejerciciosBase.map((e, idx) =>
        ItemRutina.reconstituir({
          id: n * 10 + idx,
          ejercicioId: e.id,
          tipo: e.tipo,
          pesoInicial: 20,
          observacion: null,
          series: null,
          repeticiones: null,
          orden: idx + 1,
        }),
      ),
    }),
  );

  return PlanEntrenamiento.reconstituir({
    id: params.id ?? 10,
    alumnoId: params.alumnoId ?? 1,
    nombre: params.nombre ?? 'Plan Previo',
    numero: NumeroPlan.crear(params.numeroPlan ?? 1),
    periodo: PeriodoPlan.desdeInicio(inicio),
    microPausa: Pausa.crear(MICRO_PAUSA_PREDEFINIDA),
    macroPausa: Pausa.crear(MACRO_PAUSA_PREDEFINIDA),
    rutinas,
    estado: params.estado ?? EstadoPlan.INACTIVO,
    calentamiento: TEXTO_CALENTAMIENTO_PREDEFINIDO,
    estiramiento:
      params.estiramiento === undefined ? TEXTO_ESTIRAMIENTO_PREDEFINIDO : params.estiramiento,
    cardio: params.cardio === undefined ? TEXTO_CARDIO_PREDEFINIDO : params.cardio,
  });
};

const validarDto = async (payload: Record<string, unknown>) => {
  const dto = plainToInstance(CrearPlanEntrenamientoDto, payload);
  const errores = await validate(dto);
  return errores.map((e) => e.property);
};

describe('HU 11 - Crear plan de entrenamiento', () => {
  const repository = {
    guardar: jest.fn(),
    buscarPorId: jest.fn(),
    buscarActivoPorAlumno: jest.fn(),
    buscarHistorialPorAlumno: jest.fn(),
    findHistorialByAlumno: jest.fn(),
    buscarPlanesActivosVencidos: jest.fn(),
    buscarTodosActivos: jest.fn(),
  };

  const alumnoConsulta = {
    obtenerAlumno: jest.fn(),
    obtenerTodos: jest.fn(),
  };

  const ejercicioConsulta = {
    obtenerPorIds: jest.fn(),
  };

  const sesionConsulta = {
    obtenerPesoAnterior: jest.fn(),
  };

  const alumnoValidator = new AlumnoSinPlanActivoValidator(
    alumnoConsulta as any,
    repository as any,
  );
  const ejercicioValidator = new EjerciciosDeRutinaValidosValidator(
    ejercicioConsulta as any,
  );
  const factory = new PlanEntrenamientoFactory();

  const useCase = new CrearPlanEntrenamientoUseCase(
    repository as any,
    alumnoValidator,
    ejercicioValidator,
    factory,
    reloj as any,
  );

  const obtenerPlanActivoUseCase = new ObtenerPlanActivoUseCase(
    repository as any,
    ejercicioConsulta as any,
    sesionConsulta as any,
    reloj as any,
  );

  const obtenerAlumnosConPlanUseCase = new ObtenerAlumnosConPlanUseCase(
    repository as any,
    alumnoConsulta as any,
  );

  let ultimoPlanGuardado: PlanEntrenamiento | null;

  beforeEach(() => {
    jest.resetAllMocks();
    ultimoPlanGuardado = null;

    alumnoConsulta.obtenerAlumno.mockImplementation(async (id: number) => ({
      id,
      activo: true,
    }));
    ejercicioConsulta.obtenerPorIds.mockResolvedValue(ejerciciosBase);
    repository.buscarActivoPorAlumno.mockResolvedValue(null);
    repository.buscarHistorialPorAlumno.mockResolvedValue([]);
    repository.guardar.mockImplementation(async (plan: PlanEntrenamiento) => {
      plan.asignarId(1);
      ultimoPlanGuardado = plan;
      return plan;
    });
  });

  it('CP-011-01: creación de un plan de entrenamiento con datos válidos', async () => {
    const response = await useCase.execute(crearCommand());

    expect(repository.guardar).toHaveBeenCalledTimes(1);
    expect(response.id).toBe(1);
    expect(response.nombre).toBe('Plan Hipertrofia');
    expect(response.alumnoId).toBe(1);
    expect(response.rutinas).toHaveLength(3);
    expect(response.microPausa).toEqual({ minutos: 1, segundos: 30 });
    expect(response.macroPausa).toEqual({ minutos: 3, segundos: 0 });
    expect(response.progresionSemanal).toHaveLength(4);
    expect(response.estado).toBe(EstadoPlan.ACTIVO);
    expect(ultimoPlanGuardado?.getDomainEvents()[0]).toBeInstanceOf(PlanCreadoEvent);
  });

  it('CP-011-02: validación de campos obligatorios incompletos', async () => {
    const propiedadesConError = await validarDto({});

    expect(propiedadesConError).toEqual(
      expect.arrayContaining([
        'alumnoId',
        'nombre',
        'fechaInicio',
        'rutinas',
        'incluyeCardio',
        'incluyeEstiramiento',
      ]),
    );
    expect(repository.guardar).not.toHaveBeenCalled();
  });

  it('CP-011-03: selección del alumno al que se asignará el plan', async () => {
    alumnoConsulta.obtenerTodos.mockResolvedValue([
      { id: 7, nombre: 'Ana', apellido: 'Pérez', dni: '12345678', objetivo: 'Hipertrofia' },
    ]);
    repository.buscarTodosActivos.mockResolvedValue([]);

    const alumnosDisponibles = await obtenerAlumnosConPlanUseCase.execute(
      new ObtenerAlumnosConPlanQuery(),
    );
    expect(alumnosDisponibles[0]).toEqual(
      expect.objectContaining({ id: 7, nombreCompleto: 'Ana Pérez', tienePlanActivo: false }),
    );

    const response = await useCase.execute(crearCommand({ alumnoId: 7 }));

    expect(alumnoConsulta.obtenerAlumno).toHaveBeenCalledWith(7);
    expect(response.alumnoId).toBe(7);

    alumnoConsulta.obtenerAlumno.mockResolvedValueOnce(null);
    await expect(useCase.execute(crearCommand({ alumnoId: 999 }))).rejects.toThrow(
      ValidacionDeNegocioException,
    );
    expect(repository.guardar).toHaveBeenCalledTimes(1);
  });

  it('CP-011-04: asignación automática del número al primer plan de un alumno', async () => {
    repository.buscarHistorialPorAlumno.mockResolvedValue([]);

    const response = await useCase.execute(crearCommand());

    expect(response.numeroPlan).toBe(1);
    expect(ultimoPlanGuardado?.getNumeroPlan()).toBe(1);
  });

  it('CP-011-05: asignación automática del número de un nuevo plan', async () => {
    repository.buscarHistorialPorAlumno.mockResolvedValue([
      crearPlanReconstituido({ id: 1, numeroPlan: 1, estado: EstadoPlan.INACTIVO }),
      crearPlanReconstituido({ id: 2, numeroPlan: 2, estado: EstadoPlan.INACTIVO }),
    ]);

    const response = await useCase.execute(crearCommand());

    expect(response.numeroPlan).toBe(3);
    expect(ultimoPlanGuardado?.getNumeroPlan()).toBe(3);
  });

  it('CP-011-06: cálculo automático de la fecha de fin con duración de cuatro semanas', async () => {
    // PeriodoPlan.desdeInicio calcula la fecha de fin como fechaInicio + 4 semanas (28 días).
    const fechaInicio = new Date('2026-12-10T00:00:00Z');
    const response = await useCase.execute(crearCommand({ fechaInicio }));

    const diffDias =
      (new Date(response.fechaFin).getTime() - new Date(response.fechaInicio).getTime()) /
      MS_POR_DIA;
    expect(diffDias).toBe(DURACION_PLAN_EN_DIAS);
    expect(new Date(response.fechaFin).toISOString()).toBe('2027-01-07T00:00:00.000Z');
  });

  it('CP-011-07: fecha de fin no editable', async () => {
    // El DTO no tiene el campo fechaFin: si se envía una fecha de fin manual, se descarta
    // y se mantiene la calculada automáticamente (en el front el campo está deshabilitado).
    const dto = plainToInstance(CrearPlanEntrenamientoDto, {
      ...datosDtoValidos(),
      fechaFin: '2027-06-30',
    });
    expect(await validate(dto, { whitelist: true })).toHaveLength(0);
    expect(dto).not.toHaveProperty('fechaFin');

    const response = await useCase.execute(
      crearCommand({ fechaInicio: new Date(dto.fechaInicio) }),
    );

    expect(new Date(response.fechaFin).toISOString()).toBe('2027-01-07T00:00:00.000Z');
    expect(ultimoPlanGuardado?.getPeriodo().getFin().toISOString()).toBe(
      '2027-01-07T00:00:00.000Z',
    );
  });

  it('CP-011-08: validación de la cantidad obligatoria de rutinas', async () => {
    await expect(
      useCase.execute(crearCommand({ rutinas: crearRutinasCommand(1) })),
    ).rejects.toThrow(
      new PlanConRutinasInvalidasException('El plan debe tener exactamente 3 rutinas.'),
    );
    expect(repository.guardar).not.toHaveBeenCalled();

    const erroresDto = await validarDto({
      ...datosDtoValidos(),
      rutinas: [{ items: crearItemsDto() }],
    });
    expect(erroresDto).toContain('rutinas');
  });

  it('CP-011-09: autoasignación de la progresión semanal', async () => {
    // La progresión semanal es una tabla predefinida fija: no se envía en el DTO.
    const response = await useCase.execute(crearCommand());

    expect(response.progresionSemanal).toEqual([
      { semana: 1, series: 3, repeticiones: 12, rir: 3 },
      { semana: 2, series: 3, repeticiones: 10, rir: 3 },
      { semana: 3, series: 4, repeticiones: 8, rir: 3 },
      { semana: 4, series: 3, repeticiones: 9, rir: 2 },
    ]);
  });

  it('CP-011-10: autoasignación de micropausas y macropausas predefinidas', async () => {
    // El formulario precarga las pausas predefinidas (1' 30'' y 3') y el plan las registra.
    const response = await useCase.execute(crearCommand());

    expect(response.microPausa).toEqual({ minutos: 1, segundos: 30 });
    expect(response.macroPausa).toEqual({ minutos: 3, segundos: 0 });
    expect(ultimoPlanGuardado?.getMicroPausa().getMinutos()).toBe(1);
    expect(ultimoPlanGuardado?.getMicroPausa().getSegundos()).toBe(30);
    expect(ultimoPlanGuardado?.getMacroPausa().getMinutos()).toBe(3);
    expect(ultimoPlanGuardado?.getMacroPausa().getSegundos()).toBe(0);
  });

  it('CP-011-11: inclusión del bloque de cardio', async () => {
    const response = await useCase.execute(crearCommand({ incluyeCardio: true }));

    expect(response.calentamiento).toBe(TEXTO_CALENTAMIENTO_PREDEFINIDO);
    expect(response.cardio).toBe(TEXTO_CARDIO_PREDEFINIDO);
    expect(response.estiramiento).toBeNull();
    expect(ultimoPlanGuardado?.getCalentamiento()).toBe(TEXTO_CALENTAMIENTO_PREDEFINIDO);
    expect(ultimoPlanGuardado?.getCardio()).toBe(TEXTO_CARDIO_PREDEFINIDO);
  });

  it('CP-011-12: asignación automática del estado del plan', async () => {
    repository.buscarActivoPorAlumno.mockResolvedValue(null);

    const response = await useCase.execute(crearCommand());

    expect(response.estado).toBe(EstadoPlan.ACTIVO);
    expect(ultimoPlanGuardado?.getEstado()).toBe(EstadoPlan.ACTIVO);
  });

  it('CP-011-13: validación de existencia de un plan de entrenamiento activo', async () => {
    repository.buscarActivoPorAlumno.mockResolvedValue(
      crearPlanReconstituido({ id: 5, alumnoId: 1, estado: EstadoPlan.ACTIVO }),
    );

    await expect(useCase.execute(crearCommand({ alumnoId: 1 }))).rejects.toThrow(
      'El alumno 1 ya tiene un plan activo.',
    );
    expect(repository.guardar).not.toHaveBeenCalled();
  });

  it('CP-011-14: validación del nombre del plan de entrenamiento', async () => {
    const errores = await validarDto({ ...datosDtoValidos(), nombre: '' });
    expect(errores).toContain('nombre');

    const erroresFaltante = await validarDto({
      ...datosDtoValidos(),
      nombre: undefined,
    });
    expect(erroresFaltante).toContain('nombre');
  });

  it('CP-011-15: validación de fecha de inicio obligatoria', async () => {
    const erroresDto = await validarDto({
      ...datosDtoValidos(),
      fechaInicio: undefined,
    });
    expect(erroresDto).toContain('fechaInicio');

    await expect(
      useCase.execute(crearCommand({ fechaInicio: new Date('fecha-invalida') })),
    ).rejects.toThrow('La fecha de inicio no es válida.');
    expect(repository.guardar).not.toHaveBeenCalled();
  });

  it('CP-011-16: recálculo de la fecha de fin al modificar la fecha de inicio', async () => {
    // La fecha de fin depende solo de la fecha de inicio: al cambiarla se recalcula (+4 semanas).
    const primera = await useCase.execute(
      crearCommand({ fechaInicio: new Date('2026-12-10T00:00:00Z') }),
    );
    const modificada = await useCase.execute(
      crearCommand({ fechaInicio: new Date('2026-12-20T00:00:00Z') }),
    );

    expect(new Date(primera.fechaFin).toISOString()).toBe('2027-01-07T00:00:00.000Z');
    expect(new Date(modificada.fechaFin).toISOString()).toBe('2027-01-17T00:00:00.000Z');
    expect(
      (new Date(modificada.fechaFin).getTime() - new Date(modificada.fechaInicio).getTime()) /
        MS_POR_DIA,
    ).toBe(DURACION_PLAN_EN_DIAS);
  });

  it('CP-011-17: validación de ausencia de rutinas en el plan', async () => {
    const erroresDto = await validarDto({ ...datosDtoValidos(), rutinas: [] });
    expect(erroresDto).toContain('rutinas');

    await expect(useCase.execute(crearCommand({ rutinas: [] }))).rejects.toThrow(
      'El plan debe tener exactamente 3 rutinas.',
    );
    expect(repository.guardar).not.toHaveBeenCalled();
  });

  it('CP-011-18: validación de cantidad insuficiente de rutinas', async () => {
    const erroresDto = await validarDto({
      ...datosDtoValidos(),
      rutinas: Array.from({ length: 2 }, () => ({ items: crearItemsDto() })),
    });
    expect(erroresDto).toContain('rutinas');

    await expect(
      useCase.execute(crearCommand({ rutinas: crearRutinasCommand(2) })),
    ).rejects.toThrow('El plan debe tener exactamente 3 rutinas.');
    expect(repository.guardar).not.toHaveBeenCalled();
  });

  it('CP-011-19: validación de cantidad superior a la permitida de rutinas', async () => {
    const dto = plainToInstance(CrearPlanEntrenamientoDto, {
      ...datosDtoValidos(),
      rutinas: Array.from({ length: 4 }, () => ({ items: crearItemsDto() })),
    });
    const erroresDto = await validate(dto);
    const errorRutinas = erroresDto.find((e) => e.property === 'rutinas');
    expect(Object.values(errorRutinas?.constraints ?? {})).toContain(
      'El plan debe tener exactamente 3 rutinas.',
    );

    await expect(
      useCase.execute(crearCommand({ rutinas: crearRutinasCommand(4) })),
    ).rejects.toThrow('El número de rutina debe ser 1, 2 o 3.');
    expect(repository.guardar).not.toHaveBeenCalled();
  });

  it('CP-011-20: visualización de la progresión semanal y las pausas asignadas', async () => {
    const planRegistrado = crearPlanReconstituido({
      id: 1,
      alumnoId: 1,
      estado: EstadoPlan.ACTIVO,
      fechaInicio: new Date('2026-12-10T00:00:00Z'),
    });
    repository.buscarActivoPorAlumno.mockResolvedValue(planRegistrado);
    sesionConsulta.obtenerPesoAnterior.mockResolvedValue(null);

    const consultado = await obtenerPlanActivoUseCase.execute(new ObtenerPlanActivoQuery(1));

    expect(consultado?.progresionSemanal).toEqual([
      { semana: 1, series: 3, repeticiones: 12, rir: 3 },
      { semana: 2, series: 3, repeticiones: 10, rir: 3 },
      { semana: 3, series: 4, repeticiones: 8, rir: 3 },
      { semana: 4, series: 3, repeticiones: 9, rir: 2 },
    ]);
    expect(consultado?.microPausa).toEqual(MICRO_PAUSA_PREDEFINIDA);
    expect(consultado?.macroPausa).toEqual(MACRO_PAUSA_PREDEFINIDA);
  });

  it('CP-011-21: inclusión del bloque de estiramiento', async () => {
    const response = await useCase.execute(crearCommand({ incluyeEstiramiento: true }));

    expect(response.calentamiento).toBe(TEXTO_CALENTAMIENTO_PREDEFINIDO);
    expect(response.estiramiento).toBe(TEXTO_ESTIRAMIENTO_PREDEFINIDO);
    expect(response.cardio).toBeNull();
    expect(ultimoPlanGuardado?.getCalentamiento()).toBe(TEXTO_CALENTAMIENTO_PREDEFINIDO);
    expect(ultimoPlanGuardado?.getEstiramiento()).toBe(TEXTO_ESTIRAMIENTO_PREDEFINIDO);
  });

  it('CP-011-22: visualización de los datos del plan de entrenamiento registrado', async () => {
    const planRegistrado = crearPlanReconstituido({
      id: 1,
      alumnoId: 1,
      nombre: 'Plan Hipertrofia',
      estado: EstadoPlan.ACTIVO,
      fechaInicio: new Date('2026-12-10T00:00:00Z'),
      cardio: TEXTO_CARDIO_PREDEFINIDO,
      estiramiento: null,
    });
    repository.buscarActivoPorAlumno.mockResolvedValue(planRegistrado);
    sesionConsulta.obtenerPesoAnterior.mockResolvedValue(null);

    const consultado = await obtenerPlanActivoUseCase.execute(new ObtenerPlanActivoQuery(1));

    expect(consultado).not.toBeNull();
    expect(consultado).toEqual(
      expect.objectContaining({
        nombre: 'Plan Hipertrofia',
        alumnoId: 1,
        estado: EstadoPlan.ACTIVO,
        fechaInicio: '2026-12-10T00:00:00.000Z',
        fechaFin: '2027-01-07T00:00:00.000Z',
        calentamiento: TEXTO_CALENTAMIENTO_PREDEFINIDO,
        cardio: TEXTO_CARDIO_PREDEFINIDO,
        estiramiento: null,
      }),
    );
    expect(consultado?.rutinas).toHaveLength(3);
    expect(consultado?.rutinas[0].items[0].nombreEjercicio).toBe('Plancha');
  });

  it('CP-011-23: creación de un plan cuando el alumno no tiene un plan activo', async () => {
    repository.buscarHistorialPorAlumno.mockResolvedValue([
      crearPlanReconstituido({ id: 1, numeroPlan: 1, estado: EstadoPlan.INACTIVO }),
      crearPlanReconstituido({ id: 2, numeroPlan: 2, estado: EstadoPlan.INACTIVO }),
    ]);
    repository.buscarActivoPorAlumno.mockResolvedValue(null);

    const response = await useCase.execute(crearCommand());

    expect(repository.guardar).toHaveBeenCalledTimes(1);
    expect(response.estado).toBe(EstadoPlan.ACTIVO);
    expect(response.numeroPlan).toBe(3);
    expect(ultimoPlanGuardado?.getDomainEvents()[0]).toBeInstanceOf(PlanCreadoEvent);
  });

  it('CP-011-24: registro del plan sin cardio ni estiramiento', async () => {
    const response = await useCase.execute(
      crearCommand({ incluyeCardio: false, incluyeEstiramiento: false }),
    );

    expect(response.calentamiento).toBe(TEXTO_CALENTAMIENTO_PREDEFINIDO);
    expect(response.cardio).toBeNull();
    expect(response.estiramiento).toBeNull();
    expect(ultimoPlanGuardado?.getCardio()).toBeNull();
    expect(ultimoPlanGuardado?.getEstiramiento()).toBeNull();
  });
});
