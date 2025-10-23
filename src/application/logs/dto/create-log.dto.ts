import { IsString, IsNotEmpty, IsOptional, IsIn } from 'class-validator';

export class CreateLogDto {
  @IsString()
  @IsNotEmpty()
  @IsIn(['DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL'])
  level: string;

  @IsString()
  @IsNotEmpty()
  service: string;

  @IsString()
  @IsNotEmpty()
  message: string;

  @IsOptional()
  metadata?: Record<string, any>;
}
