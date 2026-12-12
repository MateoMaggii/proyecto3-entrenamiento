import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  scenarios: {
    // Escenario 1: Alumnos consultando su rutina (Lectura)
    consulta_rutinas: {
      executor: 'constant-vus',
      vus: 50, // 50 usuarios concurrentes
      duration: '30s', // durante 30 segundos
      exec: 'consultarRutina',
    },
    // Escenario 2: Alumnos registrando series (Escritura)
    registro_series: {
      executor: 'constant-vus',
      vus: 50, // 50 usuarios concurrentes
      duration: '30s',
      exec: 'registrarSerie',
    },
  },
};

const BASE_URL = 'http://localhost:3000'; // Cambiar por la URL de Render si es en la nube
const ALUMNO_ID = 1; // ID de un alumno de prueba
const SESION_ID = 1; // ID de una sesión EN_CURSO de prueba
const EJERCICIO_ID = 21; // Un ejercicio de la sesión

// Escenario de Lectura: GET /planes-entrenamiento/alumno/:id/activo
export function consultarRutina() {
  const res = http.get(`${BASE_URL}/planes-entrenamiento/alumno/${ALUMNO_ID}/activo`);

  check(res, {
    'Consulta exitosa (200)': (r) => r.status === 200,
    'Tiempo de respuesta < 1000ms': (r) => r.timings.duration < 1000,
  });

  sleep(1); // Simula el tiempo de lectura del alumno
}

// Escenario de Escritura: PATCH /sesiones-entrenamiento/:id/avance
export function registrarSerie() {
  const payload = JSON.stringify({
    registros: [
      {
        ejercicioId: EJERCICIO_ID,
        series: [
          { numeroSerie: 1, peso: 10, repeticiones: 12 } // Simula una serie completada
        ]
      }
    ],
    bloques: {
      calentamiento: true
    }
  });

  const params = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const res = http.patch(`${BASE_URL}/sesiones-entrenamiento/${SESION_ID}/avance`, payload, params);

  check(res, {
    'Registro exitoso (200 o 204)': (r) => r.status === 200 || r.status === 204,
    'Tiempo de respuesta < 1000ms': (r) => r.timings.duration < 1000,
  });

  sleep(2); // Simula el tiempo entre series
}