import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InactivarPlanesVencidosUseCase } from '../../application/use-cases/inactivar-planes-vencidos/inactivar-planes-vencidos.use-case';

@Injectable()
export class InactivarPlanesCron {
  private readonly logger = new Logger(InactivarPlanesCron.name);

  constructor(
    private readonly inactivarUseCase: InactivarPlanesVencidosUseCase,
  ) {}

  // Se ejecuta todos los días a las 00:00 (o podés usar CronExpression.EVERY_HOUR)
  @Cron(CronExpression.EVERY_HOUR) 
  async handleCron() {
    this.logger.log('Buscando planes vencidos para inactivar...');
    
    const cantidad = await this.inactivarUseCase.execute();
    
    if (cantidad > 0) {
      this.logger.log(`Se inactivaron ${cantidad} planes vencidos.`);
    }
  }
}