import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cv } from './entities/cv.entity';
import { CreateCvDto } from './dto/create-cv.dto';
import { UpdateCvDto } from './dto/update-cv.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class CvService {
  constructor(
    @InjectRepository(Cv)
    private cvRepository: Repository<Cv>,
    private eventEmitter: EventEmitter2,
  ) {}

  async create(createCvDto: CreateCvDto) {
    const cv = this.cvRepository.create(createCvDto);
    const savedCv = await this.cvRepository.save(cv);

    // EMIT EVENT
    this.eventEmitter.emit('cv.created', {
      cvId: savedCv.id,
      userId: createCvDto.ownerId, // Whoever created it
      type: 'CREATE',
      details: { name: savedCv.name, job: savedCv.job },
      ownerId: savedCv.ownerId, // Include ownerId to filter in SSE
    });

    return savedCv;
  }

  findAll() {
    return this.cvRepository.find();
  }

  async findOne(id: number) {
    const cv = await this.cvRepository.findOne({ where: { id } });
    if (!cv) throw new NotFoundException('CV not found');
    return cv;
  }

  async update(id: number, updateCvDto: UpdateCvDto) {
    const cv = await this.findOne(id);
    const { userId, ...updateData } = updateCvDto;
    
    await this.cvRepository.update(id, updateData);
    const updatedCv = await this.findOne(id);

    // EMIT EVENT
    this.eventEmitter.emit('cv.updated', {
      cvId: updatedCv.id,
      userId: userId || updatedCv.ownerId, // Simulated user making the update
      type: 'UPDATE',
      details: updateData,
      ownerId: updatedCv.ownerId,
    });

    return updatedCv;
  }

  async remove(id: number, userId: string) {
    const cv = await this.findOne(id);
    await this.cvRepository.delete(id);

    // EMIT EVENT
    this.eventEmitter.emit('cv.deleted', {
      cvId: id,
      userId: userId, 
      type: 'DELETE',
      details: { deletedName: cv.name },
      ownerId: cv.ownerId,
    });

    return { deleted: true };
  }
}
