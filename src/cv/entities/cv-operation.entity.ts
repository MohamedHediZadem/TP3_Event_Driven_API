import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity()
export class CvOperation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  cvId: number;

  @Column()
  type: string; // CREATE, UPDATE, DELETE

  @Column()
  userId: string; // Who performed the operation

  @CreateDateColumn()
  createdAt: Date;

  @Column({ type: 'simple-json', nullable: true })
  details: any; // Additional information about the operation
}
