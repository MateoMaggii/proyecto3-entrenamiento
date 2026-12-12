import React from 'react'
import { IconoLlama } from './iconosQuickActions'

interface Props {
  texto: string
}

const QuickActionsTitulo: React.FC<Props> = ({ texto }) => (
  <div className="quick-actions__titulo">
    <IconoLlama />
    <span>{texto}</span>
  </div>
)

export default QuickActionsTitulo