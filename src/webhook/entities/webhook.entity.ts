import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class WebhookSubscription {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  url: string; // The URL to send the payload to

  @Column()
  eventType: string; // e.g. 'cv.created'
}
