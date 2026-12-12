import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import FormularioInicioSesion from "../components/formulario-iniciosesion/FormularioInicioSesion";


export default function InicioSesion() {
  const navigate = useNavigate();
  const { login } = useAuth(); 
  
  const [cargando, setCargando] = useState(false);
  const [errorBackend, setErrorBackend] = useState<string | undefined>();

  const handleInicioSesion = async (correo: string, contrasenia: string) => {
    setErrorBackend(undefined);
    setCargando(true); 

    try {
    
      const usuario = await login(correo, contrasenia);
      
      if (usuario.rol === 'PROFESOR') {
        navigate('/profesor');
      } else {
        navigate('/'); 
      }
    } catch (err: any) {
      setErrorBackend(err.message || "Credenciales incorrectas. Intentá de nuevo.");
    } finally {
      setCargando(false); // Apagamos el spinner
    }
  };

  return (
        <main style={{ width: '100vw', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' , padding: '32px 20px',  boxSizing: 'border-box'}}>
      <FormularioInicioSesion
        onSubmit={handleInicioSesion}
        cargando={cargando}
        error={errorBackend}
      />
    </main>
  );
}