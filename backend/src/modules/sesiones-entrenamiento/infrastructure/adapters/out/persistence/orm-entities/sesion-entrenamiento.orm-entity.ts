import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { EjercicioSesionOrmEntity } from './ejercicio-sesion.orm-entity';

@Entity('sesiones_entrenamiento')
export class SesionOrmEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('int', { name: 'alumno_id' }) 
  alumnoId!: number;

  @Column('int', { name: 'plan_id' }) 
  planId!: number;

  @Column('int', { name: 'rutina_id' }) 
  rutinaId!: number;

  @Column('int', { name: 'rutina_numero' }) 
  rutinaNumero!: number;

  @Column('int') 
  semana!: number;

  @Column('varchar', { length: 20 }) 
  estado!: string;

  @Column('datetime', { name: 'fecha_inicio' }) 
  fechaInicio!: Date;
  
  @Column('datetime', { name: 'fecha_fin', nullable: true }) 
  fechaFin!: Date | null;

  @Column('boolean', { name: 'bloque_calentamiento_completado', default: false }) 
  bloqueCalentamientoCompletado!: boolean;

  @Column('boolean', { name: 'bloque_cardio_completado', nullable: true }) 
  bloqueCardioCompletado!: boolean | null;

  @Column('boolean', { name: 'bloque_estiramiento_completado', nullable: true })
  bloqueEstiramientoCompletado!: boolean | null;

  @OneToMany(() => EjercicioSesionOrmEntity, (e) => e.sesion, { cascade: true })
  ejercicios!: EjercicioSesionOrmEntity[];
}