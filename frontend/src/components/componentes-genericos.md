# Componentes genéricos: qué usar al armar tu página

Están en `src/components/<Nombre>/`. No saben nada de alumnos, rutinas ni ejercicios: reciben textos y callbacks desde tu página.

```tsx
import { Button } from '../../components/Button/Button'; // import por ruta, con nombre
```

Reglas para toda la página: botones con verbos (Guardar, Cancelar, Iniciar, Finalizar, Eliminar), íconos SVG sin emojis, todo con tilde, solo colores de `variables.css` y nada de cálculos ni búsquedas en el frontend.

---

## Si tu página carga datos

Resolvé los cuatro estados en este orden:

```tsx
if (cargando) return <LoadingSpinner mensaje="Cargando alumnos..." />;
if (error) return <ErrorMessage mensaje="Revisá tu conexión e intentá de nuevo." onReintentar={recargar} />;
if (alumnos.length === 0) return <EmptyState titulo="Todavía no hay alumnos" accion={<Button>Agregar</Button>} />;
// ...y recién acá, la lista
```

### LoadingSpinner: mientras llega la respuesta
```tsx
<LoadingSpinner
  mensaje="Cargando rutinas..."  // qué se está cargando
  tamano={32}                    // opcional, en px
/>
```
Es para cargar una pantalla o sección. Para guardar o eliminar, usá `cargando` en el botón.

### ErrorMessage: si falló la carga
```tsx
<ErrorMessage
  titulo="No se pudieron cargar las rutinas"   // qué falló (opcional)
  mensaje="Revisá tu conexión e intentá de nuevo."  // cómo solucionarlo
  onReintentar={recargar}                      // opcional: si no lo pasás, no hay botón
  textoReintentar="Reintentar"                 // opcional
/>
```
Sin disculpas. Los errores de un campo no van acá, van en el `error` del campo.

### EmptyState: si no hay datos
```tsx
<EmptyState
  titulo="Todavía no hay ejercicios"      // qué está vacío
  descripcion="Agregá el primero."        // opcional: qué puede hacer la persona
  accion={<Button>Agregar</Button>}       // opcional: el botón lo elegís vos
  icono={<OtroSvg />}                     // opcional: por defecto una pesa; null la oculta
/>
```
Solo para "no hay datos", no para cargando ni errores. Poné `accion` solo si el usuario puede hacer algo: al profesor le sirve "Agregar", a un alumno que no crea nada, no.

### Pagination: si la lista tiene muchas páginas
```tsx
<Pagination
  pagina={pagina}                  // página actual, empieza en 1
  totalPaginas={totalPaginas}      // lo devuelve el backend
  onCambiarPagina={setPagina}      // recibe el número nuevo
/>
```
Con 1 página o menos no se muestra. Al cambiar de página, tu página vuelve a pedir los datos al endpoint (el componente no trae nada). Si hay filtros, volvé a `pagina = 1` cuando cambien.

---

## Si tu página tiene un formulario

```tsx
<Input
  label="Nombre"                                   // obligatorio, no uses solo placeholder
  value={nombre}
  onChange={(e) => setNombre(e.target.value)}
  error={errores.nombre}                           // texto debajo del campo, opcional
/>

<Select
  label="Objetivo"
  opciones={objetivos}                             // [{ valor: 1, etiqueta: 'Fuerza' }, ...] desde el backend
  placeholder="Seleccioná un objetivo"             // opcional
  value={objetivo}
  onChange={(e) => setObjetivo(e.target.value)}    // llega como texto: convertilo si tu id es número
  error={errores.objetivo}
/>

<Textarea label="Observaciones" rows={4} />        // se importa como Textarea (la carpeta es TextArea)
```
Los tres aceptan las props nativas (`value`, `onChange`, `disabled`, `placeholder`, etc.) y `ref`.

### Button: para cualquier acción
```tsx
<Button
  variante="primario"   // primario | secundario | confirmar | cancelar | eliminar
  type="submit"         // por defecto es "button"; en formularios, el de enviar lleva "submit"
  cargando={guardando}  // deshabilita y evita el doble clic
  icono={<IconoGuardar />}  // opcional, SVG
>
  Guardar
</Button>
```
Un solo `primario` por pantalla. `eliminar` solo para acciones destructivas, siempre con `ConfirmDialog`.

---

## Si tu página necesita un diálogo

### ConfirmDialog: preguntar antes de una acción importante
```tsx
<ConfirmDialog
  abierto={!!rutinaAEliminar}                       // lo controla tu página
  titulo="¿Eliminar la rutina?"
  mensaje="Los alumnos que la tengan asignada la perderán."  // la consecuencia, no repitas el título
  textoConfirmar="Eliminar"                         // nombrá la acción, nunca "Aceptar"
  textoCancelar="Cancelar"                          // opcional
  variante="eliminar"                               // confirmar | eliminar
  cargando={eliminando}                             // bloquea los botones mientras se procesa
  onConfirmar={eliminar}
  onCancelar={() => setRutinaAEliminar(null)}
/>
```
Usalo para algo irreversible (eliminar, finalizar una sesión). No se cierra solo: cerralo vos cuando termine la acción.

### Modal: para contenido propio (un formulario, un detalle)
```tsx
<Modal
  abierto={abierto}
  titulo="Editar ejercicio"
  onCerrar={() => setAbierto(false)}   // se dispara con la X, clic afuera y Escape
  pie={<>
    <Button variante="cancelar" onClick={cerrar}>Cancelar</Button>
    <Button onClick={guardar}>Guardar</Button>
  </>}
>
  {/* contenido */}
</Modal>
```
En el pie va primero el botón de cancelar y después el de la acción. Si el modal tiene un formulario, pensá qué pasa si lo cierran con un clic afuera.

---

## Si querés mostrar un estado o categoría

### Badge
```tsx
<Badge
  variante="exito"   // neutral | exito | error
  tamano="chico"     // chico | normal (opcional)
>
  Activo
</Badge>
```
El significado lo decide tu página (qué estado es "éxito"); el componente solo pinta. Texto corto. No hay variante de advertencia porque no existe en la paleta.
