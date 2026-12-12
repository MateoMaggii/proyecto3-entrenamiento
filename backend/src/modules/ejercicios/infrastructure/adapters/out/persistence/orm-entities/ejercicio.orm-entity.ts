import { Column, CreateDateColumn, DeleteDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity('ejercicios')
export class EjercicioOrmEntity {
  @PrimaryGeneratedColumn('increment')
  id!: number;

  @Column('varchar', { length: 150, unique: true })
  nombre!: string;

  @Column('varchar', { length: 50, name: 'tipo_ejercicio' })
  tipoEjercicio!: string;

  @Column('simple-json', { name: 'grupos_musculares' })
  gruposMusculares!: string[];

  @Column('text', { nullable: true })
  observacion!: string | null;

  @Column({ name: 'imagen_url', type: 'mediumtext', nullable: true }) 
  imagenUrl!: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', nullable: true })
  updatedAt!: Date | null;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt!: Date | null;
}
