import { randomUUID } from 'crypto';

export class LogId {
  private readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static create(): LogId {
    return new LogId(randomUUID());
  }

  static fromString(id: string): LogId {
    if (!id || id.trim().length === 0) {
      throw new Error('LogId cannot be empty');
    }
    return new LogId(id);
  }

  toString(): string {
    return this.value;
  }

  equals(other: LogId): boolean {
    return this.value === other.value;
  }
}
