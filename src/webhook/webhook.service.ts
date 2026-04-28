import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WebhookSubscription } from './entities/webhook.entity';
import { OnEvent } from '@nestjs/event-emitter';
import axios from 'axios';
import type { CvEventPayload } from '../cv/cv.listener';

@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);

  constructor(
    @InjectRepository(WebhookSubscription)
    private webhookRepo: Repository<WebhookSubscription>,
  ) {}

  async registerWebhook(url: string, eventType: string) {
    const sub = this.webhookRepo.create({ url, eventType });
    return this.webhookRepo.save(sub);
  }

  // Listen specifically to newly created CVs
  @OnEvent('cv.created')
  async handleCvCreatedForWebhooks(payload: CvEventPayload) {
    // Cas d'utilisation: Notifier un ATS (Applicant Tracking System) ou un Slack
    // Lorsqu'un nouveau profil (CV) intéressant s'inscrit sur la plateforme.
    this.logger.log('Checking for webhook subscriptions for cv.created...');

    const subscriptions = await this.webhookRepo.find({
      where: { eventType: 'cv.created' },
    });

    if (subscriptions.length === 0) return;

    // Formatting the payload for external systems
    const webhookPayload = {
      event: 'cv.created',
      timestamp: new Date().toISOString(),
      data: {
        candidateName: payload.details.name,
        targetJob: payload.details.job,
        cvId: payload.cvId,
        platform: 'CvTech',
      },
    };

    // Send HTTP POST to all registered webhooks
    for (const sub of subscriptions) {
      try {
        await axios.post(sub.url, webhookPayload);
        this.logger.log(`Webhook sent successfully to ${sub.url}`);
      } catch (error) {
        this.logger.error(`Failed to send webhook to ${sub.url}: ${error.message}`);
      }
    }
  }
}
