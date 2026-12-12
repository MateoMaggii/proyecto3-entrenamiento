// Las fechas del backend vienen en UTC (ej: 2026-12-04T00:00:00.000Z).
// Sin timeZone: 'UTC', en Argentina se mostraría un día antes.
export const formatearFecha = (iso: string) =>
  new Date(iso).toLocaleDateString('es-AR', { timeZone: 'UTC' });