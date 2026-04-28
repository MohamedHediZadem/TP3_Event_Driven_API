import { Controller, Post, Body } from '@nestjs/common';
import { WebhookService } from './webhook.service';

@Controller('webhook')
export class WebhookController {
  constructor(private readonly webhookService: WebhookService) {}

  @Post('subscribe')
  subscribe(@Body() body: { url: string; eventType: string }) {
    return this.webhookService.registerWebhook(body.url, body.eventType);
  }
}
