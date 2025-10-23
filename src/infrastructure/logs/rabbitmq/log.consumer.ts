import { Controller } from '@nestjs/common';
import { MessagePattern, Payload, Ctx, RmqContext } from '@nestjs/microservices';
import { SaveLogUseCase } from '../../../application/logs/use-cases/save-log.use-case';
import { CreateLogDto } from '../../../application/logs/dto/create-log.dto';

@Controller()
export class LogConsumer {
  constructor(private readonly saveLogUseCase: SaveLogUseCase) {}

  @MessagePattern('log.save')
  async handleLogMessage(@Payload() data: CreateLogDto, @Ctx() context: RmqContext) {
    try {
      await this.saveLogUseCase.execute(data);
      
      const channel = context.getChannelRef();
      const originalMessage = context.getMessage();
      channel.ack(originalMessage);
      
      console.log(`Log saved: [${data.level}] ${data.service} - ${data.message}`);
    } catch (error) {
      console.error('Error processing log message:', error);
      const channel = context.getChannelRef();
      const originalMessage = context.getMessage();
      channel.nack(originalMessage, false, false);
    }
  }
}
