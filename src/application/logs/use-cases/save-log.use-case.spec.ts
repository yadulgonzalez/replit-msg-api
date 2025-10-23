import { Test, TestingModule } from '@nestjs/testing';
import { SaveLogUseCase } from './save-log.use-case';
import { LOG_REPOSITORY } from '../../../domain/logs/log.repository.interface';
import { InMemoryLogRepository } from '../../../infrastructure/logs/repositories/in-memory-log.repository';
import { CreateLogDto } from '../dto/create-log.dto';

describe('SaveLogUseCase', () => {
  let useCase: SaveLogUseCase;
  let repository: InMemoryLogRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SaveLogUseCase,
        {
          provide: LOG_REPOSITORY,
          useClass: InMemoryLogRepository,
        },
      ],
    }).compile();

    useCase = module.get<SaveLogUseCase>(SaveLogUseCase);
    repository = module.get<InMemoryLogRepository>(LOG_REPOSITORY);
  });

  afterEach(() => {
    repository.clear();
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  it('should save a log successfully', async () => {
    const dto: CreateLogDto = {
      level: 'INFO',
      service: 'test-service',
      message: 'Test log message',
      metadata: { key: 'value' },
    };

    await useCase.execute(dto);

    const logs = await repository.findAll();
    expect(logs).toHaveLength(1);
    expect(logs[0].level.toString()).toBe('INFO');
    expect(logs[0].service).toBe('test-service');
    expect(logs[0].message).toBe('Test log message');
    expect(logs[0].metadata).toEqual({ key: 'value' });
  });

  it('should save multiple logs', async () => {
    const dto1: CreateLogDto = {
      level: 'ERROR',
      service: 'auth-service',
      message: 'Authentication failed',
    };

    const dto2: CreateLogDto = {
      level: 'WARN',
      service: 'payment-service',
      message: 'Payment slow response',
    };

    await useCase.execute(dto1);
    await useCase.execute(dto2);

    const logs = await repository.findAll();
    expect(logs).toHaveLength(2);
  });

  it('should save log without metadata', async () => {
    const dto: CreateLogDto = {
      level: 'DEBUG',
      service: 'cache-service',
      message: 'Cache hit',
    };

    await useCase.execute(dto);

    const logs = await repository.findAll();
    expect(logs).toHaveLength(1);
    expect(logs[0].metadata).toBeUndefined();
  });

  it('should create unique log IDs for each log', async () => {
    const dto: CreateLogDto = {
      level: 'INFO',
      service: 'test-service',
      message: 'Test message',
    };

    await useCase.execute(dto);
    await useCase.execute(dto);

    const logs = await repository.findAll();
    expect(logs).toHaveLength(2);
    expect(logs[0].id.toString()).not.toBe(logs[1].id.toString());
  });
});
