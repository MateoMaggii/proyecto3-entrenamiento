export interface EjercicioSesionResponse {
  id: number;
  ejercicioId: number;
  nombre: string;
  tipo: string;
  orden: number;
  seriesPlanificadas: number;
  pesoAnterior: number | null;
  completado: boolean;
  series: { numeroSerie: number; peso: number; repeticiones: number }[];
}

export class SesionResponse {
  constructor(
    public readonly id: number,
    public readonly alumnoId: number,
    public readonly planId: number,
    public readonly rutinaId: number,
    public readonly rutinaNumero: number,
    public readonly semana: number,
    public readonly estado: string,
    public readonly fechaInicio: Date,
    public readonly fechaFin: Date | null,
    public readonly ejercicios: EjercicioSesionResponse[],
    public readonly bloqueCalentamientoCompletado: boolean,
    public readonly bloqueCardioCompletado: boolean | null,
    public readonly bloqueEstiramientoCompletado: boolean | null,
  ) {}
}