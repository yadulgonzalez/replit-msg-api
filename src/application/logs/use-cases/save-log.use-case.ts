import { Inject, Injectable } from '@nestjs/common';
import { Log } from '../../../domain/logs/log.entity';
import { ILogRepository, LOG_REPOSITORY } from '../../../domain/logs/log.repository.interface';
import { CreateLogDto } from '../dto/create-log.dto';

@Injectable()
export class SaveLogUseCase {
  constructor(
    @Inject(LOG_REPOSITORY)
    private readonly logRepository: ILogRepository,
  ) {}

  async execute(dto: CreateLogDto): Promise<void> {
    const log = Log.create(
      dto.level,
      dto.service,
      dto.message,
      dto.metadata,
    );

    await this.logRepository.save(log);
  }
}
