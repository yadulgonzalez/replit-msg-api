import { LogLevel, LogLevelEnum } from './log-level.value-object';

describe('LogLevel Value Object', () => {
  describe('fromString', () => {
    it('should create a LogLevel from a valid string', () => {
      const logLevel = LogLevel.fromString('INFO');
      expect(logLevel.toString()).toBe('INFO');
    });

    it('should create a LogLevel from lowercase string', () => {
      const logLevel = LogLevel.fromString('error');
      expect(logLevel.toString()).toBe('ERROR');
    });

    it('should throw error for invalid log level', () => {
      expect(() => LogLevel.fromString('INVALID')).toThrow('Invalid log level: INVALID');
    });

    it('should accept all valid log levels', () => {
      const levels = ['DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL'];
      levels.forEach(level => {
        const logLevel = LogLevel.fromString(level);
        expect(logLevel.toString()).toBe(level);
      });
    });
  });

  describe('static factory methods', () => {
    it('should create debug level', () => {
      const logLevel = LogLevel.debug();
      expect(logLevel.toString()).toBe('DEBUG');
    });

    it('should create info level', () => {
      const logLevel = LogLevel.info();
      expect(logLevel.toString()).toBe('INFO');
    });

    it('should create warn level', () => {
      const logLevel = LogLevel.warn();
      expect(logLevel.toString()).toBe('WARN');
    });

    it('should create error level', () => {
      const logLevel = LogLevel.error();
      expect(logLevel.toString()).toBe('ERROR');
    });

    it('should create fatal level', () => {
      const logLevel = LogLevel.fatal();
      expect(logLevel.toString()).toBe('FATAL');
    });
  });

  describe('equals', () => {
    it('should return true for equal log levels', () => {
      const level1 = LogLevel.info();
      const level2 = LogLevel.info();
      expect(level1.equals(level2)).toBe(true);
    });

    it('should return false for different log levels', () => {
      const level1 = LogLevel.info();
      const level2 = LogLevel.error();
      expect(level1.equals(level2)).toBe(false);
    });
  });
});
