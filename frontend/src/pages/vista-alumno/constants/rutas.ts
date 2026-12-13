// src/constants/rutas.ts
const BASE = "/alumno";

export const RUTAS_ALUMNO = {
  inicio: BASE,
  estadisticas: `${BASE}/estadisticas`,
  historial: `${BASE}/historial`,
  planes: `${BASE}/planes`,
  rutinas: (planId: string | number) => `${BASE}/planes/${planId}/rutinas`,
  detalleRutina: (planId: string | number, rutinaId: string | number) =>
    `${BASE}/planes/${planId}/rutinas/${rutinaId}`,
  sesion: (planId: string | number, rutinaId: string | number) =>
    `${BASE}/planes/${planId}/rutinas/${rutinaId}/sesion`,
  historialPlan: (planId: string | number) => `${BASE}/planes/${planId}/historial`,
};