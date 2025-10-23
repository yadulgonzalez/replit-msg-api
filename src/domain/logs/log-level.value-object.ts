export enum LogLevelEnum {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
  FATAL = 'FATAL',
}

export class LogLevel {
  private readonly value: LogLevelEnum;

  private constructor(value: LogLevelEnum) {
    this.value = value;
  }

  static fromString(level: string): LogLevel {
    const upperLevel = level.toUpperCase();
    
    if (!Object.values(LogLevelEnum).includes(upperLevel as LogLevelEnum)) {
      throw new Error(`Invalid log level: ${level}`);
    }

    return new LogLevel(upperLevel as LogLevelEnum);
  }

  static debug(): LogLevel {
    return new LogLevel(LogLevelEnum.DEBUG);
  }

  static info(): LogLevel {
    return new LogLevel(LogLevelEnum.INFO);
  }

  static warn(): LogLevel {
    return new LogLevel(LogLevelEnum.WARN);
  }

  static error(): LogLevel {
    return new LogLevel(LogLevelEnum.ERROR);
  }

  static fatal(): LogLevel {
    return new LogLevel(LogLevelEnum.FATAL);
  }

  toString(): string {
    return this.value;
  }

  equals(other: LogLevel): boolean {
    return this.value === other.value;
  }
}
