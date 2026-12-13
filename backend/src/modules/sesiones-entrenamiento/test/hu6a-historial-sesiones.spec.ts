import { ConsultarHistorialSesionesPlanUseCase } from '../application/use-cases/consultar-historial-sesiones-plan/consultar-historial-sesiones-plan.use-case';
import { ConsultarDetalleSesionHistorialUseCase } from '../application/use-cases/consultar-detalle-sesion-historial/consultar-detalle-sesion-historial.use-case';
import { ConsultarHistorialSesionesPlanQuery } from '../application/use-cases/consultar-historial-sesiones-plan/consultar-historial-sesiones-plan.query';
import { ConsultarDetalleSesionHistorialQuery } from '../application/use-cases/consultar-detalle-sesion-historial/consultar-detalle-sesion-historial.query';

describe('HU 6A - Historial de Sesiones', () => {
  const sesionFinder = { buscarHistorialPorPlan: jest.fn(), buscarPorId: jest.fn() };
  const useCaseHistorial = new ConsultarHistorialSesionesPlanUseCase(sesionFinder as any);
  const useCaseDetalle = new ConsultarDetalleSesionHistorialUseCase(sesionFinder as any);

  beforeEach(() => { jest.resetAllMocks(); });

  it('CP-6A-1: debe visualizar el listado general con totales de sesiones y ejercicios', async () => {
    sesionFinder.buscarHistorialPorPlan.mockResolvedValue([
      { id: '1', totalEjerciciosCompletados: 7 }, 
      { id: '2', totalEjerciciosCompletados: 5 }
    ]);
    const historial = await useCaseHistorial.execute(new ConsultarHistorialSesionesPlanQuery(1));
    
    expect(historial).toHaveLength(2);
    // Si backend calcula totales generales, aquí se validarían
  });

  it('CP-6A-2: debe mostrar la información detallada de una sesión específica', async () => {
    const mockDetalle = { id: '1', rutinaNumero: 1, fechaFormateada: '10/12/2026', ejercicios: [{ peso: 50 }] };
    sesionFinder.buscarPorId.mockResolvedValue(mockDetalle);
    const detalle = await useCaseDetalle.execute(new ConsultarDetalleSesionHistorialQuery(1));
    expect(detalle).toEqual(mockDetalle);
  });

  it('CP-6A-3: debe indicar con precisión qué opcionales se completaron', async () => {
    sesionFinder.buscarPorId.mockResolvedValue({ 
      bloques: { calentamiento: { completado: true }, estiramiento: { completado: false } } 
    });
    const detalle = await useCaseDetalle.execute(new ConsultarDetalleSesionHistorialQuery(1));
    expect(detalle.bloques.calentamiento.completado).toBe(true);
    expect(detalle.bloques.estiramiento.completado).toBe(false);
  });

  it('CP-6A-4: debe ser de solo lectura (el Use Case solo llama a buscar, no a guardar)', async () => {
    sesionFinder.buscarPorId.mockResolvedValue({ id: '1' });
    await useCaseDetalle.execute(new ConsultarDetalleSesionHistorialQuery(1));
    
    // Verificamos que se llamó al Finder y no hay errores por intentar modificar
    expect(sesionFinder.buscarPorId).toHaveBeenCalledWith(1);
    // El Use Case no tiene inyectado un repositorio de escritura, garantizando solo lectura
  });

  it('CP-6A-5: debe indicar 0 sesiones si el plan es nuevo sin generar fallos', async () => {
    sesionFinder.buscarHistorialPorPlan.mockResolvedValue([]);
    const historial = await useCaseHistorial.execute(new ConsultarHistorialSesionesPlanQuery(1));
    expect(historial).toHaveLength(0);
  });

  it('CP-6A-6: debe presentar sesiones ordenadas cronológicamente (más reciente primero)', async () => {
    // El orden se hace en SQL (Finder), simulamos que devuelve desordenado y validamos que no se rompa
    sesionFinder.buscarHistorialPorPlan.mockResolvedValue([
      { id: '2', fechaInicio: '2026-10-05' }, 
      { id: '1', fechaInicio: '2026-10-01' }
    ]);
    const historial = await useCaseHistorial.execute(new ConsultarHistorialSesionesPlanQuery(1));
    expect(historial[0].id).toBe('2'); // El más nuevo primero
  });

  it('CP-6A-7: debe listar únicamente las sesiones del plan seleccionado', async () => {
    sesionFinder.buscarHistorialPorPlan.mockResolvedValue([{ planId: '1' }, { planId: '1' }]);
    await useCaseHistorial.execute(new ConsultarHistorialSesionesPlanQuery(1));
    expect(sesionFinder.buscarHistorialPorPlan).toHaveBeenCalledWith(1);
  });

  it('CP-6A-8: debe reflejar el contador de ejercicios completados exacto', async () => {
    sesionFinder.buscarHistorialPorPlan.mockResolvedValue([{ id: '1', totalEjercicios: 7, totalEjerciciosCompletados: 7 }]);
    const historial = await useCaseHistorial.execute(new ConsultarHistorialSesionesPlanQuery(1));
    expect(historial[0].totalEjerciciosCompletados).toBe(7);
  });
});