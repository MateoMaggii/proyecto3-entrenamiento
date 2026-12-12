import { Injectable } from '@nestjs/common';
import { GeneradorId } from '../../application/ports/generador-id.port';

@Injectable()
export class GeneradorIdNumericoAdapter implements GeneradorId {
  private contador = 0;

  generar(): number {
    return ++this.contador;
  }
}