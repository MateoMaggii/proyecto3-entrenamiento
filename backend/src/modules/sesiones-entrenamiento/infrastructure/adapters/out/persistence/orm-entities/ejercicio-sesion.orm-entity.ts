import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn, JoinColumn } from 'typeorm';
import { SesionOrmEntity } from './sesion-entrenamiento.orm-entity';
import { SerieEjercicioOrmEntity } from './serie-ejercicio.orm-entity';

@Entity('ejercicios_sesion')
export class EjercicioSesionOrmEntity {
  @PrimaryGeneratedColumn() 
  id!: number;

  @Column('int', { name: 'ejercicio_id' }) 
  ejercicioId!: number;

  @Column('varchar', { length: 150 }) 
  nombre!: string;

  @Column('varchar', { length: 50 }) 
  tipo!: string;

  @Column('int') 
  orden!: number;

  @Column('int', { name: 'series_planificadas' }) 
  seriesPlanificadas!: number;

  @Column('decimal', { precision: 10, scale: 2, nullable: true, name: 'peso_anterior' }) 
  pesoAnterior!: number | null;

  @Column('boolean', { default: false }) 
  completado!: boolean;

  @ManyToOne(() => SesionOrmEntity, (s) => s.ejercicios, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'sesion_id' })
  sesion!: SesionOrmEntity;

  @Column('int', { name: 'sesion_id' }) 
  sesionId!: number;

  @OneToMany(() => SerieEjercicioOrmEntity, (s) => s.ejercicio, { cascade: true })
  series!: SerieEjercicioOrmEntity[];

  @Column('int', { name: 'repeticiones_planificadas' })
  repeticionesPlanificadas!: number;
}