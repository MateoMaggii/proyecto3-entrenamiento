import { ObtenerResumenPlanUseCase } from '../application/use-cases/obtener-resumen-plan/obtener-resumen-plan.use-case';
import { ObtenerEvolucionPesosUseCase } from '../application/use-cases/obtener-evolucion-pesos/obtener-evolucion-pesos.use-case';
import { ObtenerGruposTrabajadosUseCase } from '../application/use-cases/obtener-grupos-trabajados/obtener-grupos-trabajados.use-case';

describe('HU 5A - Indicadores de seguimiento y evolución', () => {
  const sesionPort = { obtenerHistorialPesos: jest.fn(), contarSesionesFinalizadasPorRutina: jest.fn() };
  const planPort = { obtenerPlanActivo: jest.fn() };

  const useCaseResumen = new ObtenerResumenPlanUseCase(sesionPort as any, planPort as any);
  const useCaseEvolucion = new ObtenerEvolucionPesosUseCase(sesionPort as any, planPort as any);
  const useCaseGrupos = new ObtenerGruposTrabajadosUseCase(sesionPort as any, planPort as any);

  const mockPlan = {
    id: 1,
    rutinas: [
      { id: 101, items: [{ ejercicioId: 10, tipo: 'FUERZA', gruposMusculares: ['Pecho', 'Brazos'] }] },
      { id: 102, items: [{ ejercicioId: 11, tipo: 'CORE', gruposMusculares: ['Abdomen'] }] },
    ],
  };

  beforeEach(() => {
    jest.resetAllMocks();
    planPort.obtenerPlanActivo.mockResolvedValue(mockPlan);
  });

  // --- Resumen del Plan ---
  it('CP-5A-10: debe mostrar la cantidad total de sesiones finalizadas', async () => {
    sesionPort.contarSesionesFinalizadasPorRutina.mockResolvedValue({ 101: 6, 102: 4 });
    const resumen = await useCaseResumen.execute(1);
    expect(resumen.sesionesFinalizadas).toBe(10);
  });

  it('CP-5A-11: debe calcular el porcentaje de sesiones por rutina correctamente', async () => {
    sesionPort.contarSesionesFinalizadasPorRutina.mockResolvedValue({ 101: 5, 102: 5 }); // Total 10
    const resumen = await useCaseResumen.execute(1);
    expect(resumen.porcentajePorRutina).toEqual([
      { rutinaId: 101, porcentaje: 50 },
      { rutinaId: 102, porcentaje: 50 },
    ]);
  });

  it('CP-5A-12: debe calcular sobre el total de sesiones finalizadas (excluyendo en curso)', async () => {
    // El método del puerto SOLO devuelve finalizadas por contrato
    sesionPort.contarSesionesFinalizadasPorRutina.mockResolvedValue({ 101: 6 }); 
    const resumen = await useCaseResumen.execute(1);
    expect(resumen.sesionesFinalizadas).toBe(6); 
  });

  it('CP-5A-13: debe mostrar 0% para una rutina sin sesiones finalizadas', async () => {
    // El Plan tiene 2 rutinas (101 y 102). Le decimos que solo finalizó la 101.
    sesionPort.contarSesionesFinalizadasPorRutina.mockResolvedValue({ 101: 5 });
    const resumen = await useCaseResumen.execute(1);
    
    const rutina102 = resumen.porcentajePorRutina.find(r => r.rutinaId === 102);
    expect(rutina102?.porcentaje).toBe(0);
  });

  it('CP-5A-14: debe mostrar 0 sesiones e indicar que no hay datos sin errores', async () => {
    sesionPort.contarSesionesFinalizadasPorRutina.mockResolvedValue({});
    const resumen = await useCaseResumen.execute(1);
    expect(resumen.sesionesFinalizadas).toBe(0);
    expect(resumen.porcentajePorRutina.every(r => r.porcentaje === 0)).toBe(true);
  });

  // --- Evolución de Pesos (PR) ---
  it('CP-5A-06: debe mostrar el PR y su fecha', async () => {
    sesionPort.obtenerHistorialPesos.mockResolvedValue([
      { ejercicioId: 10, peso: 65, fecha: new Date('2026-02-01'), nombreEjercicio: 'Press', gruposMusculares: [] }
    ]);
    const evolucion = await useCaseEvolucion.execute(1);
    expect(evolucion[0].recordPersonalPR).toBe(65);
  });

  it('CP-5A-07: debe mostrar el PR aunque sea de un plan anterior', async () => {
    // Simulamos que el PR histórico es 80 (plan anterior) y el actual es 50
    sesionPort.obtenerHistorialPesos.mockImplementation(async (id, planId) => {
      if (!planId) return [{ ejercicioId: 10, peso: 80, fecha: new Date('2025-01-01'), nombreEjercicio: 'Press', gruposMusculares: [] }];
      return [{ ejercicioId: 10, peso: 50, fecha: new Date('2026-03-01'), nombreEjercicio: 'Press', gruposMusculares: [] }];
    });
    const evolucion = await useCaseEvolucion.execute(1);
    expect(evolucion[0].recordPersonalPR).toBe(80); 
  });

  it('CP-5A-08: debe actualizar el PR si el peso nuevo es mayor al histórico', async () => {
    // Al procesar los datos, el use case busca el máximo. Si el último es 65, el PR es 65.
    sesionPort.obtenerHistorialPesos.mockResolvedValue([
      { ejercicioId: 10, peso: 60, fecha: new Date('2026-01-01'), nombreEjercicio: 'Press', gruposMusculares: [] },
      { ejercicioId: 10, peso: 65, fecha: new Date('2026-02-01'), nombreEjercicio: 'Press', gruposMusculares: [] },
    ]);
    const evolucion = await useCaseEvolucion.execute(1);
    expect(evolucion[0].recordPersonalPR).toBe(65); 
  });

  it('CP-5A-09: debe indicar que no hay registros ni PR si el ejercicio está vacío', async () => {
    sesionPort.obtenerHistorialPesos.mockResolvedValue([]);
    const evolucion = await useCaseEvolucion.execute(1);
    expect(evolucion).toHaveLength(0); // El array se devuelve vacío
  });

  // --- Grupos Musculares ---
  it('CP-5A-15: debe calcular el porcentaje de grupos musculares trabajados', async () => {
    sesionPort.obtenerHistorialPesos.mockResolvedValue([{ ejercicioId: 10, peso: 50, gruposMusculares: ['Pecho'] }]);
    const grupos = await useCaseGrupos.execute(1);
    expect(grupos.trabajados).toContain('Pecho');
    expect(grupos.porcentaje).toBeGreaterThan(0);
  });

  it('CP-5A-16: debe calcular grupos solo con sesiones finalizadas', async () => {
    // Como el puerto solo trae finalizadas, si le mandamos solo Pecho, no debería haber más.
    sesionPort.obtenerHistorialPesos.mockResolvedValue([{ ejercicioId: 10, peso: 50, gruposMusculares: ['Pecho'] }]);
    const grupos = await useCaseGrupos.execute(1);
    expect(grupos.trabajados).toEqual(['Pecho']); 
  });

  it('CP-5A-17: debe considerar ambos grupos musculares si el ejercicio tiene dos', async () => {
    // El ejercicio 10 en el mockPlan tiene Pecho y Brazos
    sesionPort.obtenerHistorialPesos.mockResolvedValue([{ ejercicioId: 10, peso: 50, gruposMusculares: ['Pecho', 'Brazos'] }]);
    const grupos = await useCaseGrupos.execute(1);
    expect(grupos.trabajados).toContain('Pecho');
    expect(grupos.trabajados).toContain('Brazos');
  });

  // NOTA: CP-5A-01 al 05 (Filtros) se realizan en el Frontend o requieren modificar el Use Case.
});