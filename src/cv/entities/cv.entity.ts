import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class Cv {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  job: string;

  @Column()
  ownerId: string;
}
