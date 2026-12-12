import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, ValidateNested } from 'class-validator';
import { CrearItemRutinaDto } from './crear-item-rutina.dto';

export class CrearRutinaDto {
  @IsArray()
  @ArrayMinSize(1, { message: 'La rutina debe tener al menos un ítem.' })
  @ValidateNested({ each: true })
  @Type(() => CrearItemRutinaDto)
  items!: CrearItemRutinaDto[];
}