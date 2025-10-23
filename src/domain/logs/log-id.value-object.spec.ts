import { LogId } from './log-id.value-object';

describe('LogId Value Object', () => {
  describe('create', () => {
    it('should create a unique LogId', () => {
      const id1 = LogId.create();
      const id2 = LogId.create();
      
      expect(id1.toString()).toBeDefined();
      expect(id2.toString()).toBeDefined();
      expect(id1.toString()).not.toBe(id2.toString());
    });

    it('should create a valid UUID format', () => {
      const id = LogId.create();
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      expect(uuidRegex.test(id.toString())).toBe(true);
    });
  });

  describe('fromString', () => {
    it('should create LogId from valid string', () => {
      const idString = 'test-id-123';
      const id = LogId.fromString(idString);
      expect(id.toString()).toBe(idString);
    });

    it('should throw error for empty string', () => {
      expect(() => LogId.fromString('')).toThrow('LogId cannot be empty');
    });

    it('should throw error for whitespace-only string', () => {
      expect(() => LogId.fromString('   ')).toThrow('LogId cannot be empty');
    });
  });

  describe('equals', () => {
    it('should return true for equal LogIds', () => {
      const id1 = LogId.fromString('test-id');
      const id2 = LogId.fromString('test-id');
      expect(id1.equals(id2)).toBe(true);
    });

    it('should return false for different LogIds', () => {
      const id1 = LogId.fromString('test-id-1');
      const id2 = LogId.fromString('test-id-2');
      expect(id1.equals(id2)).toBe(false);
    });
  });
});
