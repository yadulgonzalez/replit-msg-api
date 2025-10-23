import { Test, TestingModule } from '@nestjs/testing';
import { LogConsumer } from './log.consumer';
import { SaveLogUseCase } from '../../../application/logs/use-cases/save-log.use-case';
import { CreateLogDto } from '../../../application/logs/dto/create-log.dto';
import { RmqContext } from '@nestjs/microservices';

describe('LogConsumer', () => {
  let consumer: LogConsumer;
  let saveLogUseCase: SaveLogUseCase;
  let mockChannel: any;
  let mockMessage: any;
  let mockContext: RmqContext;

  beforeEach(async () => {
    mockChannel = {
      ack: jest.fn(),
      nack: jest.fn(),
    };

    mockMessage = {
      content: Buffer.from('test'),
    };

    mockContext = {
      getChannelRef: jest.fn().mockReturnValue(mockChannel),
      getMessage: jest.fn().mockReturnValue(mockMessage),
    } as any;

    const mockSaveLogUseCase = {
      execute: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [LogConsumer],
      providers: [
        {
          provide: SaveLogUseCase,
          useValue: mockSaveLogUseCase,
        },
      ],
    }).compile();

    consumer = module.get<LogConsumer>(LogConsumer);
    saveLogUseCase = module.get<SaveLogUseCase>(SaveLogUseCase);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('handleLogMessage', () => {
    it('should acknowledge message on successful processing', async () => {
      const dto: CreateLogDto = {
        level: 'INFO',
        service: 'test-service',
        message: 'Test message',
      };

      jest.spyOn(saveLogUseCase, 'execute').mockResolvedValue(undefined);

      await consumer.handleLogMessage(dto, mockContext);

      expect(saveLogUseCase.execute).toHaveBeenCalledWith(dto);
      expect(mockChannel.ack).toHaveBeenCalledWith(mockMessage);
      expect(mockChannel.nack).not.toHaveBeenCalled();
    });

    it('should requeue message on recoverable error', async () => {
      const dto: CreateLogDto = {
        level: 'ERROR',
        service: 'test-service',
        message: 'Test message',
      };

      const recoverableError = new Error('Database connection timeout');
      jest.spyOn(saveLogUseCase, 'execute').mockRejectedValue(recoverableError);

      await consumer.handleLogMessage(dto, mockContext);

      expect(saveLogUseCase.execute).toHaveBeenCalledWith(dto);
      expect(mockChannel.ack).not.toHaveBeenCalled();
      expect(mockChannel.nack).toHaveBeenCalledWith(mockMessage, false, true);
    });

    it('should discard message on validation error', async () => {
      const dto: CreateLogDto = {
        level: 'INFO',
        service: 'test-service',
        message: 'Test message',
      };

      const validationError = new Error('Invalid log level');
      jest.spyOn(saveLogUseCase, 'execute').mockRejectedValue(validationError);

      await consumer.handleLogMessage(dto, mockContext);

      expect(saveLogUseCase.execute).toHaveBeenCalledWith(dto);
      expect(mockChannel.ack).not.toHaveBeenCalled();
      expect(mockChannel.nack).toHaveBeenCalledWith(mockMessage, false, false);
    });

    it('should discard message when error name is ValidationError', async () => {
      const dto: CreateLogDto = {
        level: 'WARN',
        service: 'test-service',
        message: 'Test message',
      };

      const validationError = new Error('Field is required');
      validationError.name = 'ValidationError';
      jest.spyOn(saveLogUseCase, 'execute').mockRejectedValue(validationError);

      await consumer.handleLogMessage(dto, mockContext);

      expect(mockChannel.nack).toHaveBeenCalledWith(mockMessage, false, false);
    });

    it('should requeue message on repository error', async () => {
      const dto: CreateLogDto = {
        level: 'FATAL',
        service: 'test-service',
        message: 'Critical error',
      };

      const dbError = new Error('Failed to save to database');
      jest.spyOn(saveLogUseCase, 'execute').mockRejectedValue(dbError);

      await consumer.handleLogMessage(dto, mockContext);

      expect(mockChannel.nack).toHaveBeenCalledWith(mockMessage, false, true);
    });
  });

  describe('isNonRecoverableError', () => {
    it('should identify validation errors as non-recoverable', () => {
      const error = new Error('Invalid log level: INVALID');
      expect(consumer['isNonRecoverableError'](error)).toBe(true);
    });

    it('should identify ValidationError name as non-recoverable', () => {
      const error = new Error('Some validation failed');
      error.name = 'ValidationError';
      expect(consumer['isNonRecoverableError'](error)).toBe(true);
    });

    it('should identify other errors as recoverable', () => {
      const error = new Error('Connection timeout');
      expect(consumer['isNonRecoverableError'](error)).toBe(false);
    });

    it('should handle null error', () => {
      expect(consumer['isNonRecoverableError'](null)).toBe(false);
    });

    it('should handle undefined error', () => {
      expect(consumer['isNonRecoverableError'](undefined)).toBe(false);
    });
  });
});
