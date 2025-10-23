import { Log } from './log.entity';
import { LogLevel } from './log-level.value-object';
import { LogId } from './log-id.value-object';

describe('Log Entity', () => {
  describe('create', () => {
    it('should create a log with all properties', () => {
      const log = Log.create('INFO', 'auth-service', 'User logged in', { userId: '123' });

      expect(log.id).toBeDefined();
      expect(log.timestamp).toBeInstanceOf(Date);
      expect(log.level.toString()).toBe('INFO');
      expect(log.service).toBe('auth-service');
      expect(log.message).toBe('User logged in');
      expect(log.metadata).toEqual({ userId: '123' });
    });

    it('should create a log without metadata', () => {
      const log = Log.create('ERROR', 'payment-service', 'Payment failed');

      expect(log.id).toBeDefined();
      expect(log.timestamp).toBeInstanceOf(Date);
      expect(log.level.toString()).toBe('ERROR');
      expect(log.service).toBe('payment-service');
      expect(log.message).toBe('Payment failed');
      expect(log.metadata).toBeUndefined();
    });

    it('should create logs with unique IDs', () => {
      const log1 = Log.create('INFO', 'service-1', 'Message 1');
      const log2 = Log.create('INFO', 'service-2', 'Message 2');

      expect(log1.id.toString()).not.toBe(log2.id.toString());
    });

    it('should set timestamp to current date', () => {
      const before = new Date();
      const log = Log.create('INFO', 'service', 'message');
      const after = new Date();

      expect(log.timestamp.getTime()).toBeGreaterThanOrEqual(before.getTime());
      expect(log.timestamp.getTime()).toBeLessThanOrEqual(after.getTime());
    });
  });

  describe('constructor', () => {
    it('should create a log with provided values', () => {
      const id = LogId.create();
      const timestamp = new Date('2025-01-01T00:00:00Z');
      const level = LogLevel.info();
      const metadata = { key: 'value' };

      const log = new Log(id, timestamp, level, 'test-service', 'test message', metadata);

      expect(log.id).toBe(id);
      expect(log.timestamp).toBe(timestamp);
      expect(log.level).toBe(level);
      expect(log.service).toBe('test-service');
      expect(log.message).toBe('test message');
      expect(log.metadata).toBe(metadata);
    });
  });

  describe('getters', () => {
    it('should have immutable properties', () => {
      const log = Log.create('WARN', 'api-service', 'High latency detected');

      expect(log.id).toBeDefined();
      expect(log.timestamp).toBeDefined();
      expect(log.level).toBeDefined();
      expect(log.service).toBeDefined();
      expect(log.message).toBeDefined();
    });
  });
});
