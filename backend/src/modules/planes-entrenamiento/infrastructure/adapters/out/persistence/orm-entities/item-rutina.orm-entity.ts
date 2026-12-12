import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, JoinColumn } from 'typeorm';
import { RutinaOrmEntity } from './rutina.orm-entity';

@Entity('items_rutina')
export class ItemRutinaOrmEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('int', { name: 'ejercicio_id' })
  ejercicioId!: number;

  @Column('varchar', { length: 50 })
  tipo!: string;

  @Column('decimal', { precision: 10, scale: 2, nullable: true, name: 'peso_inicial' })
  pesoInicial!: number | null;

  @Column('text', { nullable: true })
  observacion!: string | null;

  @Column('int')
  orden!: number;

  @ManyToOne(() => RutinaOrmEntity, (r) => r.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'rutina_id' })
  rutina!: RutinaOrmEntity;

  @Column('int', { name: 'rutina_id' })
  rutinaId!: number;

  @Column('int', { nullable: true })
  series!: number | null;

  @Column('int', { nullable: true })
  repeticiones!: number | null;
}