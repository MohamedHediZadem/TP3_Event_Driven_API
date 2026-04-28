import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CvOperation } from './entities/cv-operation.entity';

// This payload interface ensures we have consistent event data
export interface CvEventPayload {
  cvId: number;
  userId: string;
  type: string;
  details: any;
  ownerId: string;
}

@Injectable()
export class CvListener {
  private readonly logger = new Logger(CvListener.name);

  constructor(
    @InjectRepository(CvOperation)
    private cvOperationRepository: Repository<CvOperation>,
  ) {}

  // Listens to ANY event that starts with cv. (cv.created, cv.updated, cv.deleted)
  @OnEvent('cv.*')
  async handleCvOperationEvent(payload: CvEventPayload) {
    this.logger.log(`Received event: ${payload.type} on CV ${payload.cvId} by user ${payload.userId}`);
    
    // Persist the operation history in the database
    const operation = this.cvOperationRepository.create({
      cvId: payload.cvId,
      type: payload.type,
      userId: payload.userId,
      details: payload.details,
    });

    await this.cvOperationRepository.save(operation);
    this.logger.log(`Operation successfully persisted in DB.`);
  }
}
