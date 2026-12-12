import type { Alumno } from '../../components-comunes/types';
import { Modal } from '../../../../../components/Modal/Modal';
import { Badge } from '../../../../../components/Badge/Badge';
import { DatoDetalle } from '../components/DatoDetalle';
import '../components/detalle-alumno.css';

interface Props {
  alumno: Alumno | null;
  onCerrar: () => void;
}

export const DetalleAlumnoModal = ({ alumno, onCerrar }: Props) => {
  if (!alumno) return null;

  return (
    <Modal 
      abierto={!!alumno} 
      titulo="Perfil del Alumno" 
      onCerrar={onCerrar}
    >
      <div className="detalle-alumno">
        
        {/* Cabecera con Nombre y Estado */}
        <div className="detalle-alumno__cabecera">
          <h2 className="detalle-alumno__nombre">
            {alumno.nombre} {alumno.apellido}
          </h2>
          <Badge variante={alumno.estado === 'ACTIVO' ? 'exito' : 'neutral'}>
            {alumno.estado || 'ACTIVO'}
          </Badge>
        </div>

        {/* Datos Personales usando DatoDetalle */}
        <div className="detalle-alumno__grid">
          <DatoDetalle etiqueta="DNI">{alumno.dni}</DatoDetalle>
          <DatoDetalle etiqueta="Teléfono">{alumno.telefono || '-'}</DatoDetalle>
          <div className="detalle-alumno__grid-completo">
            <DatoDetalle etiqueta="Correo Electrónico">{alumno.correo}</DatoDetalle>
          </div>
        </div>

        {/* Objetivos */}
        <div className="detalle-alumno__objetivos-seccion">
          <p className="detalle-alumno__etiqueta-seccion">Objetivos del Alumno</p>
          <div className="detalle-alumno__lista-objetivos">
            {alumno.objetivos && alumno.objetivos.length > 0 ? (
              alumno.objetivos.map((objetivo, index) => (
                <Badge key={index} variante="neutral" tamano="normal">
                  {objetivo}
                </Badge>
              ))
            ) : (
              <p className="detalle-alumno__vacio">
                No hay objetivos registrados.
              </p>
            )}
          </div>
        </div>

      </div>
    </Modal>
  );
};