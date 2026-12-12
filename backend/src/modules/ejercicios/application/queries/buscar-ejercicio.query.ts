import { TipoEjercicio } from '../../../../shared/domain/enums/tipo-ejercicio.enum';
import { GrupoMuscular } from '../../../../shared/domain/enums/grupo-muscular.enum';
import { PAGINA_POR_DEFECTO, LIMITE_POR_DEFECTO } from 'src/shared/application/helpers/Paginacion.constats';

export class BuscarEjercicioQuery {
  constructor(
    public readonly termino?: string,
    public readonly tipoEjercicio?: TipoEjercicio,
    public readonly grupoMuscular?: GrupoMuscular,
    public readonly pagina: number = PAGINA_POR_DEFECTO,
    public readonly limite: number = LIMITE_POR_DEFECTO,
  ) {}
}
