import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { CvModule } from './cv/cv.module';
import { ChatModule } from './chat/chat.module';
import { WebhookModule } from './webhook/webhook.module';
import { Cv } from './cv/entities/cv.entity';
import { CvOperation } from './cv/entities/cv-operation.entity';
import { WebhookSubscription } from './webhook/entities/webhook.entity';

@Module({
  imports: [
    // Serve static files (Test Frontend)
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'public'),
    }),
    // Database setup
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'tp3-dev.db',
      entities: [Cv, CvOperation, WebhookSubscription],
      synchronize: true, // Auto create tables for dev
    }),
    // Event Emitter setup
    EventEmitterModule.forRoot({
      wildcard: true,
      delimiter: '.',
    }),
    
    // Feature Modules
    CvModule,
    ChatModule,
    WebhookModule,
  ],
})
export class AppModule {}
