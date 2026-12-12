import { PaginaConsulta } from '../../consulta-comun/PaginaConsulta';
import { ResultadoConsulta } from '../../consulta-comun/ResultadoConsulta';
import { useConsultarAlumnos } from './hooks/useConsultarAlumnos';
import { FiltrosAlumnos } from './components/FiltrosAlumnos';
import { TablaAlumnos } from './components/TablaAlumnos';

// 👇 NUEVO: Importamos el Modal
import { DetalleAlumnoModal } from './components/DetalleAlumnoModal';



export const ConsultarAlumnos = () => {
  const consulta = useConsultarAlumnos();



  return (
    <PaginaConsulta
      titulo="Consultar Alumnos"
      subtitulo="Busca y filtra por los alumnos registrados en el gimnasio."
    >
      <FiltrosAlumnos
        termino={consulta.termino}
        estado={consulta.estado}
        onCambiarTermino={consulta.setTermino}
        onCambiarEstado={consulta.setEstado}
        onBuscar={consulta.buscar}
      />

      <ResultadoConsulta
        cargando={consulta.cargando}
        error={consulta.error}
        vacio={consulta.alumnos.length === 0}
        tituloVacio="No se encontraron alumnos."
        onReintentar={consulta.cargar}
      >
        <TablaAlumnos alumnos={consulta.alumnos} onVerPerfil={consulta.verDetalle} />
      </ResultadoConsulta>
      
      {consulta.detalle && (
        <DetalleAlumnoModal alumno={consulta.detalle} onCerrar={consulta.cerrarDetalle} />
      )}
    </PaginaConsulta>
  );
};