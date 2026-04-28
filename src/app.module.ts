import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CvModule } from './cv/cv.module';
import { ChatModule } from './chat/chat.module';
import { WebhookModule } from './webhook/webhook.module';
import { Cv } from './cv/entities/cv.entity';
import { CvOperation } from './cv/entities/cv-operation.entity';
import { WebhookSubscription } from './webhook/entities/webhook.entity';

@Module({
  imports: [
    // Database setup
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'tp3-dev.db',
      entities: [Cv, CvOperation, WebhookSubscription],
      synchronize: true, // Auto create tables for dev
    }),
    // Event Emitter setup
    EventEmitterModule.forRoot(),
    
    // Feature Modules
    CvModule,
    ChatModule,
    WebhookModule,
  ],
})
export class AppModule {}
