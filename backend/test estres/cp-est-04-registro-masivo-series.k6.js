import http from 'k6/http';
import exec from 'k6/execution';
import { check, fail } from 'k6';
import { Counter, Rate, Trend } from 'k6/metrics';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';
const NUM_ALUMNOS = Number(__ENV.VUS || 10);
const SERIES_POR_ALUMNO = Number(__ENV.SERIES || 3);
const JSON_HEADERS = { 'Content-Type': 'application/json' };

const patchAvanceDuration = new Trend('patch_avance_duration', true);
const escriturasExitosas = new Counter('escrituras_exitosas');
const erroresEscritura = new Rate('errores_escritura');
const integridadBdOk = new Rate('integridad_bd_ok');

export const options = {
  setupTimeout: '5m',
  teardownTimeout: '5m',
  scenarios: {
    horario_pico: {
      executor: 'per-vu-iterations',
      vus: NUM_ALUMNOS,
      iterations: SERIES_POR_ALUMNO,
      maxDuration: '5m',
    },
  },
  thresholds: {
    checks: ['rate==1.0'],
    errores_escritura: ['rate==0'],
    integridad_bd_ok: ['rate==1.0'],
  },
};

function parseJson(res, contexto) {
  try {
    return res.json();
  } catch (e) {
    fail(`${contexto}: respuesta no es JSON válido (status ${res.status}): ${res.body}`);
  }
}

function crearEjercicio(nombre, tipoEjercicio, grupoMuscular) {
  const res = http.post(
    `${BASE_URL}/ejercicios`,
    JSON.stringify({
      nombre,
      tipoEjercicio,
      gruposMusculares: [grupoMuscular],
      observacion: 'Creado para prueba de estrés CP-EST-04',
    }),
    { headers: JSON_HEADERS },
  );
  if (res.status !== 201) {
    fail(`Error creando ejercicio ${nombre}: ${res.status} - ${res.body}`);
  }
  return parseJson(res, `POST /ejercicios (${nombre})`);
}

function construirItemsRutina(coreIds, fuerzaIds) {
  return [
    ...coreIds.map((ejercicioId) => ({
      ejercicioId,
      tipo: 'CORE',
      pesoInicialRecomendado: 10,
      observacion: 'Core',
    })),
    ...fuerzaIds.map((ejercicioId) => ({
      ejercicioId,
      tipo: 'FUERZA',
      pesoInicialRecomendado: 50,
      observacion: 'Fuerza',
    })),
  ];
}

function ejecutarEnLotes(items, tamLote, fnLote) {
  const resultados = [];
  for (let i = 0; i < items.length; i += tamLote) {
    const slice = items.slice(i, i + tamLote);
    const resLote = fnLote(slice, i);
    resultados.push(...resLote);
  }
  return resultados;
}

function pesoEsperadoCore(alumnoIdx, numeroSerie) {
  return 10 + alumnoIdx + numeroSerie;
}

function repsEsperadasCore(alumnoIdx, numeroSerie) {
  return 10 + ((alumnoIdx + numeroSerie) % 5);
}

function pesoEsperadoFuerza(alumnoIdx, numeroSerie) {
  return 50 + alumnoIdx * 2 + numeroSerie * 5;
}

function repsEsperadasFuerza(alumnoIdx, numeroSerie) {
  return 8 + ((alumnoIdx + numeroSerie) % 5);
}

export function setup() {
  const baseTs = Date.now();

  // 1. Asegurar catálogo mínimo (2 CORE + 5 FUERZA)
  const resEj = http.get(`${BASE_URL}/ejercicios`);
  if (resEj.status !== 200) {
    fail(`Error consultando ejercicios en setup: ${resEj.status} - ${resEj.body}`);
  }
  const ejercicios = parseJson(resEj, 'GET /ejercicios');

  const coreIds = ejercicios
    .filter((e) => e.tipoEjercicio === 'CORE')
    .slice(0, 2)
    .map((e) => e.id);
  const fuerzaIds = ejercicios
    .filter((e) => e.tipoEjercicio === 'FUERZA')
    .slice(0, 5)
    .map((e) => e.id);

  while (coreIds.length < 2) {
    const ej = crearEjercicio(`Core Est04 ${baseTs} ${coreIds.length + 1}`, 'CORE', 'ABDOMEN');
    coreIds.push(ej.id);
  }
  while (fuerzaIds.length < 5) {
    const ej = crearEjercicio(`Fuerza Est04 ${baseTs} ${fuerzaIds.length + 1}`, 'FUERZA', 'PECHO');
    fuerzaIds.push(ej.id);
  }

  // 2. Crear N alumnos únicos en lotes de 5
  const indices = Array.from({ length: NUM_ALUMNOS }, (_, i) => i);
  const alumnos = ejecutarEnLotes(indices, 5, (lote) => {
    const reqs = lote.map((idx) => ({
      method: 'POST',
      url: `${BASE_URL}/alumnos`,
      body: JSON.stringify({
        nombre: `AlumnoEst${idx + 1}`,
        apellido: 'HorarioPico',
        dni: String(40000000 + ((baseTs + idx * 7) % 50000000)),
        telefono: '3515550000',
        correo: `cp.est.04.${baseTs}.${idx + 1}@test.utn.edu.ar`,
        contrasenia: 'EstresTest123!',
        objetivos: ['GANANCIA_MUSCULAR'],
      }),
      params: { headers: JSON_HEADERS },
    }));

    const responses = http.batch(reqs);
    return responses.map((res, pos) => {
      if (res.status !== 201) {
        fail(`Error creando alumno #${lote[pos] + 1}: ${res.status} - ${res.body}`);
      }
      return parseJson(res, `POST /alumnos #${lote[pos] + 1}`);
    });
  });

  // 3. Crear plan activo (con 3 rutinas válidas) para cada alumno en lotes de 5
  const planes = ejecutarEnLotes(alumnos, 5, (lote) => {
    const reqs = lote.map((alumno) => ({
      method: 'POST',
      url: `${BASE_URL}/planes-entrenamiento`,
      body: JSON.stringify({
        alumnoId: alumno.id,
        nombre: `Plan Estres ${baseTs} A${alumno.id}`,
        fechaInicio: '2026-04-01',
        microPausa: { minutos: 1, segundos: 30 },
        macroPausa: { minutos: 3, segundos: 0 },
        rutinas: [
          { items: construirItemsRutina(coreIds, fuerzaIds) },
          { items: construirItemsRutina(coreIds, fuerzaIds) },
          { items: construirItemsRutina(coreIds, fuerzaIds) },
        ],
        calentamiento: 'Movilidad 10 min',
        estiramiento: 'Elongación 10 min',
        cardio: 'Cinta 10 min',
      }),
      params: { headers: JSON_HEADERS },
    }));

    const responses = http.batch(reqs);
    return responses.map((res, pos) => {
      if (res.status !== 201) {
        fail(`Error creando plan alumno ${lote[pos].id}: ${res.status} - ${res.body}`);
      }
      return parseJson(res, `POST /planes-entrenamiento alumno ${lote[pos].id}`);
    });
  });

  // 4. Iniciar una sesión EN_CURSO por alumno en lotes de 5
  const sesiones = ejecutarEnLotes(planes, 5, (lote) => {
    const reqs = lote.map((plan) => ({
      method: 'POST',
      url: `${BASE_URL}/sesiones-entrenamiento`,
      body: JSON.stringify({
        alumnoId: plan.alumnoId,
        rutinaId: plan.rutinas[0].id,
      }),
      params: { headers: JSON_HEADERS },
    }));

    const responses = http.batch(reqs);
    return responses.map((res, pos) => {
      if (res.status !== 201) {
        fail(`Error iniciando sesión alumno ${lote[pos].alumnoId}: ${res.status} - ${res.body}`);
      }
      const body = parseJson(res, `POST /sesiones-entrenamiento alumno ${lote[pos].alumnoId}`);
      const sesionId = body?.id ?? body?.props?.id;
      if (!sesionId) {
        fail(`No se obtuvo id de sesión al iniciar para alumno ${lote[pos].alumnoId}: ${res.body}`);
      }
      return {
        alumnoId: lote[pos].alumnoId,
        planId: lote[pos].id,
        sesionId,
      };
    });
  });

  console.log(
    `CP-EST-04 setup listo: ${sesiones.length} alumnos simultáneos, ${SERIES_POR_ALUMNO} series c/u (${sesiones.length * SERIES_POR_ALUMNO} escrituras concurrentes).`,
  );

  return {
    sesiones,
    seriesPorAlumno: SERIES_POR_ALUMNO,
    ejercicioCoreId: coreIds[0],
    ejercicioFuerzaId: fuerzaIds[0],
  };
}

export default function (data) {
  const alumnoIdx = exec.vu.idInTest - 1;
  const numeroSerie = exec.vu.iterationInScenario + 1;
  const sesionInfo = data.sesiones[alumnoIdx];

  const payload = {
    registros: [
      {
        ejercicioId: data.ejercicioCoreId,
        series: [
          {
            numeroSerie,
            peso: pesoEsperadoCore(alumnoIdx, numeroSerie),
            repeticiones: repsEsperadasCore(alumnoIdx, numeroSerie),
          },
        ],
      },
      {
        ejercicioId: data.ejercicioFuerzaId,
        series: [
          {
            numeroSerie,
            peso: pesoEsperadoFuerza(alumnoIdx, numeroSerie),
            repeticiones: repsEsperadasFuerza(alumnoIdx, numeroSerie),
          },
        ],
      },
    ],
  };

  const res = http.patch(
    `${BASE_URL}/sesiones-entrenamiento/${sesionInfo.sesionId}/avance`,
    JSON.stringify(payload),
    {
      headers: JSON_HEADERS,
      tags: { name: 'PATCH /sesiones-entrenamiento/:id/avance' },
    },
  );

  patchAvanceDuration.add(res.timings.duration);

  const ok = check(res, {
    'CP-EST-04: PATCH /avance responde 200 sin bloqueos ni errores 5xx': (r) => r.status === 200,
  });

  if (ok) {
    escriturasExitosas.add(1);
    erroresEscritura.add(0);
  } else {
    erroresEscritura.add(1);
    console.log(
      `ERROR concurrencia alumnoId=${sesionInfo.alumnoId} sesionId=${sesionInfo.sesionId} serie=${numeroSerie} -> status=${res.status} body=${res.body}`,
    );
  }
}

export function teardown(data) {
  if (!data?.sesiones?.length) return;

  let alumnosConIntegridad = 0;

  for (let alumnoIdx = 0; alumnoIdx < data.sesiones.length; alumnoIdx++) {
    const { alumnoId, sesionId } = data.sesiones[alumnoIdx];
    const res = http.get(`${BASE_URL}/sesiones-entrenamiento/alumno/${alumnoId}/en-curso`);

    if (res.status !== 200) {
      integridadBdOk.add(0);
      console.log(`ERROR lectura sesión en curso alumnoId=${alumnoId}: status=${res.status}`);
      continue;
    }

    const sesion = parseJson(res, `GET sesion en curso alumno ${alumnoId}`);
    const ejCore = sesion?.ejercicios?.find((e) => e.ejercicioId === data.ejercicioCoreId);
    const ejFuerza = sesion?.ejercicios?.find((e) => e.ejercicioId === data.ejercicioFuerzaId);

    const seriesCore = Array.isArray(ejCore?.series) ? ejCore.series : [];
    const seriesFuerza = Array.isArray(ejFuerza?.series) ? ejFuerza.series : [];

    let todoCorrecto =
      sesion?.id === sesionId &&
      seriesCore.length === data.seriesPorAlumno &&
      seriesFuerza.length === data.seriesPorAlumno;

    if (todoCorrecto) {
      for (let n = 1; n <= data.seriesPorAlumno; n++) {
        const sCore = seriesCore.filter((s) => s.numeroSerie === n);
        const sFuerza = seriesFuerza.filter((s) => s.numeroSerie === n);

        if (
          sCore.length !== 1 ||
          Number(sCore[0].peso) !== pesoEsperadoCore(alumnoIdx, n) ||
          Number(sCore[0].repeticiones) !== repsEsperadasCore(alumnoIdx, n)
        ) {
          todoCorrecto = false;
          console.log(
            `PERDIDA/CORRUPCION CORE alumnoId=${alumnoId} serie=${n}: encontrado=${JSON.stringify(sCore)}`,
          );
          break;
        }

        if (
          sFuerza.length !== 1 ||
          Number(sFuerza[0].peso) !== pesoEsperadoFuerza(alumnoIdx, n) ||
          Number(sFuerza[0].repeticiones) !== repsEsperadasFuerza(alumnoIdx, n)
        ) {
          todoCorrecto = false;
          console.log(
            `PERDIDA/CORRUPCION FUERZA alumnoId=${alumnoId} serie=${n}: encontrado=${JSON.stringify(sFuerza)}`,
          );
          break;
        }
      }
    } else {
      console.log(
        `INTEGRIDAD FALLIDA alumnoId=${alumnoId} sesionId=${sesionId}: core=${seriesCore.length}/${data.seriesPorAlumno}, fuerza=${seriesFuerza.length}/${data.seriesPorAlumno}`,
      );
    }

    integridadBdOk.add(todoCorrecto ? 1 : 0);
    check(res, {
      'CP-EST-04: integridad completa en BD sin pérdida ni duplicación de series': () => todoCorrecto,
    });

    if (todoCorrecto) alumnosConIntegridad += 1;
  }

  console.log(
    `CP-EST-04 integridad BD verificada: ${alumnosConIntegridad}/${data.sesiones.length} alumnos conservaron 100% de sus ${data.seriesPorAlumno} series.`,
  );

  if (__ENV.CLEANUP === 'true') {
    for (const s of data.sesiones) {
      http.patch(`${BASE_URL}/planes-entrenamiento/${s.planId}/inactivar`);
      http.del(`${BASE_URL}/alumnos/${s.alumnoId}`);
    }
  }
}
