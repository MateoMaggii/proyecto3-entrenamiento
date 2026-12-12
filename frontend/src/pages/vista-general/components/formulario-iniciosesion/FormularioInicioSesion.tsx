import { useState, type FormEvent } from "react";
import { ValidationError } from 'yup';
import "./FormularioInicioSesion.css";
import  { Button } from "../../../../components/Button/Button";
import { LoadingSpinner } from "../../../../components/LoadingSpinner/LoadingSpinner";
import { loginSchema } from "../../validations/loginSchema";

interface FormularioInicioSesionProps {
  onSubmit: (correo: string, contrasenia: string) => void | Promise<void>;
  cargando?: boolean;
  error?: string;
}

const IconoUsuario = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="8" r="4" />
    <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
  </svg>
);

const IconoCandado = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const IconoMostrar = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const IconoOcultar = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m3 3 18 18" />
    <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
    <path d="M9.9 5.2A11 11 0 0 1 12 5c6.5 0 10 7 10 7a13 13 0 0 1-3 3.8" />
    <path d="M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7a10 10 0 0 0 3-.5" />
  </svg>
);

export default function FormularioInicioSesion({
  onSubmit,
  cargando = false,
  error,
}: FormularioInicioSesionProps) {
  const [correo, setCorreo] = useState("");
  const [contrasenia, setContrasenia] = useState("");
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [errores, setErrores] = useState<{ correo?: string; contrasenia?: string }>({});

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrores({}); 

    try {
      await loginSchema.validate({ correo, contrasenia }, { abortEarly: false });
      await onSubmit(correo.trim(), contrasenia);
    } catch (err) {
      if (err instanceof ValidationError) {
        console.log("Errores de Yup:", err.errors);
        const newErrores: { correo?: string; contrasenia?: string } = {};
        err.inner.forEach((error) => {
          if (error.path) {
            newErrores[error.path as 'correo' | 'contrasenia'] = error.message;
          }
        });
        setErrores(newErrores);
      }
    }
  };

  const handleCorreoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCorreo(e.target.value);
    if (errores.correo) setErrores(prev => ({ ...prev, correo: undefined }));
  };

  const handleContraseniaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setContrasenia(e.target.value);
    if (errores.contrasenia) setErrores(prev => ({ ...prev, contrasenia: undefined }));
  };


  return (
    <section className="formulario-login">
      <header className="formulario-login__header">
        <div className="formulario-login__icono">
          <IconoUsuario />
        </div>

        <h1 className="formulario-login__titulo">
          ¡Bienvenido a TejoGYM!
        </h1>

        <p className="formulario-login__subtitulo">
          Ingresá tus credenciales para acceder a tu cuenta y continuar
          con tu entrenamiento.
        </p>
      </header>

      <form
        className="formulario-login__form"
        onSubmit={handleSubmit} noValidate
      >
        <div className="formulario-login__campo">
          <label htmlFor="correo">
            Correo electrónico
          </label>
          
          <div className={`formulario-login__input-contenedor ${errores.correo ? 'error' : ''}`}>
            <span className="formulario-login__input-icono">
              <IconoUsuario />
            </span>

            <input
              id="correo"
              name="correo"
              type="email"
              placeholder="Ingresá tu correo electrónico"
              value={correo}
              onChange={handleCorreoChange}
              autoComplete="username"
              required
              disabled={cargando}
            />
          </div>
           {errores.correo && (
            <span style={{ color: 'var(--color-rojo-bordo)', fontSize: '0.8rem', marginTop: '0.3rem', display: 'block' }}>
              {errores.correo}
            </span>
          )}
        </div>

        <div className="formulario-login__campo">
          <label htmlFor="contrasenia">
            Contraseña
          </label>

          <div className={`formulario-login__input-contenedor ${errores.contrasenia ? 'error' : ''}`}>
            <span className="formulario-login__input-icono">
              <IconoCandado />
            </span>

            <input
              id="contrasenia"
              name="contrasenia"
              type={mostrarContrasena ? "text" : "password"}
              placeholder="Ingresá tu contraseña"
              value={contrasenia}
              onChange={handleContraseniaChange}
              autoComplete="current-password"
              required
              disabled={cargando}
            />

            <button
              type="button"
              className="formulario-login__mostrar-contrasena"
              onClick={() => setMostrarContrasena(!mostrarContrasena)}
              aria-label={
                mostrarContrasena
                  ? "Ocultar contraseña"
                  : "Mostrar contraseña"
              }
              aria-pressed={mostrarContrasena}
              disabled={cargando}
            >
              {mostrarContrasena ? <IconoOcultar /> : <IconoMostrar />}
            </button>
          </div>
          {errores.contrasenia && (
            <span style={{ color: 'var(--color-rojo-bordo)', fontSize: '0.8rem', marginTop: '0.3rem', display: 'block' }}>
              {errores.contrasenia}
            </span>
          )}
        </div>

        {error && (
          <p
            className="formulario-login__error"
            role="alert"
          >
            {error}
          </p>
        )}

        <div className="formulario-login__acciones">
          <Button
            variante="primario"
            type="submit"
            cargando={cargando}
          >
            Iniciar sesión
          </Button>
        </div>

        {cargando && (
          <LoadingSpinner
            tamano={24}
            mensaje="Verificando credenciales..."
          />
        )}
      </form>
    </section>
  );
}
