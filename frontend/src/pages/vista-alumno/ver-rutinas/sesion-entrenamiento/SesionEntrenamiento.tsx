import { useNavigate, useParams } from "react-router-dom";
import BotonVolver from "../components-comunes/BotonVolver";
import { LoadingSpinner } from "../../../../components/LoadingSpinner/LoadingSpinner";
import { ErrorMessage } from "../../../../components/ErrorMessage/ErrorMessage";
import { useCargaSesion } from "./hooks/useCargaSesion";
import SesionEnCurso from "./SesionEnCurso";
import "./SesionEntrenamiento.css";
import { BusinessRuleAlert } from "../../../../components/BusinessRuleAlert/businessRuleAlert";
import { Button } from "../../../../components/Button/Button";
import { useAuth } from "../../../../context/AuthContext";
import { RUTAS_ALUMNO } from "../../constants/rutas";



// Carga la sesión y, cuando está lista, muestra la sesión en curso
export default function SesionEntrenamiento() {
  const navigate = useNavigate();
  const { id: planId, idRutina } = useParams<{ id: string; idRutina: string }>();
  const { usuario } = useAuth();
  const { cargando, datos, error, mensajeError, rutinaEnCurso, reintentar } =
    useCargaSesion(idRutina, usuario!.id);

const irADetalle = () =>
  navigate(RUTAS_ALUMNO.detalleRutina(planId || 1, idRutina!));
const irARutinas = () => navigate(RUTAS_ALUMNO.rutinas(planId || 1));
const continuarSesionEnCurso = () =>
  navigate(RUTAS_ALUMNO.sesion(planId || 1, rutinaEnCurso!));
  if (datos) {
    return (
      <SesionEnCurso
        key={datos.sesionId}
        datos={datos}
        onIrADetalle={irADetalle}
        onIrARutinas={irARutinas}
      />
    );
  }

  return (
    <main className="detalle-rutina">
      <div className="detalle-rutina__container">
        <BotonVolver onClick={irADetalle} ariaLabel="Volver al detalle de la rutina" />

        {cargando && <LoadingSpinner mensaje="Cargando sesión de entrenamiento..." />}

        {error && rutinaEnCurso && (
          <BusinessRuleAlert
            titulo="Tenés otra sesión en curso"
            mensaje={
              <>
                <p>{mensajeError}</p>
                <Button onClick={continuarSesionEnCurso}>Continuar sesión en curso</Button>
              </>
            }
          />
        )}

        {error && !rutinaEnCurso && (
          <ErrorMessage
            titulo="No se pudo iniciar la sesión"
            mensaje={mensajeError ?? "Revisá tu conexión e intentá de nuevo."}
            onReintentar={reintentar}
          />
        )}
      </div>
    </main>
  );
}