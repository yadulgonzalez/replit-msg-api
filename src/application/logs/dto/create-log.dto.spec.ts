import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { CreateLogDto } from './create-log.dto';

describe('CreateLogDto', () => {
  describe('validation', () => {
    it('should pass validation with valid data', async () => {
      const dto = plainToInstance(CreateLogDto, {
        level: 'INFO',
        service: 'test-service',
        message: 'Test message',
        metadata: { key: 'value' },
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass validation without metadata', async () => {
      const dto = plainToInstance(CreateLogDto, {
        level: 'ERROR',
        service: 'auth-service',
        message: 'Authentication failed',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should fail validation with invalid log level', async () => {
      const dto = plainToInstance(CreateLogDto, {
        level: 'INVALID',
        service: 'test-service',
        message: 'Test message',
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('level');
    });

    it('should fail validation with empty level', async () => {
      const dto = plainToInstance(CreateLogDto, {
        level: '',
        service: 'test-service',
        message: 'Test message',
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('level');
    });

    it('should fail validation without service', async () => {
      const dto = plainToInstance(CreateLogDto, {
        level: 'INFO',
        message: 'Test message',
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      const serviceError = errors.find(e => e.property === 'service');
      expect(serviceError).toBeDefined();
    });

    it('should fail validation with empty service', async () => {
      const dto = plainToInstance(CreateLogDto, {
        level: 'INFO',
        service: '',
        message: 'Test message',
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('service');
    });

    it('should fail validation without message', async () => {
      const dto = plainToInstance(CreateLogDto, {
        level: 'WARN',
        service: 'test-service',
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      const messageError = errors.find(e => e.property === 'message');
      expect(messageError).toBeDefined();
    });

    it('should fail validation with empty message', async () => {
      const dto = plainToInstance(CreateLogDto, {
        level: 'WARN',
        service: 'test-service',
        message: '',
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('message');
    });

    it('should accept all valid log levels', async () => {
      const levels = ['DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL'];
      
      for (const level of levels) {
        const dto = plainToInstance(CreateLogDto, {
          level,
          service: 'test-service',
          message: 'Test message',
        });

        const errors = await validate(dto);
        expect(errors).toHaveLength(0);
      }
    });

    it('should fail validation with non-string level', async () => {
      const dto = plainToInstance(CreateLogDto, {
        level: 123,
        service: 'test-service',
        message: 'Test message',
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail validation with non-string service', async () => {
      const dto = plainToInstance(CreateLogDto, {
        level: 'INFO',
        service: 123,
        message: 'Test message',
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail validation with non-string message', async () => {
      const dto = plainToInstance(CreateLogDto, {
        level: 'INFO',
        service: 'test-service',
        message: 123,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });
});
