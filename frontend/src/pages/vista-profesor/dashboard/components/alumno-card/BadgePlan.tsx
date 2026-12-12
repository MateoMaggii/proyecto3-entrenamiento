import React from 'react'

interface Props {
  activo: boolean
}

const BadgePlan: React.FC<Props> = ({ activo }) => (
  <span className={activo ? 'badge-plan badge-plan--activo' : 'badge-plan badge-plan--sin-plan'}>
    {activo ? 'PLAN ACTIVO' : 'SIN PLAN'}
  </span>
)

export default BadgePlan