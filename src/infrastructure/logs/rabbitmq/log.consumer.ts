import { Controller } from '@nestjs/common';
import { MessagePattern, Payload, Ctx, RmqContext } from '@nestjs/microservices';
import { SaveLogUseCase } from '../../../application/logs/use-cases/save-log.use-case';
import { CreateLogDto } from '../../../application/logs/dto/create-log.dto';

@Controller()
export class LogConsumer {
  constructor(private readonly saveLogUseCase: SaveLogUseCase) {}

  @MessagePattern('log.save')
  async handleLogMessage(@Payload() data: CreateLogDto, @Ctx() context: RmqContext) {
    const channel = context.getChannelRef();
    const originalMessage = context.getMessage();

    try {
      await this.saveLogUseCase.execute(data);
      channel.ack(originalMessage);
      console.log(`Log saved: [${data.level}] ${data.service} - ${data.message}`);
    } catch (error) {
      console.error('Error processing log message:', error);
      
      if (this.isNonRecoverableError(error)) {
        console.warn('Non-recoverable error. Discarding message.');
        channel.nack(originalMessage, false, false);
      } else {
        console.warn('Recoverable error. Requeuing message for retry.');
        channel.nack(originalMessage, false, true);
      }
    }
  }

  private isNonRecoverableError(error: any): boolean {
    if (!error) {
      return false;
    }
    return error.name === 'ValidationError' || 
           (error.message && error.message.includes('Invalid log level'));
  }
}
