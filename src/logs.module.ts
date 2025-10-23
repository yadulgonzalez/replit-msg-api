import { Module } from '@nestjs/common';
import { SaveLogUseCase } from './application/logs/use-cases/save-log.use-case';
import { InMemoryLogRepository } from './infrastructure/logs/repositories/in-memory-log.repository';
import { LogConsumer } from './infrastructure/logs/rabbitmq/log.consumer';
import { LOG_REPOSITORY } from './domain/logs/log.repository.interface';

@Module({
  providers: [
    {
      provide: LOG_REPOSITORY,
      useClass: InMemoryLogRepository,
    },
    SaveLogUseCase,
    LogConsumer,
  ],
  controllers: [LogConsumer],
})
export class LogsModule {}
