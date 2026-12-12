// pages/vista-prueba/VistaPrueba.tsx
import { useState } from 'react';
import { Button } from './components/Button/Button';
import { Input } from './components/Input/Input';
import { LoadingSpinner } from './components/LoadingSpinner/LoadingSpinner';
import { Modal } from './components/Modal/Modal';
import { Select } from './components/Select/Select';
import { Textarea } from './components/TextArea/TextArea';
import { EmptyState } from './components/EmptyState/EmptyState';
import { ErrorMessage } from './components/ErrorMessage/ErrorMessage';
import { Badge } from './components/Badge/Badge';
import { ConfirmDialog } from './components/ConfirmDialog/ConfirmDialog';
import { Pagination } from './components/Pagination/Pagination';
import { BusinessRuleAlert } from './components/BusinessRuleAlert/businessRuleAlert';

// Pantalla temporal para probar componentes. Borrar antes de producción.
export default function VistaPrueba() {
  const [abierto, setAbierto] = useState(false);
  const [confirmAbierto, setConfirmAbierto] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [infoVisible, setInfoVisible] = useState(true);

  return (
    <main
      style={{
        maxWidth: 900,
        margin: '0 auto',
        padding: 24,
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
      }}
    >
      <header style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div
          style={{
            background: 'var(--color-gris-oscuro)',
            borderRadius: 12,
            padding: 12,
            color: 'var(--color-verde-neon)',
            display: 'flex',
          }}
        >
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 3h6" />
            <path d="M10 3v6.5L4.5 19a2 2 0 0 0 1.7 3h11.6a2 2 0 0 0 1.7-3L14 9.5V3" />
            <path d="M7.5 15h9" />
          </svg>
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: '2rem' }}>Vista de prueba</h1>
          <p style={{ margin: 0, color: 'var(--color-gris-verdoso)' }}>
            Probá los componentes compartidos en un solo lugar.
          </p>
        </div>
      </header>

      {/* Agregá acá los componentes que quieras probar */}
      <Input label="Nombre" placeholder="Ingresá un nombre" />
      <Input label="Con error" error="Este campo es obligatorio." />
      <Select
        label="Objetivo"
        opciones={[
          { valor: 1, etiqueta: 'Fuerza' },
          { valor: 2, etiqueta: 'Hipertrofia' },
        ]}
      />
      <Textarea label="Observaciones" />
      <LoadingSpinner mensaje="Cargando..." />

      <div>
        <Button onClick={() => setAbierto(true)}>Abrir modal</Button>
      </div>
      <Modal
        abierto={abierto}
        titulo="Eliminar alumno"
        onCerrar={() => setAbierto(false)}
        pie={
          <>
            <Button variante="cancelar" onClick={() => setAbierto(false)}>
              Cancelar
            </Button>
            <Button variante="eliminar" onClick={() => setAbierto(false)}>
              Eliminar
            </Button>
          </>
        }
      >
        ¿Seguro que querés eliminar este alumno?
      </Modal>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        <Button variante="primario">Guardar</Button>
        <Button variante="secundario">Editar</Button>
        <Button variante="confirmar">Confirmar</Button>
        <Button variante="cancelar">Cancelar</Button>
        <Button variante="eliminar">Eliminar</Button>
        <Button variante="primario" disabled>Deshabilitado</Button>
        <Button variante="primario" cargando>Guardando</Button>
        <Button
            variante="primario"
            icono={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
            </svg>
            }
        >
            Agregar
        </Button>
        </div>
       <EmptyState
        titulo="Todavía no hay elementos"
        descripcion="Cuando agregues el primero, lo vas a ver en esta lista."
        accion={<Button variante="primario">Agregar</Button>}
      />

      <ErrorMessage
        titulo="No se pudieron cargar los datos"
        mensaje="Revisá tu conexión e intentá de nuevo."
        onReintentar={() => alert('Reintentando...')}
      />

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        <Badge>Neutral</Badge>
        <Badge variante="exito">Activo</Badge>
        <Badge variante="error">Vencido</Badge>
        <Badge variante="exito" tamano="chico">Chico</Badge>
      </div>
     <div>
        <Button variante="eliminar" onClick={() => setConfirmAbierto(true)}>
          Probar confirmación
        </Button>
      </div>
      <ConfirmDialog
        abierto={confirmAbierto}
        titulo="¿Eliminar la rutina?"
        mensaje="Los alumnos que la tengan asignada la perderán."
        textoConfirmar="Eliminar"
        variante="eliminar"
        onConfirmar={() => setConfirmAbierto(false)}
        onCancelar={() => setConfirmAbierto(false)}
      />

      <BusinessRuleAlert
        titulo="Ya existe un ejercicio con ese nombre"
        mensaje="Elegí otro nombre o modificá el ejercicio existente."
      />

      {infoVisible && (
        <BusinessRuleAlert
          variante="informacion"
          mensaje="Este ejercicio está asignado a 3 rutinas."
          onCerrar={() => setInfoVisible(false)}
        />
      )}


      <Pagination pagina={pagina} totalPaginas={10} onCambiarPagina={setPagina} />

    </main>
  );
}