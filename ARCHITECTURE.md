# Arquitectura del Microservicio de Logs

## Visión General

Este microservicio implementa **Domain-Driven Design (DDD)** con una clara separación de capas y **Test-Driven Development (TDD)** con 61 tests unitarios.

## Estructura del Proyecto

```
log-microservice/
├── src/
│   ├── domain/                    # 🎯 Capa de Dominio (Lógica de Negocio)
│   │   └── logs/
│   │       ├── log.entity.ts                 # Entidad Log
│   │       ├── log-id.value-object.ts        # Value Object: ID único
│   │       ├── log-level.value-object.ts     # Value Object: Nivel de log
│   │       ├── log.repository.interface.ts   # Contrato del repositorio
│   │       └── *.spec.ts                     # Tests unitarios
│   │
│   ├── application/               # 📋 Capa de Aplicación (Casos de Uso)
│   │   └── logs/
│   │       ├── dto/
│   │       │   ├── create-log.dto.ts         # DTO con validaciones
│   │       │   └── *.spec.ts
│   │       └── use-cases/
│   │           ├── save-log.use-case.ts      # Caso de uso: Guardar log
│   │           └── *.spec.ts
│   │
│   ├── infrastructure/            # 🔧 Capa de Infraestructura (Detalles Técnicos)
│   │   └── logs/
│   │       ├── rabbitmq/
│   │       │   ├── log.consumer.ts           # Consumer de RabbitMQ
│   │       │   └── *.spec.ts
│   │       └── repositories/
│   │           ├── in-memory-log.repository.ts  # Implementación en memoria
│   │           └── *.spec.ts
│   │
│   ├── logs.module.ts             # Módulo de Logs (DI)
│   ├── app.module.ts              # Módulo raíz
│   └── main.ts                    # Punto de entrada
│
├── examples/
│   └── send-log-example.ts        # Ejemplo de uso
│
├── package.json                   # Dependencias
├── tsconfig.json                  # Configuración TypeScript
├── jest.config.js                 # Configuración de tests
├── README.md                      # Documentación general
├── SETUP_RABBITMQ.md             # Guía de instalación RabbitMQ
└── replit.md                      # Documentación del proyecto
```

## Flujo de Datos

```
┌─────────────────┐
│ Otros Servicios │
└────────┬────────┘
         │
         ▼
   ┌──────────┐
   │ RabbitMQ │ (Queue: logs_queue)
   └─────┬────┘
         │ Pattern: log.save
         ▼
┌────────────────────────────────────────────────────────┐
│ INFRAESTRUCTURA: LogConsumer                          │
│ - Recibe mensaje de RabbitMQ                          │
│ - Valida DTO (CreateLogDto)                           │
│ - Maneja errores (recuperables vs no recuperables)    │
└────────────────┬───────────────────────────────────────┘
                 │
                 ▼
┌────────────────────────────────────────────────────────┐
│ APLICACIÓN: SaveLogUseCase                            │
│ - Orquesta la lógica de negocio                       │
│ - Coordina entre dominio e infraestructura            │
└────────────────┬───────────────────────────────────────┘
                 │
                 ▼
┌────────────────────────────────────────────────────────┐
│ DOMINIO: Log Entity                                    │
│ - Crea entidad Log con value objects                  │
│ - LogId (UUID único e inmutable)                      │
│ - LogLevel (validado: DEBUG/INFO/WARN/ERROR/FATAL)    │
└────────────────┬───────────────────────────────────────┘
                 │
                 ▼
┌────────────────────────────────────────────────────────┐
│ INFRAESTRUCTURA: InMemoryLogRepository                │
│ - Implementa ILogRepository                           │
│ - Almacena logs en memoria (Map)                      │
│ - Métodos: save, findById, findAll, findByService     │
└────────────────────────────────────────────────────────┘
```

## Principios DDD Aplicados

### 1. **Separación de Capas**
- **Dominio**: Sin dependencias externas, contiene la lógica pura
- **Aplicación**: Orquesta casos de uso
- **Infraestructura**: Implementaciones técnicas (RabbitMQ, repositorios)

### 2. **Value Objects Inmutables**
```typescript
// LogId - Identidad única
const logId = LogId.create(); // Genera UUID

// LogLevel - Validación en el dominio
const level = LogLevel.fromString('INFO'); // Valida y convierte
```

### 3. **Repository Pattern**
```typescript
// Interfaz en dominio
interface ILogRepository {
  save(log: Log): Promise<void>;
  findById(id: LogId): Promise<Log | null>;
}

// Implementación en infraestructura
class InMemoryLogRepository implements ILogRepository { ... }
```

### 4. **Dependency Inversion**
El dominio define interfaces, la infraestructura las implementa:
```typescript
providers: [
  {
    provide: LOG_REPOSITORY,  // Token del dominio
    useClass: InMemoryLogRepository,  // Implementación de infraestructura
  },
]
```

## Manejo de Errores en RabbitMQ

El consumer implementa lógica inteligente de retry:

### Errores No Recuperables (Descartar)
- `ValidationError`: Datos inválidos en el DTO
- `Invalid log level`: Nivel de log no válido

**Acción**: `nack(message, false, false)` - Descarta el mensaje

### Errores Recuperables (Reintentar)
- Fallos de conexión a BD
- Timeouts transitorios
- Errores temporales del sistema

**Acción**: `nack(message, false, true)` - Reenvía a la cola

```typescript
// Ejemplo de lógica
if (this.isNonRecoverableError(error)) {
  channel.nack(message, false, false); // Descartar
} else {
  channel.nack(message, false, true);  // Reintentar
}
```

## Testing (TDD)

### Cobertura: 61 Tests Unitarios

**Dominio (Value Objects y Entidades)**
- ✅ LogId: creación, validación, igualdad
- ✅ LogLevel: todos los niveles, validación, case-insensitive
- ✅ Log Entity: creación, inmutabilidad, getters

**Aplicación (Casos de Uso)**
- ✅ SaveLogUseCase: guardado exitoso, múltiples logs, con/sin metadata

**Infraestructura**
- ✅ InMemoryLogRepository: CRUD, filtrado por servicio
- ✅ LogConsumer: acknowledgments, manejo de errores, retry logic
- ✅ CreateLogDto: validaciones positivas y negativas

### Ejecutar Tests
```bash
npm test              # Todos los tests
npm run test:watch    # Modo watch
npm run test:cov      # Con cobertura
```

## Tecnologías

| Categoría | Tecnología |
|-----------|------------|
| Framework | NestJS 11 |
| Lenguaje | TypeScript 5 |
| Mensajería | RabbitMQ (amqplib) |
| Testing | Jest 30 |
| Validación | class-validator |
| Transformación | class-transformer |

## Configuración

### Variables de Entorno
```env
RABBITMQ_URL=amqp://guest:guest@localhost:5672
QUEUE_NAME=logs_queue
```

### Formato de Mensaje
```json
{
  "level": "INFO | DEBUG | WARN | ERROR | FATAL",
  "service": "nombre-servicio",
  "message": "Descripción del log",
  "metadata": { 
    "campo1": "valor1"
  }
}
```

## Próximos Pasos

1. **Persistencia Real**: Migrar de in-memory a PostgreSQL
2. **API REST**: Endpoints para consultar logs almacenados
3. **DDD Avanzado**: Agregados y Domain Events
4. **Dead Letter Queue**: Para mensajes que fallan repetidamente
5. **Métricas**: Monitoring y observabilidad

## Comandos Útiles

```bash
# Desarrollo
npm run start:dev

# Producción
npm run build
npm start

# Tests
npm test
npm run test:watch
npm run test:cov

# Enviar logs de prueba
npx ts-node examples/send-log-example.ts
```
