import { ApiService } from '../../../../api/ApiService'
import type { AlumnoData } from '../components/alumnosCard'

interface AlumnoConPlan {
  id: number
  nombreCompleto: string
  dni: string
  objetivo: string
  tienePlanActivo: boolean
  numeroPlan: number | null
  fechaVencimiento: string | null
}

// "GANANCIA_MUSCULAR" -> "Ganancia muscular"
const formatearObjetivo = (texto: string) =>
  texto.charAt(0) + texto.slice(1).toLowerCase().replaceAll('_', ' ')

export const dashboardApi = {
  getAlumnos: async (): Promise<AlumnoData[]> => {
    const datos: AlumnoConPlan[] = await ApiService.get('/planes-entrenamiento/alumnos')

    return datos.map((a) => ({
      id: String(a.id),
      nombre: a.nombreCompleto,
      apellido: '',
      dni: a.dni,
      objetivo: formatearObjetivo(a.objetivo),
      planActivo: a.tienePlanActivo,
      nombrePlan: a.numeroPlan ? `Plan N° ${a.numeroPlan}` : undefined,
      fechaFinPlan: a.fechaVencimiento
        ? new Date(a.fechaVencimiento).toLocaleDateString('es-AR', { timeZone: 'UTC' })
        : undefined,
    }))
  },
}