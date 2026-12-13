// CP-EST-03: Pico de consultas de "Sesión en curso".

import http from 'k6/http';
import exec from 'k6/execution';
import { sleep } from 'k6';
import { Counter, Rate } from 'k6/metrics';

const URL_BASE = __ENV.URL;
const ALUMNOS = (__ENV.ALUMNOS || '').split(',').map(x => x.trim()).filter(Boolean);
const TOKEN = __ENV.TOKEN;

const consultasExitosas = new Counter('consultas_exitosas');
const respuestasNoEsperadas = new Counter('respuestas_no_esperadas');
const erroresConsulta = new Rate('errores_consulta');

export const options = {
  scenarios: {
    pico_consultas: {
      executor: 'ramping-vus',
      startVUs: 1,
      stages: [
        { duration: '10s', target: 1 },  // Calentamiento
        { duration: '10s', target: 30 }, // ¡Pico! Sube abruptamente a 30 usuarios
        { duration: '1m', target: 30 },  // Se mantiene en el pico
        { duration: '10s', target: 0 },  // Bajada
      ],
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<=800'], // El 95% de las consultas deben tardar menos de 800ms
    http_req_failed: ['rate<0.01'],    // Menos del 1% de fallos HTTP
    errores_consulta: ['rate<0.01'],   // Menos del 1% de errores lógicos
    respuestas_no_esperadas: ['count==0'], // No debe haber respuestas fuera de lo esperado
  },
};

export function setup() {
  if (!URL_BASE || ALUMNOS.length === 0) {
    exec.test.abort(
      'Uso: k6 run -e URL=... -e ALUMNOS=1,2,3... CP-EST-03.js'
    );
  }

  if (ALUMNOS.length < 8) {
    exec.test.abort('Se necesitan al menos 10 alumnos para esta prueba de pico.');
  }

  if (new Set(ALUMNOS).size !== ALUMNOS.length) {
    exec.test.abort('Hay alumnos duplicados en la lista.');
  }

  return {
    cantidadAlumnos: ALUMNOS.length,
  };
}

export default function () {
  // Mapeamos cada Usuario Virtual (VU) a un alumno de la lista
  const indice = exec.vu.idInTest - 1;

  if (indice >= ALUMNOS.length) {
    sleep(1);
    return;
  }

  const alumnoId = ALUMNOS[indice];
  
  // Construimos la URL apuntando al endpoint de sesión en curso
  const url = `${URL_BASE}/${alumnoId}/en-curso`;

  const headers = {
    'Content-Type': 'application/json',
  };

  if (TOKEN) {
    headers.Authorization = `Bearer ${TOKEN}`;
  }

  // Hacemos el GET masivo
  const res = http.get(url, { headers });

  // Validamos la respuesta (200 OK significa que trajo la sesión)
  const correcto = res.status === 200;

  erroresConsulta.add(!correcto);

  if (correcto) {
    consultasExitosas.add(1);
  } else {
    respuestasNoEsperadas.add(1);
    console.log(`Error en consulta: Status ${res.status} - Alumno ${alumnoId}`);
  }

  // Pausa entre consultas (simula que el frontend hace polling cada 1 o 2 segundos)
  sleep(1);
}