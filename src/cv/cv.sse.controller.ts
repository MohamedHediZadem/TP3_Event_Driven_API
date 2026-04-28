import { Controller, Sse, Query } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Observable, fromEvent } from 'rxjs';
import { map, filter } from 'rxjs/operators';
import type { CvEventPayload } from './cv.listener';

@Controller('sse')
export class CvSseController {
  constructor(private eventEmitter: EventEmitter2) {}

  @Sse('cv-operations')
  sse(@Query('userId') userId: string, @Query('role') role: string): Observable<MessageEvent> {
    // 1. Create an observable from the event emitter for all cv operations
    return fromEvent(this.eventEmitter, 'cv.*').pipe(
      // 2. Filter events based on rules
      filter((payload: CvEventPayload) => {
        // If admin, they see EVERYTHING
        if (role === 'admin') {
          return true;
        }
        // If normal user, they only see notifications for CVs THEY own
        return payload.ownerId === userId;
      }),
      // 3. Map the payload to a Server-Sent Event format
      map((payload: CvEventPayload) => {
        return new MessageEvent('message', {
          data: {
            message: `A ${payload.type} operation was performed on CV ${payload.cvId} by ${payload.userId}`,
            details: payload.details,
            timestamp: new Date().toISOString()
          },
        });
      }),
    );
  }
}
