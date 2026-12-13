import type { ReactNode } from 'react'

interface Props {
  activo: boolean
  destacado?: boolean
  noWrap?: boolean
  onClick: () => void
  children: ReactNode
}

export default function NavTabBtn({ activo, destacado = false, noWrap = false, onClick, children }: Props) {
  const clases = [
    'nav-tab-btn',
    activo && 'active',
    destacado && 'nav-tab-btn--destacado',
    noWrap && 'nav-tab-btn--nowrap',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button type="button" className={clases} onClick={onClick}>
      {children}
    </button>
  )
}