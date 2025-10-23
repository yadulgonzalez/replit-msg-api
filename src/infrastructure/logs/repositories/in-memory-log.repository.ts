import { Injectable } from '@nestjs/common';
import { Log } from '../../../domain/logs/log.entity';
import { LogId } from '../../../domain/logs/log-id.value-object';
import { ILogRepository } from '../../../domain/logs/log.repository.interface';

@Injectable()
export class InMemoryLogRepository implements ILogRepository {
  private logs: Map<string, Log> = new Map();

  async save(log: Log): Promise<void> {
    this.logs.set(log.id.toString(), log);
  }

  async findById(id: LogId): Promise<Log | null> {
    return this.logs.get(id.toString()) || null;
  }

  async findAll(): Promise<Log[]> {
    return Array.from(this.logs.values());
  }

  async findByService(service: string): Promise<Log[]> {
    return Array.from(this.logs.values()).filter(
      (log) => log.service === service,
    );
  }

  clear(): void {
    this.logs.clear();
  }

  size(): number {
    return this.logs.size;
  }
}
