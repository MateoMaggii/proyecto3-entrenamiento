import { Inject, Injectable } from '@nestjs/common';
import { type EjercicioFinder } from '../../finders/ejercicio.finder';

@Injectable()
export class VerificarEjercicioActivoUseCase {
  constructor(
    private readonly finder: EjercicioFinder,
  ) {}

  // Devuelve el ID del ejercicio si está activo, o null si está de baja
  async execute(ejercicioId: number): Promise<boolean> {
    const ejercicio = await this.finder.obtenerPorIdOrThrow(ejercicioId);
    return ejercicio.estaActivo; // El Finder sí trae la entidad completa
  }
}