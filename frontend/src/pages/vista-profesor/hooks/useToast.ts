import { useEffect, useRef, useState } from 'react'

export function useToast(duracionMs = 3500) {
  const [mensaje, setMensaje] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const mostrar = (texto: string) => {
    if (timer.current) clearTimeout(timer.current)
    setMensaje(texto)
    timer.current = setTimeout(() => setMensaje(null), duracionMs)
  }

  // limpia el timer si el componente se desmonta
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  return { mensaje, mostrar }
}