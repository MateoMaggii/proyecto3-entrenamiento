import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, JoinColumn } from 'typeorm';
import { EjercicioSesionOrmEntity } from './ejercicio-sesion.orm-entity';

@Entity('series_ejercicio')
export class SerieEjercicioOrmEntity {
  @PrimaryGeneratedColumn() 
  id!: number;

  @Column('int', { name: 'numero_serie' }) 
  numeroSerie!: number;

  @Column('decimal', { precision: 10, scale: 2 }) 
  peso!: number;

  @Column('int') 
  repeticiones!: number;

  @ManyToOne(() => EjercicioSesionOrmEntity, (e) => e.series, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ejercicio_sesion_id' })
  ejercicio!: EjercicioSesionOrmEntity;

  @Column('int', { name: 'ejercicio_sesion_id' }) ejercicioSesionId!: number;
}