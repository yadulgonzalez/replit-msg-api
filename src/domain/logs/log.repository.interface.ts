import { Log } from './log.entity';
import { LogId } from './log-id.value-object';

export interface ILogRepository {
  save(log: Log): Promise<void>;
  findById(id: LogId): Promise<Log | null>;
  findAll(): Promise<Log[]>;
  findByService(service: string): Promise<Log[]>;
}

export const LOG_REPOSITORY = Symbol('ILogRepository');
