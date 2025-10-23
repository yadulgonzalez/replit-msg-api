import { LogLevel } from './log-level.value-object';
import { LogId } from './log-id.value-object';

export class Log {
  private readonly _id: LogId;
  private readonly _timestamp: Date;
  private readonly _level: LogLevel;
  private readonly _service: string;
  private readonly _message: string;
  private readonly _metadata?: Record<string, any>;

  constructor(
    id: LogId,
    timestamp: Date,
    level: LogLevel,
    service: string,
    message: string,
    metadata?: Record<string, any>,
  ) {
    this._id = id;
    this._timestamp = timestamp;
    this._level = level;
    this._service = service;
    this._message = message;
    this._metadata = metadata;
  }

  get id(): LogId {
    return this._id;
  }

  get timestamp(): Date {
    return this._timestamp;
  }

  get level(): LogLevel {
    return this._level;
  }

  get service(): string {
    return this._service;
  }

  get message(): string {
    return this._message;
  }

  get metadata(): Record<string, any> | undefined {
    return this._metadata;
  }

  static create(
    level: string,
    service: string,
    message: string,
    metadata?: Record<string, any>,
  ): Log {
    const id = LogId.create();
    const timestamp = new Date();
    const logLevel = LogLevel.fromString(level);

    return new Log(id, timestamp, logLevel, service, message, metadata);
  }
}
