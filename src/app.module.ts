import { Module } from '@nestjs/common';
import { LogsModule } from './logs.module';

@Module({
  imports: [LogsModule],
})
export class AppModule {}
