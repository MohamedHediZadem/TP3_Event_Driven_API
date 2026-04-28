import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CvService } from './cv.service';
import { CvController } from './cv.controller';
import { CvSseController } from './cv.sse.controller';
import { CvListener } from './cv.listener';
import { Cv } from './entities/cv.entity';
import { CvOperation } from './entities/cv-operation.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Cv, CvOperation])],
  controllers: [CvController, CvSseController],
  providers: [CvService, CvListener],
})
export class CvModule {}
