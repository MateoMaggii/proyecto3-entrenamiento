import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SeedService } from './shared/infrastructure/database/seed.service';

async function bootstrap() {
  console.log('🌱 Iniciando el proceso de Seed...');

  // Levantamos la app sin el servidor HTTP (solo la base de datos)
  const app = await NestFactory.createApplicationContext(AppModule);
  
  const seeder = app.get(SeedService);

  try {
    await seeder.ejecutarSeed();
    console.log('✅ Seed completado con éxito.');
  } catch (error) {
    console.error('❌ Error en el Seed:', error);
  } finally {
    await app.close();
    process.exit(0);
  }
}

bootstrap();