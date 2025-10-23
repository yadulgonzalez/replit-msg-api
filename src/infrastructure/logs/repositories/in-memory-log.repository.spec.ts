import { InMemoryLogRepository } from './in-memory-log.repository';
import { Log } from '../../../domain/logs/log.entity';
import { LogId } from '../../../domain/logs/log-id.value-object';

describe('InMemoryLogRepository', () => {
  let repository: InMemoryLogRepository;

  beforeEach(() => {
    repository = new InMemoryLogRepository();
  });

  afterEach(() => {
    repository.clear();
  });

  describe('save', () => {
    it('should save a log', async () => {
      const log = Log.create('INFO', 'test-service', 'Test message');
      
      await repository.save(log);
      
      const foundLog = await repository.findById(log.id);
      expect(foundLog).toBe(log);
    });

    it('should update existing log with same ID', async () => {
      const id = LogId.create();
      const log1 = new Log(id, new Date(), require('../../../domain/logs/log-level.value-object').LogLevel.info(), 'service1', 'message1');
      const log2 = new Log(id, new Date(), require('../../../domain/logs/log-level.value-object').LogLevel.error(), 'service2', 'message2');
      
      await repository.save(log1);
      await repository.save(log2);
      
      const foundLog = await repository.findById(id);
      expect(foundLog).toBe(log2);
      expect(repository.size()).toBe(1);
    });
  });

  describe('findById', () => {
    it('should return log when found', async () => {
      const log = Log.create('ERROR', 'auth-service', 'Login failed');
      await repository.save(log);
      
      const foundLog = await repository.findById(log.id);
      
      expect(foundLog).toBe(log);
    });

    it('should return null when log not found', async () => {
      const id = LogId.create();
      
      const foundLog = await repository.findById(id);
      
      expect(foundLog).toBeNull();
    });
  });

  describe('findAll', () => {
    it('should return empty array when no logs', async () => {
      const logs = await repository.findAll();
      expect(logs).toEqual([]);
    });

    it('should return all saved logs', async () => {
      const log1 = Log.create('INFO', 'service1', 'message1');
      const log2 = Log.create('WARN', 'service2', 'message2');
      const log3 = Log.create('ERROR', 'service3', 'message3');
      
      await repository.save(log1);
      await repository.save(log2);
      await repository.save(log3);
      
      const logs = await repository.findAll();
      
      expect(logs).toHaveLength(3);
      expect(logs).toContain(log1);
      expect(logs).toContain(log2);
      expect(logs).toContain(log3);
    });
  });

  describe('findByService', () => {
    it('should return logs filtered by service', async () => {
      const log1 = Log.create('INFO', 'auth-service', 'Login success');
      const log2 = Log.create('ERROR', 'auth-service', 'Login failed');
      const log3 = Log.create('INFO', 'payment-service', 'Payment processed');
      
      await repository.save(log1);
      await repository.save(log2);
      await repository.save(log3);
      
      const authLogs = await repository.findByService('auth-service');
      
      expect(authLogs).toHaveLength(2);
      expect(authLogs).toContain(log1);
      expect(authLogs).toContain(log2);
    });

    it('should return empty array when service has no logs', async () => {
      const log = Log.create('INFO', 'service1', 'message');
      await repository.save(log);
      
      const logs = await repository.findByService('non-existent-service');
      
      expect(logs).toEqual([]);
    });
  });

  describe('clear', () => {
    it('should remove all logs', async () => {
      const log1 = Log.create('INFO', 'service1', 'message1');
      const log2 = Log.create('WARN', 'service2', 'message2');
      
      await repository.save(log1);
      await repository.save(log2);
      
      repository.clear();
      
      const logs = await repository.findAll();
      expect(logs).toEqual([]);
      expect(repository.size()).toBe(0);
    });
  });

  describe('size', () => {
    it('should return correct count of logs', async () => {
      expect(repository.size()).toBe(0);
      
      await repository.save(Log.create('INFO', 's1', 'm1'));
      expect(repository.size()).toBe(1);
      
      await repository.save(Log.create('ERROR', 's2', 'm2'));
      expect(repository.size()).toBe(2);
    });
  });
});
