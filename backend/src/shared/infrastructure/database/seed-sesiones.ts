import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../../app.module';
import { DataSource } from 'typeorm';

async function bootstrap() {
  console.log('🌱 Iniciando Seed de Sesiones Históricas...');
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);

  const alumnoId = 2; // 👈 Asegurate de que este alumno exista
  const planId = 30001;   // 👈 Asegurate de que este plan exista y esté ACTIVO

  // 1. Limpiamos las sesiones anteriores de este alumno
  console.log('Limpiando datos viejos...');
  await dataSource.query(`DELETE FROM series_ejercicio WHERE ejercicio_sesion_id IN (SELECT id FROM ejercicios_sesion WHERE sesion_id IN (SELECT id FROM sesiones_entrenamiento WHERE alumno_id = ?))`, [alumnoId]);
  await dataSource.query(`DELETE FROM ejercicios_sesion WHERE sesion_id IN (SELECT id FROM sesiones_entrenamiento WHERE alumno_id = ?)`, [alumnoId]);
  await dataSource.query(`DELETE FROM sesiones_entrenamiento WHERE alumno_id = ?`, [alumnoId]);

  console.log('Creando 15 sesiones de entrenamiento...');

  for (let i = 0; i < 15; i++) {
    // Fechas retroactivas: la sesión 0 es hoy, la 14 es hace 28 días (cada 2 días)
    const fecha = new Date();
    fecha.setDate(fecha.getDate() - (i * 2));
    const fechaStr = fecha.toISOString().slice(0, 19).replace('T', ' '); // Formato 'YYYY-MM-DD HH:mm:ss'

    const rutinaId = (i % 3) + 1; // Alterna entre rutina 1, 2 y 3
    const semana = Math.floor(i / 4) + 1; // Semanas 1 a 4
    
    // Simulamos que el alumno va ganando fuerza
    const pesoBaseFuerza = 20 + i; 
    const pesoBaseCore = 5 + (i * 0.5); 

    // 2. Insertar la Sesión
    const resultSesion = await dataSource.query(
      `INSERT INTO sesiones_entrenamiento 
      (alumno_id, plan_id, rutina_id, rutina_numero, semana, estado, fecha_inicio, fecha_fin, bloque_calentamiento_completado, bloque_cardio_completado, bloque_estiramiento_completado) 
      VALUES (?, ?, ?, ?, ?, 'FINALIZADA', ?, ?, 1, 1, 1)`,
      [alumnoId, planId, rutinaId, rutinaId, semana, fechaStr, fechaStr]
    );
    const sesionId = resultSesion.insertId;

    // 3. Insertar 2 Ejercicios (Sentadilla y Plancha)
    const ejercicios = [
      { ejercicioId: 1, nombre: 'Sentadilla con barra', tipo: 'FUERZA', pesoBase: pesoBaseFuerza },
      { ejercicioId: 21, nombre: 'Plancha frontal', tipo: 'CORE', pesoBase: pesoBaseCore },
    ];

    for (const ej of ejercicios) {
      const resultEj = await dataSource.query(
        `INSERT INTO ejercicios_sesion 
        (sesion_id, ejercicio_id, nombre, tipo, orden, series_planificadas, repeticiones_planificadas, completado, peso_anterior) 
        VALUES (?, ?, ?, ?, 1, 3, 12, 1, ?)`,
        [sesionId, ej.ejercicioId, ej.nombre, ej.tipo, ej.pesoBase]
      );
      const ejercicioSesionId = resultEj.insertId;

      // 4. Insertar 3 Series por cada Ejercicio
      for (let serieNum = 1; serieNum <= 3; serieNum++) {
        const pesoSerie = ej.pesoBase + (serieNum * 1.5);
        await dataSource.query(
          `INSERT INTO series_ejercicio 
          (ejercicio_sesion_id, numero_serie, peso, repeticiones) 
          VALUES (?, ?, ?, 12)`,
          [ejercicioSesionId, serieNum, pesoSerie]
        );
      }
    }
    
    if (i % 5 === 0) console.log(`   Sesión ${i + 1}/15 creada.`);
  }

  console.log('✅ Seed de 15 Sesiones completado con éxito.');
  await app.close();
  process.exit(0);
}

bootstrap();