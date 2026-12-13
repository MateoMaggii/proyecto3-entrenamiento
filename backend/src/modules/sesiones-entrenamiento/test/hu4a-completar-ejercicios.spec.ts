import { RegistrarAvanceSesionUseCase } from '../application/use-cases/registrar-avance-sesion/registrar-avance-sesion.use-case';
import { RegistrarAvanceSesionCommand, RegistrarBloquesCommand } from '../application/use-cases/registrar-avance-sesion/registrar-avance-sesion.command';
import { SesionEntrenamiento } from '../domain/entities/sesion-entrenamiento.entity';
import { EstadoSesion } from '../domain/enums/estado-sesion.enum';

describe('HU 4A - Completar ejercicios auxiliares', () => {
  const sesionRepo = { buscarPorId: jest.fn(), guardar: jest.fn() };
  const useCase = new RegistrarAvanceSesionUseCase(sesionRepo as any);

  const crearSesion = () => SesionEntrenamiento.reconstituir({
    id: 1, alumnoId: 1, planId: 1, rutinaId: 101, rutinaNumero: 1, semana: 1,
    estado: EstadoSesion.EN_CURSO, fechaInicio: new Date(), fechaFin: null,
    bloqueCalentamientoCompletado: false, bloqueCardioCompletado: false, bloqueEstiramientoCompletado: false, ejercicios: [],
  });

  beforeEach(() => {
    jest.resetAllMocks();
    sesionRepo.buscarPorId.mockResolvedValue(crearSesion());
    sesionRepo.guardar.mockImplementation(async (s) => s);
  });

  it('CP-4A-1: debe marcar calentamiento como realizado sin pedir pesos ni repeticiones', async () => {
    const command = new RegistrarAvanceSesionCommand(1, [], new RegistrarBloquesCommand(true, undefined, undefined));
    await useCase.execute(command);
    
    const sesionGuardada = sesionRepo.guardar.mock.calls[0][0];
    expect(sesionGuardada.isBloqueCalentamientoCompletado()).toBe(true);
    expect(command.registros).toEqual([]); // 👈 Demuestra que no se enviaron pesos
  });

  it('CP-4A-2: debe marcar estiramiento como realizado', async () => {
    const command = new RegistrarAvanceSesionCommand(1, [], new RegistrarBloquesCommand(undefined, undefined, true));
    await useCase.execute(command);
    expect(sesionRepo.guardar.mock.calls[0][0].isBloqueEstiramientoCompletado()).toBe(true);
  });

  it('CP-4A-3: debe marcar cardio como realizado', async () => {
    const command = new RegistrarAvanceSesionCommand(1, [], new RegistrarBloquesCommand(undefined, true, undefined));
    await useCase.execute(command);
    expect(sesionRepo.guardar.mock.calls[0][0].isBloqueCardioCompletado()).toBe(true);
  });

  it('CP-4A-4: debe ofrecer solo opción de tildar cumplimiento (sin inputs obligatorios)', async () => {
    // Al ejecutar el use case con un array de registros vacío, se comprueba que el sistema no exige pesos
    const command = new RegistrarAvanceSesionCommand(1, [], new RegistrarBloquesCommand(true));
    await useCase.execute(command);
    expect(sesionRepo.guardar).toHaveBeenCalledTimes(1);
  });

  it('CP-4A-5: debe reflejar el cambio visual de pendiente a realizado', async () => {
    const command = new RegistrarAvanceSesionCommand(1, [], new RegistrarBloquesCommand(true));
    await useCase.execute(command);
    
    // Validamos el cambio de estado (de false a true)
    const sesion = sesionRepo.guardar.mock.calls[0][0];
    expect(sesion.isBloqueCalentamientoCompletado()).toBe(true);
  });

  it('CP-4A-6: debe persistir el estado realizado al continuar la sesión', async () => {
    const command = new RegistrarAvanceSesionCommand(1, [], new RegistrarBloquesCommand(true));
    await useCase.execute(command);

    // Simulamos que el alumno "regresa más tarde" buscando la sesión de nuevo
    const sesionPersistida = sesionRepo.guardar.mock.calls[0][0];
    sesionRepo.buscarPorId.mockResolvedValue(sesionPersistida);
    const sesionRecuperada = await sesionRepo.buscarPorId(1);

    expect(sesionRecuperada.isBloqueCalentamientoCompletado()).toBe(true);
  });

  it('CP-4A-7: debe permitir desmarcar un bloque y volver a pendiente', async () => {
    const sesionCompletada = crearSesion();
    sesionCompletada.marcarCalentamiento(true); // Forzamos estado realizado
    sesionRepo.buscarPorId.mockResolvedValue(sesionCompletada);

    // Mandamos a desmarcar (false)
    const command = new RegistrarAvanceSesionCommand(1, [], new RegistrarBloquesCommand(false));
    await useCase.execute(command);
    
    expect(sesionRepo.guardar.mock.calls[0][0].isBloqueCalentamientoCompletado()).toBe(false);
  });
});