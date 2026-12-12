export class AlumnoConPlanResponse {
  constructor(
    public readonly id: number,
    public readonly nombreCompleto: string,
    public readonly dni: string,
    public readonly objetivo: string,      
    public readonly tienePlanActivo: boolean,
    public readonly numeroPlan: number | null, 
    public readonly fechaVencimiento: string | null, 
  ) {}
}